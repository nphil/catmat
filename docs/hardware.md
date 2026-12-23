# Hardware inventory (DiroPet PL45-45, controller "SK-PetPad-01")

Updated 2026-12-23. Source of each fact in brackets. Nothing here required opening the case.

## Label (inline controller, back)
"HEATED PAD SWITCH, SK-PetPad-01, Input AC 110V–240V 50/60Hz, Power 30–150W", CE, FCC logo (no FCC ID printed),
Class II (double insulated) mark, WEEE, "Made in China". Two screws visible at the cable end. [photo]

No FCC filing found under Paile, DiroPet, Syncker, Xuntu or PetPad (fccid.io, 2026-12-16). A radio module inside may
carry its own FCC ID.

## Chips
| Part | What we know | Evidence |
|---|---|---|
| Wi-Fi + Bluetooth | **One Espressif ESP32-C2** (ESP8684 family). Wi-Fi STA MAC `00:00:5e:00:53:14`, BLE `00:00:5e:00:53:16` (ESP32 MAC numbering: base, base+2). Vendor ESP-AT build `Bin version:1.0.2(esp32c2)`, IDF `v5.3.2-dirty`, compiled 2026-09-11. Free heap 16,440 B (min 11,696 B). Chip temperature 19 °C. RF power setting 80 (= 20 dBm Wi-Fi). | `AT+GMR`, `AT+BLEADDR?`, `AT+CIPSTAMAC?`, `AT+SYSRAM?`, `AT+SYSTEMP?`, `AT+RFPOWER?` over BLE |
| Heater controller | [INFERENCE] Separate MCU for display, buttons, sensor and heater switching. [What it does by itself](wifi-cloud.md#what-the-mat-does-by-itself), power cut included, was measured from outside. The radio reports **9600 baud, 8N1, no flow control**. The `55AA…CC` / `AA55…BB` frames were observed on MQTT, not on the UART. MCU part, pin assignments and wire protocol are unknown. | `AT+UART_CUR?` / `AT+UART_DEF?`; frames in `wifi-cloud.md` |
| Temperature sensor, heater switch (triac/relay), power supply, display | Unknown | needs board photos |

## ESP32-C2 AT firmware surface (vendor build)
- Present (first 22 of `AT+CMD?`; replies truncate over BLE): `AT AT+RST AT+GMR AT+CMD AT+GSLP ATE
  AT+RESTORE AT+UART_CUR AT+UART_DEF AT+SLEEP AT+SYSRAM AT+SYSLOG AT+SYSSTORE AT+SYSTEMP AT+SYSTIMESTAMP AT+RFPOWER
  AT+SLEEPWKCFG AT+CWINIT AT+CWMODE AT+CWSTATE AT+CWJAP AT+CWQAP`; also answering: `AT+CIPSTAMAC`, `AT+CIPSTA`,
  `AT+CWRECONNCFG` (`60,0` as shipped: a Wi-Fi retry every 60 s; CatMat sets `5,0`), `AT+MQTTUSERCFG`, `AT+MQTTCONNCFG`, `AT+MQTTCONN`, `AT+MQTTSUB`, `AT+MQTTUNSUB`,
  `AT+BLEINIT` (`1`), `AT+BLENAME` (`SK-PetPad-01`), `AT+BLEADDR`, `AT+BLEADVPARAM`
  (`32,32,0,0,7,0,0,"00:00:00:00:00:00",1,1`), and the vendor `AT+MQTTPUBSET` (set-only; `AT+MQTTPUBSET?` returns
  `ERROR`).
- Returned `ERROR` to the tested query/test forms (`?` / `=?`). **Not proof of absence:** a set-only command can give the same reply.
  - **OTA / updates:** `AT+CIUPDATE`, `AT+CIPFWVER`, `AT+USEROTA`, `AT+OTA`, `AT+OTASTART`, `AT+UPGRADE`, `AT+FOTA`,
    `AT+DFU`, `AT+DOWNLOAD`, `AT+SYSROLLBACK`. Direct Android queries also returned `ERROR` for `AT+BLEOTA?`,
    `AT+BLEOTANAME?` and `AT+USERDOCS?`.
  - **Flash / filesystem / registers / GPIO:** `AT+SYSFLASH`, `AT+SYSMFG`, `AT+SYSMSG`, `AT+SYSREG`, `AT+FS`.
    `AT+CMD?` goes from `#16 AT+SLEEPWKCFG` to `#17 AT+CWINIT`. No full firmware backup method was identified.
  - **TCP/IP, HTTP, WebSocket, SoftAP, provisioning:** `AT+CIFSR`, `AT+CIPMUX`, `AT+CIPSTART`, `AT+CIPMODE`,
    `AT+CIPSERVER`, `AT+CIPSTATE`, `AT+CIPDNS`, `AT+CIPSNTPCFG/TIME`, `AT+CWSAP`, `AT+CWHOSTNAME`, `AT+CWCOUNTRY`,
    `AT+CWLAPOPT`, `AT+CWSTARTSMART`, `AT+HTTPCLIENT`, `AT+HTTPCGET`, `AT+HTTPGETSIZE`, `AT+HTTPURLCFG`, `AT+WSOPEN`,
    `AT+WEBSERVER`, `AT+BLUFI`.
  - **MQTT / BLE extras:** `AT+MQTTLONGCLIENTID`, `AT+MQTTALPN`, `AT+MQTTPUB=?`, `AT+BLEGATTSSRV`, `AT+BLEGATTSCHAR`,
    `AT+BLECONN`, `AT+BLECFGMTU`, `AT+BLESPPCFG`, `AT+BLEADVDATA`, `AT+BLESECPARAM`, `AT+HELP`.
- State: `AT+SYSSTORE:1` (settings persist), `AT+SYSLOG:0`, `AT+SLEEP:0`, `AT+CWMODE:1` (station), `MQTTCONNCFG`
  keepalive 120 s, clean session. `AT+CIPSTA?` reports 0.0.0.0 although the mat has an address (vendor-build quirk).
- Network & BLE surface (verified 2026-12-16):
  - **Wi-Fi:** no listener found on the tested TCP ports (22, 23, 53, 80, 443, 1883, 3232, 4001, 4002, 5000, 6053,
    6668, 8000, 8080, 8266, 8888, 9000, 9999).
  - **BLE:** raw advertisement `02 01 06 03 03 c0 ff 02 0a 09 09 ff 16 53 00 5e 00 00 02 10` advertises only service
    `0xFFC0`; characteristic `0xFFC3` has `read`, `write-without-response`, `notify` (CCCD handle 22).
    [Connected GATT discovery](ble-protocol.md#21-table-of-uuids) found only GAP, GATT and `FFC0`. No active OTA service.

## Security notes
- The BLE AT interface has **no authentication**: anyone in Bluetooth range can read the stored MQTT login
  (`AT+MQTTUSERCFG?` returns username and password in plain text) and can re-provision Wi-Fi/MQTT. Our broker is
  LAN-only, so the login alone gives no internet-side access. The Wi-Fi password is not readable (`AT+CWJAP?` returns
  no password in ESP-AT).

## Firmware dumps & ESPHome feasibility
**No verified closed-case installer, backup or independent recovery path for stock `1.0.2`.** This is not a finding that all OTA code was compiled out.

- **App:** Syncker 1.4.1's local-file updater requires a JieLi service absent from this mat. No PetPad firmware download or export was found in the app, or stock image in its APK or the tablet's Syncker firmware-file search. See [app analysis](wifi-cloud.md#4-firmware-update-path).
- **Bluetooth:** the [ESP-AT BLE updater](https://docs.espressif.com/projects/esp-at/en/latest/esp32c2/Compile_and_Develop/How_to_implement_BLE_OTA_update.html) is optional. Its `8018` service is absent in normal mode and neither documented status query succeeded. No update mode was started.
- **Wi-Fi:** in upstream ESP-AT, [CIUPDATE](https://github.com/espressif/esp-at/blob/release/v4.1.0.0/components/at/src/at_ota_cmd.c) has a local status query, whereas `CIPFWVER?` depends on a server. The mat is internet-blocked. No listener on the ports tested says nothing about an outbound downloader.
- **Web updater:** the standard [WEBSERVER handler](https://github.com/espressif/esp-at/blob/release/v4.1.0.0/components/at/src/at_web_server_cmd.c) accepts the **off** operation even when no server is running. The mat returned `ERROR` (23 bytes) for `AT+WEBSERVER=0`. No server was enabled. This is stronger negative evidence than a failed `?` because the upstream command has no query handler.
- **URL updater:** upstream [USEROTA](https://github.com/espressif/esp-at/blob/release/v4.1.0.0/components/at/src/at_user_cmd.c) also has no query handler, but it registers together with `USERRAM` and `USERDOCS`. Both companion queries returned `ERROR` on the mat. `AT+GMR` succeeded immediately before and after the combined `USERRAM?` / web-off check. No URL or update request was sent.
- **Interpretation:** the above registration and web-off behavior match ESP-AT release branches 4.0, 4.1, 4.2 and master reviewed 2026-12-16. [INFERENCE] The standard handlers are unlikely to be available as shipped. This does not exclude a modified vendor implementation.
- **Command list:** two direct Android reads (MTU 247) each received 602 bytes in 22 notifications, commands 0–20 and no final `OK`. With high priority requested the last notification arrived after 94 ms. [Both notification channels and readable values](ble-protocol.md#21-table-of-uuids) yielded no additional entries. Earlier proxy captures also ended early. The [documented command](https://docs.espressif.com/projects/esp-at/en/latest/esp32c2/AT_Command_Set/Basic_AT_Commands.html#cmd-cmd) has no continuation parameter.
- **Error codes:** [ESP-AT SYSLOG](https://docs.espressif.com/projects/esp-at/en/latest/esp32c2/AT_Command_Set/Basic_AT_Commands.html#cmd-syslog) defines different errors for unsupported commands and wrong operations. With `SYSLOG:1` confirmed, neither the negative control nor the known set-only `MQTTPUBSET?` produced a distinguishable standard `ERR CODE:` on `FFC3`. The diagnostic stopped at the controls and `SYSLOG:0` was restored and verified. Do not repeat these checks without new evidence.

[ESPHome supports ESP32-C2](https://esphome.io/components/esp32/), but chip support does not provide the first install. Before considering a write, require a verified matching stock image and closed-case recovery procedure, confirmation that owner-built images are accepted, the flash size and partition map, and verified heater interface and safe startup behavior. [ESP-IDF 5.3.2 rollback](https://docs.espressif.com/projects/esp-idf/en/v5.3.2/esp32c2/api-reference/system/ota.html#app-rollback) is optional; neither rollback nor two usable app slots have been verified. Wi-Fi re-provisioning cannot recover an unbootable radio. Keep the controller sealed and stock. Never test a speculative image on the heater.
