# SK-PetPad Bluetooth LE protocol (Syncker app `com.syncker.sd` v1.4.1)

Scope: the heated cat mat sold as DiroPet PL45-45, BLE name `SK-PetPad-01`. Everything below comes from static analysis of the app (Blutter disassembly of `libapp.so`, plus jadx for the Java side). **Nothing was sent to the real mat.** Anything not read directly from code is marked `[INFERENCE]`.

The Wi-Fi / MQTT control protocol is a separate document written in parallel by the Wi-Fi path agent: `docs/wifi-cloud.md`. This file does not repeat it. Both documents independently read the topic as `device/<BLE name><mac>/command` and `/status`.

## 0. Answer first

1. **The app does not control the mat over BLE.** BLE is used for one thing only: sending Wi-Fi and MQTT settings to the mat's radio module the first time it is set up ("provisioning").
2. The BLE channel is **plain ASCII text lines** (modem-style `AT+...` commands ending in `\r\n`). There are **no binary frames, no length byte, no checksum, no CRC, no encryption, no pairing/bonding**.
3. Heat level, timer, Fast-Heat, Sleep mode, schedules, time sync and the status readout all live on **MQTT** (a command topic and a status topic on a cloud broker; topic names are in section 3, with one point still to confirm). They are not in any BLE frame.
4. PetPad does **not** use the `HS+AUTH=HS12` handshake. That check is hard-wired to the sock device class only.
5. PetPad does **not** use the JieLi OTA (RCSP) updater. Only two other product names do.
6. The BLE advertisement carries no live state the app reads. The odd "company id 0x2C16" is just the mat's own Bluetooth address bytes.
7. A possible way to get **local** control: the app's own AT commands tell the module which MQTT broker to use. See section 9 (inference, not tested).

Evidence notation: `A:` = `apk/blutter_out/asm/Syncker/`. Format is `file :: function @address`. `pp.txt` and `objs.txt` are in `apk/blutter_out/`.

Reading notes for anyone re-checking the disassembly:
- Blutter prints Dart small integers (Smi) as the raw register value, which is **twice** the real value. A printed `r16 = 2` stored into an array is really `1`. Durations are different: `Duration` stores an unboxed 64-bit microsecond count (`stur x0,[x1,#7]`), so those are real.
- The Dart compiler merges identical functions. The shared helpers `_write`, `_buildTopic`, `_buildStatusTopic`, `_buildClientId`, `_complete` are listed by Blutter under `CoopDoor::` (file `A:device/CoopDoor.dart`) but PetPad and PetBed call those exact addresses.

---

## 1. Discovery

### 1.1 What the app looks for

| Step | Rule | Evidence |
|---|---|---|
| Name present | An empty `platformName` is dropped. | `A:blePlus/DeviceFilter.dart :: DeviceFilter.isTarget @0x6b8050` |
| Name prefix 1 | Regex `^(SD\|SK\|Dream)` on the BLE local name. | same, `_reg @0x6b80dc` |
| Name prefix 2 (product list) | Name must start with one of 21 prefixes, including `SK-PetPad` and `SK-PetBed`. | `A:deviceConfig/deviceTypeConfig.dart :: isOurProduct @0x6b7e5c` |
| Device class | `SK-PetPad` becomes `DeviceType.petPad` (index 0x12) and class `PetPadInfo`. `SK-PetBed` becomes `petBed` (0x13) and `PetBedInfo`. | `deviceTypeConfig.dart :: getDeviceType @0x6b7a60`, type map `@0x6b5774`; enum values from `objs.txt` `Obj!DeviceType@dc9e21` (petPad) and `@dc9de1` (petBed) |
| Object creation | `PetPadInfo.fromScanResult(mfrData, device)` builds the object from the device's address and name. **It ignores the manufacturer data.** It marks the object `isWifiDevice: true`. | `A:device/PetHeatingPadInfo.dart :: fromScanResult @0x6b8770`, ctor `@0x6b87fc`, base ctor `A:device/DeviceInfo.dart :: DeviceInfo @0x6b8544` |
| Skip duplicates | Skips devices already connected, connecting, or already seen in this scan session. | `A:blePlus/DeviceScanner.dart :: _handleScanResult @0x68273c` |
| Auto-connect | After the checks the scanner calls `connectToDevice`. Up to 4 connections at once (log text "超过最大并发数"). | same function; `DeviceConnectionManagerController.connectToDevice @0x682c70` |

The service UUID is **not** used as a scan filter in anything I could see. `FlutterBluePlus.startScan` is called from `DeviceScannerController.startScan @0x8e0eb4` with no filter arguments visible in the disassembly, so filtering is by name in Dart code only `[INFERENCE]`.

