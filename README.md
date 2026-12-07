# EmergencyAlert

> 현재 위치 기준 대피소·응급실 지도, 실시간 재난문자 번역, 기상청 단기예보, 재난·생활안전 행동요령을 4개 언어로 제공하는 Expo 기반 모바일 앱입니다.

## 한눈에 보기

- **해결하려는 문제**: 한국을 방문하거나 거주하는 외국인은 한국어 긴급재난문자만으로는 상황 파악과 대피소 탐색, 대처 요령 확인이 어렵습니다. 위치 기반 대피소 지도, 다국어 UI, 재난문자 번역, 행동요령 가이드를 한 앱에 통합했습니다.
- **핵심 기능**: 대피소 5종·응급실 Google 지도 마커, 실시간 재난문자 슬라이드 배너 및 목록(원문/번역 토글), 기상청 격자 좌표 기반 현재 위치 날씨, 재난 12종·생활안전 10종 4개 국어 행동요령, 전역 119 긴급전화 버튼
- **프로젝트 구성**: 프론트엔드 모바일 앱 저장소 (백엔드 프록시 서버와 HTTP API로 통신)

## 아키텍처 & 디렉터리 구조

앱은 위치 정보와 다국어 상태를 클라이언트에서 관리하며, 대피소·응급실 반경 검색, 행정안전부 재난문자, 기상청 단기예보, Papago 번역 요청은 모두 별도 백엔드 프록시 서버(`EXPO_PUBLIC_API_BASE_URL`)를 통해 호출합니다.

```text
.
├── app/
│   ├── _layout.tsx                 # 루트 레이아웃 (LanguageProvider, ThemeProvider, 전역 119 버튼)
│   ├── +not-found.tsx              # 404 폴백 화면
│   └── (tabs)/
│       ├── _layout.tsx             # 4개 하단 탭(Info · Weather · Home · Disaster) + 상단 AppHeader
│       ├── index.tsx               # Home 탭 — 재난문자 배너, 대피소 종류 선택, Google 지도
│       ├── disaster.tsx            # Disaster 탭 — 지역 선택기 및 재난문자 카드 목록
│       ├── weather.tsx             # Weather 탭 — 현재 위치 기상청 단기예보
│       └── info.tsx                # Info 탭 — 재난별·생활안전별 행동요령
├── components/
│   ├── AppHeader.tsx               # 상단 헤더 및 컴팩트 언어 선택 버튼
│   ├── DisasterAlert.tsx           # 재난문자 목록, 긴급 단계 배지, 번역 토글 카드
│   ├── DisasterMessage.tsx         # 홈 상단 자동 슬라이드 배너 및 상세·행동요령 모달
│   ├── DisasterShortInfo.tsx       # 재난문자 재해구분명(13종) → 행동요령 매핑 뷰
│   ├── DisasterInfo.tsx            # 재난별 행동요령(12종) 4개 언어 뷰
│   ├── SafetyInfo.tsx              # 생활안전 행동요령(10종) 4개 언어 뷰
│   ├── InfoSection.tsx             # 행동요령 섹션 카드
│   ├── Maps.tsx                    # Google 지도 대피소 5종 + 응급실 마커 및 하단 상세 카드
│   ├── RegionPicker.tsx            # 17개 시·도 / 시·군·구 다국어 지역 선택 모달
│   ├── Weather.tsx                 # 위경도 → 기상청 격자(nx, ny) 변환 및 날씨 카드
│   ├── EmergencyCall.tsx           # 전역 플로팅 119 긴급전화 버튼
│   └── ui/                         # LanguageSelector, TranslatedText/TranslatedTextView 등 공용 UI
├── contexts/
│   └── LanguageContext.tsx         # 4개 언어 + 시스템 자동 감지 상태(AsyncStorage), UI·행정구역 사전
├── data/
│   ├── disasterData/               # 재난별 행동요령 12종 다국어 정적 데이터
│   └── safetyData/                 # 생활안전 행동요령 10종 다국어 정적 데이터
├── hooks/
│   ├── useTranslation.ts           # Papago 프록시 번역 훅 (실패 시 원문 폴백)
│   ├── useColorScheme.ts           # 테마 감지 훅
│   └── useThemeColor.ts            # 라이트/다크 색상 헬퍼
├── lib/
│   ├── api/
│   │   ├── interfaces/             # FetchClient, apiClient, 대피소·응급실 GET 함수 및 타입 정의
│   │   ├── disasterAlertAPI.ts     # 재난문자 조회 API (/disaster-alerts)
│   │   ├── weatherAPI.ts           # 기상청 단기예보 프록시 API (/weather)
│   │   └── papagoAPI.ts            # 번역 프록시 API (/papago-api/translate)
│   └── utils/
│       ├── date.ts                 # YYYYMMDD 날짜 포맷터
│       ├── disasterUi.ts           # 재해 유형별 아이콘 · 긴급 단계별 색상 매핑
│       └── region.ts               # 시·도 명칭 다국어 변환
├── app.json                        # Expo 기본 앱 설정
├── app.config.js                   # 환경변수(GOOGLE_MAPS_API_KEY) 동적 주입 설정
└── .env.example                    # 환경변수 템플릿
```

## 주요 기능

