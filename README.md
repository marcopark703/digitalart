# ART507 Digital Art — (주)ART507 공식 디지털아트 홈페이지 · 매거진 (v2)

- 라이브: **https://marcopark703.github.io/digitalart/**
- 매거진: **https://marcopark703.github.io/digitalart/magazine/**
- 운영: (주)ART507 · 담당 박형준 · 0504-0800-1177 · marco@novabossa.co.kr
- 주소: (주)ART507 · 정선 507미술관 본관 — 강원특별자치도 정선군 정선읍 동강로 2914

**v2**는 삼성 The Frame처럼 큰 설치 예시 사진이 먼저 말하는 흰 갤러리 톤의 원페이지 홈과,
`Glass Art` 아카이브와 한 가족인 **잡지형 매거진 템플릿**으로 다시 지은 정적 사이트입니다.
빌드 과정 없이 GitHub Pages(`main` 브랜치 루트)에서 바로 서비스됩니다.

## 구조

```
index.html                 홈 — 히어로(전폭 설치 예시) · 설치 예시 2컷 · 고정 사실 스트립
                           · 디스플레이 라인업(32"/55"/90") · 보유 작품 8점 · 하는 일 두 줄
                           · MAGAZINE 한 줄 배너 · 문의
magazine/index.html        매거진 — 잡지형 앞지면(?없음) + 본문 읽기(?slug=...)
data/magazine.json         ★ 매거진 단일 데이터 (호 정보 · 커버 스토리 · 01~05 섹션 · 인터뷰 · 기사 본문)
data/site.json             가격 표기 · 연락처 · 디스플레이 규격 · 작품 목록
assets/css/site.css        공용 스타일 (홈 · 매거진 · 본문)
assets/js/site.js          공용 스크립트 (상단 바 · 가격 표기 · 작품 라이트박스 · 매거진 렌더)
assets/spaces/             설치 예시 이미지 4컷 (hero-lobby · clinic-32-stand · clinic-55-stand · lobby-wide)
assets/works/              2026 소공 디지털아트페스타 대표 작품 8점 (≤1200px, ≤240KB)
assets/display-lineup.jpg  32"/55"/90" 실측 스케일 다이어그램 (896×1200)
assets/og-image.jpg        og:image (1200×630, 히어로 컷)
assets/brand/              favicon.svg · favicon-32.png · apple-touch-icon.png
robots.txt · sitemap.xml   검색엔진용
404.html                   GitHub Pages 404
```

## 매거진 잡지형 템플릿 — `data/magazine.json`

매거진의 앞지면에 보이는 모든 것(커버 스토리, 01~04 섹션, 빈칸 슬롯, 05 인터뷰, 기사 본문)은
**`data/magazine.json` 하나**에서 읽습니다. 앱·스크립트 수정 없이 이 JSON만 고치면 됩니다.

```jsonc
{
  "journal": {
    "title": "MAGAZINE",
    "subtitle": "ART507 Digital Art Journal · Vol. 001",
    "issue": "Vol. 001",
    "published": "2026 DECEMBER"
  },
  "featured": "sogong-digital-art-festa-2026",   // 커버 스토리로 크게 보여 줄 기사의 slug
  "sections": [
    { "no": "01", "key": "CURATION", "title": "큐레이션", "note": "…",
      "type": "stories", "slugs": ["기사-slug-1", "기사-slug-2"] },
    { "no": "02", "key": "OPEN CALL", "title": "공모전", "note": "…",
      "type": "slots", "slots": [ { "status": "등록 예정", "title": "공모전 01", "hint": "…" }, … ] },
    { "no": "03", "key": "GLOBAL NEWS", "title": "해외 소식", "type": "slots", "slots": [ … ] },
    { "no": "04", "key": "CAMPUS & SCENE", "title": "국내 소식", "type": "slots", "slots": [ … ] }
  ],
  "interview": {
    "no": "05", "key": "INTERVIEW", "title": "인터뷰", "status": "빈칸 템플릿",
    "interviewee": "[조양규 대표 / 참여 작가 — 예정]",
    "lead": "…",
    "questions": [ { "label": "Q1.", "q": "질문", "a": "[답변 예정]" }, … ]
  },
  "articles": [ /* 기사 원고 — 아래 형식 */ ]
}
```