Scan timing (these are `Duration` constants, `objs.txt`): scan window 8 s (`Obj!Duration@dcb4d1`, used at `DeviceScanner.dart @0x8e0e2c` and `@0x6807a0`); a 4 s `Duration` (`@dcb541`) is used by `_startPeriodicScan @0x6809a0`, I read it as the re-scan period `[INFERENCE]`.

### 1.2 Observed advertisement (live, from the Home Assistant Bluetooth proxy; not touched by this analysis)

| Item | Value |
|---|---|
| Local name | `SK-PetPad-01` |
| Address | `00:00:5E:00:53:16` |
| Service UUID in advert | `0000ffc0-0000-1000-8000-00805f9b34fb` (short `FFC0`) |
| Manufacturer-specific AD | `16 53 00 5e 00 00 02 10` (8 bytes) |
| RSSI | -57 dBm, seen through proxy `00:00:5E:00:53:7A` |

Decoding the manufacturer field:

| Bytes | Meaning | Confidence |
|---|---|---|
| `16 53 00 5e 00 00` | The mat's own address, **little-endian**: `00:00:5E:00:53:16` reversed is `16 53 00 5E 00 00`. | Fact (byte-for-byte match with the address). |
| `02 10` | Unknown 2-byte tail. Possibly a product/hardware type or protocol version. | `[INFERENCE]`, no code reads it for PetPad. |

Consequences:
- Home Assistant shows this as "company id `0x2C16` (11286), data `b84d7bb80210`". That is an artefact: the first two address bytes land in the company-id slot. `0x2C16` is not a real Bluetooth SIG company id.
- **No live state (power, temperature, mode) is evident in the advertisement.** The only possibly-variable part is `02 10`; whether it ever changes is an open question (section 10, item 1, can be answered passively).
- Other Syncker garment devices (hoodie, jacket, vest, lunch box, socks) do parse state out of manufacturer data (for example `HeatingHoodie.fromScanResult @0x6bbc18` builds a hex string and reads single digits from fixed positions). PetPad and PetBed do not call any such parser.

---

## 2. GATT and connection sequence

### 2.1 Table of UUIDs

| Role | UUID | Evidence |
|---|---|---|
| Service | `0000ffc0-0000-1000-8000-00805f9b34fb` | `pp.txt` line 20305, `[pp+0x1a180]` map `Map<dynamic,BleUuids>(20)`: `PetPadInfo`, `PetBedInfo` and `CoopDoor` all point at `Obj!BleUuids@db70f1` = service `"ffc0"`, char `"ffc3"`, char `"ffc3"` |
| Characteristic (used for writes **and** notifications) | `0000ffc3-0000-1000-8000-00805f9b34fb` | same object, fields `off_c` and `off_10` are both `"ffc3"` |

The `BleUuids` object has five slots: service, write char, notify char, optional separate write-service, and a fifth unused here. For PetPad slots 4 and 5 are null (`BleUuids.writeServiceUuid @0x6b1c00` falls back to the main service). Which property flags ffc3 really exposes has not been read from the device. The app requires notify or indicate (checked in `_subscribeToCharacteristics`) and writes with "write without response", so ffc3 must offer at least notify and write-without-response `[INFERENCE]`.

### 2.2 Sequence the app runs after scanning

`DeviceManager.connect @0x6830d4` (`A:blePlus/DeviceManager.dart`):

| # | Step | Detail | Evidence |
|---|---|---|---|
| 1 | Save device | Stores the device record locally (details not traced, not protocol relevant). | `saveDeviceMethod @0x6b5404` |
| 2 | GATT connect | `BluetoothDevice.connect()` with defaults, wrapped in a **6 s** timeout. flutter_blue_plus defaults: `autoConnect=false`, `mtu=512`. The only MTU request is that built-in one; the app has no `requestMtu` call anywhere. | `_connectDevice @0x6b4878`; FBP `BluetoothDevice.connect @0x60e768` (default `mtu` is the immediate `0x400`, i.e. 512) |
| 3 | Service discovery | Timeout **5 s**, up to **2** attempts, **300 ms** pause between (log text "attempt n/2"). | `_discoverServices @0x6b3648` |
| 4 | Find write characteristic | Looks up service `ffc0` and characteristic `ffc3` by lower-cased short UUID string. If missing, the connect is aborted and the link dropped (log "认证写入特征未找到"). The result is stored in `DeviceInfo.writeCharacteristic`. | `_findWriteCharacteristic @0x6b1918`, `_disconnectAfterFailedConnect @0x6b1c28` |
| 5 | Authenticate | **Skipped for PetPad.** The only gate is `if (deviceInfo.classId == 6145) _authenticateDevice()`. Class id 6145 is `ElectricSocksInfo`; PetPadInfo is 6126 and PetBedInfo is 6127. | `connect @0x6833b0` (`r17 = 6145`); class ids from the `// class id:` header of `A:device/ElectricSocksInfo.dart`, `PetHeatingPadInfo.dart`, `PetBed.dart` |
| 6 | Enable notifications | Finds service `ffc0` and notify char `ffc3`; requires notify or indicate; `setNotifyValue(true)` with a **4 s** timeout (flutter_blue_plus writes the CCCD 0x2902); drops any old listener; listens to `onValueReceived`. | `_subscribeToCharacteristics @0x683554` (Duration `@dcb541` at `0x683844`; property flags tested at `0x683818`/`0x68382c`) |
| 7 | Dispatch | Each notification goes to `_handleCharacteristicValue @0x6845a8`, which looks up the handler by the object's Dart class. For PetPad it is `PetPadInfo.parseCharacteristicValue @0x686104` (wrapper `@0x6860b4`). | `A:deviceConfig/deviceTypeConfig.dart` handler map `@0x6846f0` |

