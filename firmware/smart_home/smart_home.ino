#include <Arduino.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <Wire.h>
#include <SPI.h>
#include <SD.h>
#include <DHT.h>
#include <Adafruit_BMP280.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <ESP32Servo.h>
#include <U8g2lib.h>
#include <ArduinoJson.h>
#include "config.h"
#if __has_include("secrets.h")
#include "secrets.h"
#else
#include "secrets.example.h"
#endif

DHT dht(PIN_DHT,DHT11);
Adafruit_BMP280 bmp;
Adafruit_MPU6050 mpu;
// 1.3" I2C ekranların çoğu SH1106; SSD1306 ise kurucu satırını değiştir.
U8G2_SH1106_128X64_NONAME_F_HW_I2C oled(U8G2_R0,U8X8_PIN_NONE);
Servo doorServo,curtainServo;
struct Sample{
 float temp=NAN, humidity=NAN, outside=NAN, pressure=NAN, distance=NAN;
 int salon=0, bedroom=0, garden=0, gas=0;
 bool motion=false,sound=false,touch=false,vibration=false,gasAlarm=false,gasValid=false;
} sample;
struct Output { const char* id; bool enabled; bool on; bool automatic; };
Output fan={"fan",ENABLE_FAN,false,true};
Output door={"door",ENABLE_DOOR,false,false};
Output curtain={"curtain",ENABLE_CURTAIN,false,true};
Output light={"light",ENABLE_LED,false,true};
Output* devices[]={&fan,&door,&curtain,&light};
bool bmpReady=false,mpuReady=false,oledReady=false,sdReady=false,dhtReady=false;
bool lastTouch=false; float lastAx=NAN,lastAy=NAN,lastAz=NAN;
unsigned long lastSense=0,lastFast=0,lastPost=0,lastSD=0,lastGoodServer=0,lastWifiAttempt=0;
unsigned long bootAt=0; int serverSession=-1;
bool engineEnabled=true, overrideFan=false, overrideLight=false, overrideCurtain=false;
bool targetFan=false,targetLight=false,targetCurtain=false;
float fanOnTemp=28,fanOffTemp=26;int lightThreshold=25,gasThreshold=GAS_THRESHOLD;
int pct(int pin){return constrain((int)round(analogRead(pin)*100.0/4095.0),0,100);}
bool i2cPresent(uint8_t addr){Wire.beginTransmission(addr);return Wire.endTransmission()==0;}
void setOut(Output &o,bool value){
 if(!o.enabled||o.on==value)return;
 o.on=value;
 if(&o==&fan)digitalWrite(PIN_FAN,value?HIGH:LOW);
 if(&o==&light)digitalWrite(PIN_LED,value?HIGH:LOW);
 if(&o==&door)doorServo.write(value?DOOR_OPEN:DOOR_CLOSED);
 if(&o==&curtain)curtainServo.write(value?CURTAIN_OPEN:CURTAIN_CLOSED);
}
void resetRemote(){
 fan.automatic=true;curtain.automatic=true;light.automatic=true;door.automatic=false;
 engineEnabled=true;overrideFan=overrideLight=overrideCurtain=false;
 fanOnTemp=28;fanOffTemp=26;lightThreshold=25;gasThreshold=GAS_THRESHOLD;
 setOut(door,false);
}
void senseFast(){
 sample.motion=digitalRead(PIN_PIR)==HIGH;
 sample.sound=digitalRead(PIN_SOUND)==(SOUND_ACTIVE_HIGH?HIGH:LOW);
 sample.touch=digitalRead(PIN_TOUCH)==(TOUCH_ACTIVE_HIGH?HIGH:LOW);
 if(sample.touch&&!lastTouch&&light.enabled){light.automatic=false;setOut(light,!light.on);}
 lastTouch=sample.touch;
 if(mpuReady){
  sensors_event_t a,g,t;mpu.getEvent(&a,&g,&t);
  float dx=a.acceleration.x-lastAx,dy=a.acceleration.y-lastAy,dz=a.acceleration.z-lastAz;
  sample.vibration=isfinite(lastAx)&&sqrtf(dx*dx+dy*dy+dz*dz)>2.5f;
  lastAx=a.acceleration.x;lastAy=a.acceleration.y;lastAz=a.acceleration.z;
 }
}
void senseSlow(){
 float t=dht.readTemperature(),h=dht.readHumidity();dhtReady=isfinite(t)&&isfinite(h);sample.temp=dhtReady?t:NAN;sample.humidity=dhtReady?h:NAN;
 if(bmpReady){
  sample.outside=bmp.readTemperature();sample.pressure=bmp.readPressure()/100.0f;
  if(!isfinite(sample.outside)||!isfinite(sample.pressure)||sample.pressure<250||sample.pressure>1200){sample.outside=NAN;sample.pressure=NAN;}
 }
 sample.salon=pct(PIN_LDR_SALON);sample.bedroom=pct(PIN_LDR_BED);sample.garden=pct(PIN_LDR_GARDEN);sample.gas=pct(PIN_MQ);
 sample.gasValid=millis()-bootAt>=MQ_WARMUP_MS;
 if(sample.gasValid){
  if(sample.gas>=gasThreshold)sample.gasAlarm=true;
  else if(sample.gas<=max(0,gasThreshold-10))sample.gasAlarm=false;
 }
 digitalWrite(PIN_TRIG,LOW);delayMicroseconds(3);digitalWrite(PIN_TRIG,HIGH);delayMicroseconds(10);digitalWrite(PIN_TRIG,LOW);
 unsigned long us=pulseIn(PIN_ECHO,HIGH,25000);sample.distance=us?us*0.0343f/2.0f:NAN;
 if(sample.distance>400||sample.distance<2)sample.distance=NAN;
}
void automate(){
 if(engineEnabled){
  if(fan.automatic){
   if(overrideFan)setOut(fan,targetFan);
   else if(isfinite(sample.temp)&&sample.temp>=fanOnTemp)setOut(fan,true);
   else if(isfinite(sample.temp)&&sample.temp<=fanOffTemp)setOut(fan,false);
  }
  if(curtain.automatic){
   if(overrideCurtain)setOut(curtain,targetCurtain);
   else if(sample.bedroom>CURTAIN_OPEN_LIGHT)setOut(curtain,true);
   else if(sample.bedroom<CURTAIN_CLOSE_LIGHT)setOut(curtain,false);
  }
  if(light.automatic){
   if(overrideLight)setOut(light,targetLight);
   else if(sample.salon<lightThreshold)setOut(light,true);
   else if(sample.salon>=lightThreshold+5)setOut(light,false);
  }
 }
 // Gas warning has priority over manual control and user rules.
 if(sample.gasAlarm)setOut(fan,true);
}
void jsonFloat(JsonObject o,const char* key,float n){if(isfinite(n))o[key]=n;else o[key]=nullptr;}
void buildPacket(JsonDocument &doc){
 doc["firmware"]="2.0.0-maket";JsonObject s=doc["sensors"].to<JsonObject>();
 jsonFloat(s,"temperature",sample.temp);jsonFloat(s,"humidity",sample.humidity);jsonFloat(s,"outdoorTemperature",sample.outside);jsonFloat(s,"pressure",sample.pressure);
 s["salonLight"]=sample.salon;s["bedroomLight"]=sample.bedroom;s["gardenLight"]=sample.garden;s["gasLevel"]=sample.gas;
 if(sample.gasValid)s["gasDetected"]=sample.gasAlarm;else s["gasDetected"]=nullptr;
 s["motion"]=sample.motion;s["sound"]=sample.sound;s["touch"]=sample.touch;
 if(mpuReady)s["vibration"]=sample.vibration;else s["vibration"]=nullptr;jsonFloat(s,"distance",sample.distance);
 s["sdReady"]=sdReady;s["oledReady"]=oledReady;s["dhtReady"]=dhtReady;s["bmpReady"]=bmpReady;s["mpuReady"]=mpuReady;
 JsonObject out=doc["outputs"].to<JsonObject>(),modes=doc["modes"].to<JsonObject>();
 for(Output* o:devices){if(o->enabled)out[o->id]=o->on;else out[o->id]=nullptr;modes[o->id]=o->automatic?"auto":"manual";}
}
void handleCommands(JsonDocument &reply){
 int session=reply["session"]|-1;
 if(serverSession!=-1&&session!=serverSession)resetRemote();serverSession=session;
 JsonObject cfg=reply["config"].as<JsonObject>();
 if(!cfg.isNull()){
  engineEnabled=cfg["automationEnabled"]|true;
  float on=cfg["fanOnTemperature"]|28.0f,off=cfg["fanOffTemperature"]|26.0f;
  if(on>=18&&on<=35&&off>=18&&off<on){fanOnTemp=on;fanOffTemp=off;}
  lightThreshold=constrain((int)(cfg["lightThreshold"]|25),5,90);
  gasThreshold=constrain((int)(cfg["gasThreshold"]|GAS_THRESHOLD),5,95);
 }
 JsonObject targets=reply["autoTargets"].as<JsonObject>();
 overrideFan=targets["fan"].is<bool>();targetFan=targets["fan"]|false;
 overrideLight=targets["light"].is<bool>();targetLight=targets["light"]|false;
 overrideCurtain=targets["curtain"].is<bool>();targetCurtain=targets["curtain"]|false;
 JsonObject cmds=reply["commands"].as<JsonObject>();
 for(Output* o:devices){
   if(!o->enabled||!cmds[o->id].is<JsonObject>())continue;
   JsonObject c=cmds[o->id];const char* m=c["mode"]|"manual";
   o->automatic=strcmp(m,"auto")==0&&o!=&door;
   if(c["on"].is<bool>())setOut(*o,c["on"].as<bool>()||(&fan==o&&sample.gasAlarm));
 }
}
void postTelemetry(){
 if(WiFi.status()!=WL_CONNECTED)return;
 JsonDocument doc;buildPacket(doc);String payload;serializeJson(doc,payload);
 HTTPClient http;http.setConnectTimeout(1000);http.setTimeout(1200);
 String url=String(SERVER_URL)+"/api/telemetry";
 if(!http.begin(url))return;
 http.addHeader("Content-Type","application/json");http.addHeader("Authorization",String("Bearer ")+API_KEY);
 int code=http.POST(payload);
 if(code==200){JsonDocument reply;DeserializationError err=deserializeJson(reply,http.getString());if(!err){lastGoodServer=millis();handleCommands(reply);}}
 else if(code==409){resetRemote();serverSession=-1;}
 http.end();
}
void updateOLED(){
 if(!oledReady)return;oled.clearBuffer();oled.setFont(u8g2_font_6x10_tf);
 char buf[32];oled.drawStr(0,10,"SMART HOME  |  ESP32");
 if(dhtReady)snprintf(buf,sizeof(buf),"T:%.1fC  H:%.0f%%",sample.temp,sample.humidity);else snprintf(buf,sizeof(buf),"DHT11: ---");
 oled.drawStr(0,25,buf);
 snprintf(buf,sizeof(buf),"LDR:%d%%  MQ:%d%%",sample.salon,sample.gas);oled.drawStr(0,40,buf);
 oled.drawStr(0,54,sample.gasAlarm?"MQ2 UYARI!": sample.gasValid?"MQ2: IZLEME":"MQ2: ISINIYOR");
 oled.sendBuffer();
}
void logSD(){
 if(!sdReady)return;
 JsonDocument d;buildPacket(d);d["uptime_ms"]=millis();
 File f=SD.open("/smarthome.jsonl",FILE_APPEND);
 if(!f){sdReady=false;return;}serializeJson(d,f);f.println();f.close();
}
void setup(){
 Serial.begin(115200);bootAt=millis();
 pinMode(PIN_PIR,INPUT);pinMode(PIN_SOUND,INPUT);pinMode(PIN_TOUCH,INPUT);pinMode(PIN_TRIG,OUTPUT);digitalWrite(PIN_TRIG,LOW);pinMode(PIN_ECHO,INPUT);
 if(ENABLE_FAN){pinMode(PIN_FAN,OUTPUT);digitalWrite(PIN_FAN,LOW);}
 if(ENABLE_LED){pinMode(PIN_LED,OUTPUT);digitalWrite(PIN_LED,LOW);}
 if(ENABLE_DOOR){doorServo.setPeriodHertz(50);doorServo.attach(PIN_DOOR,500,2400);doorServo.write(DOOR_CLOSED);}
 if(ENABLE_CURTAIN){curtainServo.setPeriodHertz(50);curtainServo.attach(PIN_CURTAIN,500,2400);curtainServo.write(CURTAIN_CLOSED);}
 analogReadResolution(12);Wire.begin(PIN_SDA,PIN_SCL,100000);Wire.setTimeOut(50);dht.begin();
 bmpReady=bmp.begin(0x76)||bmp.begin(0x77);
 mpuReady=mpu.begin(0x68,&Wire);
 if(i2cPresent(0x3c)||i2cPresent(0x3d)){oled.setI2CAddress((i2cPresent(0x3c)?0x3c:0x3d)*2);oled.begin();oledReady=true;}
 SPI.begin(PIN_SD_CLK,PIN_SD_MISO,PIN_SD_MOSI,PIN_SD_CS);sdReady=SD.begin(PIN_SD_CS,SPI,4000000);
 Serial.printf("I2C BMP:%d MPU:%d OLED:%d SD:%d\n",bmpReady,mpuReady,oledReady,sdReady);
 WiFi.mode(WIFI_STA);WiFi.setAutoReconnect(true);WiFi.begin(WIFI_SSID,WIFI_PASSWORD);
 senseFast();senseSlow();automate();updateOLED();
}
void loop(){
 unsigned long now=millis();
 if(now-lastFast>=100){lastFast=now;senseFast();}
 if(now-lastSense>=2500){lastSense=now;senseSlow();automate();updateOLED();Serial.printf("T:%.1f H:%.1f LDR:%d MQ:%d WiFi:%d IP:%s\n",sample.temp,sample.humidity,sample.salon,sample.gas,WiFi.status(),WiFi.localIP().toString().c_str());}
 if(now-lastPost>=2500){lastPost=now;postTelemetry();}
 if(now-lastSD>=10000){lastSD=now;logSD();}
 if(lastGoodServer&&millis()-lastGoodServer>12000){resetRemote();lastGoodServer=0;serverSession=-1;}
 if(WiFi.status()!=WL_CONNECTED&&now-lastWifiAttempt>30000){lastWifiAttempt=now;WiFi.reconnect();}
 delay(10);
}
