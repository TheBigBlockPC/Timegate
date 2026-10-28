#include "RTClib.h"
#include <LiquidCrystal_I2C.h>
#include <SPI.h>
#include <MFRC522.h>
#include <stdint.h>
#include <WiFi.h>
#include "time.h"
#include <HTTPClient.h>
#include "secrets.h"
#include <ArduinoJson.h>

#if defined(ARDUINO) && ARDUINO >= 100
#define printByte(args)  write(args);
#else
#define printByte(args)  print(args,BYTE);
#endif

#define RST_PIN D5

#define LIGHT_R D9
#define LIGHT_Y D8
#define LIGHT_G D7
#define BUZZER D6

#define NTP_INTERVAL 60000
#define SERVER_CHECK_INTERVAL 10000
#define SERVER_URL "https://192.168.61.92:3000"

#define BACKLIGHT_ON_MS 30000

// NTP server details
const char* ntpServer = "pool.ntp.org";

MFRC522 rfid(RST_PIN); // RFID
LiquidCrystal_I2C lcd(0x27,20,4);  // set the LCD address to 0x27 for a 16 chars and 2 line display
RTC_DS3231 rtc; // RTC

//symbold
uint8_t wifi[8]  = {
  0b00000,
  0b01110,
  0b10001,
  0b00100,
  0b01010,
  0b00000,
  0b00100,
  0b00000
};
uint8_t no_wifi[8]  = {
  0b00000,
  0b01101,
  0b10010,
  0b00100,
  0b01010,
  0b10000,
  0b00100,
  0b00000
};
uint8_t server[8]  = {
  0b11111,
  0b10001,
  0b11111,
  0b10001,
  0b11111,
  0b00100,
  0b11111,
  0b00000
};
uint8_t no_server[8]  = {
  0b11111,
  0b10001,
  0b11100,
  0b10001,
  0b11101,
  0b00101,
  0b11100,
  0b00001
};
uint8_t clockChar[8] = {0x0,0xe,0x15,0x17,0x11,0xe,0x0};
void set_light(int status){
  switch(status){
    case 0:
      digitalWrite(LIGHT_R,LOW);
      digitalWrite(LIGHT_Y,LOW);
      digitalWrite(LIGHT_G,LOW);
      break;
    case 1:
      digitalWrite(LIGHT_R,HIGH);
      digitalWrite(LIGHT_Y,LOW);
      digitalWrite(LIGHT_G,LOW);
      break;
    case 2:
      digitalWrite(LIGHT_R,LOW);
      digitalWrite(LIGHT_Y,HIGH);
      digitalWrite(LIGHT_G,LOW);
      break;
    case 3:
      digitalWrite(LIGHT_R,LOW);
      digitalWrite(LIGHT_Y,LOW);
      digitalWrite(LIGHT_G,HIGH);
      break;
  }
}

void setTimezone(String timezone){
  Serial.printf("  Setting Timezone to %s\n",timezone.c_str());
  setenv("TZ",timezone.c_str(),1);  //  Now adjust the TZ.  Clock settings are adjusted to show the new local time
  tzset();
}

long turnoff_backlight = 0;
bool display_on = true;
void turn_on_display(){
  turnoff_backlight = millis() + BACKLIGHT_ON_MS;
  display_on = true;
  lcd.backlight();
  lcd.display();
}