Other facts about the link:

| Question | Answer | Evidence |
|---|---|---|
| Pairing / bonding | None. No `createBond`, `pair` or `requestMtu` string or call exists in `A:blePlus`, `A:oldblePlus` or `A:device`. | grep over the whole `A:` tree returned no hit. |
| Encryption on the application layer | None. Text goes out as plain bytes. | `DeviceManager.writingData @0x6640a4` |
| Keep-alive / polling | None for PetPad. The periodic resend timer belongs to the sock auth path only (section 8). | `_startSendingAuthDataPeriodically @0x6b15d8` is only reached from the sock branch |
| Post-connect init message | None. The map of "send something after connect" handlers contains petPad and petBed, but both point at the shared empty function (`Shader::Shader._ @0xff62c4` is how Blutter labels the shared no-op). | `A:deviceConfig/onDeviceConnectedSuccess.dart :: onDeviceConnectedSuccessMap @0x6b5ab4`, entries at `pp+0x1a988` (petPad) and `pp+0x1a9a8` (petBed) both resolve to `pp+0x1a990`/`pp+0x1a9b0` = no-op `[INFERENCE: no-op identity]` |
| Reassembly across notifications | None. Every notification is converted to text on its own (`String.fromCharCodes`) and searched with `contains`. | `A:device/ElectricSocksInfo.dart :: hexIntListToString @0x64b79c`; `PetHeatingPadInfo.dart :: parseCharacteristicValue @0x686104` |

### 2.3 How writes are sent

`CoopDoor::_write @0xe481c4` (shared helper, see reading notes) calls `DeviceManager.writingData(characteristic, text, witr: true)`. With `state = true` (default) the text is converted to its ASCII code units; `witr: true` maps to `withoutResponse: true` in `BluetoothCharacteristic.write`.

So **every PetPad BLE write is ATT "Write Without Response" to `ffc3`, one whole text line per write, no chunking in the app** (`DeviceManager.writingData @0x6640a4`, the `write` call has named arg `withoutResponse` at `0x6641d8`). This flutter_blue_plus version has no Dart-side length check, so a long line only works if the negotiated MTU is at least line length + 3. The longest line (the MQTT user line, section 3) is about 93 bytes for a typical name and MAC. That means the module must accept an MTU of roughly 100 or more, which flutter_blue_plus asks for (512) when it connects `[INFERENCE]`.

---

## 3. Commands the app can send over BLE (complete list)

All are ASCII. All end with `\r\n` (bytes `0D 0A`). There is no checksum field, so nothing to compute. The module answers with plain text on the notification (section 4).

The whole provisioning run is `PetPadInfo._runProvisionFlow @0xe49714` (`A:device/PetHeatingPadInfo.dart`). Entry point is `provisionWifi @0xe495f8`; it first refuses an empty SSID or password ("Wi-Fi name and password cannot be empty."). Steps run strictly one after another; each one sets a "current step" flag, writes, then waits for its completion flag with a timeout.

| # | Step name (enum `mqttConfig` etc.) | Frame (text) | Timeout | Function @address |
|---|---|---|---|---|
| 1 | `wifi` | `AT+CWJAP="<ssid>","<password>"\r\n` | 30 s | `configDeviceWifi @0xe49f78` (timeout constant `30000000` µs at `0xe4a0a0`) |
| 2 | `mac` | `AT+CIPSTAMAC?\r\n` | 5 s | `getDeviceMacAddress @0xe49e60` |
| 3 | `mqttConfig` | `AT+MQTTUSERCFG=0,1,"<clientId>","<vendor user>","<vendor password>",0,0,""\r\n` | 5 s | `configMqttUser @0xe49cd8` |
| 4 | `mqttConnect` | `AT+MQTTCONN=0,"8.135.236.86",1883,1\r\n` | 15 s | `connectMqtt @0xe49bc0` (`0xe49c68`, `15000000` at `0xe49c9c`) |
| 5 | `mqttSubscribe` | `AT+MQTTSUB=0,"<commandTopic>",1,1000\r\n` | 10 s | `subscribeTopic @0xe49a04` |
| 6 | `mqttPubSet` | `AT+MQTTPUBSET=0,"<statusTopic>",1,0\r\n` | 5 s | `setPublishTopic @0xe49868` |

