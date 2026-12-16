"""An independent minimal MQTT 3.1.1 client (and a simulated mat on top of it) for the tests.

It encodes and decodes packets on its own, so the broker is checked against the MQTT wire format and not
against its own helpers.
"""

from __future__ import annotations

import asyncio
import struct

from homeassistant.util import dt as dt_util

PUBLISH, PUBACK, PUBREC, PUBREL, PUBCOMP = 3, 4, 5, 6, 7
SUBACK, UNSUBACK, PINGRESP, CONNACK = 9, 11, 13, 2


def _s(text: str) -> bytes:
    raw = text.encode()
    return struct.pack("!H", len(raw)) + raw


def _packet(first: int, body: bytes) -> bytes:
    length = len(body)
    enc = bytearray()
    while True:
        digit = length % 128
        length //= 128
        enc.append(digit | (0x80 if length else 0))
        if not length:
            break
    return bytes([first]) + bytes(enc) + body


class MqttClient:
    def __init__(self) -> None:
        self.reader: asyncio.StreamReader | None = None
        self.writer: asyncio.StreamWriter | None = None

    async def open(self, port: int) -> None:
        self.reader, self.writer = await asyncio.open_connection("127.0.0.1", port)

    async def connect(
        self,
        port: int,
        client_id: str,
        username: str | None,
        password: str | None,
        *,
        keepalive: int = 60,
        clean: bool = True,
        protocol: tuple[str, int] = ("MQTT", 4),
        will: tuple[str, bytes] | None = None,
    ) -> tuple[int, int]:
        """Open the socket and send CONNECT; returns (session_present, return_code)."""
        await self.open(port)
        flags = 0x02 if clean else 0
        body = _s(protocol[0]) + bytes([protocol[1]])
        payload = _s(client_id)
        if will:
            flags |= 0x04
            payload += _s(will[0]) + struct.pack("!H", len(will[1])) + will[1]
        if username is not None:
            flags |= 0x80
            payload += _s(username)
        if password is not None:
            flags |= 0x40
            payload += struct.pack("!H", len(password.encode())) + password.encode()
        body += bytes([flags]) + struct.pack("!H", keepalive) + payload
        self.send(_packet(0x10, body))
        ptype, _flags, ack = await self.read_packet()
        assert ptype == CONNACK, ptype
        return ack[0], ack[1]

    def send(self, data: bytes) -> None:
        assert self.writer is not None
        self.writer.write(data)

    async def read_packet(self, timeout: float = 2.0) -> tuple[int, int, bytes]:
        assert self.reader is not None

        async def _read():
            first = (await self.reader.readexactly(1))[0]
            length, shift = 0, 0
            while True:
                byte = (await self.reader.readexactly(1))[0]
                length |= (byte & 0x7F) << shift
                shift += 7
                if not byte & 0x80:
                    break
            body = await self.reader.readexactly(length) if length else b""
            return first >> 4, first & 0x0F, body

        return await asyncio.wait_for(_read(), timeout)

    async def subscribe(self, topic: str, qos: int = 1, packet_id: int = 7) -> bytes:
        self.send(_packet(0x82, struct.pack("!H", packet_id) + _s(topic) + bytes([qos])))
        ptype, _f, body = await self.read_packet()
        assert ptype == SUBACK
        assert struct.unpack("!H", body[:2])[0] == packet_id
        return body[2:]

    async def unsubscribe(self, topic: str, packet_id: int = 8) -> None:
        self.send(_packet(0xA2, struct.pack("!H", packet_id) + _s(topic)))
        ptype, _f, _b = await self.read_packet()
        assert ptype == UNSUBACK

    def publish(self, topic: str, payload: bytes, qos: int = 0, packet_id: int = 1, dup: bool = False) -> None:
        first = 0x30 | (qos << 1) | (0x08 if dup else 0)
        body = _s(topic) + (struct.pack("!H", packet_id) if qos else b"") + payload
        self.send(_packet(first, body))

    async def ping(self) -> None:
        self.send(b"\xc0\x00")
        ptype, _f, _b = await self.read_packet()
        assert ptype == PINGRESP

    async def next_publish(self, timeout: float = 2.0) -> tuple[str, bytes, int, int]:
        """Next server PUBLISH as (topic, payload, qos, packet id); QoS 1 is acknowledged."""
        while True:
            ptype, flags, body = await self.read_packet(timeout)
            if ptype != PUBLISH:
                continue
            qos = (flags >> 1) & 3
            tlen = struct.unpack("!H", body[:2])[0]
            topic = body[2 : 2 + tlen].decode()
            pos = 2 + tlen
            pid = 0
            if qos:
                pid = struct.unpack("!H", body[pos : pos + 2])[0]
                pos += 2
                if qos == 1:
                    self.send(_packet(0x40, struct.pack("!H", pid)))
            return topic, body[pos:], qos, pid

    async def at_eof(self, timeout: float = 3.0) -> bool:
        """True once the server has closed the connection."""
        assert self.reader is not None
        try:
            return await asyncio.wait_for(self.reader.read(1), timeout) == b""
        except (ConnectionError, asyncio.TimeoutError):
            return False

    def close(self) -> None:
        if self.writer is not None:
            self.writer.close()


