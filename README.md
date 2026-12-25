# SmartHome IoT — Maket Kontrol Merkezi v2.1

Marmara Üniversitesi mikrodenetleyici projesi · ESP32-WROOM-32 · 1/25 ölçek.

Bu sürüm **önceki React + TypeScript arayüzünü korur:** aynı koyu/açık tema, sol menü, genel bakış, çizimli kat planı, cihazlar, aydınlatma, iklim, güvenlik, otomasyon, senaryolar, analiz, olaylar ve ayarlar. Kat planı gerçek makete göre yeniden konumlandırıldı; fotoğraf görünümü eklenmiştir. Mevcut Vite ve Recharts kaynakları `frontend/` altındadır. Yeni gerçek donanım köprüsü `backend/model-server.mjs` aynı SQLite yaklaşımıyla çalışır. Eski Express kaynakları korunmuştur ancak yeni sunucu üzerinden kullanılmaz. Eski veritabanı olduğu gibi kalır; geçmiş ve özel ayarlar otomatik taşınmaz, bu sürüm model-v2.sqlite ile başlar. Önceki basit web ekranı da kaynak olarak korunmuştur; normal açılış React panelini derleyip sunar.

## 1. Mac'te aç

Terminal'de proje klasöründeyken:

```bash
bash baslat.command
```

Node.js 22.13+ (tercihen Node 24 LTS) gereklidir. Önceki proje paketleri varsa yeniden yüklenmez. Yoksa ilk açılışta npm ci çalışır. Ardından mevcut React arayüzü derlenir. Açılan sayfa: **http://localhost:4000**.
Terminal'de yazan erişim kodunu gir. Terminal açık kalmalıdır. Durdurmak için Ctrl+C.
Port doluysa eski sunucunu durdur veya `PORT=4001 bash baslat.command` çalıştır.

## 2. iPhone'da aç

Mac ve iPhone aynı güvenilir Wi-Fi ağına bağlansın. Terminal'de yazdırılan **Telefon/ESP32** adresini Safari'de aç ve aynı erişim koduyla giriş yap.
Örneğin `http://192.168.1.20:4000` (bu yalnızca örnek IP). Safari → Paylaş → Ana Ekrana Ekle ile kısayol oluştur. Yerel HTTP üzerinden çalışır; internete açık bir uygulama veya çevrimdışı PWA değildir ve Mac'teki sunucu çalışmalıdır. Kampüs/yurt Wi-Fi istemci izolasyonu varsa aynı kişisel erişim noktasını veya başka bir güvenilir yerel ağı kullan. Mac güvenlik duvarı gelen Node bağlantısını engelliyorsa yalnızca bu güvenilir yerel ağ için izin ver. İnternete port yönlendirmesi yapma.

## 3. Uygulamanın kullanımı

- Kat Planı sayfasında eski çizimli görünüm veya gerçek maket fotoğrafı arasında geçiş yap; sekiz bölüme dokun.
- Cihazlar bölümünde çıkışları, Kat Planı ve Genel Bakış sayfalarında sensörleri gör.
- Simülasyon açıkken gaz, karanlık, hareket, ses, titreşim ve dokunma senaryoları ile arayüzü dene.
- Gerçek cihaza geç düğmesiyle ESP32 verisini bekle. Cihaz çevrimdışı olduğunda sahte ölçüm gösterilmez, uzaktan komut kabul edilmez.
- Analiz: zaman serisi grafiği, SQLite geçmişi ve CSV indirme. Simülasyon ve gerçek veri kaynakları ayrıdır.
- Olaylar: uyarılar, kontrol komutları ve bağlantı olayları.
- Ayarlar: sistem durumu, koyu/açık tema, çıkış.

## 4. ESP32 yazılımını yükle (donanım hazır olunca)

Arduino IDE > Boards Manager > esp32 by Espressif Systems; kart: ESP32 Dev Module.
Library Manager'dan:
- DHT sensor library (Adafruit)
- Adafruit Unified Sensor
- Adafruit BMP280 Library
- Adafruit MPU6050
- U8g2
- ESP32Servo
- ArduinoJson (7.x)

