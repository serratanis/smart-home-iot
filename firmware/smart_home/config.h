#pragma once
// Bağladığımız fiziksel pinler (ESP32-WROOM-32, 30 pin)
constexpr int PIN_DHT = 4, PIN_SDA = 21, PIN_SCL = 22;
constexpr int PIN_LDR_SALON = 34, PIN_LDR_BED = 35, PIN_LDR_GARDEN = 32, PIN_MQ = 33;
constexpr int PIN_PIR = 16, PIN_SOUND = 17, PIN_TOUCH = 15;
constexpr int PIN_TRIG = 27, PIN_ECHO = 14;
constexpr int PIN_DOOR = 25, PIN_CURTAIN = 26, PIN_FAN = 5, PIN_LED = 2;
constexpr int PIN_SD_CS=13, PIN_SD_CLK=18, PIN_SD_MISO=19, PIN_SD_MOSI=23;
// İlk yüklemede mekanizmayı ayır, değerleri teker teker doğrula.
constexpr bool ENABLE_DOOR = false;
constexpr bool ENABLE_CURTAIN = false;
constexpr bool ENABLE_FAN = false;
constexpr bool ENABLE_LED = true;
// Servo kolları takılmadan ölçülecek örnek açılar, mekanik sınırlara göre ayarla.
constexpr int DOOR_CLOSED = 25, DOOR_OPEN = 95;
constexpr int CURTAIN_CLOSED = 25, CURTAIN_OPEN = 100;
// MQ-2 sayıları ppm değil, deney amaçlı ADC yüzdesi. Kalibrasyon gereklidir.
constexpr int GAS_THRESHOLD = 70, GAS_CLEAR = 60;
constexpr unsigned long MQ_WARMUP_MS = 120000;
constexpr int LIGHT_ON = 30, LIGHT_OFF = 40;
constexpr int CURTAIN_OPEN_LIGHT = 45, CURTAIN_CLOSE_LIGHT = 30;
constexpr bool SOUND_ACTIVE_HIGH = true, TOUCH_ACTIVE_HIGH = true;
