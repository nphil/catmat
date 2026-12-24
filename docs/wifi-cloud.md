# PetPad (DiroPet cat mat) – Wi-Fi / MQTT / cloud path

Scope: how the Syncker Android app (Flutter, AOT) provisions and runs the "PetPad" (BLE name `SK-PetPad-01`)
over Wi-Fi, and whether the mat can be pointed at a local MQTT broker.
Method: static analysis of the app (Blutter output of `libapp.so`, jadx of the Java shell), corrected by measurements on a
real mat where marked live. Nothing was sent to the vendor cloud.

Conventions
- Paths are relative to `apk/blutter_out/asm/Syncker/` (Blutter). `0x…` is a code address in `libapp.so`
  (arm64). `pp+0x…` is an object-pool slot.
- `[INFERENCE]` = not directly observed in code; reasoned from the surrounding evidence.
- Credentials (MQTT user/password) are **not reproduced here**. Where they live is given as a location.
- Dart AOT folds identical code; several PetPad methods in the controller call `PetBedDevice::*` addresses.
  The PetPad frames are therefore the same as the PetBed frames. [INFERENCE]

## Live results on a real mat (2026-12-15 and 2026-12-23): these override the static conclusions below

### Link

- Wi-Fi module: **ESP32-C2**, Espressif ESP-AT vendor build `Bin version:1.0.2(esp32c2)`, IDF v5.3.2, compiled
  2026-09-11 (`AT+GMR` over Bluetooth). Bluetooth AT works while the mat is on Wi-Fi.
- **Right after connecting, the mat needs silence.** It subscribes by itself 0.1 to 1.2 s after the connect. A message that
  reaches it in the next half second leaves it deaf: connected, reporting, acknowledging every message (PUBACK), obeying
  none, until it subscribes again. Measured with over 40 forced reconnects:

  | First message after the mat's last SUBSCRIBE | Obeys commands |
  |---|---|
  | after 0.6, 1.0, 1.5 or 2.5 s | 23 of 23, without Bluetooth |
  | after 0.3 s | 0 of 5 at the first connection, after 1 or 2 new ones 3 of 5 |
  | at once and steadily, 4 a second | never, 0 of 5 |

  The same holds after a subscription over Bluetooth: 4 of 4 with silence, 0 of 3 without.
  [INFERENCE] The heater controller waits on its serial line for the module's `+MQTT…SUB:OK` and loses it when a message
  comes in between. The vendor's cloud is 200 ms away and asks later, so its app does not run into this.
- Over Bluetooth, `AT+MQTTUNSUB` and then `AT+MQTTSUB` subscribe it again. `+MQTTSUB:OK` comes before the SUBSCRIBE has
  reached the broker, and a second SUBSCRIBE follows 0.1 to 0.2 s after the first was confirmed. `ALREADY SUBSCRIBE` renews
  nothing. The mat keeps every topic it was ever given (also old ones) and obeys on any of them.
- The mat **reports every 6.03 s** by itself (24 bytes, trailer `BB`). It answers every command and every request
  `55AA070000CC` with a report after 0.1 to 0.6 s, so an answered request proves the path.
- **It repeats a report (QoS 1) that was not acknowledged within a second**, once a second until the PUBACK arrives, for up to
  30 s. A repeat can also come over the next connection, without its first copy ever having arrived. Repeats carry the DUP
  flag and first copies never do; message ids are random. Seen on 2026-12-24, and the same in the code of the module's MQTT
  client (`esp-mqtt` in IDF v5.3.2, `mqtt_resend_queued`). After 11 s without contact one report came six times within half a
  second, and an old "on" came 3.2 s after a quick look had ended with "off". A poor Wi-Fi link does it, and so does a Home
  Assistant that is busy starting.
- When Wi-Fi is lost the module says nothing and its TCP connection stays open. It retried every 60 s as shipped
  (`AT+CWRECONNCFG?` → `60,0`); CatMat sets `5,0`.

### What the mat does by itself

| Situation | Behaviour |
|---|---|
| Off | Takes a new target and timer for the next run. **Does not measure**: its reading stays at the last run's value for hours. Switched on, it has the true one after 0.3 to 0.8 s (35 → 30 → 25 °C). |
| Timer | `N` hours read `(N-1):59` at once. Counts down by minutes; the last minute reads `0:00`. The first report after a run reads `255:59`, the next one shows the timer of the next manual run. |
| Thermostat | Warms up at about 8 °C a minute, then saws by 1 °C around the target, 20 to 50 s each way. |
| Fast heat on (`0401`) | Target 55 °C, ends Sleep. **While off it does not start**, but the target becomes 55 °C. |
| Fast heat off (`0400`), or ends | Target 50 °C, not the old one, also when the mat is off. |
| Stop during Fast heat | Target stays at 55 °C, and the next run, a scheduled one included, **starts in Fast heat**. Setting a target clears that. |
| Sleep on (`0601`) | Target = stage 1, timer 8 h, ends Fast heat; the first step comes after 1 h. Does nothing while off. |
| Sleep off, or a stop during Sleep | Puts the old target and timer back. |
| Setting a target during either | Ends that mode. |
| Schedule | Starts a run of the set length when the clock shows the start minute. A mat that is already on runs on with that length instead of its own (10:24 h left became 7:59) and keeps its target. Switching it on inside its window does not start it, and a stopped scheduled run stays off. |
| Clock | 24 h. `10hhmm` starts the minute at zero seconds. |
| Power cut | Loses the whole schedule (all six fields read 0), the clock (restarts at 00:00) and the display unit (°C). Comes back switched off with a reading of 0. Keeps target, timer and Sleep temperatures. |