### 1. 홈 — 대피소·응급실 지도 및 재난문자 배너 (`Home` 탭)
- **대피소 5종 + 응급실 지도**: `expo-location`으로 현재 좌표를 받아 지진·폭염·한파·미세먼지·수해 대피소와 응급실 데이터를 `Promise.all`로 한 번에 병렬 조회합니다. 선택한 대피소 마커와 응급실 마커를 Google 지도(`react-native-maps`)에 전용 아이콘으로 표시하고, 마커를 누르면 하단 상세 카드에 시설명·유형·주소·연락처·비고를 보여 줍니다.
- **실시간 재난문자 슬라이드 배너**: 오늘 재난문자를 조회하고(없을 경우 어제·그제 문자를 폴백 조회) 5초 간격으로 자동 슬라이드합니다. 배너를 탭하면 문자 전문과 함께 재해 구분명(지진·미세먼지·황사·폭염·태풍·호우·강풍·홍수·산사태·가뭄·대설·한파·화산폭발 13종)에 매핑된 행동요령을 모달로 바로 확인할 수 있습니다.

### 2. 재난문자 목록 (`Disaster` 탭)
- **긴급 단계별 카드 목록**: 긴급 단계(위급·긴급·안전)에 따른 배지 색상과 재해 유형별 아이콘을 적용해 재난문자를 카드 목록으로 보여 줍니다.
- **지역 선택 UI 및 조회 동작**: 17개 시·도와 시·군·구, 전국을 고를 수 있는 다국어 지역 선택 모달(`RegionPicker`)을 제공하며 초기 지역은 GPS 역지오코딩으로 채워집니다. 현재 API 클라이언트(`lib/api/disasterAlertAPI.ts`)는 `/disaster-alerts` 요청 시 `rgnNm="전국"` 기준으로 오늘 날짜의 재난문자를 조회하도록 구성되어 있습니다.
- **원문/번역 토글**: 한국어 이외 언어를 선택한 경우 Papago 프록시로 재난문자를 자동 번역하며, 카드 내에서 원문과 번역문을 전환할 수 있습니다.

### 3. 현재 위치 날씨 (`Weather` 탭)
- **기상청 격자 좌표 변환 및 단기예보**: 현재 GPS 위경도를 기상청 단기예보 격자 좌표(`nx`, `ny`)로 변환하고, 가장 최근 발표 시각(`02·05·08·11·14·17·20·23시`) 기준으로 백엔드 `/weather` 프록시를 조회합니다.
- **표시 항목**: 역지오코딩된 현재 지역명, 현재 기온, 하늘 상태·강수 형태 아이콘 및 설명, 습도, 일 최저/최고 기온, 강수 확률, 풍속을 표시하며, 강수량(`PCP`)이나 신적설(`SNO`)이 0이 아닌 경우 추가 행으로 표시합니다.

### 4. 행동요령 가이드 (`Info` 탭)
- **재난별 행동요령 12종**: 지진, 미세먼지, 폭염, 태풍, 호우, 강풍, 홍수, 산사태, 가뭄, 대설, 한파, 화산폭발
- **생활안전 행동요령 10종**: 가스, 난방, 단수, 물놀이, 산행, 승강장, 식중독, 식품, 자전거, 전기사고
- 모든 행동요령은 한국어·영어·일본어·중국어 정적 데이터로 앱에 내장되어 오프라인 환경에서도 바로 열람할 수 있습니다.

### 5. 다국어 전환 및 119 긴급전화 (공통)
- **4개 언어 + 자동 감지**: 상단 헤더의 언어 버튼으로 `Auto (System)` · 한국어 · English · 日本語 · 中文을 전환하고 `AsyncStorage`에 저장합니다.
- **전역 119 긴급전화**: 모든 탭 화면 우측 하단에 떠 있는 버튼을 누르면 확인 창을 거쳐 기기 전화 앱(`tel:119`)으로 바로 연결합니다.

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| 프레임워크 | React Native 0.79, Expo 53, Expo Router 5 |
| 언어 | TypeScript |
| 지도 · 위치 | `react-native-maps` (Google Maps), `expo-location` |
| 다국어 · 저장소 | `expo-localization`, `@react-native-async-storage/async-storage` |
| 빌드 설정 | EAS Build (`eas.json`), 동적 환경설정 (`app.config.js`) |

## 백엔드 API 인터페이스

앱은 `EXPO_PUBLIC_API_BASE_URL`로 지정된 백엔드 프록시 서버의 아래 엔드포인트를 호출합니다.

| 메서드 | 경로 | 용도 |
| --- | --- | --- |
| `GET` | `/nearby/{earthquake,heatwave,coldwave,dust,flood}-shelters` | 위경도(`lat`, `lon`) 기준 주변 대피소 조회 |
| `GET` | `/nearby/emergency-rooms` | 위경도(`lat`, `lon`) 기준 주변 응급실 조회 |
| `GET` | `/disaster-alerts` | 행정안전부 긴급재난문자 프록시 조회 |
| `GET` | `/weather` | 기상청 단기예보 프록시 조회 (`base_date`, `base_time`, `nx`, `ny`) |
| `POST` | `/papago-api/translate` | 재난문자 텍스트 다국어 번역 프록시 |

## 환경변수 및 실행 방법

### 1. 환경변수 설정

프로젝트 루트에서 `.env.example`을 복사해 `.env` 파일을 생성하고 값을 입력합니다.

```bash
cp .env.example .env
```

| 변수명 | 설명 | 기본값 |
| --- | --- | --- |
| `EXPO_PUBLIC_API_BASE_URL` | 백엔드 프록시 서버 기본 URL | `http://localhost:8080` |
| `GOOGLE_MAPS_API_KEY` | Android Google Maps SDK API 키 (`app.config.js`에서 주입) | `""` |

### 2. 의존성 설치 및 실행

```bash
npm install
npm start
```

플랫폼별 실행 명령어는 다음과 같습니다.

```bash
npm run android   # Android 에뮬레이터/기기 실행
npm run ios       # iOS 시뮬레이터 실행
npm run web       # 웹 프리뷰 실행
```
