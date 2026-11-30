# Welcome to your Expo app 👋

<!-- portfolio:features:start -->
## EmergencyAlert — 다국어 재난·대피소 안내 앱

> 현재 위치 기준 대피소·응급실 지도, 실시간 재난문자, 재난별 행동요령을 4개 언어로 보여주는 재난 정보 모바일 앱임

서울을 찾는 외국인 관광객이 재난문자만으로는 알기 어려운 대피 장소와 대처 방법을 바로 확인할 수 있도록 만든 앱이다. 서울시 공공데이터의 대피소 5종·응급실 위치를 MongoDB에 적재하고 현재 위치 반경으로 검색해 지도에 표시한다. 행정안전부 긴급재난문자와 기상청 단기예보를 서버가 대신 호출해 보여 주고, 재난문자는 Papago로 번역해 한국어·영어·일본어·중국어로 제공한다. 서울 열린데이터광장 공공데이터 활용 창업경진대회 기획서를 바탕으로 2인 팀이 Expo 앱과 Express 서버로 구현했다.

- **기간:** 2025.04.18 – 2025.05.09
- **형태:** 팀 프로젝트(2명) · 공모전
- **내 역할:** 앱 공동 개발 — 지도·대피소/응급실 마커, 행동요령 화면과 4개 언어 행동요령 데이터 담당. 앱 저장소 커밋 16/29(머지 제외), 서버는 팀원 저장소
- **진행 상태:** 동작하는 프로토타입
- **저장소:** [Emergency_Alert_Front](https://github.com/hyunsung213/Emergency_Alert_Front) (앱)
- **이 저장소:** 앱

### 주요 기능

#### 대피소 · 응급실 지도

- **주변 대피소 지도** — GPS로 현재 위치를 받아 지진·폭염·한파·미세먼지·수해 대피소 중 선택한 종류를 Google 지도에 전용 아이콘 마커로 표시한다. 대피소 5종과 응급실 데이터를 Promise.all로 한 번에 병렬 요청한다.
- **응급실 위치 표시** — 대피소 종류와 관계없이 주변 응급실을 병원 마커로 항상 함께 띄운다. 마커를 누르면 기관명·대표 전화·주소·비고를 보여 준다.
- **시설 상세 카드** — 대피소 마커를 누르면 지도 하단에 시설명, 시설 유형, 도로명 주소, 관리 부서, 비고를 담은 카드를 띄우고 닫기 버튼으로 내린다.

#### 재난문자

- **위치 기반 재난문자 배너** — 현재 좌표를 역지오코딩해 시·군·구를 구한 뒤 그 지역의 오늘 긴급재난문자를 가져오고, 없으면 전날·전전날 문자를 대신 보여 준다. 5초마다 슬라이드로 넘기며 긴급 단계(위급·긴급·안전)별 색과 재난 유형별 아이콘을 붙인다.
- **문자 상세·행동요령** — 배너를 누르면 모달에 재난문자 전문(번역본)과 함께 문자의 재해 구분명(지진·호우·한파 등 13종)에 맞는 행동요령을 바로 보여 준다.
- **지역별 재난문자 목록** — 재난 탭에서 17개 시·도와 시·군·구를 고르는 지역 선택기로 지역을 바꿔 가며 재난문자를 카드 목록으로 본다. 처음에는 GPS로 찾은 지역이 선택된다.

#### 행동요령 · 날씨

- **재난별 행동요령** — 지진·미세먼지·폭염·태풍·호우·강풍·홍수·산사태·가뭄·대설·한파·화산폭발 12종의 대비·발생 시·발생 후 행동요령을 선택기로 골라 본다. 국민재난안전포털 내용을 한국어·영어·일본어·중국어 데이터로 정리해 앱에 넣었다.
- **생활안전 행동요령** — 가스·난방·단수·물놀이·산행·승강장·식중독·식품·자전거·전기사고 10종의 생활안전 수칙을 4개 언어로 보여 준다.
- **현재 위치 날씨** — 위경도를 기상청 격자 좌표(nx, ny)로 변환하고 가장 최근 발표 시각을 골라 단기예보를 조회한다. 기온, 하늘 상태·강수 형태, 습도, 최저/최고 기온, 강수 확률, 풍속·풍향, 강수량·적설량을 보여 준다.

#### 다국어 · 긴급 신고

- **4개 언어 UI 전환** — 상단 언어 선택기로 한국어·영어·일본어·중국어·자동(기기 언어)을 고르고 AsyncStorage에 저장한다. 화면 문구, 대피소 종류, 시·도와 구 이름까지 번역 사전으로 바꿔 보여 준다.
- **재난문자 자동 번역** — 한국어 재난문자를 서버의 Papago NMT 프록시로 선택 언어에 맞춰 번역하고, 서버는 번역 결과를 Redis에 24시간 캐시한다. 번역에 실패하면 원문을 그대로 보여 준다.
- **119 긴급전화** — 모든 화면에 떠 있는 긴급전화 버튼을 누르면 확인 창을 거쳐 기기 전화 앱으로 119에 바로 연결한다.

#### 서버 · 데이터

- **반경 기반 시설 검색** — MongoDB 2dsphere 인덱스와 $geoNear 집계로 요청 좌표에서 기본 5km(최대 20km) 안의 대피소·응급실을 가까운 순으로 최대 20곳 돌려준다. 지진 옥외대피소까지 시설 7종 API가 있다.
- **공공데이터 적재** — 서울시 무더위쉼터·한파쉼터·미세먼지대피소·수해대피소·지진대피소·지진옥외대피소·응급실 위치 데이터(JSON)를 읽어 GeoJSON Point 좌표를 붙여 MongoDB에 넣는 적재 스크립트를 둔다.
- **외부 API 프록시** — 재난안전데이터공유플랫폼 긴급재난문자, 기상청 단기예보, Papago 번역 호출을 서버가 대신 맡아 앱에는 인증 키를 두지 않는다.
- **Docker 배포 구성** — Dockerfile과 docker-compose로 Express 서버, Redis, Nginx 리버스 프록시를 한 네트워크에 묶어 띄운다.

### 구조

- 앱: Expo 53(React Native 0.79) + TypeScript, Expo Router 탭 4개(정보·날씨·홈·재난) — react-native-maps(Google 지도), expo-location으로 위치·역지오코딩
- 백엔드: Node.js + Express + TypeScript — /nearby(시설 반경 검색), /disaster-alerts, /weather, /papago-api 라우터
- DB: MongoDB(Mongoose, 2dsphere 인덱스)에 서울시 시설 7종 저장, Redis에 번역 결과 캐시
- 외부 API: 행정안전부 긴급재난문자(재난안전데이터공유플랫폼), 기상청 단기예보, Naver Papago NMT, 서울 열린데이터광장 대피소·응급실 데이터
- 배포 구성: 서버는 Docker Compose(Express·Redis·Nginx), 앱은 EAS Build 프로필(eas.json)

### 기술 스택

`React Native` · `Expo` · `Expo Router` · `TypeScript` · `react-native-maps` · `Node.js` · `Express` · `MongoDB` · `Mongoose` · `Redis` · `Docker` · `Nginx` · `Papago API`

<!-- portfolio:features:end -->


This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
    npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