### 1) 새 기사 발행하기

`articles` 배열 맨 끝에 글 객체 하나를 추가하고 커밋·푸시하면 끝입니다.
글 주소는 `https://marcopark703.github.io/digitalart/magazine/?slug=<slug>`.

```json
{
  "slug": "url에-쓸-영문-제목",
  "kicker": "FESTA RECORD",
  "title": "글 제목",
  "dek": "한 줄 요약",
  "date": "2027-01-10",
  "author": "ART507 Digital Art",
  "readMinutes": 3,
  "cover": "assets/works/01-vangogh-starry-bridge.jpg",
  "coverAlt": "대표 이미지 설명",
  "tags": ["태그1", "태그2"],
  "body": [
    { "type": "lead", "text": "리드 문단 (명조체)" },
    { "type": "h2", "text": "소제목" },
    { "type": "p", "text": "본문 문단" },
    { "type": "list", "items": ["목록 1", "목록 2"] },
    { "type": "figure", "src": "assets/works/...", "alt": "설명", "caption": "캡션" },
    { "type": "quote", "text": "인용", "cite": "출처" },
    { "type": "note", "text": "안내 상자" },
    { "type": "cta", "label": "버튼 이름", "href": "../#works" }
  ]
}
```

- `cover`·`figure.src`는 사이트 루트 기준 경로(`assets/...`)로 적습니다. 화면에 그릴 때 페이지 기준으로 자동 변환됩니다.
- `body`의 `cta.href`는 매거진 페이지(`/magazine/`) 기준 상대경로입니다. (`../#works` = 홈 작품 아카이브)
- 기사 순서(최신 글 · 이전 글)는 `date` 내림차순으로 자동 정해집니다.
- 새 글을 추가하면 `sitemap.xml`과 `magazine/index.html`의 JSON-LD(`blogPost`)에도 한 줄씩 더해 주세요.

### 2) 섹션에 글 걸기 · 슬롯 채우기

- **기사형 섹션**(`"type": "stories"`): `slugs` 배열에 기사 `slug`를 넣으면 카드로 걸립니다. (`01 CURATION`이 이 방식)
- **빈칸 슬롯 섹션**(`"type": "slots"`): `slots` 배열 항목이 점선 상자로 보입니다.
  - 공모전(`02 OPEN CALL`)·해외 소식(`03 GLOBAL NEWS`)·국내 소식(`04 CAMPUS & SCENE`)은 지금
    `status`가 `등록 예정` / `큐레이션 예정` / `소식 예정`인 자리표시 슬롯 2개씩입니다. 날짜·링크는 넣지 않았습니다.
  - 실제 공고가 확정되면 그 항목을 실제 내용으로 바꾸거나, 기사로 발행한 뒤 섹션을 `stories`로 바꿔 `slugs`에 걸면 됩니다.
- **커버 스토리**: `featured`의 `slug`만 바꾸면 맨 위 큰 화면이 바뀝니다.
- **05 인터뷰**: `interview.questions[].a`의 `[답변 예정]` 자리에 답변을 넣고, `interviewee`의
  `[조양규 대표 / 참여 작가 — 예정]`을 실제 이름으로 바꾸면 빈칸 템플릿이 완성됩니다.
  질문(`q`)은 Q1~Q3 세 개가 들어 있습니다.

### 3) 호 표기 바꾸기 (Vol. 002)

`journal.issue` · `journal.published` · `journal.subtitle`만 고치면 마스트헤드에 반영됩니다.
(예: `"issue": "Vol. 002"`, `"published": "2027 MARCH"`, `"subtitle": "ART507 Digital Art Journal · Vol. 002"`)
No-JS 환경을 위해 `magazine/index.html`의 `<h1>MAGAZINE</h1>`과 `mastSub` 기본 문구도 같은 값으로 맞춰 주세요.

## 가격 표기 전환 (한 줄 수정)

가격은 `data/site.json`에만 있습니다. 지금은 **`"pricingMode": "custom"`**이라
화면에는 `pricingLabel`(`맞춤 견적 문의`)만 보이고 금액 숫자는 나오지 않습니다.