# ----------------------------------------------------------------------------------------------
# A simulated mat
# ----------------------------------------------------------------------------------------------


class FakeMat(MqttClient):
    """Speaks the mat's MQTT side: subscribes, answers `55AA07` queries with a status frame, applies commands."""

    def __init__(self, mac: str = "b87b4db82c14", password: str = "pw") -> None:
        super().__init__()
        self.username = f"catmat_{mac}"
        self.client_id = self.username
        self.password = password
        colon = ":".join(mac[i : i + 2] for i in range(0, 12, 2))
        self.command_topic = f"device/SK-PetPad-01{colon}/command"
        self.status_topic = f"device/SK-PetPad-01{colon}/status"
        self.received: list[bytes] = []
        self.reply_to_query = True
        self.status_after_command = False
        self.running = False
        self.target = 40
        self.measured = 25
        self.fahrenheit = False
        self.fast_heat = False
        self.sleep = False
        self.timer = (0, 0)
        now = dt_util.now()  # Home Assistant's local time, so the integration sees a correct clock
        self.clock = (now.hour, now.minute)
        self.stages = [50, 45, 40, 35]
        self.schedule = [22, 0, 8, 0, 1, 0]  # sh sm dh dm repeat enabled
        self._task: asyncio.Task | None = None

    async def go_online(self, port: int, *, subscribe: bool = True, **connect_kwargs) -> None:
        rc = await self.connect(port, self.client_id, self.username, self.password, **connect_kwargs)
        assert rc[1] == 0, rc
        if subscribe:
            assert await self.subscribe(self.command_topic) == b"\x01"
        self._task = asyncio.create_task(self._serve())

    async def go_offline(self) -> None:
        if self._task:
            self._task.cancel()
            await asyncio.gather(self._task, return_exceptions=True)
            self._task = None
        self.close()

    async def at_eof(self, timeout: float = 3.0) -> bool:
        """The serving task ends when the broker closes the connection (it owns the reader)."""
        if self._task is None:
            return await super().at_eof(timeout)
        try:
            await asyncio.wait_for(asyncio.shield(self._task), timeout)
        except asyncio.TimeoutError:
            return False
        return True

    def frame(self) -> bytes:
        s = self.schedule
        return bytes(
            [0xAA, 0x55, 0x01, int(self.running), self.target, self.measured, int(self.fahrenheit),
             int(self.fast_heat), int(self.sleep), *self.timer, *self.clock, *self.stages, *s, 0xCC]
        )  # fmt: skip

    def push_status(self) -> None:
        self.publish(self.status_topic, self.frame(), qos=1, packet_id=1)

    async def _serve(self) -> None:
        try:
            while True:
                topic, payload, _qos, _pid = await self.next_publish(timeout=3600)
                self.received.append(payload)
                if payload == bytes.fromhex("55AA070000CC"):
                    if self.reply_to_query:
                        self.push_status()
                    continue
                self.apply(payload)
                if self.status_after_command:
                    self.push_status()
        except (asyncio.IncompleteReadError, ConnectionError, asyncio.CancelledError):
            return

    def apply(self, frame: bytes) -> None:
        assert frame[:2] == b"\x55\xaa" and frame[-1] == 0xCC, frame.hex()
        op, args = frame[2], list(frame[3:-1])
        if op == 0x01:
            self.running = bool(args[0])
        elif op == 0x02:
            self.target = args[0]
        elif op == 0x03:
            self.fahrenheit = bool(args[0])
        elif op == 0x04:
            self.fast_heat = bool(args[0])
        elif op == 0x05:
            self.timer = (args[0], 0)
        elif op == 0x06:
            self.sleep = bool(args[0])
        elif op == 0x08:
            self.schedule = args
        elif op == 0x10:
            self.clock = (args[0], args[1])
        elif op == 0x11:
            self.stages = args
        else:
            raise AssertionError(f"unknown opcode {op:#x}")

    def commands(self) -> list[str]:
        """Received frames as upper-case hex, excluding queries."""
        return [f.hex().upper() for f in self.received if f != bytes.fromhex("55AA070000CC")]