void setup() {
  Serial.begin(9600);

  pinMode(LIGHT_R,OUTPUT);
  pinMode(LIGHT_Y,OUTPUT);
  pinMode(LIGHT_G,OUTPUT);
  pinMode(BUZZER,OUTPUT);

  set_light(2);

  lcd.init(); // initialize the lcd 
  SPI.begin(); // Init SPI bus
  rfid.PCD_Init(); // Init MFRC522 
  
  // Print a message to the LCD.
  lcd.createChar(0, wifi);
  lcd.createChar(1, no_wifi);
  lcd.createChar(2, server);
  lcd.createChar(3, no_server);
  turn_on_display();
  lcd.clear();
  lcd.setCursor(0,0);
  lcd.print("Startet");
  if (! rtc.begin()) {
    lcd.clear();
    lcd.setCursor(0,0);
    lcd.print("Hardware Fehler:");
    lcd.setCursor(0,1);
    lcd.print("RTC nicht gefunden");
    set_light(1);
    while (1) delay(10);
  }
  
  lcd.setCursor(0,1);
  lcd.print("WLAN wird verbunden");
  WiFi.begin(ssid, password);
  lcd.clear();
  set_light(3);

  // Initialize NTP
  configTime(0,0, ntpServer);
  turnoff_backlight = millis() + 5000;
}

time_t convert_utc_tm_to_timestamp(struct tm *timeinfo) {
    time_t utc_timestamp = mktime(timeinfo);
    return utc_timestamp;
}

bool wifi_connected = false;
bool server_online=false;
unsigned long clear_text = 0xFFFFFFFFFFFFFFFF;

unsigned long getTime() {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo)) {
    //Serial.println("Failed to obtain time");
    return(0);
  }
  return convert_utc_tm_to_timestamp(&timeinfo);
}

void lz_print(int number, int digits){
  int n = 10;
  for(int i=1;i<digits;i++){
    if(number < n) lcd.print("0");
    n *= 10;
  }
  lcd.print(number, DEC);
}

void print_local_time(time_t time){
  setenv("TZ", "CET-1CEST,M3.5.0/2,M10.5.0/3", 1);
  tzset();

  struct tm* timeinfo = localtime(&time);

  int hours = timeinfo->tm_hour;
  int minutes = timeinfo->tm_min;
  int seconds = timeinfo->tm_sec;

  lz_print(hours, 2);
  lcd.print(":");
  lz_print(minutes, 2);
  lcd.print(":");
  lz_print(seconds, 2);

  unsetenv("TZ");
  tzset();
}

void print_local_date(time_t time){
  setenv("TZ", "CET-1CEST,M3.5.0/2,M10.5.0/3", 1);
  tzset();

  struct tm* timeinfo = localtime(&time);

  int day = timeinfo->tm_mday;
  int month = timeinfo->tm_mon + 1;
  int year = timeinfo->tm_year + 1900;

  lz_print(day, 2);
  lcd.print(".");
  lz_print(month, 2);
  lcd.print(".");
  lcd.print(year, DEC);

  unsetenv("TZ");
  tzset();
}

long next_adjust = NTP_INTERVAL;
void show_time(){
  if(millis() > next_adjust){
    long time = getTime();
    if(time != 0){
      rtc.adjust(time);
    }
    next_adjust = millis() + NTP_INTERVAL;
  }
  DateTime now = rtc.now();
  
  
  lcd.setCursor(0,0);
  print_local_date(now.unixtime());
  lcd.setCursor(12,0);
  print_local_time(now.unixtime());

}

