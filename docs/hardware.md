# Hardware inventory (DiroPet PL45-45, controller "SK-PetPad-01")

Updated 2026-12-16. Source of each fact in brackets. Nothing here required opening the case.

## Label (inline controller, back)
"HEATED PAD SWITCH, SK-PetPad-01, Input AC 110V–240V 50/60Hz, Power 30–150W", CE, FCC logo (no FCC ID printed),
Class II (double insulated) mark, WEEE, "Made in China". Two screws visible at the cable end. [photo, Nitin]

No FCC filing found under Paile, DiroPet, Syncker, Xuntu or PetPad (fccid.io, 2026-12-16). A radio module inside may
carry its own FCC ID.

## Chips
| Part | What we know | Evidence |
|---|---|---|
| Wi-Fi + Bluetooth | **One Espressif ESP32-C2** (ESP8684 family). Wi-Fi STA MAC `b8:7b:4d:b8:2c:14`, BLE `b8:7b:4d:b8:2c:16` (ESP32 MAC numbering: base, base+2). Vendor ESP-AT build `Bin version:1.0.2(esp32c2)`, IDF `v5.3.2-dirty`, compiled 2026-09-11. Free heap 16,440 B (min 11,696 B). Chip temperature 19 °C. RF power setting 80 (= 20 dBm Wi-Fi). | `AT+GMR`, `AT+BLEADDR?`, `AT+CIPSTAMAC?`, `AT+SYSRAM?`, `AT+SYSTEMP?`, `AT+RFPOWER?` over BLE |
| Heater controller | Separate MCU (display, buttons, sensor, heater switching). Talks to the ESP32-C2 over UART at **9600 baud, 8N1, no flow control**, `55AA…CC` commands / `AA55…BB` status. Part number unknown. | `AT+UART_CUR?` / `AT+UART_DEF?`; frames in `wifi-cloud.md` |
| Temperature sensor, heater switch (triac/relay), power supply, display | Unknown | needs board photos |

## ESP32-C2 AT firmware surface (vendor build)
- Present (first 22 of `AT+CMD?`, the list is cut off at ~1 KB over BLE): `AT AT+RST AT+GMR AT+CMD AT+GSLP ATE
  AT+RESTORE AT+UART_CUR AT+UART_DEF AT+SLEEP AT+SYSRAM AT+SYSLOG AT+SYSSTORE AT+SYSTEMP AT+SYSTIMESTAMP AT+RFPOWER
  AT+SLEEPWKCFG AT+CWINIT AT+CWMODE AT+CWSTATE AT+CWJAP AT+CWQAP`; also answering: `AT+CIPSTAMAC`, `AT+CIPSTA`,
  `AT+MQTTUSERCFG`, `AT+MQTTCONNCFG`, `AT+MQTTCONN`, `AT+MQTTSUB`, `AT+MQTTUNSUB`, `AT+BLEINIT`, `AT+BLENAME`,
  `AT+BLEADDR`, and the vendor `AT+MQTTPUBSET`.
- Absent (`ERROR`): `AT+SYSFLASH`, `AT+SYSMFG`, `AT+SYSMSG`, `AT+CWHOSTNAME`, `AT+CIPSNTPCFG/TIME`, `AT+CIPDNS`,
  `AT+CIPMUX`, `AT+CWCOUNTRY`, `AT+CWLAPOPT`, `AT+MQTTLONGCLIENTID`, `AT+BLEGATTSSRV`. No time sync from the internet,
  no flash read/write commands. OTA commands were not probed (never send them).
- State: `AT+SYSSTORE:1` (settings persist), `AT+SLEEP:0`, `AT+CWMODE:1` (station), `MQTTCONNCFG` keepalive 120 s,
  clean session. `AT+CIPSTA?` reports 0.0.0.0 although the mat has 192.168.1.57 (vendor-build quirk).

## Security notes
- The BLE AT interface has **no authentication**: anyone in Bluetooth range can read the stored MQTT login
  (`AT+MQTTUSERCFG?` returns username and password in plain text) and can re-provision Wi-Fi/MQTT. Our broker is
  LAN-only, so the login alone gives no internet-side access. The Wi-Fi password is not readable (`AT+CWJAP?` returns
  no password in ESP-AT).

## Firmware dumps
None taken. The AT build exposes no flash read, so a dump needs the serial download mode of the ESP32-C2 (strap GPIO9
low at reset, UART0, `esptool read_flash`), which means opening the controller. The heater MCU dump depends on the
part and its read protection.
