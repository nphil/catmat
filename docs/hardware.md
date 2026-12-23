# Hardware inventory (DiroPet PL45-45, controller "SK-PetPad-01")

Updated 2026-12-16. Source of each fact in brackets. Nothing here required opening the case.

## Label (inline controller, back)
"HEATED PAD SWITCH, SK-PetPad-01, Input AC 110V–240V 50/60Hz, Power 30–150W", CE, FCC logo (no FCC ID printed),
Class II (double insulated) mark, WEEE, "Made in China". Two screws visible at the cable end. [photo, nphil]

No FCC filing found under Paile, DiroPet, Syncker, Xuntu or PetPad (fccid.io, 2026-12-16). A radio module inside may
carry its own FCC ID.

## Chips
| Part | What we know | Evidence |
|---|---|---|
| Wi-Fi + Bluetooth | **One Espressif ESP32-C2** (ESP8684 family). Wi-Fi STA MAC `00:00:5e:00:53:14`, BLE `00:00:5e:00:53:16` (ESP32 MAC numbering: base, base+2). Vendor ESP-AT build `Bin version:1.0.2(esp32c2)`, IDF `v5.3.2-dirty`, compiled 2026-09-11. Free heap 16,440 B (min 11,696 B). Chip temperature 19 °C. RF power setting 80 (= 20 dBm Wi-Fi). | `AT+GMR`, `AT+BLEADDR?`, `AT+CIPSTAMAC?`, `AT+SYSRAM?`, `AT+SYSTEMP?`, `AT+RFPOWER?` over BLE |
| Heater controller | Separate MCU (display, buttons, sensor, heater switching). Talks to the ESP32-C2 over UART at **9600 baud, 8N1, no flow control**, `55AA…CC` commands / `AA55…BB` status. Part number unknown. | `AT+UART_CUR?` / `AT+UART_DEF?`; frames in `wifi-cloud.md` |
| Temperature sensor, heater switch (triac/relay), power supply, display | Unknown | needs board photos |

## ESP32-C2 AT firmware surface (vendor build)
- Present (first 22 of `AT+CMD?`, the list drops BLE notifications after ~0.5–1 KB): `AT AT+RST AT+GMR AT+CMD AT+GSLP ATE
  AT+RESTORE AT+UART_CUR AT+UART_DEF AT+SLEEP AT+SYSRAM AT+SYSLOG AT+SYSSTORE AT+SYSTEMP AT+SYSTIMESTAMP AT+RFPOWER
  AT+SLEEPWKCFG AT+CWINIT AT+CWMODE AT+CWSTATE AT+CWJAP AT+CWQAP`; also answering: `AT+CIPSTAMAC`, `AT+CIPSTA`,
  `AT+CWRECONNCFG` (`60,0`), `AT+MQTTUSERCFG`, `AT+MQTTCONNCFG`, `AT+MQTTCONN`, `AT+MQTTSUB`, `AT+MQTTUNSUB`,
  `AT+BLEINIT` (`1`), `AT+BLENAME` (`SK-PetPad-01`), `AT+BLEADDR`, `AT+BLEADVPARAM`
  (`32,32,0,0,7,0,0,"00:00:00:00:00:00",1,1`), and the vendor `AT+MQTTPUBSET` (set-only; `AT+MQTTPUBSET?` returns
  `ERROR`).
