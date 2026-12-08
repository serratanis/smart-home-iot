
#include <Arduino.h>

void setup() {
    Serial.begin(115200);

    Serial.println();
    Serial.println("================================");
    Serial.println("       SMART HOME IoT");
    Serial.println("================================");
    Serial.println("ESP32 sistem baslatiliyor...");
    Serial.println("Firmware Version: 0.1.0");
    Serial.println("System Ready!");
}

void loop() {
    static unsigned long lastUpdate = 0;

    if (millis() - lastUpdate >= 2000) {
        lastUpdate = millis();
        Serial.println("[INFO] System running...");
    }
}