Notes on the variable parts:
- `<ssid>` and `<password>` are pasted in as typed. The app does **not** escape quotes, commas or backslashes (no replace call in `configDeviceWifi`). An SSID or password containing `"` or `,` breaks the line `[INFERENCE: module behaviour]`. The UI only trims whitespace and one pair of surrounding quotes from the auto-filled SSID (`A:pages/wifiNetworking/wifi_networking_controller.dart :: _sanitizeSsid @0x87b30c`).
- `<mac>` is exactly what `+CIPSTAMAC:"..."` returned (no case or separator change; no `replaceAll`/`toLowerCase` in the parser). In ESP-AT style firmware that is lower-case with colons `[INFERENCE]`. It is the **Wi-Fi station MAC**, not necessarily the BLE address (open question, section 10).
- `<clientId>` = `<deviceName>_<mac>_<unix time in ms>`, for example `SK-PetPad-01_00:00:5e:00:53:14_1765830000000`. `deviceName` is the BLE local name (`DeviceInfo` field 0xb printed as `deviceName` by the shared `toString @0xdf1cd0`). Evidence: `CoopDoor::_buildClientId @0xe486f0` (it reads the clock with `DateTime._getCurrentMicros` and divides by 1000).
- `<commandTopic>` and `<statusTopic>`: the shared helpers build them by joining string pieces. `CoopDoor::_buildTopic @0xe47e54` joins four pieces with **no separators between them**: `"device/"`, the object's `field_b`, the MAC argument, `"/command"`. `CoopDoor::_buildStatusTopic @0xe48214` does the same with `"/status"` at the end. `field_b` is the same field the shared `toString @0xdf1cd0` prints as `deviceName`, and the `DeviceInfo` constructor `@0x6b8544` fills it from the BLE local name (`fromScanResult @0x6b8770` passes `platformName` as the third argument). So the topics the code builds are `device/SK-PetPad-01<mac>/command` and `device/SK-PetPad-01<mac>/status`, for example `device/SK-PetPad-0100:00:5e:00:53:14/command`. **This is what the disassembly says, but a name glued straight to a MAC is unusual, so treat it as `[INFERENCE]` until the topic string actually saved in the cloud, or seen on a broker, is compared.** The phone's MQTT side treats the saved topic as an opaque string: `MqttDeviceManager` (`A:mqtt/MqttDeviceManager.dart @0xa051f4`, around `0xa05b88`) splits it on `/` and swaps the last piece for `status`.
- The `1` after the topic in steps 5 and 6 is a Smi that Blutter prints as `2` (see reading notes). I take it as the MQTT QoS `[INFERENCE]`. The trailing `1000` in step 5 and `0` in step 6 are not standard ESP-AT parameters; they look like vendor extensions (auto-resubscribe interval and retain flag) `[INFERENCE]`.
- Broker `8.135.236.86:1883`, user and password (`<vendor user>` / `<vendor password>`; values intentionally not recorded) are hard-coded string constants in the app (`pp.txt`: `AT+MQTTCONN=0,"8.135.236.86",1883,1\r\n` at `[pp+0x37470]`, user/password string in `configMqttUser`). The same values are used for PetBed and CoopDoor.
- The command shapes follow the Espressif ESP-AT convention (`AT+CWJAP`, `AT+CIPSTAMAC`, `AT+MQTTUSERCFG`, `AT+MQTTCONN`, `AT+MQTTSUB`). `AT+MQTTPUBSET` and the `+MQTTAUTOSUB` response are not stock ESP-AT, so the module probably runs a vendor build `[INFERENCE]`.

### 3.1 Worked frames (illustrative values; hex is the exact bytes on the wire)

SSID `HomeNet`, password `secret123`, station MAC `00:00:5e:00:53:14` (made up for the example; the real one must be read from the mat), client time `1765830000000`.