공개 가격을 게시할 때는

```json
"pricingMode": "public",
"prices": { "32": "월 00만 원", "55": "월 00만 원", "90": "월 00만 원" }
```

처럼 `pricingMode`를 한 글자 바꾸고 `prices`의 빈칸(`32`·`55`·`90`)을 채우면
디스플레이 라인업 카드의 "이용 요금"이 그 값으로 바뀝니다. 값이 비어 있는 칸은
자동으로 `pricingLabel`로 남습니다. (`pricingNote`는 라인업 아래 안내 문구,
`pricingLabel`은 홈 스트립의 "이용 요금" 칸에도 쓰입니다.)

## 고정 사실과 편집 원칙

이 사이트에는 **확정된 사실만** 싣습니다.

- `(주)ART507` · `정선 507미술관 본관` (강원특별자치도 정선군 정선읍 동강로 2914)
- `2018 평창동계올림픽 선수촌 1,325세대` 설치·기부 이력
- `32" Portrait` (421×724mm, 스탠드 포함 1,261~1,461mm) · `55" Portrait` (680×1,210mm, 스탠드 포함 1,600mm)
  · `90" Landscape` (2,000×1,150mm, 스탠드 포함 1,700mm)
- `연 6회 · 60일 주기` 큐레이션 교체, 가격 `맞춤 견적 문의`
- 문의: 박형준 · 0504-0800-1177 · marco@novabossa.co.kr
- 링크: `Glass Art Vol. 001` (https://marcopark703.github.io/glass-art/) · `novabossa.co.kr`

아직 확정되지 않았거나 바뀔 수 있는 수량·혜택·기관명은 싣지 않습니다.
새 문구를 추가하기 전에 이 원칙을 확인해 주세요.

## 설치 예시 이미지 메모

`assets/spaces/`의 네 컷은 공간 연출 목업 이미지이며, 실제 특정 병원·업체의 설치 사진이 아닙니다.
그래서 캡션에 `설치 예시`라고만 표기합니다.

| 파일 | 원본 | 용도 |
|---|---|---|
| `hero-lobby.jpg` | `hospital_lobby_art_1776426527912.png` | 히어로 — 전폭 로비 라운지 (1024×1024, ≤250KB) |
| `clinic-32-stand.jpg` | `art507-32inch-white-clinic.png` | 3-up 첫 컷 — `32" Portrait · 설치 예시` (1280×720, 186KB, q88 4:4:4 progressive, v2.2) |
| `clinic-55-stand.jpg` | `waiting_room.jpg` | 3-up 둘째 컷 — `55" Portrait · 설치 예시` (1024×621) |
| `lobby-wide.jpg` | `art507-90inch-stand-lobby-v3.png` | 3-up 셋째 컷 — `90" Landscape · 설치 예시` (1280×720, v2.1) |

- `assets/works/` 8점은 2026 강원 × 서울 소공 디지털아트페스타 전시작 목록에서 고른 대표작이며,
  긴 변 1200px 이하·240KB 이하로 줄여 올렸습니다. 작품명은 목록의 "작품명 및 디지털 창작명"을 그대로 썼습니다.
- `assets/og-image.jpg`는 `hero-lobby.jpg`를 1200×630으로 잘라 아래에 워드마크와 문의 한 줄을 얹은 것입니다.

## 디자인 · 반응형 메모

- 기준 폭: `374×850`(폴드5 커버) · `904×760`(폴드5 펼침) · `1280×800`(데스크톱). 가로 넘침 없음.
- 색·서체·조판: 순백 바탕 `#FFFFFF` · 1px 헤어라인 `#e6e6e4` · Inter/Pretendard + Noto Serif KR.
- 상단 바는 홈에서 히어로(`#hero`)를 지나면 나타나고, 매거진에서는 항상 떠 있습니다.
- 홈에는 매거진 기사 카드를 두지 않고, 한 줄 `MAGAZINE →` 배너로만 연결합니다. (기사는 `/magazine/`에서만)
- 레이아웃을 바꿀 때는 CSS/JS 링크의 버전 쿼리(`?v=2.0`)를 함께 올려 캐시를 끊어 주세요.