void do_RFID(){
  if ( ! rfid.PICC_IsNewCardPresent())
    return;

  // Verify if the NUID has been readed
  if ( ! rfid.PICC_ReadCardSerial())
    return;

  uint32_t uid;
  uid |= rfid.uid.uidByte[0];
  uid = uid << 8;
  uid |= rfid.uid.uidByte[1];
  uid = uid << 8;
  uid |= rfid.uid.uidByte[2];
  uid = uid << 8;
  uid |= rfid.uid.uidByte[3];
  
  turn_on_display();

  Serial.println(uid,HEX);

  lcd.setCursor(0,1);
  lcd.print("                    ");
  lcd.setCursor(0,2);
  lcd.print("                    ");
  
  if(wifi_connected){
    HTTPClient http;
    http.setConnectTimeout(250);
    http.begin(String(SERVER_URL) + String("/api/checkin"));
    http.addHeader("Content-Type", "application/json");
    DateTime now = rtc.now();
    long unixtime = now.unixtime();
    String body = "{\"uid\":\""+String(uid,HEX)+"\",\"time\":"+String(unixtime)+"}";
    int httpCode = http.POST(body);
    if(httpCode > 0) {
      if(httpCode == HTTP_CODE_OK) {
        JsonDocument doc;
        DeserializationError error = deserializeJson(doc, http.getString());

        String name = doc["name"];
        String status = doc["status"];
        //bool checkin = doc["checkin"];
        if(status == "checkin"){
          lcd.setCursor(0,1);
          lcd.print("Hallo, ");
          lcd.print(name);
          lcd.setCursor(0,2);
          lcd.print("Status: Eingebucht");
          digitalWrite(BUZZER,HIGH);
          delay(200);
          digitalWrite(BUZZER,LOW);
          delay(100);
          digitalWrite(BUZZER,HIGH);
          delay(200);
          digitalWrite(BUZZER,LOW);
        }else if(status == "checkinout"){
          lcd.setCursor(0,1);
          lcd.print("Hallo, ");
          lcd.print(name);
          lcd.setCursor(0,2);
          lcd.print("Status: Ausgebucht");
          digitalWrite(BUZZER,HIGH);
          delay(500);
          digitalWrite(BUZZER,LOW);
        }else if(status == "new"){
          lcd.setCursor(0,1);
          lcd.print("Karte hinzugefuegt:");
          lcd.setCursor(0,2);
          lcd.print("Alias: ");
          lcd.print(name);
        }else if(status == "blocked"){
          lcd.setCursor(0,1);
          lcd.print("Account gesperrt");
        }
      }else{
        lcd.setCursor(0,1);
        lcd.printf("Server: %i",httpCode);
      }
    } else {
      server_online = false;
      Serial.printf("[HTTP] GET... failed, error: %s\n", http.errorToString(httpCode).c_str());
    }
    http.end();
  }
  clear_text = millis() + 5000;
}

void do_serial(){
  if(!Serial.available()) return;
  String cmd = String("");
  while(Serial.available()){
    char byte = Serial.read();
    cmd += String(byte);
  }
  Serial.println(cmd);
}

void display_wifi_status(){
  lcd.setCursor(18,3);
  wifi_connected = WiFi.status() == WL_CONNECTED;
  if(wifi_connected){
    lcd.printByte(0);
  }else{
    lcd.printByte(1);
  }
  
}

long next_server_check = 0;
void display_server_status(){
  if(millis()>next_server_check && wifi_connected){
    next_server_check = millis() + SERVER_CHECK_INTERVAL;

    HTTPClient http;
    http.setConnectTimeout(250);
    http.begin(String(SERVER_URL) + String("/api/ping"));
    int httpCode = http.GET();
    if(httpCode > 0) {
      if(httpCode == HTTP_CODE_OK) {
        server_online = true;
      }else{
        server_online = false;
      }
    } else {
      server_online = false;
      Serial.printf("[HTTP] GET... failed, error: %s\n", http.errorToString(httpCode).c_str());
    }
    http.end();
  }
  lcd.setCursor(19,3);
  if(server_online){
    lcd.printByte(2);
  }else{
    lcd.printByte(3);
  }
}
long next_loop = 0;
void loop() {
  // put your main code here, to run repeatedly:
  show_time();
  display_wifi_status();
  display_server_status();
  do_RFID();
  do_serial();
  while( next_loop > millis()){
    delay(100);
  }
  if(millis() > clear_text){
    lcd.setCursor(0,1);
    lcd.print("                    ");
    lcd.setCursor(0,2);
    lcd.print("                    ");
    clear_text = 0xFFFFFFFFFFFFFFFF;
  }
  if(millis() > turnoff_backlight && display_on){
    display_on = false;
    lcd.noBacklight();
    lcd.noDisplay();
  }
  next_loop = millis() + 1000;
}