| Step | Text | Length | Hex |
|---|---|---|---|
| 1 | `AT+CWJAP="HomeNet","secret123"\r\n` | 32 | `41 54 2b 43 57 4a 41 50 3d 22 48 6f 6d 65 4e 65 74 22 2c 22 73 65 63 72 65 74 31 32 33 22 0d 0a` |
| 2 | `AT+CIPSTAMAC?\r\n` | 15 | `41 54 2b 43 49 50 53 54 41 4d 41 43 3f 0d 0a` |
| 3 | `AT+MQTTUSERCFG=0,1,"SK-PetPad-01_00:00:5e:00:53:14_1765830000000","<vendor user>","<vendor password>",0,0,""\r\n` | (depends on credential length) | hex dump omitted: it would contain the vendor credentials |
| 4 | `AT+MQTTCONN=0,"8.135.236.86",1883,1\r\n` | 37 | `41 54 2b 4d 51 54 54 43 4f 4e 4e 3d 30 2c 22 38 2e 31 33 35 2e 32 33 36 2e 38 36 22 2c 31 38 38 33 2c 31 0d 0a` |
| 5 | `AT+MQTTSUB=0,"device/SK-PetPad-0100:00:5e:00:53:14/command",1,1000\r\n` | 68 | `41 54 2b 4d 51 54 54 53 55 42 3d 30 2c 22 64 65 76 69 63 65 2f 53 4b 2d 50 65 74 50 61 64 2d 30 31 30 30 3a 30 30 3a 35 65 3a 30 30 3a 35 33 3a 31 34 2f 63 6f 6d 6d 61 6e 64 22 2c 31 2c 31 30 30 30 0d 0a` |
| 6 | `AT+MQTTPUBSET=0,"device/SK-PetPad-0100:00:5e:00:53:14/status",1,0\r\n` | 67 | `41 54 2b 4d 51 54 54 50 55 42 53 45 54 3d 30 2c 22 64 65 76 69 63 65 2f 53 4b 2d 50 65 74 50 61 64 2d 30 31 30 30 3a 30 30 3a 35 65 3a 30 30 3a 35 33 3a 31 34 2f 73 74 61 74 75 73 22 2c 31 2c 30 0d 0a` |

Checksum worked example: **none exists.** The frame for step 2 above is the whole message; the last two bytes `0D 0A` are the line terminator, not a check value.

### 3.2 Commands the brief asked about that do NOT exist over BLE for PetPad

| Function | BLE frame? | Where it actually lives | Evidence |
|---|---|---|---|
| Power on/off | None | The PetPad MQTT class has no power method at all. Heat level 0/off is a temperature setting. | `A:wifiDevice/PetPadInfo.dart` method list (below) |
| Heat level 1-12 / temperature | None | MQTT: `PetPadDevice.temperatureSettingControl @0x9f7704` | `A:pages/home/device/petHeatingPad/petHeatingPad_controller.dart` calls this |
| Timer 1-23 h | None | MQTT: `PetPadDevice.setTimer @0xc4fe94` | same controller |
| Fast-Heat / Sleep / normal modes | None for PetPad | PetBed has `fastHeatControl @0xc4a1e8`, `sleepModeControl @0xc4a4b4`, `startPauseControl @0xc4a734` on MQTT; PetPad's class has no matching method (its Sleep settings go through `setSleepModeTimeTemperature @0xc5385c`) | `A:wifiDevice/PetBedInfo.dart`, `PetPadInfo.dart` |
| Sleep-stage customisation | None | MQTT: `setSleepModeTimeTemperature @0xc5385c` | `PetPadInfo.dart` |
| Schedules | None | MQTT: `setReservationMode @0x9f8524` | `PetPadInfo.dart` |
| Time sync | None | MQTT: `syncTimeIfNeeded @0xf34f88`, `setCurrentTime @0xf35134` | `PetPadInfo.dart` |
| Status read | None | MQTT status topic, parsed by `handleStatusMessage @0xf34610` and `parseBaseData @0xf346cc` | `PetPadInfo.dart` |
| Child lock, unit, factory reset, firmware read | No BLE frame. No such method in the PetPad MQTT class either (PetBed alone has `temperatureUnitSwitching @0xc4cb10` and `queryBaseData @0x834834`). | not present for PetPad in the app | method lists from `A:wifiDevice/PetPadInfo.dart` and `PetBedInfo.dart` |

The PetPad control screen (`petHeatingPad_controller.dart`) calls exactly four device methods: `temperatureSettingControl`, `setTimer`, `setSleepModeTimeTemperature`, `setReservationMode`, all of `PetPadDevice`. For PetBed it calls `temperatureUnitSwitching`, `startPauseControl`, `sleepModeControl`, `queryBaseData`, `fastHeatControl` of `PetBedDevice`. The byte-level payloads are the Wi-Fi/MQTT path's job.

---

## 4. What comes back (the "status notification")

`PetPadInfo.parseCharacteristicValue @0x686104` is not a status parser. It is a response matcher for the AT commands above. It runs `String.fromCharCodes` on each notification, then checks the text against the step that is currently waiting:

| Waiting step | Success if the text | Failure if the text contains | On failure the app throws | Evidence (inside `@0x686104`) |
|---|---|---|---|---|
| `wifi` | contains `WIFI GOT IP` | `+CWJAP:`, or `FAIL`, or `ERROR` (checked first, in that order) | `PetPad Wi-Fi failed: <text>` | `0x6861a0`-`0x686294` |
| `mac` | matches regex `\+CIPSTAMAC:"([^"]+)"`; group 1 is stored as the MAC | none checked | (timeout after 5 s) | `0x686318` |
| `mqttConfig` | trimmed text equals `OK` | contains `ERROR` | `PetPadInfo MQTT config failed: <text>` | `0x686438`-`0x6864d8` |
| `mqttConnect` | contains `+MQTTCONNECTED` | contains `ERROR` | `PetPadInfo MQTT connect failed: <text>` | `0x686560`-`0x6865fc` |
| `mqttSubscribe` | contains `ALREADY SUBSCRIBE`, or regex `\+MQTTAUTOSUB:OK,"([^"]+)",\d+` whose group 1 equals the topic just requested | contains `ERROR` | `PetPad MQTT subscribe failed: <text>` | `0x686680`-`0x686778` |
| `mqttPubSet` | trimmed text equals `OK` | contains `ERROR` | `PetPad MQTT publish topic set failed: <text>` | `0x68686c`-`0x686908` |

Example conversation (reconstructed from the matcher, not captured):

```
app  -> AT+CIPSTAMAC?\r\n
mat  -> +CIPSTAMAC:"00:00:5e:00:53:14"\r\n\r\nOK\r\n      (regex group 1 = 00:00:5e:00:53:14)
app  -> AT+MQTTSUB=0,"device/SK-PetPad-0100:00:5e:00:53:14/command",1,1000\r\n
mat  -> +MQTTAUTOSUB:OK,"device/SK-PetPad-0100:00:5e:00:53:14/command",1\r\n   (or ALREADY SUBSCRIBE)
```

Things to know:
- Responses to a step are ignored unless that step is the active one (the matcher compares the stored step first), so stray text outside a step is dropped.
- There is **no firmware version, battery, temperature, mode or error-code field** in anything the BLE class parses.
- Because each notification is parsed alone, a response split over two notifications (small MTU) could be missed. The `mqttConfig` and `mqttPubSet` steps compare the whole trimmed text to `OK`, so any extra bytes in the same notification would fail them `[INFERENCE: depends on module output]`.

### 4.1 What happens after step 6

On success `provisionWifi` returns `WifiProvisionResult(success: true, message: "PetPadInfo Wi-Fi provisioning succeeded.")` carrying the command topic (`mqttTopic` getter `@0xe47d18`). The Wi-Fi setup page then saves it to the cloud with `Api.updateDevice({deviceId, serialNumber: <mac>, mqttTopic: <topic>})` (`A:pages/wifiNetworking/wifi_networking_controller.dart` function `@0xcd86f8`, keys `deviceId`, `serialNumber`, `mqttTopic`; failure text "配网成功但设备保存失败："). After that the app talks to the mat only through MQTT. The BLE link is not used again for control.

---

## 5. Firmware and OTA over BLE

| Question | Answer | Evidence |
|---|---|---|
| Does PetPad use the JieLi (RCSP) OTA path? | **No.** The only BLE firmware updater is the `jl_ota_flutter` plugin driven by `FirmwareUpgradeController`. Its allow-list holds just two names: `SK-Socks-03` and `SK-LunchBox`. Anything else gets "当前设备不支持BLE OTA升级" ("this device does not support BLE OTA"). | `A:pages/user/firmwareUpgrade/firmware_upgrade_controller.dart`: list built in the constructor `@0xbd1524` (`0xbd17e4`/`0xbd17f0`), error text in `canStartOta @0x87a804` |
| Is there a firmware version readable over BLE? | **No** such read exists in the PetPad BLE class. The app contains exactly six AT strings (section 3) and no `AT+GMR` or other version query. | `libapp.strings` lines 12437 (`AT+MQTTSUB`), 15771 (`AT+CIPSTAMAC?`), 17025 (`AT+CWJAP`), 22426 (`AT+MQTTPUBSET`), 31971 (`AT+MQTTUSERCFG`), 35352 (`AT+MQTTCONN`) |
| Is Wi-Fi/MQTT OTA used for PetPad? | Not covered here; see the Wi-Fi/MQTT document. | n/a |
| Is the module an RCSP/JieLi part? | The AT interface says no: JieLi chips speak RCSP, not `AT+CWJAP`. The module is Wi-Fi + BLE combo running AT firmware (ESP-style) `[INFERENCE]`. | Section 3 command set |

---

## 6. SK-PetBed (sibling) differences

`PetBedInfo` (`A:device/PetBed.dart`, class id 6127) is a copy of PetPad's BLE class. Compared line by line:

| Aspect | PetPad | PetBed |
|---|---|---|
| Name prefix | `SK-PetPad` | `SK-PetBed` |
| Service / char | `ffc0` / `ffc3` | same (same `BleUuids` object) |
| Auth, bonding, MTU | none | none |
| AT commands and timeouts | section 3 | **identical** strings, parameters and timeouts (`provisionWifi @0xe48b14`, `_runProvisionFlow @0xe48c30`, `configDeviceWifi @0xe49494`, `getDeviceMacAddress @0xe4937c`, `configMqttUser @0xe491f4`, `connectMqtt @0xe490dc`, `subscribeTopic @0xe48f20`, `setPublishTopic @0xe48d84`) |
| Response matcher | `@0x686104` | `parseCharacteristicValue @0x684d98` (same tokens) |
| Step enum | `_CoopDoorProvisionStep` (`none, wifi, mac, mqttConfig, mqttConnect, mqttSubscribe, mqttPubSet`) | own `_PetBedProvisionStep` with the same seven values |
| Text only | "PetPad ...", "PetPadInfo Wi-Fi provisioning succeeded." | "PetBed ...", "PetBedInfo Wi-Fi provisioning succeeded." |
| Topics | `device/SK-PetPad-01<mac>/command` and `/status` (as built, see section 3) | same helpers, so `device/SK-PetBed-01<mac>/...` for a PetBed named `SK-PetBed-01` |
| MQTT control class | `PetPadDevice`: 4 control methods + time sync | `PetBedDevice`: adds `fastHeatControl`, `sleepModeControl`, `startPauseControl`, `temperatureUnitSwitching`, `queryBaseData` |

So at the BLE level the two products are indistinguishable except for the name; every functional difference is on MQTT.

---

## 7. Provisioning as a recipe (what a client would have to do; not executed)

This is documentation of the app's own sequence. Running it against the real mat would **overwrite its Wi-Fi and cloud settings**, so it needs the owner's explicit go-ahead.

1. Connect to the mat by address. No bonding.
2. Discover services; locate `ffc0` / `ffc3`. Request a large MTU (the app relies on 512 from flutter_blue_plus).
3. Enable notifications on `ffc3` (CCCD).
4. Send step 1 to step 6 from section 3 in order, each as one "write without response" of the full ASCII line, waiting for the matching reply (section 4) or the step's timeout before the next.
5. Disconnect. Control continues via MQTT.

---

## 8. Not PetPad, but easy to confuse: the `HS+` text protocol and `HS+AUTH=HS12`

Many Syncker garments use short `HS+...` commands over a different service (`18f0`; characteristics `2af1` write, `2af0` notify; `BleUuids@db71f1`). Included here only so nobody mistakes them for PetPad commands.

| Command text | Used by | Evidence file |
|---|---|---|
| `HS+AUTH=HS12` | **Socks only** (class id 6145). Sent with write-with-response to the write char; up to 2 tries, 150 ms apart (`_sendAuthData @0x6b17ac`); a 2 s timeout (`_authenticateDevice @0x6b1548`); then re-sent every 2 s for 60 s (`_startSendingAuthDataPeriodically @0x6b15d8`). Hex: `48 53 2b 41 55 54 48 3d 48 53 31 32`. | `A:blePlus/DeviceManager.dart` |
| `HS+PWR=`, `HS+MOD1=` / `MOD2=` / `MOD3=` / `HS+MOD=`, `HS+LIGHT=`, `HS+FAST=`, `HS+TIME=`, `HS+TEMP=`, `HS+BAT=`, `HS+START=`, `HS+UNIT=`, `HS+INQ` | Hoodie, jacket, vest, socks, lunch box (never PetPad/PetBed) | `A:device/ElectricSocksInfo.dart`, `HeatingHoodie.dart`, `HeatingJacket.dart`, `HeatingVest.dart`, `HeatingLunchBox.dart`; `A:deviceConfig/onDeviceConnectedSuccess.dart` |

Whether the PetPad module would answer or forward any `HS+` text is unknown (open question 3).

---

## 9. What this means for local control (inference, nothing tested)

- The mat is a cloud-MQTT device. The BLE service exists so the phone can tell the module "join this Wi-Fi, use this MQTT broker, listen here, publish there".
- **The BLE side has no authentication for PetPad.** Anyone in radio range could send `AT+CWJAP`/`AT+MQTTCONN` lines to a mat that is advertising and connectable. That is also why Home Assistant or an ESPHome proxy could do the same job as the app.
- The `AT+MQTTUSERCFG`/`AT+MQTTCONN` lines take the broker address and credentials as parameters. Nothing in the app pins them except the constants. If the module accepts a different broker, sending step 3-6 with a **local** Mosquitto host would redirect the mat's MQTT traffic into the home network, and all control would be the MQTT payloads from the other document. `[INFERENCE]`, depends on firmware behaviour and on whether the settings persist across power cycles.
- Reversibility: re-running the app's normal provisioning (with the original broker constants above) should restore the cloud route `[INFERENCE]`.
- If a read-only BLE connection shows that `ffc3` also forwards non-AT bytes to the heater controller, a direct BLE route may exist. The app contains no evidence for that. It is open question 3.

---

## 10. Open questions one read-only connection could settle

A "read-only" connection here means: connect, discover services, read characteristic properties and descriptors, enable notifications, write nothing.