### Values

- Targets: **any integer 27 to 55 °C** is taken (29, 31, 33 tested). The 12 levels exist only on the controller's buttons.
- `55AA0100`/`0101` switch heating off and on; `55AA0300`/`0301` the display between °C and °F.
- Status bytes 9 and 10 are the remaining time during a run, and the length of the next manual run while off.

## 0. Key finding (read first)

| # | Finding | Evidence |
|---|---|---|
| 1 | BLE `PetPadInfo` is **only a Wi-Fi provisioning bridge**. It has no `55AA…` control frames and no data parser. It writes ASCII AT lines to a GATT characteristic and parses the AT replies. | `device/PetHeatingPadInfo.dart`: `provisionWifi` 0xe495f8, `_runProvisionFlow` 0xe49714, `parseCharacteristicValue` 0x686104 |
| 2 | All heating **control and status** go over **MQTT** (plain TCP) through the vendor broker, via `PetPadDevice`. | `wifiDevice/PetPadInfo.dart` (class `PetPadDevice extends WifiDevice`); `pages/home/device/petHeatingPad/petHeatingPad_controller.dart` uses `MqttDeviceManager.getDeviceAs` |
| 3 | The mat's firmware accepts an arbitrary broker host/port and credentials as AT text from the app. The app hardcodes the vendor values; nothing in the BLE path authenticates the writer. | `connectMqtt` 0xe49bc0, `configMqttUser` 0xe49cd8 |
| 4 | The Wi-Fi module speaks an **ESP-AT-compatible** dialect, plus two non-standard additions (`+MQTTAUTOSUB`, `AT+MQTTPUBSET`). | strings in `apk/libapp.strings` lines 12437, 15771, 22426, 37978 |
| 5 | No PetPad download or update path found in Syncker 1.4.1. Its local-file updater requires a JieLi service missing from the mat. | Section 4 and [connected discovery](ble-protocol.md#21-table-of-uuids) |

## 1. Provisioning (BLE → AT lines → Wi-Fi + MQTT config)

### 1.1 Transport

| Item | Value | Evidence |
|---|---|---|
| Entry point (UI) | `WifiNetworkingController.connectWifi` builds a `WifiProvisionRequest(ssid, password)` and calls `provisionWifi` on the connected BLE device | `pages/wifiNetworking/wifi_networking_controller.dart` 0xcd86f8 |
| Input check | "Wi-Fi name and password cannot be empty." | `provisionWifi` 0xe495f8 |
| SSID sanitising | Quote characters are stripped | `_sanitizeSsid` 0x87b30c (`pages/wifiNetworking/…`) |
| Link | Ordinary BLE GATT. Service `0xffc0`. Write and notify characteristic `0xffc3` (the `BleUuids` object lists `ffc3` twice) | `deviceConfig/deviceTypeConfig.dart`; pool object `Obj!BleUuids@db70f1`. Advert service uuid also `0xffc0` |
| Write | AT text as ASCII code units, CRLF terminated, **write without response**, to `DeviceInfo.writeCharacteristic` | `device/CoopDoor.dart` `_write` 0xe481c4 → `blePlus/DeviceManager.dart` `writingData` 0x6640a4 (`witr:true`) |
| Chunking | None in `_write`; one `writeValue` per AT line. Long `AT+CWJAP` lines depend on the negotiated MTU. [INFERENCE] | `_write` 0xe481c4 |
| Notify | Bytes are converted with `ElectricSocksInfo::hexIntListToString`, then matched as text | `PetPadInfo::parseCharacteristicValue` 0x686104 |
| Auth / pairing | No app-level handshake, challenge or encryption is performed before the AT lines | `_runProvisionFlow` 0xe49714 (first action is `configDeviceWifi`) |
| Helpers shared with CoopDoor | `_write`, `_buildTopic` 0xe47e54, `_buildStatusTopic` 0xe48214, `_buildClientId` 0xe486f0 | `device/CoopDoor.dart`. PetPad reuses them. The CoopDoor uses the same AT/MQTT scheme. |
| Tracked step state | `_CoopDoorProvisionStep` enum in `PetPadInfo.field_53`; mac in `field_4b`; echoed topic in `field_4f` | `device/PetHeatingPadInfo.dart` ctor 0x6b87fc |

### 1.2 Frames, in order

All lines are CRLF-terminated. `<…>` are runtime values. The `AT+MQTT*` commands **are** used for the PetPad.

| # | Step (function, addr) | Frame sent | Timeout | Success / failure detection | Evidence |
|---|---|---|---|---|---|
| 1 | `configDeviceWifi` 0xe49f78 | `AT+CWJAP="<ssid>","<password>"` | 30 s | success when the reply contains `WIFI GOT IP`; failure on `+CWJAP:`, `FAIL`, `ERROR` ("PetPad Wi-Fi failed: …") | string `AT+CWJAP="` (libapp.strings 17025); array build at 0xe4a028 |
| 2 | `getDeviceMacAddress` 0xe49e60 | `AT+CIPSTAMAC?` | 5 s | regex `\+CIPSTAMAC:"([^"]+)"`; capture saved to `field_4b`. The colon-separated form is stored unchanged (no `replaceAll` seen). [INFERENCE for the exact format] | libapp.strings 15771, 16975 |
| 3 | `configMqttUser` 0xe49cd8 | `AT+MQTTUSERCFG=0,1,"<clientId>","<user>","<password>",0,0,""` | 5 s | `OK` → next; `ERROR` → "PetPadInfo MQTT config failed". `scheme=1` is MQTT over TCP (ESP-AT semantics) | array at 0xe49da0. Hardcoded username and password literals in one pool string (`pp+0x37480`). Values deliberately not copied. |
| 4 | `connectMqtt` 0xe49bc0 | `AT+MQTTCONN=0,"8.135.236.86",1883,1` | 15 s | `+MQTTCONNECTED` → next; `ERROR` → "PetPadInfo MQTT connect failed". The final `1` is the ESP-AT `reconnect` flag. [INFERENCE] | pool string `pp+0x37470`; libapp.strings 35352, 37218. **Host and port are constants.** |
| 5 | `subscribeTopic` 0xe49a04 | `AT+MQTTSUB=0,"<commandTopic>",1,1000` | 10 s | `ALREADY SUBSCRIBE` or regex `\+MQTTAUTOSUB:OK,"([^"]+)",\d+` (topic saved to `field_4f`). Error "PetPad MQTT subscribe failed". The `1` is the QoS; the meaning of `1000` is unknown | array at 0xe49af0; libapp.strings 12437, 37978 |
| 6 | `setPublishTopic` 0xe49868 | `AT+MQTTPUBSET=0,"<statusTopic>",1,0` | 5 s | `OK`. Error "PetPad MQTT publish topic set failed". Looks like qos=1, retain=0. [INFERENCE] | array at 0xe49934; libapp.strings 22426 |

Notes
- Smi constants are shown decoded. In the assembler dump `r16 = 2` is the tagged value 1.
- `clientId = <BLE name>_<mac>_<unix ms>` (`CoopDoor._buildClientId` 0xe486f0: elements `field_b`, `_`, mac, `_`, millis). `DeviceInfo.field_b` is the BLE
  `platformName` (`DeviceInfo` ctor 0x6b8544; `PetPadInfo.fromScanResult` 0x6b8770 passes `platformName`). So the clientId starts with `SK-PetPad-01_`.
- Topics: `commandTopic = "device/" + <BLE name> + <mac> + "/command"`, `statusTopic = "device/" + <BLE name> + <mac> + "/status"`
  (`_buildTopic` 0xe47e54, `_buildStatusTopic` 0xe48214). The array has four elements and **no `/` between name and mac**.
  Expected shape: `device/SK-PetPad-01<mac from CIPSTAMAC>/command`. [INFERENCE for the literal string; check the first real capture.]
- `+MQTTAUTOSUB` is not an ESP-AT message. It says the module re-subscribes on its own after a reconnect, so the module **persists** the
  MQTT/Wi-Fi settings and the subscription. [INFERENCE]
- The PetPad flow is the same code as the CoopDoor flow, with PetPad-specific wrapper methods.

### 1.3 After the AT sequence (cloud side effects)

| Step | Detail | Evidence |
|---|---|---|
| Result | `provisionWifi` returns a `WifiProvisionResult` with the success flag, a message and the topic built from `_buildTopic(mac)` | `device/PetHeatingPadInfo.dart` 0xe495f8 |
| Device record before provisioning | `DeviceManager.saveDevice` → `POST /synUserDevices/save` with `deviceName`, `serialNumber`, `code`, `comProtocol:"1"`, `deviceType`, `deviceCategory` | `blePlus/DeviceManager.dart` 0x6b54c0–0x6b5660 → `api/api.dart` `saveDevice` 0x6b5724 |
| Device record after provisioning | `POST /synUserDevices/update` with `serialNumber` (the mat's Wi-Fi MAC) and `mqttTopic` | `wifi_networking_controller.dart` 0xcd88d4–0xcd8960 → `Api::updateDevice` 0xcd8b6c |
| Failure text | "配网成功但设备保存失败" (provisioned, but saving the device failed) | same function |

The command topic the app publishes to is read back from the cloud (`mqttTopic` of the device list). It is not recomputed locally.

## 2. Runtime (app ⇄ broker ⇄ mat)

### 2.1 Broker

| Item | App side | Mat side | Evidence |
|---|---|---|---|
| Host | `8.135.236.86` (constant folded into `MqttClient.withPort`) | same host, sent in `AT+MQTTCONN` | `mqtt/MqttService.dart` `_connect` 0xa089b4 → `mqtt_client` `withPort` 0xa11fb0; `connectMqtt` 0xe49bc0 |
| Port | 1883 | 1883 | same |
| TLS | **None.** `secure=false`, `useWebSocket=false` | **None.** `MQTTUSERCFG` scheme `1` = plain TCP | `mqtt_client` flags 0xa11f30/0xa11f34 |
| Credentials | Hardcoded username and password, one shared account for the app and the mat | same account in `AT+MQTTUSERCFG` | `authenticateAs` args at `pp+0x33528`, `pp+0x33530` (`MqttService._connect`); `pp+0x37480` (`configMqttUser`). Values not copied. |
| Client id | `flutter_client_<micros>` (app); `<BLE name>_<mac>_<ms>` (mat) | | `MqttService._buildClientId` 0xa12090; `CoopDoor._buildClientId` 0xe486f0 |
| Keep-alive / session | 60 s keep-alive, `startClean` (app) | module default [INFERENCE] | `_connect` 0xa089b4 |
| Will | **Library default only.** Topic `willtopic`, message `willmessage` (QoS 1). The app does not set a presence will. | unknown | `mqtt_client` 0xa11be8 |
| Per-device ACL | Not observable client-side. One shared account for every device and user means the vendor broker does not isolate devices, or the ACL is open. [INFERENCE] | | |

### 2.2 Topics

| Direction | Topic | QoS / retain | Evidence |
|---|---|---|---|
| App → mat (commands) | `mqttTopic` from the cloud device record, `device/<name><mac>/command` | publish QoS/retain are folded inside `mqtt_client` (`PublishingManager.publish` 0x80f898). Library defaults assumed (QoS 1, retain off). [INFERENCE] | `MqttService.publishBytes` 0x80f3b8 → `publishMessage` 0x80f4a4 |
| Mat → app (status) | `device/<name><mac>/status` | module `AT+MQTTPUBSET` says QoS 1, retain 0. [INFERENCE] | `WifiDevice.statusTopic` 0xa05d2c: split `mqttTopic` on `/`, replace the last element with `status`; `syncWifiDevices` 0xa051f4 subscribes (call at 0xa057d0) |
| Mat subscription | the command topic, QoS 1 | | `subscribeTopic` 0xe49a04 |

### 2.3 Payload format

**Raw binary frames, not JSON.** The app builds a hex string, converts it to bytes and publishes the bytes. Inbound bytes are turned
into an upper-case hex string and matched on the prefix.

| Step | Detail | Evidence |
|---|---|---|
| Send | `WifiDevice.publishCommand` 0x80f1d4 → `MqttService.publishData` 0x80f248 (`_hexStringToBytes` 0x810818 strips spaces) → `publishBytes` 0x80f3b8 (`Uint8Buffer`) | `mqtt/MqttService.dart` |
| Receive | `MqttDeviceManager._handleMqttMessage` 0xa04ea8 → `_parsePayload` 0xa04fdc. The topic is mapped to a device. The payload goes through `bytesToStringAsString`; on a decode failure it falls back to `_bytesToHex` 0xa050f0. | `mqtt/MqttDeviceManager.dart` |
| Accept rule | The PetPad handler ignores any message whose hex string does not start with `AA5501`; the base-data parser also needs exactly 48 hex characters (24 bytes) | `PetPadDevice.handleStatusMessage` 0xf34610; `parseBaseData` 0xf346cc (`cmp w1,#0x60`, tagged length) |
| Checksum | None computed. Commands end in a literal `CC`. | all builders below |

### 2.4 Commands (app → mat, hex bytes, published to the command topic)

`H(n)` = two-digit upper-case hex of an int (`intTimeHex` 0x9f44cc).

| Command | Frame | Evidence |
|---|---|---|
| Query base data (sent on connect and when the controller opens, never periodically) | `55AA070000CC` | `PetBedDevice::queryBaseData` 0x834834; callers `on_mqtt_device_connected_success.dart` 0xa062b8/0xa06320/0xa06388 and the controller init 0x83493c |
| Set target temperature | `55AA02` `H(temp)` `00CC` | `temperatureSettingControl` (PetPad) 0x9f7704 |
| Start / pause (the only power-like command in the app; the UI "On/Off" button sends it) | `55AA010100CC` = on / start, `55AA010000CC` = off / pause. Both work (live) | `startPauseControl` 0xc4a734 (the only `55AA01` builder reachable from the PetPad controller); `updateIsOn` 0xc4f5f0 |
| Temperature unit (C/F) | `55AA030000CC` / `55AA030100CC` | `temperatureUnitSwitching` 0xc4cb10 |
| Fast heat on/off | `55AA040100CC` / `55AA040000CC` | `fastHeatControl` 0xc4a1e8 |
| Timer | `55AA05` `H(x)` `00CC` | `setTimer` (PetPad) 0xc4fe94 |
| Sleep mode on/off | `55AA060100CC` / `55AA060000CC` | `sleepModeControl` 0xc4a4b4 |
| Reservation | `55AA08` `H(startHour)` `H(startMin)` `H(durHour)` `H(durMin)` `H(repeat)` `H(enabled)` `CC` | `setReservationMode` (PetPad) 0x9f8524; see 2.7 |
| Set device clock | `55AA10` `H(hour)` `H(minute)` `CC` (no seconds, no day of week) | `setCurrentTime` 0xf35134 (`_parts()[4]` then `[3]`); triggered by `syncTimeIfNeeded` 0xf34f88 |
| Sleep-mode stage temperatures | `55AA11` `H(t1)` `H(t2)` `H(t3)` `H(t4)` `CC` (°C, 27–54) | `setSleepModeTimeTemperature` 0xc5385c; see 2.7 |

The "on" and "off" pairs above use `01`/`00` in the fourth byte (index 3).

### 2.5 Status frame (mat → app), 24 bytes

`PetPadDevice.parseBaseData` 0xf346cc. Every read field is one byte (two hex characters). Byte indices count from 0.
Field names are the app's UI semantics taken from the controller; offsets are `Rx` field offsets in the Blutter dump.

| Byte | Content | Dart field | Meaning | Evidence |
|---|---|---|---|---|
| 0–1 | `AA 55` | – | magic | `handleStatusMessage` 0xf34610 |
| 2 | `01` | – | message type: base data | same |
| 3 | `01` = true | `field_17` | "on" flag that drives the power icon (start/pause). Follows `55AA0100/01` (live) | `startPauseControl`; controller `updateIsOn` 0xc4f5f0; `parseBaseData` 0xf3474c |
| 4 | int, °C | `field_27` | target temperature, integer °C, exactly as sent (live) | `parseBaseData` 0xf34790 (hex → int → double, no scaling) |
| 5 | int | `field_2b` | measured (current) temperature, °C. This is the big centre number in the UI | `CircleTemperatureWidget.build` 0x9f6830 |
| 6 | `00` = true | `field_23` | unit flag: `00` = °C, `01` = °F (the UI maps `true` to °C; the command `0300` also means °C) | `CircleTemperatureWidget` unit label 0x9f6a90; `temperatureUnitSwitching` 0xc4cb10 |
| 7 | `01` = true | `field_1f` | fast heat active | `updatefastHeat` 0xc4f19c |
| 8 | `01` = true | `field_1b` | sleep mode active | `updateSleepStart` 0xc4f3b8 |
| 9 | int | `field_3f` | timer, **remaining** hours (live capture: counts down; the app shows it as `HH:MM`) | `TimerSwitch_One` closure 0xc4ff48; live observation |
| 10 | int | `field_43` | timer, **remaining** minutes (counts down each minute) | same |
| 11–12 | int, int | not stored | device clock hour, minute, fed to `syncTimeIfNeeded`; a mismatch triggers `55AA10…CC` | `syncTimeIfNeeded`, `setCurrentTime` 0xf35134 |
| 13–16 | int ×4 | `field_2f`, `33`, `37`, `3b` | sleep stage 1–4 target temperatures, °C | `updateSleepMolde` 0xc522d4; `SleepTempSettingPage.build` 0xc52a28 |
| 17–18 | int, int | `field_47`, `4b` | reservation start hour, minute | `setReservationMode` 0x9f8524; `_SetModePageState._syncFromDevice` 0xb61920 |
| 19–20 | int, int | `field_57`, `5b` | reservation **duration** hours, minutes (not an end time) | `calculateEndTime` 0x9f58d8; page label `S::duration` |
| 21 | `01` = true | `field_5f` | repeat: `01` = every day, `00` = once | `_selectRepeatMode` closure 0x9f8a44; `_syncFromDevice` 0xb61ae4/0xb61af0 |
| 22 | `01` = true | `field_63` | reservation enabled | `updateReservationEnabled` 0xc510a4; `_save` sends constant true |
| 23 | not read | – | trailer (probably `CC`) [INFERENCE] | – |

Reception of any valid-length frame sets `field_13` (`isConnected`) to true.

### 2.6 Online / offline detection

| Question | Answer | Evidence |
|---|---|---|
| Does the mat publish an availability or LWT message? | **Not evident.** The app never subscribes to an availability topic and sets no will. | `MqttService._connect` 0xa089b4 |
| How does the app know a device is online? | The cloud device list carries `isOnline` and `isConnected` (`"true"`/`"1"` accepted). Receiving a status frame also sets `isConnected`. No heartbeat timer was found in the Wi-Fi classes. | `mqtt/mqtt_device_type_factory.dart` `createWifiDeviceFromMap` 0xa0799c; `_parseConnectionStatus`; `parseBaseData` start |
| Who maintains `isOnline` in the cloud? | The vendor backend, probably from broker connect events or its own subscription. Not observable. [INFERENCE] | `Api::getAllDevicesList` 0x878dec |
| Device type matching | name substrings `SK-CoopDoor`, `SK-PetPad`, `SK-PetBed` | `mqtt/MqttDeviceType.dart` `getDeviceType` 0xa05f50 |

### 2.7 Value semantics (what the numbers mean)

Wire values are plain decimal ints in `H()` hex, one byte. In this section `true` means the Dart bool; the AOT `tbnz w,#4` test is true when the bool is **false**.

| Function | Wire encoding and range | Evidence |
|---|---|---|
| Target temperature (`55AA02`) | **The app sends an integer °C, 27–55, step 1, with no level table.** Sequence: the dial angle gives `27 + angle/360*28` (`_updateTemperatureFromPosition` 0x9f7278); `snapTemperature` 0x9f3e40 is only `clamp(27.0, 55.0)` then `round()` (no list, no 2.5 step); `_setTemperature` 0x9f74c0 stores the result, debounces, and `temperatureSettingControl` 0x9f7704 emits `55AA02 H(int(temp)) 00 CC`. The dial itself always works in °C (the °F mode only changes labels, `trunc(c*9/5+32)`), so the unit flag never changes the wire value. The 12 levels are those of the controller's own buttons; the mat takes any integer (live). | `CircleTemperatureWidget` 0x9f7278/0x9f74c0; `PetBedController.snapTemperature` 0x9f3e40; `temperatureSettingControl` 0x9f7704 |
| Status byte 4 / 5 | Byte 4 = target, byte 5 = measured. Both are parsed as hex → int → double with no scaling, so they are integer °C on the wire (live: byte 4 = 30 for the 30 °C level). The UI converts to °F only for display. | `parseBaseData` 0xf34790 / 0xf347fc; build 0x9f6830/0x9f6c00 |
| Unit flag | Command `55AA0300…` = °C, `55AA0301…` = °F. Status byte 6: `00` = °C, `01` = °F. Display only. The controller flips its local flag first, then sends the new value. | `updateTempType` 0xc52988 → `temperatureUnitSwitching` 0xc4cb10; `parseBaseData` 0xf346cc |
| Power | The app has **no other power command**. The only On/Off control is the status-bar "On/Off" button → `updateIsOn` 0xc4f5f0: it flips the local `isOn` (`eor #0x10`) and sends `startPauseControl(newValue)`: new value true → `55AA010100CC`, false → `55AA010000CC`. Byte polarity was checked three independent ways (this frame pair, the unit pair against status byte 6, and the reservation duration picker that needs `minHour=1`); the bool test `tbnz w,#4` is taken when the bool is false. Status byte 3 → `field_17` (`== "01"`) drives the power icon. No other `55AA01…` frame exists for the PetPad, and no frame is sent before it. Works on the real mat (live). | `updateIsOn` 0xc4f5f0; `ControlButtons` closure 0xc4f5a0 and build 0xc4f4a4–0xc4f57c; `startPauseControl` 0xc4a734; `parseBaseData` 0xf3474c |
| Timer (`55AA05 H(h) 00`) | **Command: whole hours 1–23.** The picker is opened with `minHour=1`, `maxMinute=0`; the callback forces `max(h,1)`; the UI never sends 0 or minutes. **Status bytes 9/10 are the remaining countdown** (live: 13:02, 12:58, … falling each minute), hours then minutes; the app shows `HH:MM`. The app also writes the set hours into `field_3f` optimistically before the first status frame. [INFERENCE] whether 0 cancels a running timer. | `TimerSwitch_One` closures 0xc4fc00/0xc4fd38/0xc4ff48; `TimeSelectDialog.route` 0x9f5ebc; `setTimer` 0xc4fe94 |
| Fast heat (`55AA04 01|00`) and sleep (`55AA06 01|00`) | Independent toggles. The UI has no mutual exclusion, does not turn heating on, and changes neither target temp nor timer locally. What the firmware does (55 °C for 1 h then 50 °C; staged sleep decline) is not in the app. [INFERENCE] firmware enforces the exclusion. | `updatefastHeat` 0xc4f19c; `updateSleepStart` 0xc4f3b8; ControlButtons closures 0xc4f14c/0xc4f368 |
| Sleep stages (`55AA11 t1 t2 t3 t4`) | **Four temperatures, °C, slider 27–54** (shown as 80.6–129.2 °F in °F mode, converted back via `fahrenheitToCelsius`). The page labels are Stage 1–4. There is **no duration in the frame**: durations are fixed in firmware. [INFERENCE] they match the product claim of an 8 h stepped decline. Status bytes 13–16 are the same four values in order. Defaults were not recovered. | `SleepTempSettingPage.build` 0xc52a28 (stage 1–4 ← controller `27,2b,2f,33`); slider bounds 0xc534fc/0xc53540; `PetBedController.updateTemp` 0xc4ea4c; `saveSleepTemp` 0xc53764 |
| Reservation (`55AA08 sh sm dh dm R E`) | `sh:sm` = start time (0–23 : 0–59, any minute). `dh:dm` = **duration** (hours 1–23, minutes 0 from the UI picker: `minHour=1`, `maxMinute=0`; the page clamps the hour to 1–23). `R` = repeat: `01` = every day, `00` = only once. `E` = enabled: `01`/`00`; `_save` always sends `01`; `updateReservationEnabled` resends the stored five values with the new `E`. Status bytes 17–22 mirror these six in the same order. The end time is not sent: the app computes `(start + duration) mod 24 h`. | `_SetModePageState._save` 0x9f840c; `_openTimeDialog` 0x9f634c; `setReservationMode` 0x9f8524; `calculateEndTime` 0x9f58d8; `_RepeatMode` instances (`everyDay`=1, `once`=0) |
| Device clock (`55AA10 H(hh) H(mm)`) | 24 h hour then minute; no seconds, no weekday. Sent when the status clock (bytes 11–12) differs from the phone by more than 120 s (differences are wrapped at 12 h). | `syncTimeIfNeeded` 0xf34f88; `setCurrentTime` 0xf35134 |
| Errors / faults | None. The status frame has no error, overheat or sensor-fault field, byte 23 is unread, and no fault strings exist in the PetPad UI or parser. [INFERENCE] the firmware handles faults silently or via the temperature bytes. | `parseBaseData`; PetPad UI sources |
| Polling and echo | The app sends `55AA070000CC` on connect and when the controller opens, never on a timer. Commands update the local state optimistically (for example `setTime` writes `field_3f` immediately), so the app does not need a status reply after each command. Whether the mat publishes status after each command or only on query is not observable. | `on_mqtt_device_connected_success.dart`; controller `setTime` 0xc4fdf8; open question 4 |

The controller's own +/- buttons step through 82, 86, 91, 95, 100, 104, 109, 113, 118, 122, 127 and 131 °F (27.5 to 55 °C in
steps of 2.5 °C). Its display rounds °C to °F; the app truncates.

## 3. HTTP API (names and parameters only)

| Item | Value | Evidence |
|---|---|---|
| Base URL | `https://api.sync-ker.com/api` (Dio) | `request/http_manager.dart` `_baseUrl` 0x642bb0, `_internal` 0x642c70 |
| Other hosts | `https://www.sync-ker.com`; images under `https://api.sync-ker.com/images/…` | `libapp.strings` |
| Headers | `userType: app`, `Authorization` (login token), `version`, `jsid`, `language`, `localTime` | `httpHeaders` 0x6432ec |
| API secrets | No hardcoded API key or signature secret was found | – |

| Endpoint | Parameters | Evidence |
|---|---|---|
| `/user/login`, `/user/register`, `/user/sendCode`, `/user/forgotPwd`, `/user/getUserInfo` | account endpoints; bodies not mapped | `api/api.dart` 0xa1f458, 0xbe654c, 0xbe5700, 0xbeb11c, 0x80a5f4 |
| `/synUserDevices/save` | `deviceName`, `serialNumber`, `code` (product code), `comProtocol` (`"1"`), `deviceType`, `deviceCategory` | `blePlus/DeviceManager.dart` 0x6b5578–0x6b562c → `Api::saveDevice` 0x6b5724 |
| `/synUserDevices/update` | `serialNumber`, `mqttTopic` | `wifi_networking_controller.dart` 0xcd88d4 → `Api::updateDevice` 0xcd8b6c |
| `/synUserDevices/getList` | list of the user's devices; `deviceName`, `serialNumber`, `code`, `mqttTopic`, `isOnline`, `isConnected`, `deviceCategory`, `url` (product picture, not firmware) | `Api::getAllDevicesList` 0x878dec; `createWifiDeviceFromMap` 0xa0799c; `firmware_upgrade_controller.dart` closure 0x878e2c → `_FirmwareDeviceCard::build` 0xd7df44 (`NetworkImageSSL`) |
| `/synUserDevices/del` | by device id | `Api::deleteDevicesById` 0xbcd898 |
| `/synUserDevices/updateSynDeviceName` | rename | `Api::editDeviceName` 0xbcdfb0 |
| `/synUserDevices/getUserDevicesListByTypeId` | by product type | `DeviceApi.getUserDevicesByTypeId` 0x8141b8 |
| `/synUserDevices/mqttLogList` | CoopDoor activity log (not used by the PetPad pages) | `DeviceApi.getCoopDoorLogList` 0xb5e520 |
| `/synHeatUnit/getUnit`, `/synHeatUnit/updateUnit` | account-level temperature unit | `api/api.dart` 0x803690, 0x9facd4 |
| `/synAppVersion/getAppVersion` | app update check (not device firmware) | `libapp.strings` |
| `/synAppEvents/batchAdd` | analytics | `Api::recordEvent` 0x5dfa44 |
| `/synProductUsageTutorial/getList`, `/synTypes/getListByTypeId` | product and tutorial content | `libapp.strings` |
| `/files/list`, `/files/image/upload` | CoopDoor audio list and image upload respectively, not firmware | `DeviceApi.getCoopDoorAudioList` 0x80f0e4; `libapp.strings` |

The app tests for `code == 400` in the **response body** on success (`initDeviceList` 0x878bd0). This is not HTTP status 400.

## 4. Firmware update path

| Question | Finding | Evidence |
|---|---|---|
| Wi-Fi (OTA over MQTT/HTTP) for the PetPad | **None in the app.** No firmware endpoint, no OTA topic and no OTA frame exists in `wifiDevice/PetPadInfo.dart`, `MqttDeviceManager` or `api/*`. The only firmware-ish endpoint, `/synAppVersion/getAppVersion`, is the app version. | grep of all `firmware`/`ota`/`upgrade` strings in `asm/Syncker` |
| BLE OTA | App route `/user/firmwareUpgrade` (page `pages/user/firmwareUpgrade/`). It uses the **JieLi** SDK (`jl_ota_flutter`, native `libjl_ota_auth.so`). The firmware file is **picked from local storage** (`FilePicker.pickFiles` at 0xd819a4); there is no download. Stages: authenticating → checking file → transferring → rebooting. | `firmware_upgrade_controller.dart` `onInit` 0x878a78, `startOta` 0xd81068, `JlOtaFlutter::start` call 0xd81254; `_otaStatusText` 0x87a6c4; `libapp.so` split APK lib list |
| Does it apply to the PetPad? | **No in normal mode.** `SK-Socks-03` and `SK-LunchBox` filter the displayed cloud names, not firmware compatibility. The Android plugin requires `2C20` (`2C21/2C22`) or `AE00` (`AE01/AE02`). Neither service exists on the connected mat. | Filter 0x879010; `canStartOta` 0xd80b58; jadx `z4/C2032q.r0`; [GATT table](ble-protocol.md#21-table-of-uuids) |
| Is the updater reachable? | The route is registered but no in-app navigation to it was found in 1.4.1. The unsupported-platform message refers to the phone lacking a BLE adapter, not an incompatible mat. | `user_routes.dart` 0xbd13ec; `_errorMessage` 0x87a804; jadx `z4/C2032q.K0` |
| Radio | The BLE AT interface identifies the Wi-Fi module as ESP32-C2, firmware `1.0.2`. | `AT+GMR` over `FFC3`; [hardware](hardware.md) |
| Likely architecture | A separate heater MCU communicates with the radio by UART [INFERENCE]. The wire bytes and pin assignments are unknown. Do not assume MQTT payloads can be replayed directly on UART. | [Hardware evidence](hardware.md) |

## 5. Local broker: proven

The mat takes its broker host, port, login and topics as plain AT text over Bluetooth, keeps them through power cuts, and
works with a plain-TCP broker on the local network and our own login. CatMat does this ([architecture.md](architecture.md)).
The vendor cloud and the internet are not needed. The app has no Wi-Fi update path that could overwrite the settings.

## 6. Open questions

1. The meaning of the `1000` in `AT+MQTTSUB`. [INFERENCE] The milliseconds between two rounds of subscribing.
2. Length of the Sleep steps after the first (1 h measured) and the factory values of the stages.
3. Whether the timer takes `0` (the app never sends it).
4. How the vendor cloud derives `isOnline`, and whether its broker separates devices.
