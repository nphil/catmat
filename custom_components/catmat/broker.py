"""A small MQTT 3.1.1 / 3.1 server that is the only peer of the heated mats.

The mat's Wi-Fi module connects to this server as an MQTT client, subscribes to its command topic and
publishes its status frames. The integration itself is the only other party: there is no routing between
clients. Each mat is a `DeviceLink` registered under its MQTT user name.

Deliberate limits (see docs/architecture.md): no retained messages, no wills, no TLS, no MQTT 5.
Server-to-mat PUBLISH is QoS 1 with a packet id but is never retransmitted.
Subscriptions of a link are kept across connections only for sessions that asked for `clean_session=0`.
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable
import contextlib
import hmac
import logging
import socket
import struct
from time import monotonic

from .const import CONNECT_TIMEOUT, KEEPALIVE_GRACE, MAX_PACKET_SIZE, MAX_WRITE_BUFFER

_LOGGER = logging.getLogger(__name__)

CONNECT, CONNACK, PUBLISH, PUBACK, PUBREC, PUBREL, PUBCOMP = 1, 2, 3, 4, 5, 6, 7
SUBSCRIBE, SUBACK, UNSUBSCRIBE, UNSUBACK, PINGREQ, PINGRESP, DISCONNECT = 8, 9, 10, 11, 12, 13, 14

CONNACK_ACCEPTED = 0
CONNACK_BAD_PROTOCOL = 1
CONNACK_BAD_CLIENT_ID = 2
CONNACK_NOT_AUTHORIZED = 5

_MAX_INFLIGHT = 32


class _ProtocolError(Exception):
    """The peer sent something we will not accept; the connection is closed."""


def encode_remaining_length(length: int) -> bytes:
    out = bytearray()
    while True:
        byte = length % 128
        length //= 128
        if length:
            byte |= 0x80
        out.append(byte)
        if not length:
            return bytes(out)


def build_packet(first_byte: int, body: bytes = b"") -> bytes:
    return bytes((first_byte,)) + encode_remaining_length(len(body)) + body


def _utf8(value: str) -> bytes:
    raw = value.encode()
    return struct.pack("!H", len(raw)) + raw


def topic_matches(topic_filter: str, topic: str) -> bool:
    """MQTT topic filter match with `+` and `#` wildcards."""
    f_parts = topic_filter.split("/")
    t_parts = topic.split("/")
    for index, part in enumerate(f_parts):
        if part == "#":
            return index == len(f_parts) - 1
        if index >= len(t_parts):
            return False
        if part != "+" and part != t_parts[index]:
            return False
    return len(f_parts) == len(t_parts)


def _valid_filter(topic_filter: str) -> bool:
    if not topic_filter:
        return False
    parts = topic_filter.split("/")
    for index, part in enumerate(parts):
        if "#" in part and (part != "#" or index != len(parts) - 1):
            return False
        if "+" in part and part != "+":
            return False
    return True


class _Reader:
    """Cursor over a packet body."""

    def __init__(self, data: bytes) -> None:
        self._data = data
        self._pos = 0

    @property
    def remaining(self) -> int:
        return len(self._data) - self._pos

    def take(self, count: int) -> bytes:
        if count < 0 or self.remaining < count:
            raise _ProtocolError("truncated packet")
        chunk = self._data[self._pos : self._pos + count]
        self._pos += count
        return chunk

    def u8(self) -> int:
        return self.take(1)[0]

    def u16(self) -> int:
        return struct.unpack("!H", self.take(2))[0]

    def binary(self) -> bytes:
        return self.take(self.u16())

    def string(self) -> str:
        try:
            return self.binary().decode()
        except UnicodeDecodeError as err:
            raise _ProtocolError("invalid UTF-8 string") from err

    def rest(self) -> bytes:
        return self.take(self.remaining)


class DeviceLink:
    """One mat as the broker sees it: credentials, its command topic and event callbacks (all run on the loop)."""

    def __init__(
        self,
        username: str,
        password: str,
        command_topic: str,
        *,
        on_connected: Callable[[], None] | None = None,
        on_ready: Callable[[], None] | None = None,
        on_disconnected: Callable[[], None] | None = None,
        on_message: Callable[[str, bytes], None] | None = None,
    ) -> None:
        self.username = username
        self.password = password
        self.command_topic = command_topic
        self.on_connected = on_connected
        self.on_ready = on_ready
        self.on_disconnected = on_disconnected
        self.on_message = on_message
        self.session: _Session | None = None
        self.subscriptions: set[str] = set()
        self.connects = 0  # accepted CONNECTs, ever
        self.subscribes = 0  # accepted SUBSCRIBEs that cover the command topic, ever
        self.subscribed_at = 0.0  # when the last SUBSCRIBE came, or the connection, on the monotonic clock
        self.repeats = 0  # messages that came a second time and were not passed on, ever

    @property
    def connected(self) -> bool:
        return self.session is not None

    @property
    def ready(self) -> bool:
        """Connected and subscribed to its command topic, so a command can be delivered."""
        return self.session is not None and any(topic_matches(f, self.command_topic) for f in self.subscriptions)


def _call(callback: Callable[..., None] | None, *args: object) -> None:
    if callback is None:
        return
    try:
        callback(*args)
    except Exception:
        _LOGGER.exception("Error in a CatMat broker callback")


class _Session:
    """One accepted TCP connection."""

    def __init__(self, broker: CatMatBroker, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        self.broker = broker
        self.reader = reader
        self.writer = writer
        self.link: DeviceLink | None = None
        self.client_id = ""
        self.keepalive = 0
        self.closed = False
        self._next_id = 0
        self.inflight: dict[int, tuple[str, bytes]] = {}
        self._qos2_pending: set[int] = set()

    @property
    def peer(self) -> str:
        info = self.writer.get_extra_info("peername")
        return f"{info[0]}:{info[1]}" if info else "?"

    # -- output -------------------------------------------------------------------------------

    def write(self, data: bytes) -> None:
        if self.closed:
            return
        self.writer.write(data)
        transport = self.writer.transport
        if transport is not None and transport.get_write_buffer_size() > MAX_WRITE_BUFFER:
            _LOGGER.warning("Closing a CatMat MQTT connection that does not read its data")
            self.close()

    def close(self) -> None:
        if not self.closed:
            self.closed = True
            with contextlib.suppress(Exception):
                self.writer.close()

    def publish(self, topic: str, payload: bytes, qos: int = 1) -> None:
        """PUBLISH to the mat (QoS 0, or QoS 1 not retransmitted and not awaited)."""
        if qos == 0:
            _LOGGER.debug("PUBLISH out qos=0 topic=%s len=%d", topic, len(payload))
            self.write(build_packet(0x30, _utf8(topic) + payload))
            return
        for _ in range(65535):
            self._next_id = self._next_id % 65535 + 1
            if self._next_id not in self.inflight:
                break
        while len(self.inflight) >= _MAX_INFLIGHT:
            self.inflight.pop(next(iter(self.inflight)))
        packet_id = self._next_id
        self.inflight[packet_id] = (topic, payload)
        _LOGGER.debug("PUBLISH out id=%d topic=%s len=%d", packet_id, topic, len(payload))
        self.write(build_packet(0x32, _utf8(topic) + struct.pack("!H", packet_id) + payload))

    # -- input --------------------------------------------------------------------------------

    async def _read_packet(self) -> tuple[int, int, bytes]:
        first = (await self.reader.readexactly(1))[0]
        length = 0
        for shift in (0, 7, 14, 21):
            byte = (await self.reader.readexactly(1))[0]
            length |= (byte & 0x7F) << shift
            if not byte & 0x80:
                break
        else:
            raise _ProtocolError("malformed remaining length")
        if length > MAX_PACKET_SIZE:
            raise _ProtocolError("packet too large")
        body = await self.reader.readexactly(length) if length else b""
        return first >> 4, first & 0x0F, body

    async def run(self) -> None:
        packet_type, _flags, body = await asyncio.wait_for(self._read_packet(), CONNECT_TIMEOUT)
        if packet_type != CONNECT:
            raise _ProtocolError("first packet is not CONNECT")
        if not self._handle_connect(body):
            return
        while not self.closed:
            timeout = self.keepalive * KEEPALIVE_GRACE if self.keepalive else None
            packet_type, flags, body = await asyncio.wait_for(self._read_packet(), timeout)
            if packet_type == PUBLISH:
                self._handle_publish(flags, body)
            elif packet_type == PUBACK:
                packet_id = _Reader(body).u16()
                _LOGGER.debug("PUBACK in id=%d (known=%s)", packet_id, packet_id in self.inflight)
                self.inflight.pop(packet_id, None)
            elif packet_type == PUBREL:
                packet_id = _Reader(body).u16()
                self._qos2_pending.discard(packet_id)
                self.write(build_packet(PUBCOMP << 4, struct.pack("!H", packet_id)))
            elif packet_type in (PUBREC, PUBCOMP):
                pass  # only meaningful for server QoS 2 publishes, which we never send
            elif packet_type == SUBSCRIBE:
                self._handle_subscribe(flags, body)
            elif packet_type == UNSUBSCRIBE:
                self._handle_unsubscribe(flags, body)
            elif packet_type == PINGREQ:
                self.write(build_packet(PINGRESP << 4))
            elif packet_type == DISCONNECT:
                return
            else:
                raise _ProtocolError(f"unexpected packet type {packet_type}")

    def _handle_connect(self, body: bytes) -> bool:
        reader = _Reader(body)
        protocol = reader.string()
        level = reader.u8()
        flags = reader.u8()
        self.keepalive = reader.u16()
        if (protocol, level) not in (("MQTT", 4), ("MQIsdp", 3)):
            self.write(build_packet(CONNACK << 4, bytes((0, CONNACK_BAD_PROTOCOL))))
            return False
        if flags & 0x01:
            raise _ProtocolError("reserved CONNECT flag set")
        clean = bool(flags & 0x02)
        self.client_id = reader.string()
        if flags & 0x04:  # will: parsed and ignored
            reader.binary()
            reader.binary()
        username = reader.string() if flags & 0x80 else None
        password = reader.binary() if flags & 0x40 else None
        if not self.client_id and not clean:
            self.write(build_packet(CONNACK << 4, bytes((0, CONNACK_BAD_CLIENT_ID))))
            return False
        link = self.broker.authenticate(username, password)
        if link is None:
            _LOGGER.warning("Rejected an MQTT login from %s (unknown user or wrong password)", self.peer)
            self.write(build_packet(CONNACK << 4, bytes((0, CONNACK_NOT_AUTHORIZED))))
            return False
        # Duplicate client takeover: the newest connection for this user wins.
        previous = link.session
        if previous is not None:
            link.session = None
            previous.link = None
            previous.close()
        if clean:
            link.subscriptions.clear()
        session_present = not clean and bool(link.subscriptions)
        self.link = link
        link.session = self
        link.connects += 1
        link.subscribed_at = monotonic()
        self.write(build_packet(CONNACK << 4, bytes((1 if session_present else 0, CONNACK_ACCEPTED))))
        _LOGGER.debug(
            "CatMat MQTT session opened from %s (protocol %s/%s, clean=%s, keepalive %s s)",
            self.peer, protocol, level, clean, self.keepalive,
        )
        if previous is not None:
            _call(link.on_disconnected)
        _call(link.on_connected)
        if link.ready:
            _call(link.on_ready)
        return True

    def _handle_publish(self, flags: int, body: bytes) -> None:
        qos = (flags >> 1) & 0x03
        if qos == 3:
            raise _ProtocolError("invalid QoS")
        reader = _Reader(body)
        topic = reader.string()
        if not topic or "#" in topic or "+" in topic:
            raise _ProtocolError("invalid topic name")
        packet_id = reader.u16() if qos else 0
        payload = reader.rest()
        again = bool(flags & 0x08)
        _LOGGER.debug("PUBLISH in id=%d again=%s topic=%s qos=%d len=%d", packet_id, again, topic, qos, len(payload))
        deliver = True
        if qos == 2:
            deliver = packet_id not in self._qos2_pending
            self._qos2_pending.add(packet_id)
        elif qos == 1:
            # The mat repeats a report when its acknowledgement takes over a second, for up to 30 s and also on its next
            # connection. By then newer ones have been here, and an old "on" would undo them.
            deliver = not again
        if self.link is not None:
            if deliver:
                _call(self.link.on_message, topic, payload)
            else:
                self.link.repeats += 1
        if qos == 1:
            self.write(build_packet(PUBACK << 4, struct.pack("!H", packet_id)))
        elif qos == 2:
            self.write(build_packet(PUBREC << 4, struct.pack("!H", packet_id)))

    def _handle_subscribe(self, flags: int, body: bytes) -> None:
        if flags != 0x02:
            raise _ProtocolError("bad SUBSCRIBE flags")
        reader = _Reader(body)
        packet_id = reader.u16()
        if not reader.remaining:
            raise _ProtocolError("empty SUBSCRIBE")
        granted = bytearray()
        accepted: list[str] = []
        while reader.remaining:
            topic_filter = reader.string()
            requested = reader.u8()
            _LOGGER.debug("SUBSCRIBE filter=%s qos=%d", topic_filter, requested)
            if requested > 2 or not _valid_filter(topic_filter):
                granted.append(0x80)
                continue
            accepted.append(topic_filter)
            granted.append(min(requested, 1))
        link = self.link
        if link is None:
            return
        was_ready = link.ready
        link.subscriptions.update(accepted)
        link.subscribed_at = monotonic()
        link.subscribes += sum(topic_matches(topic_filter, link.command_topic) for topic_filter in accepted)
        self.write(build_packet(SUBACK << 4, struct.pack("!H", packet_id) + bytes(granted)))
        if link.ready and not was_ready:
            _call(link.on_ready)

    def _handle_unsubscribe(self, flags: int, body: bytes) -> None:
        if flags != 0x02:
            raise _ProtocolError("bad UNSUBSCRIBE flags")
        reader = _Reader(body)
        packet_id = reader.u16()
        while reader.remaining:
            topic_filter = reader.string()
            if self.link is not None:
                self.link.subscriptions.discard(topic_filter)
        self.write(build_packet(UNSUBACK << 4, struct.pack("!H", packet_id)))


class CatMatBroker:
    """The shared listener. One instance per Home Assistant run, one `DeviceLink` per mat."""

    def __init__(self, host: str = "0.0.0.0", port: int = 18884) -> None:
        self.host = host
        self._requested_port = port
        self._server: asyncio.Server | None = None
        self._links: dict[str, DeviceLink] = {}
        self._sessions: set[_Session] = set()
        self._tasks: set[asyncio.Task[None]] = set()

    @property
    def port(self) -> int:
        """The port actually bound (differs from the requested one when 0 was requested)."""
        if self._server is not None and self._server.sockets:
            return self._server.sockets[0].getsockname()[1]
        return self._requested_port

    @property
    def running(self) -> bool:
        return self._server is not None

    @property
    def sessions(self) -> int:
        return len(self._sessions)

    async def async_start(self) -> None:
        if self._server is None:
            self._server = await asyncio.start_server(self._handle_client, self.host, self._requested_port)
            _LOGGER.info("CatMat MQTT broker listening on %s:%s", self.host, self.port)

    async def async_close(self) -> None:
        """Stop listening and drop every connection. Safe to call more than once."""
        server, self._server = self._server, None
        if server is not None:
            server.close()
        for session in list(self._sessions):
            self._detach(session)
            session.close()
        tasks = [task for task in self._tasks if task is not asyncio.current_task()]
        for task in tasks:
            task.cancel()
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        if server is not None:
            with contextlib.suppress(Exception):
                await asyncio.wait_for(server.wait_closed(), 5)

    # -- registry -----------------------------------------------------------------------------

    def register(self, link: DeviceLink) -> None:
        """Add or replace the link for `link.username`; a live connection moves to the new link."""
        old = self._links.get(link.username)
        self._links[link.username] = link
        if old is None or old is link:
            return
        session, old.session = old.session, None
        link.subscriptions |= old.subscriptions
        link.subscribed_at = old.subscribed_at
        if session is not None:
            link.session = session
            session.link = link
            _call(link.on_connected)
            if link.ready:
                _call(link.on_ready)

    def unregister(self, link: DeviceLink) -> None:
        """Forget `link` (if it is still the registered one) and drop its connection without callbacks."""
        if self._links.get(link.username) is not link:
            return
        del self._links[link.username]
        session, link.session = link.session, None
        if session is not None:
            session.link = None
            session.close()

    def drop(self, link: DeviceLink) -> None:
        """Close the mat's connection. Unlike `unregister` it may come back, and the link hears about it."""
        if (session := link.session) is not None:
            self._detach(session)
            session.close()
            _call(link.on_disconnected)

    @property
    def links(self) -> list[DeviceLink]:
        return list(self._links.values())

    def authenticate(self, username: str | None, password: bytes | None) -> DeviceLink | None:
        if not username or password is None:
            return None
        link = self._links.get(username)
        if link is None or not hmac.compare_digest(link.password.encode(), password):
            return None
        return link

    def publish(self, link: DeviceLink, payload: bytes, qos: int = 1, topic: str | None = None) -> bool:
        """Send `payload` to the mat on its command topic (or `topic`). False when it is not connected and subscribed."""
        session = link.session
        if session is None or not link.ready:
            return False
        session.publish(topic or link.command_topic, payload, qos)
        return not session.closed

    # -- connections --------------------------------------------------------------------------

    def _detach(self, session: _Session) -> DeviceLink | None:
        link = session.link
        session.link = None
        if link is not None and link.session is session:
            link.session = None
            return link
        return None

    async def _handle_client(self, reader: asyncio.StreamReader, writer: asyncio.StreamWriter) -> None:
        if (sock := writer.get_extra_info("socket")) is not None:
            with contextlib.suppress(OSError):
                sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
        session = _Session(self, reader, writer)
        task = asyncio.current_task()
        if task is not None:
            self._tasks.add(task)
        self._sessions.add(session)
        try:
            await session.run()
        except (asyncio.IncompleteReadError, ConnectionError, TimeoutError):
            pass
        except _ProtocolError as err:
            _LOGGER.warning("Closing CatMat MQTT connection from %s: %s", session.peer, err)
        except asyncio.CancelledError:
            raise
        except Exception:
            _LOGGER.exception("Unexpected error on a CatMat MQTT connection")
        finally:
            self._sessions.discard(session)
            link = self._detach(session)
            session.close()
            if task is not None:
                self._tasks.discard(task)
            if link is not None:
                _LOGGER.debug("CatMat MQTT session from %s closed", session.peer)
                _call(link.on_disconnected)
