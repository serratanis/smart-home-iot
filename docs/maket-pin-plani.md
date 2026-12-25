# Maket v2 — Mevcut pin bağlantı planı

| İşlev | Yer | ESP32 GPIO | Not |
|---|---|---:|---|
| DHT11 DATA | Salon | 4 | 3.3V, modül |
| OLED/BMP280/MPU6050 SDA | Salon/Bahçe/Giriş | 21 | 1. breadboard A10–E10 |
| OLED/BMP280/MPU6050 SCL | Salon/Bahçe/Giriş | 22 | 1. breadboard A15–E15 |
| Salon LDR | Salon | 34 | 3.3V, 10k bölücü |
| Yatak LDR | Yatak odası | 35 | 3.3V, 10k bölücü |
| Bahçe LDR | Bahçe | 32 | 3.3V, 10k bölücü |
| MQ-2 A0 | Mutfak | 33 | 5V besleme; 1.22k/2k gerilim bölücü |
| PIR OUT | Koridor | 16 (RX2) | 5V besleme, pin sırası doğrulanmalı |
| Ses modülü D0 | Yatak odası | 17 (TX2) | 3.3V; hassasiyet test edilir |
| Dokunmatik IO | Salon | 15 | 3.3V; strapping pini |
| HC-SR04 TRIG | Giriş | 27 | 5V sensör beslemesi |
| HC-SR04 ECHO | Giriş | 14 | Gerilim bölücü, üst kola 220Ω ekle |
| Kapı servo | Giriş | 25 | Harici 5V |
| Perde servo | Yatak odası | 26 | Harici 5V |
| L9110 INA | Mutfak | 5 | INB GND, harici 5V; strapping |
| Tek LED | Salon | 2 | Henüz bağlanmadı; 220Ω seri |
| SD SCK | Merkez | 18 | SPI |
| SD MISO | Merkez | 19 | SPI |
| SD MOSI | Merkez | 23 | SPI |
| SD CS | Merkez | 13 | SPI; modül 5V girişli olabilir |
| BMP280 CSB | Bahçe | — | 3.3V (I²C) |
| BMP280 SDO | Bahçe | — | GND (0x76) |
| MPU6050 AD0 | Giriş | — | GND (0x68) |

Bağlantı planında oda yerleşimi konuşmadaki son tercihlere göre: PIR koridor, HC-SR04 giriş, dokunmatik salon, perde yatak odası. Sensör kabloları fiziksel olarak yerleştirilirken bu dağılımı izleyebilirsin. Şu an buzzer ve bağımsız oda ışıkları bağlantısı yok, arayüz bunları fiziksel çıkış olarak göstermez. 30 pinli kartın pin etiketlerini mutlaka kontrol et.

Dikkat: ESP32 GPIO kısıtları için Espressif resmi GPIO dokümantasyonu: https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/gpio.html