| # | Question | How |
|---|---|---|
| 1 | Do the last two advertisement bytes `02 10` ever change (power, Wi-Fi state, mode)? | **No connection needed.** Log the raw advertisement from the existing proxy while the mat is heating, idle, offline from Wi-Fi. |
| 2 | Which properties does `ffc3` expose (read / write / write-without-response / notify / indicate)? Are there other services (Device Information `180A`, battery, vendor services) besides `ffc0`? | Service and characteristic dump; Device Information (`2A26` firmware revision, `2A24` model, `2A28` software) can be read without writing. |
| 3 | Does the module forward unknown bytes to the heater controller? What does it reply to `AT` / `AT+GMR` / `HS+INQ`? | Requires a write. A single harmless `AT\r\n` or `AT+GMR\r\n` would also reveal the module firmware and AT version, but it is still a write to the real mat, so it needs the owner's OK. |
| 4 | Is `+CIPSTAMAC` the same as the BLE address `00:00:5E:00:53:16`, or offset from it (for ESP32 parts the BLE MAC is usually the Wi-Fi MAC + 2)? Also: is the real topic the glued form `device/SK-PetPad-01<mac>/command` (section 3) or a plain `device/<mac>/command`? Both decide the MQTT topic the mat uses. | Needs one `AT+CIPSTAMAC?` query (a write); better, no write at all: read the `mqttTopic` / `serialNumber` the app saved for this mat (cloud API reply, or a broker log), or watch the broker. |
| 5 | What MTU does the module negotiate? | Connect and read the negotiated MTU. |
| 6 | Is the mat connectable and advertising while it is on Wi-Fi and online, or only in setup mode? Can a second central connect while the phone app is connected? | Observe advertising flags / connectable state over time and try a second connection. |
| 7 | Do the module's MQTT settings survive a power cycle, and can the broker be changed to a local one? | Only testable by doing it (see section 9); needs approval. |

---

## 11. Evidence index (functions used above)

| Area | Function @address | File (`A:`) |
|---|---|---|
| Scan filter | `DeviceFilter.isTarget @0x6b8050` | `blePlus/DeviceFilter.dart` |
| Scan loop | `_handleScanResult @0x68273c`, `startScan @0x8e0eb4`, `_startPeriodicScan @0x6809a0` | `blePlus/DeviceScanner.dart` |
| Product list / types | `isOurProduct @0x6b7e5c`, `getDeviceType @0x6b7a60`, type map `@0x6b5774` | `deviceConfig/deviceTypeConfig.dart` |
| UUID map | `BleUuids` object `db70f1`; `writeServiceUuid @0x6b1c00` | `pp.txt` line 20305; `deviceConfig/deviceServiceConfig.dart` |
| Connection | `connect @0x6830d4`, `_connectDevice @0x6b4878`, `_discoverServices @0x6b3648`, `_findWriteCharacteristic @0x6b1918`, `_subscribeToCharacteristics @0x683554`, `_handleCharacteristicValue @0x6845a8`, `writingData @0x6640a4` | `blePlus/DeviceManager.dart` |
| PetPad BLE class | `fromScanResult @0x6b8770`, ctor `@0x6b87fc`, `parseCharacteristicValue @0x686104`, `provisionWifi @0xe495f8`, `_runProvisionFlow @0xe49714`, `configDeviceWifi @0xe49f78`, `getDeviceMacAddress @0xe49e60`, `configMqttUser @0xe49cd8`, `connectMqtt @0xe49bc0`, `subscribeTopic @0xe49a04`, `setPublishTopic @0xe49868`, `mqttTopic @0xe47d18` | `device/PetHeatingPadInfo.dart` |
| Shared helpers | `_write @0xe481c4`, `_buildTopic @0xe47e54`, `_buildStatusTopic @0xe48214`, `_buildClientId @0xe486f0`, `_complete @0x68560c` | `device/CoopDoor.dart` (shared code) |
| Text decode | `hexIntListToString @0x64b79c` | `device/ElectricSocksInfo.dart` |
| After-connect map | `onDeviceConnectedSuccessMap @0x6b5ab4` | `deviceConfig/onDeviceConnectedSuccess.dart` |
| Provisioning UI | `@0xcd86f8` (calls `Api.updateDevice`) | `pages/wifiNetworking/wifi_networking_controller.dart` |
| OTA gate | list `@0xbd1524`, `canStartOta @0x87a804` | `pages/user/firmwareUpgrade/firmware_upgrade_controller.dart` |
| Control screen | PetPad: `petHeatingPad_controller.dart` | `pages/home/device/petHeatingPad/` |
| MQTT classes (other doc) | `PetPadDevice` (class id 6017), `PetBedDevice` (class id 6018) | `wifiDevice/PetPadInfo.dart`, `wifiDevice/PetBedInfo.dart` |