`firmware/smart_home/secrets.example.h` dosyasını aynı klasörde `secrets.h` adıyla kopyala. Wi-Fi adı/şifresi, Mac'in Terminal'de yazan yerel sunucu adresi ve API_KEY (erişim kodu) alanlarını doldur. `localhost` yazma: ESP32 için Mac'in yerel adresi gerekli. secrets.h Git'e eklenmez.
Arduino IDE'de **firmware/smart_home/smart_home.ino** dosyasını aç, doğru USB seri portu seç, Verify yap ve yükle.
Arayüzü gerçek cihaz moduna geçir. Serial Monitor 115200 baud. Modül durumları ve veri akışı görünür.

**İlk yüklemede hareketli çıkışlar config.h içinde kapalıdır.** Devre güç ve voltaj kontrollerinden sonra ilgili çıkışı birer birer ENABLE_FAN / ENABLE_DOOR / ENABLE_CURTAIN / ENABLE_LED olarak true yapıp tekrar yükle. Servo kolları önce çıkarılmış olsun; montaj açılarını test et. Tek salon LED'i bağlanana kadar ENABLE_LED=false kalmalı. Kapı ve perde açık/kapalı bilgisi servo komutudur; bağımsız konum sensörü ile doğrulanmış bir fiziksel konum değildir.

## 5. Bağlantılar ve güvenlik

Bağlanan pinlerin güncel tablosu [docs/maket-pin-plani.md](docs/maket-pin-plani.md) dosyasındadır. MCP23017 gerekli değildir; gerçek kapsamda yalnızca bir bağımsız LED kullanılır. Diğer yedi ışık önceki senaryoları korumak için simülasyonda tutulur, gerçek modda çevrimdışı ve kontrol edilemez. Yazılım alarmı fiziksel buzzer olduğunu iddia etmez. Güç vermeden önce:
- 3.3V ve 5V besleme hatları ayrı, GND ortak. Adaptör polaritesini ve doğru DC jakı doğrula; motorları uygun harici 5V dağıtımı üzerinden besle, ince breadboard raylarının akım kapasitesini aşma.
- HC-SR04 Echo ve MQ-2 A0 çıkışını ESP32'ye doğrudan bağlama. Önce gerilim bölücü değerlerini doğrula. HC-SR04'ün 1k/2k bölücüsü nominal 3.33 V; güvenli marj için üst kola mevcut 220Ω seri ekleyerek 1.22k/2k yap ve çıkışı ölç. MQ-2 için mevcut 1.22k/2k bölücü var.
- PIR ve modül pin sırası kesinleşmemişse testten önce doğrulanmalı. Lehimlenmemiş I²C pinleri güvenilir çalışmayabilir; kısa devre ve temas kontrolü yap.
- GPIO2, GPIO5, GPIO15 açılış davranışını etkileyebilir; USB yükleme başarısızsa kartı enerjisiz bırakıp bağlı çevre birimlerini ayırarak dene. GPIO12'yi kullanmadık.
- MQ-2 ısı üreten eğitim modülüdür; yanıcı maket materyaline temas ettirme. Gaz yüzde göstergesi ADC ölçeği, ppm değildir. Eşik ve ön ısıtma/kalibrasyon donanım üzerinde doğrulanmalıdır; gerçek gaz güvenlik sistemi değildir. Fanı gerçek gazla test etme; uygulamanın simülasyon senaryosunu kullan.

ESP32 yerel otomasyonları ağ kesildiğinde sürdürür; uzak manuel komutlar bağlantı zaman aşımında sıfırlanır/kapatılır. SD logları JSONL biçimindedir; bilgisayardaki SQLite kayıtları ayrı tutulur.

## 6. Yazılım testleri

```bash
npm test
```

Node API entegrasyon testi: yetkilendirme, simülasyon, gaz uyarısında fan koruması, gerçek mod çevrimdışı komut engeli, ESP32 telemetri ve komut onayı, geçmiş ayrımı.
Arduino firmware gerçek karta henüz yüklenmedi/derlenmedi; ekran tipi ve sensör kartları ile fiziksel test gerekli. Bu ortamda npm paket deposu ve tarayıcı yürütücüsü kullanılamadığı için React build ve telefon üzerindeki canlı tarayıcı testi burada tamamlanamadı; baslat.command Mac üzerinde build çalıştırarak doğrular.

### React paneli geliştirme
Sunucu çalışırken ayrı Terminal ile `cd frontend && npm run dev`; Vite /api isteklerini yerel sunucuya aktarır. Normal kullanımda tek başlatma komutu yeterli.
