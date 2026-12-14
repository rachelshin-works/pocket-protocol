// GPS 지오펜스 알람 — Arduino Nano 33 IoT (3.3V) + ATGM336H
// 범위 안: 빨간 LED + 짧은 삑 소리 / 범위 밖: 초록 LED
// 라이브러리: TinyGPSPlus (Mikal Hart)
// GPS TX → D0(RX), GPS RX → D1(TX)(선택), GPS VCC → 3.3V, GND → GND

#include <TinyGPSPlus.h>

// ===== 설정 =====
double CENTER_LAT = 40.80864515134976;   // 중심 위도
double CENTER_LON = -73.96101709945734;   // 중심 경도
const double RADIUS_M = 50.0;     // 허용 반경 (m)
const double HYST_M   = 3.0;      // 경계 깜빡임 방지 여유 (m)

const double MAX_HDOP     = 2.5;   // 이보다 신호 품질이 나쁘면 그 값은 무시
const double ALPHA        = 0.2;   // 위치 평균 강도 (0.1~0.3, 작을수록 부드럽고 느림)
const unsigned long OUT_DELAY_MS = 5000;  // 이 시간 연속으로 밖에 있어야 알람

// ===== 핀 =====
const int GREEN_LED = 5;   // 100Ω 거쳐서
const int RED_LED   = 6;   // 100Ω 거쳐서
const int BUZZER    = 4;   // 1kΩ 거쳐서 트랜지스터(2N3904) 베이스
const int SET_BTN   = 2;   // (선택) 버튼 ↔ GND, 누르면 현재 위치를 중심으로

#define GPS Serial1
TinyGPSPlus gps;

bool outside = false;
unsigned long outSince = 0;
unsigned long lastPrint = 0;

double sLat = 0, sLon = 0;   // 평균 낸 위치
bool firstFix = true;
double lastDist = -1;

void setup() {
  pinMode(GREEN_LED, OUTPUT);
  pinMode(RED_LED, OUTPUT);
  pinMode(BUZZER, OUTPUT);
  pinMode(SET_BTN, INPUT_PULLUP);

  Serial.begin(115200);
  GPS.begin(9600);          // ATGM336H 기본 보드레이트
  Serial.println(F("GPS geofence start"));
}

void loop() {
  bool newData = false;
  while (GPS.available()) {
    if (gps.encode(GPS.read())) newData = true;
  }

  bool hasFix = gps.location.isValid() && gps.location.age() < 3000;

  // --- 위치 못 잡음 → 초록 깜빡, 소리 없음 ---
  if (!hasFix) {
    digitalWrite(RED_LED, LOW);
    digitalWrite(BUZZER, LOW);
    digitalWrite(GREEN_LED, (millis() / 500) % 2);
    printStatus(-1);
    return;
  }

  // --- 새 위치가 들어왔고 신호 품질이 괜찮을 때만 위치/상태 갱신 ---
  bool goodHdop = !gps.hdop.isValid() || gps.hdop.hdop() <= MAX_HDOP;

  if (newData && gps.location.isUpdated() && goodHdop) {
    double rawLat = gps.location.lat();
    double rawLon = gps.location.lng();

    if (firstFix) { sLat = rawLat; sLon = rawLon; firstFix = false; }
    sLat += ALPHA * (rawLat - sLat);
    sLon += ALPHA * (rawLon - sLon);

    lastDist = TinyGPSPlus::distanceBetween(sLat, sLon, CENTER_LAT, CENTER_LON);

    // 밖으로 나감: OUT_DELAY_MS 동안 계속 밖이어야 알람
    if (lastDist > RADIUS_M + HYST_M) {
      if (outSince == 0) outSince = millis();
      if (millis() - outSince > OUT_DELAY_MS) outside = true;
    } else {
      outSince = 0;
      if (lastDist < RADIUS_M - HYST_M) outside = false;   // 안으로 들어오면 바로 해제
    }
  }

  // --- 버튼: 지금(평균 낸) 위치를 중심으로 ---
  if (digitalRead(SET_BTN) == LOW && !firstFix) {
    CENTER_LAT = sLat;
    CENTER_LON = sLon;
    outside = false;
    outSince = 0;
    Serial.print(F(">> Center set: "));
    Serial.print(CENTER_LAT, 7); Serial.print(F(", "));
    Serial.println(CENTER_LON, 7);
    delay(300);
  }

  // --- 출력 ---
  // 범위 밖 → 초록, 소리 없음 / 범위 안 → 빨강 + 삑
  if (outside) {
    digitalWrite(GREEN_LED, HIGH);
    digitalWrite(RED_LED, LOW);
    digitalWrite(BUZZER, LOW);
  } else {
    digitalWrite(GREEN_LED, LOW);
    digitalWrite(RED_LED, HIGH);
    digitalWrite(BUZZER, (millis() % 1000) < 100 ? HIGH : LOW);  // 1초마다 0.1초 삑
  }

  printStatus(lastDist);
}

void printStatus(double d) {
  if (millis() - lastPrint < 1000) return;
  lastPrint = millis();

  if (d < 0) {
    Serial.print(F("No fix. sats="));
    Serial.println(gps.satellites.value());
    return;
  }
  Serial.print(F("lat=")); Serial.print(sLat, 6);
  Serial.print(F(" lon=")); Serial.print(sLon, 6);
  Serial.print(F(" dist=")); Serial.print(d, 1);
  Serial.print(F("m sats=")); Serial.print(gps.satellites.value());
  Serial.print(F(" hdop=")); Serial.print(gps.hdop.hdop(), 1);
  if (outside) Serial.println(F(" OUTSIDE"));
  else if (outSince) Serial.println(F(" (leaving...)"));
  else Serial.println(F(" inside"));
}