- Absent (`ERROR`, verified read-only via `?` / `=?` queries):
  - **OTA / updates:** `AT+CIUPDATE`, `AT+CIPFWVER`, `AT+USEROTA`, `AT+OTA`, `AT+OTASTART`, `AT+UPGRADE`, `AT+FOTA`,
    `AT+DFU`, `AT+DOWNLOAD`, `AT+SYSROLLBACK`. Official `esp-at` `at_ota_cmd.c` (`CONFIG_AT_OTA_SUPPORT`) registers
    query handlers for both `AT+CIUPDATE?` and `AT+CIPFWVER?`, so `ERROR` on both confirms official ESP-AT OTA is
    compiled out.
  - **Flash / filesystem / registers / GPIO:** `AT+SYSFLASH`, `AT+SYSMFG`, `AT+SYSMSG`, `AT+SYSREG`, `AT+FS`. (And
    `AT+CMD?` jumps straight from `#16 AT+SLEEPWKCFG` to `#17 AT+CWINIT`, confirming no other base flash/register/GPIO
    commands are compiled in.)
  - **TCP/IP, HTTP, WebSocket, SoftAP, provisioning:** `AT+CIFSR`, `AT+CIPMUX`, `AT+CIPSTART`, `AT+CIPMODE`,
    `AT+CIPSERVER`, `AT+CIPSTATE`, `AT+CIPDNS`, `AT+CIPSNTPCFG/TIME`, `AT+CWSAP`, `AT+CWHOSTNAME`, `AT+CWCOUNTRY`,
    `AT+CWLAPOPT`, `AT+CWSTARTSMART`, `AT+HTTPCLIENT`, `AT+HTTPCGET`, `AT+HTTPGETSIZE`, `AT+HTTPURLCFG`, `AT+WSOPEN`,
    `AT+WEBSERVER`, `AT+BLUFI`.
  - **MQTT / BLE extras:** `AT+MQTTLONGCLIENTID`, `AT+MQTTALPN`, `AT+MQTTPUB=?`, `AT+BLEGATTSSRV`, `AT+BLEGATTSCHAR`,
    `AT+BLECONN`, `AT+BLECFGMTU`, `AT+BLESPPCFG`, `AT+BLEADVDATA`, `AT+BLESECPARAM`, `AT+HELP`.
- State: `AT+SYSSTORE:1` (settings persist), `AT+SYSLOG:0`, `AT+SLEEP:0`, `AT+CWMODE:1` (station), `MQTTCONNCFG`
  keepalive 120 s, clean session. `AT+CIPSTA?` reports 0.0.0.0 although the mat has 192.168.1.20 (vendor-build quirk).
- Network & BLE surface (verified 2026-12-16):
  - **Wi-Fi (`192.168.1.20`):** no open TCP ports (checked 22, 23, 53, 80, 443, 1883, 3232, 4001, 4002, 5000, 6053,
    6668, 8000, 8080, 8266, 8888, 9000, 9999).
  - **BLE:** raw advertisement `02 01 06 03 03 c0 ff 02 0a 09 09 ff 16 53 00 5e 00 00 02 10` advertises only service
    `0xFFC0`; characteristic `0xFFC3` has `read`, `write-without-response`, `notify` (CCCD handle 22).

## Security notes
- The BLE AT interface has **no authentication**: anyone in Bluetooth range can read the stored MQTT login
  (`AT+MQTTUSERCFG?` returns username and password in plain text) and can re-provision Wi-Fi/MQTT. Our broker is
  LAN-only, so the login alone gives no internet-side access. The Wi-Fi password is not readable (`AT+CWJAP?` returns
  no password in ESP-AT).

## Firmware dumps & ESPHome feasibility
- **Wireless dump / wireless ESPHome flash: no path found.** With no OTA commands compiled into ESP-AT, no flash/FS/reg
  commands, no HTTP/TCP/WebServer/BluFi commands, no open TCP ports, and no OTA in the Syncker app, there is no
  over-the-air mechanism to read flash or replace firmware on this ESP32-C2.
- **Wired dump / ESPHome flash (requires opening the controller):** ESP32-C2 (ESP8684) is directly supported by both
  `esptool` (UART0 serial download mode: strap GPIO9 low at reset, `esptool read_flash`) and ESPHome (`variant: esp32c2`,
  check 2 MB vs 4 MB flash first), assuming Flash Encryption / Secure Boot eFuses are not burned. The heater MCU dump
  depends on the part and its read protection.
