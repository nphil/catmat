"""An independent minimal MQTT 3.1.1 client (and a simulated mat on top of it) for the tests.

It encodes and decodes packets on its own, so the broker is checked against the MQTT wire format and not
against its own helpers.
"""

from __future__ import annotations

import asyncio
import contextlib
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

QUERY = bytes.fromhex("55AA070000CC")


class FakeMat(MqttClient):
    """Behaves like the real mat, as measured on it on 2026-12-23 (docs/wifi-cloud.md, "What the mat does by itself").

    It reports only when a test calls `push_status` (the real one does so every 6 s). Right after subscribing it needs
    `SETTLES_IN` seconds of silence. A message in that time leaves it deaf: it acknowledges everything and obeys nothing,
    until it subscribes again, after a new connection or over Bluetooth.
    """

    SETTLES_IN = 0.08

    def __init__(self, mac: str = "00005e005314", password: str = "pw") -> None:
        super().__init__()
        self.username = f"catmat_{mac}"
        self.client_id = self.username
        self.password = password
        colon = ":".join(mac[i : i + 2] for i in range(0, 12, 2))
        self.command_topic = f"device/SK-PetPad-01{colon}/command"
        self.status_topic = f"device/SK-PetPad-01{colon}/status"
        self.received: list[bytes] = []
        self.listening = False  # messages reach the heater controller
        self.deaf_connections = 0  # so many connections more fail to make it listen, silence or not
        self.disturbed = 0  # messages that came while it settled in
        self.drops = 0  # times the server closed the connection
        self._settling: asyncio.TimerHandle | None = None
        self.refuses: set[int] = set()  # opcodes it does not obey
        self.running = False
        self.target = 38
        self.measured = 25  # what it says
        self.true: int | None = None  # what it would measure; it only does so while it is on, one degree per report
        self.flickers = False
        self.fahrenheit = False
        self.fast_heat = False
        self.sleep = False
        self.preset = self.timer = (6, 59)  # 7 h: the mat counts down at once
        now = dt_util.now()  # Home Assistant's local time, so the integration sees a correct clock
        self.clock = (now.hour, now.minute)
        self.stages = [50, 45, 40, 35]
        self.schedule = [22, 0, 8, 0, 1, 0]  # sh sm dh dm repeat enabled
        self._normal = self.target
        self._task: asyncio.Task | None = None

    async def go_online(self, port: int, *, subscribe: bool = True, **connect_kwargs) -> None:
        """Connect, and like the real one do it again whenever the server closes the connection."""
        await self._open(port, subscribe, connect_kwargs)
        self._task = asyncio.create_task(self._stay_online(port, subscribe, connect_kwargs))

    async def _stay_online(self, port: int, subscribe: bool, connect_kwargs: dict) -> None:
        while True:
            await self._serve()
            self.drops += 1
            self.close()
            while True:
                await asyncio.sleep(0.02)
                with contextlib.suppress(OSError, AssertionError, asyncio.IncompleteReadError):
                    await self._open(port, subscribe, connect_kwargs)
                    break

    async def _open(self, port: int, subscribe: bool, connect_kwargs: dict) -> None:
        self._undisturbed()
        self.listening = False
        rc = await self.connect(port, self.client_id, self.username, self.password, **connect_kwargs)
        assert rc[1] == 0, rc
        if subscribe:
            assert await self.subscribe(self.command_topic) == b"\x01"
            if self.deaf_connections:
                self.deaf_connections -= 1
            else:
                self._settle()

    def _settle(self) -> None:
        def _done() -> None:
            self._settling, self.listening = None, True

        self._undisturbed()
        self._settling = asyncio.get_running_loop().call_later(self.SETTLES_IN, _done)

    def _undisturbed(self) -> bool:
        """End the settling, if it was going on. True when it was not."""
        settling, self._settling = self._settling, None
        if settling is not None:
            settling.cancel()
        return settling is None

    async def go_offline(self) -> None:
        self._undisturbed()
        self.listening = False
        if self._task:
            self._task.cancel()
            await asyncio.gather(self._task, return_exceptions=True)
            self._task = None
        self.close()

    def subscribe_over_bluetooth(self) -> None:
        """`AT+MQTTUNSUB` and `AT+MQTTSUB`: the module renews its MQTT subscription, and from then on it passes messages on."""
        topic = _s(self.command_topic)
        self.listening = False
        self.send(_packet(0xA2, struct.pack("!H", 21) + topic))
        self.send(_packet(0x82, struct.pack("!H", 22) + topic + b"\x01"))
        self._settle()

    def lose_power(self) -> None:
        """What a power cut wipes: the whole schedule, the clock, the display unit and the reading."""
        self.running = self.fast_heat = self.sleep = self.listening = False
        self.measured = 0
        self.clock = (0, 0)
        self.fahrenheit = False
        self.schedule = [0] * 6

    def frame(self) -> bytes:
        if self.running and self.true is not None:
            self.measured += (self.true > self.measured) - (self.true < self.measured)
            if self.flickers:
                self.true = 43 - self.true  # 21 and 22 in turn
        return bytes(
            [0xAA, 0x55, 0x01, int(self.running), self.target, self.measured, int(self.fahrenheit),
             int(self.fast_heat), int(self.sleep), *self.timer, *self.clock, *self.stages, *self.schedule, 0xCC]
        )  # fmt: skip

    def push_status(self) -> None:
        if self.writer is None or self.writer.is_closing():
            return
        self.publish(self.status_topic, self.frame(), qos=1, packet_id=1)

    async def _serve(self) -> None:
        try:
            while True:
                _topic, payload, _qos, _pid = await self.next_publish(timeout=3600)
                self.received.append(payload)
                if not self._undisturbed():
                    self.disturbed += 1
                if not self.listening:
                    continue
                if payload != QUERY:
                    if payload[2] in self.refuses:
                        continue
                    self.apply(payload)
                self.push_status()
        except (asyncio.IncompleteReadError, ConnectionError):
            return

    def _end_sleep(self) -> None:
        if self.sleep:
            self.sleep, self.target, self.timer = False, self._normal, self.preset

    def apply(self, frame: bytes) -> None:
        assert frame[:2] == b"\x55\xaa" and frame[-1] == 0xCC, frame.hex()
        op, args = frame[2], list(frame[3:-1])
        if op == 0x01:
            if args[0] and not self.running:
                self.running, self.timer = True, self.preset
                self.fast_heat = self.target == 55  # a target left by Fast heat makes the next run a Fast one
            elif not args[0]:
                self._end_sleep()
                self.running = self.fast_heat = False
        elif op == 0x02:
            self._end_sleep()
            self.fast_heat = False
            self.target = self._normal = args[0]
        elif op == 0x03:
            self.fahrenheit = bool(args[0])
        elif op == 0x04:
            self._end_sleep()
            self.fast_heat = bool(args[0]) and self.running  # does not start a mat that is off
            self.target = 55 if args[0] else 50
        elif op == 0x05:
            self.preset = self.timer = (args[0] - 1, 59)
        elif op == 0x06:
            if not args[0]:
                self._end_sleep()
            elif self.running:
                self.sleep, self.fast_heat, self.target, self.timer = True, False, self.stages[0], (7, 59)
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
        return [f.hex().upper() for f in self.received if f != QUERY]
