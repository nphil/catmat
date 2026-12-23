"""A fake Wi-Fi module behind the mat's Bluetooth serial characteristic.

It parses the AT lines the integration writes, answers like the documented ESP-AT firmware, and for
`AT+MQTTCONN` / `AT+MQTTSUB` really opens an MQTT connection to the broker with a `FakeMat`, so the broker
and the config-entry hand-over are exercised for real.
"""

from __future__ import annotations

import asyncio
import re
from types import SimpleNamespace

from bleak.exc import BleakError

from .fake_mqtt import FakeMat

CRLF = "\r\n"


class FakeBle:
    def __init__(
        self,
        *,
        mac: str = "00:00:5e:00:53:14",
        wifi: str = "ok",  # ok | fail | silent
        user: str = "ok",  # ok | error | silent
        broker: str = "ok",  # ok | refuse | silent
        subscribe: str = "ok",  # ok | error | silent
        fail_notify: bool = False,
        chunk: int | None = None,  # deliver notifications in pieces of this many bytes
    ) -> None:
        self.mac = mac
        self.wifi, self.user, self.broker, self.subscribe = wifi, user, broker, subscribe
        self.fail_notify = fail_notify
        self.chunk = chunk
        self.lines: list[str] = []
        self.writes: list[bytes] = []
        self.write_responses: list[bool] = []
        self.disconnected = False
        self.notify_stopped = False
        self.mat: FakeMat | None = None
        self._cb = None
        self._buffer = ""
        self._tasks: list[asyncio.Task] = []
        self._creds: tuple[str, str, str] | None = None
        self.services = SimpleNamespace(
            get_characteristic=lambda _uuid: SimpleNamespace(max_write_without_response_size=244)
        )

    # -- the bleak client surface the integration uses -------------------------------------------

    async def start_notify(self, _uuid, callback) -> None:
        if self.fail_notify:
            raise BleakError("no notify")
        self._cb = callback

    async def stop_notify(self, _uuid) -> None:
        self.notify_stopped = True

    async def disconnect(self) -> None:
        self.disconnected = True

    async def write_gatt_char(self, _uuid, data: bytes, response: bool = True) -> None:
        self.writes.append(bytes(data))
        self.write_responses.append(response)
        self._buffer += bytes(data).decode()
        while CRLF in self._buffer:
            line, self._buffer = self._buffer.split(CRLF, 1)
            self.lines.append(line)
            self._tasks.append(asyncio.create_task(self._answer(line)))

    # -- the module ------------------------------------------------------------------------------

    def _say(self, text: str) -> None:
        raw = text.encode()
        step = self.chunk or len(raw)
        for i in range(0, len(raw), step):
            self._cb(None, bytearray(raw[i : i + step]))

    async def _answer(self, line: str) -> None:
        if line.startswith("AT+CIPSTAMAC?"):
            self._say(f'+CIPSTAMAC:"{self.mac}"{CRLF}{CRLF}OK{CRLF}')
        elif line.startswith("AT+CWJAP="):
            if self.wifi == "ok":
                self._say(f"WIFI CONNECTED{CRLF}WIFI GOT IP{CRLF}{CRLF}OK{CRLF}")
            elif self.wifi == "fail":
                self._say(f"+CWJAP:2{CRLF}{CRLF}FAIL{CRLF}")
        elif line.startswith("AT+MQTTUSERCFG="):
            match = re.match(r'AT\+MQTTUSERCFG=0,1,"([^"]*)","([^"]*)","([^"]*)",0,0,""$', line)
            if self.user == "ok" and match:
                self._creds = match.groups()
                self._say(f"OK{CRLF}")
            elif self.user == "error" or not match:
                self._say(f"ERROR{CRLF}")
        elif line.startswith("AT+MQTTCONN="):
            match = re.match(r'AT\+MQTTCONN=0,"([^"]*)",(\d+),1$', line)
            assert match and self._creds
            if self.broker == "refuse":
                self._say(f"+MQTTDISCONNECTED:0{CRLF}{CRLF}ERROR{CRLF}")
            elif self.broker == "ok":
                client_id, username, password = self._creds
                mat = FakeMat(client_id.removeprefix("catmat_"), password)
                self.mat = mat
                _present, rc = await mat.connect(int(match.group(2)), client_id, username, password)
                if rc != 0:
                    self.mat = None
                    mat.close()
                    self._say(f"ERROR{CRLF}")
                else:
                    self._say(f'+MQTTCONNECTED:0,1,"{match.group(1)}",{match.group(2)},"",1{CRLF}{CRLF}OK{CRLF}')
        elif line.startswith("AT+MQTTSUB="):
            topic = re.match(r'AT\+MQTTSUB=0,"([^"]*)",1,1000$', line).group(1)
            if self.subscribe == "ok" and self.mat is not None:
                await self.mat.subscribe(topic)
                self.mat.listening = True
                self.mat._task = asyncio.create_task(self.mat._serve())
                self._say(f'+MQTTAUTOSUB:OK,"{topic}",1{CRLF}{CRLF}OK{CRLF}')
            elif self.subscribe == "error":
                self._say(f"ERROR{CRLF}")
        elif line.startswith(("AT+MQTTPUBSET=", "AT+CWRECONNCFG=")):
            self._say(f"OK{CRLF}")
        else:
            self._say(f"ERROR{CRLF}")

    async def cleanup(self) -> None:
        for task in self._tasks:
            task.cancel()
        await asyncio.gather(*self._tasks, return_exceptions=True)
        if self.mat is not None:
            await self.mat.go_offline()
