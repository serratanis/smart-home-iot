<div align="center">

# 🏠 SmartHome IoT

### ESP32 Based Smart Home Automation & Monitoring System

**Marmara Üniversitesi | Bilgisayar Mühendisliği**  
Mikrodenetleyiciler Dersi Projesi

![ESP32](https://img.shields.io/badge/ESP32-E7352C?style=for-the-badge&logo=espressif&logoColor=white)
![Arduino](https://img.shields.io/badge/Arduino-00979D?style=for-the-badge&logo=arduino&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)

<img src="frontend/public/maket.webp" width="520" alt="SmartHome IoT fiziksel ev maketi">

*1/25 ölçekli fiziksel akıllı ev maketi*

</div>

---

## 🎯 Proje Hakkında

SmartHome IoT, ESP32 mikrodenetleyicisi kullanılarak geliştirilen, fiziksel bir ev maketini modern bir web kontrol platformuyla birleştiren Nesnelerin İnterneti (IoT) projesidir.

Sistem; ortam koşullarının izlenmesi, akıllı aydınlatma, güvenlik, iklim kontrolü ve cihaz otomasyonu için tasarlanmıştır. Kullanıcılar bilgisayar veya mobil cihazlarından sensör verilerini takip edebilir ve desteklenen cihazları kontrol edebilir.

## ✨ Proje Özellikleri

- Canlı sensör verilerinin izlenmesi
- Wi-Fi üzerinden ESP32 haberleşmesi
- Etkileşimli kat planı ve gerçek maket görünümü
- Otomatik ve manuel aydınlatma kontrolü
- İklim kontrolü ve güvenlik modülleri
- Kapı, perde ve fan kontrol altyapısı
- Otomasyon kuralları ve senaryolar
- Geçmiş verilerin grafiklerle analizi
- SQLite veri tabanı ve CSV dışa aktarma
- Gerçek donanım ve simülasyon modları
- Mobil uyumlu, açık ve koyu temalı arayüz

## 🧩 Sistem Mimarisi

```mermaid
flowchart LR
    A[Sensörler] --> B[ESP32]
    B --> C[Aktüatörler]
    B <-->|Wi-Fi - HTTP - JSON| D[Node.js REST API]
    D <--> E[(SQLite)]
    D <--> F[React Web Platformu]
    F --> G[Bilgisayar]
    F --> H[Telefon]
```

## 🔌 Donanım Bileşenleri

| Bileşen | Görevi |
|---|---|
| ESP32-WROOM-32 | Merkezi kontrol ve kablosuz iletişim |
| DHT11 | Sıcaklık ve nem ölçümü |
| LDR x3 | Ortam aydınlık seviyesinin ölçülmesi |
| MQ-2 | Gaz algılama |
| PIR | Hareket algılama |
| MPU6050 | İvme ve titreşim algılama |
| BMP280 | Basınç ve sıcaklık ölçümü |
| HC-SR04 | Mesafe ölçümü |
| Dokunmatik sensör | Dokunma algılama |
| Ses sensörü | Ortam sesinin algılanması |
| SG90 x2 | Kapı ve perde mekanizmaları |
| LED | Salon aydınlatması |
| OLED | Yerel bilgi ekranı |
| DC fan | Havalandırma |
| MicroSD | Yerel veri kaydı |

Bağlantı ayrıntıları: [GPIO ve maket pin planı](docs/maket-pin-plani.md)

## 💻 Yazılım Teknolojileri

| Katman | Teknoloji |
|---|---|
| Gömülü yazılım | Arduino Framework, C++ |
| Frontend | React, TypeScript, Vite |
| Durum yönetimi | Zustand |
| Grafikler | Recharts |
| Backend | Node.js, REST API |
| Veri tabanı | SQLite |
| Haberleşme | Wi-Fi, HTTP, JSON, I2C, SPI |

## 📱 Kontrol Platformu

| Modül | Açıklama |
|---|---|
| Dashboard | Anlık sistem ve sensör durumu |
| Floor Plan | Etkileşimli ev planı |
| Devices | Cihaz yönetimi |
| Lighting | Akıllı aydınlatma |
| Climate | İklim kontrolü |
| Security | Güvenlik takibi |
| Automation | Otomasyon kuralları |
| Scenes | Akıllı ev senaryoları |
| Analytics | Veri analizi ve grafikler |
| Activity | Olay geçmişi |
| Settings | Sistem yapılandırması |

## 💡 Akıllı Aydınlatma

```mermaid
flowchart TD
    A[LDR ölçümü] --> B{Otomatik mod aktif mi?}
    B -->|Hayır| C[Manuel kontrol]
    B -->|Evet| D{Ortam ışık seviyesi}
    D -->|Karanlık| E[Salon LED aç]
    D -->|Aydınlık| F[Salon LED kapat]
    D -->|Eşikler arasında| G[Mevcut durumu koru]
```

## 🚀 Kurulum

### Gereksinimler

- Node.js 22.13+
- npm
- Arduino IDE
- ESP32 kartı

### Uygulamayı Başlatma

```bash
git clone --branch feature/smart-home-platform https://github.com/serratanis/smart-home-iot.git
cd smart-home-iot
bash baslat.command
```

Tarayıcı üzerinden `http://localhost:4000` adresine erişilir.

Terminalde oluşturulan erişim kodu ile giriş yapılır.

Telefon üzerinden erişim için aynı yerel Wi-Fi ağına bağlanılması yeterlidir. Bilgisayardaki sunucu açık kalmalıdır.

### ESP32 Yapılandırması

Arduino IDE üzerinden `firmware/smart_home/smart_home.ino` dosyası açılır.

Gerekli kütüphaneler:

- ArduinoJson
- ESP32Servo
- DHT Sensor Library
- Adafruit Unified Sensor
- Adafruit BMP280
- Adafruit MPU6050
- U8g2

`secrets.example.h` dosyasından `secrets.h` oluşturularak yerel ağ bilgileri yapılandırılır.

```cpp
#define WIFI_SSID "WIFI_ADIN"
#define WIFI_PASSWORD "WIFI_SIFREN"
#define SERVER_URL "http://SUNUCU_IP:4000"
#define API_KEY "ERISIM_KODUN"
```

Kişisel bağlantı bilgileri GitHub'a yüklenmez.

## 📡 REST API

| Metot | Endpoint | Açıklama |
|---|---|---|
| GET | /api/status | Anlık sistem durumu |
| POST | /api/telemetry | ESP32 sensör verileri |
| POST | /api/control | Cihaz kontrolü |
| GET | /api/history | Geçmiş ölçümler |
| POST | /api/mode | Çalışma modu |
| POST | /api/config | Sistem ayarları |

## 🧪 Test ve Doğrulama

```bash
npm test
npm run build
```

- ESP32 firmware derleme ve yükleme: doğrulandı
- Wi-Fi bağlantısı ve canlı telemetri: doğrulandı
- Sıcaklık ve nem ölçümü: doğrulandı
- LDR ölçümleri: doğrulandı
- Dokunmatik sensör: doğrulandı
- Salon LED kontrolü: doğrulandı
- React uygulamasının derlenmesi: doğrulandı

Diğer donanım bileşenlerinin bağlantı, kalibrasyon ve mekanik testleri geliştirme kapsamındadır. MQ-2 verisi deneysel ADC ölçeğindedir; sertifikalı gaz alarmı ölçümü değildir.

## 📂 Proje Yapısı

```text
smart-home-iot/
├── firmware/
│   └── smart_home/
├── frontend/
│   ├── public/
│   └── src/
├── backend/
│   └── model-server.mjs
├── docs/
├── tests/
├── web/
├── baslat.command
├── CHANGELOG.md
└── README.md
```

## 🔭 Gelecek Geliştirmeler

- Enerji tüketimi analizi
- Gelişmiş otomasyon senaryoları
- Kalan donanım bileşenlerinin kalibrasyonu
- Uzun süreli sensör veri analizi
- Gelişmiş bildirim sistemi

---

<div align="center">

### SmartHome IoT

**From a physical model to a connected smart home.**

Marmara Üniversitesi — Bilgisayar Mühendisliği

[Serra Tanış](https://github.com/serratanis)

</div>
