# ART507 Digital Art — (주)ART507 공식 디지털아트 홈페이지 · 매거진

- 라이브: **https://marcopark703.github.io/digitalart/**
- 매거진: **https://marcopark703.github.io/digitalart/magazine/**
- 운영: (주)ART507 · 담당 박형준 · 0504-0800-1177 · marco@novabossa.co.kr

2026년 4월의 영문 랜딩페이지(블랙·골드)를 걷어내고, `Glass Art` 아카이브와 한 가족인
순백 갤러리 톤(흰 바탕 `#FFFFFF`, 1px 헤어라인 `#e6e6e4`, Inter/Pretendard + Noto Serif KR)으로
다시 지은 정적 사이트입니다. 빌드 과정 없이 GitHub Pages(`main` 브랜치 루트)에서 바로 서비스됩니다.
예전 랜딩페이지는 지우지 않고 Git 히스토리에 그대로 남아 있습니다.

## 구조

```
index.html                 홈 — 히어로 · 공간 구독 · 전시/제작 대행 · 기부/메세나(별도 옵션)
                           · 작품 아카이브 · 매거진 미리보기 · 문의
magazine/index.html        매거진 — 글 목록(?없음) + 본문 읽기(?slug=...)
data/articles.json         매거진 글 데이터 (목록·본문 모두 이 파일에서 읽는다)
data/site.json             가격 표기 · 연락처 · 디스플레이 규격 · 작품 목록 (편집용 데이터)
assets/css/site.css        공용 스타일 (홈·매거진)
assets/js/site.js          공용 스크립트 (상단 바, 가격 표기, 아카이브 라이트박스, 매거진 렌더)
assets/works/              2026 소공 디지털아트페스타 대표 작품 8점 (≤1200px, ≤240KB)
assets/display-lineup.jpg  32"/55"/90" 실측 스케일 다이어그램 (896×1200)
assets/og-image.jpg        og:image (1200×630)
assets/brand/              favicon.svg · favicon-32.png · apple-touch-icon.png
robots.txt · sitemap.xml    검색엔진용
404.html                   GitHub Pages 404
```

## 새 글 발행하기 (매거진)

`data/articles.json` 배열 맨 끝에 글 객체 하나를 추가하고 커밋·푸시하면 끝입니다.
목록·본문·홈의 "매거진 최신 글"은 날짜(`date`) 내림차순으로 자동 정렬됩니다.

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
    { "type": "cta", "label": "버튼 이름", "href": "../#archive" }
  ]
}
```

- 본문 `figure`·`cta`의 `href`는 매거진 페이지(`/magazine/`) 기준 상대경로입니다. (`../#archive` = 홈 아카이브)
- 글 주소는 `https://marcopark703.github.io/digitalart/magazine/?slug=<slug>` 형태입니다.
- 새 글을 추가하면 `sitemap.xml`과 `magazine/index.html`의 JSON-LD(`blogPost`)에도 한 줄씩 더해 주세요.
- 최신 글 순서는 `date`로 정해집니다. 창간 글 3편의 내용은 2026-12-31에 확인한 자료
  (2026 강원 × 서울 소공 디지털아트페스타 기획서 PDF, OneDrive `Share/507GROUP/디지털아트/영상자료`)에
  근거해 쓰였습니다.

## 가격 표기 전환 (한 줄 수정)

가격은 `data/site.json`에만 있습니다. 지금은 **`"pricingMode": "custom"`** 이라
화면에는 `pricingLabel`(`맞춤 견적 문의`)만 보이고 금액 숫자는 나오지 않습니다.

공개 가격을 게시할 때는

```json
"pricingMode": "public",
"prices": { "32": "월 00만 원", "55": "월 00만 원", "90": "월 00만 원" }
```

처럼 `pricingMode`를 한 글자 바꾸고 `prices`의 빈칸(`32`·`55`·`90`)을 채우면
디스플레이 라인업 카드의 "이용 요금"이 그 값으로 바뀝니다. 값이 비어 있는 칸은
자동으로 `pricingLabel`로 남습니다. (`pricingNote`는 라인업 아래 안내 문구)

## 디자인 · 반응형 메모

- 기준 폭: `374×850`(폴드5 커버) · `904×760`(폴드5 펼침) · `1280×800`(데스크톱). 가로 넘침 없음.
- 상단 바는 홈에서 히어로(`#hero`)를 지나면 나타나고, 매거진에서는 항상 떠 있습니다.
- 색·서체·조판 규칙은 `Glass Art`의 `DESIGN-SYSTEM.md`(순백 바탕·1px 헤어라인·Inter/Pretendard·
  Noto Serif KR 리드문·작고 촘촘한 참고 정보)를 그대로 따릅니다.

## 작품 이미지 · 출처

- 수록 작품 8점은 2026 강원 × 서울 소공 디지털아트페스타(2026.10.21–11.08, 소테츠호텔즈 더
  스프라지르 서울 명동 17층 소공아트클럽) 전시작 목록에서 골랐습니다. 작품명은 목록의
  "작품명 및 디지털 창작명"을 그대로 썼습니다.
  - 전시작 01 빈센트 반 고흐 「론강의 별빛이 흐르는 다리」
  - 전시작 03 빈센트 반 고흐 「밤의 테라스」
  - 전시작 04 빈센트 반 고흐 「황금빛 밀밭의 비상」
  - 전시작 06 스리주 「환상의 에덴동산」
  - 전시작 09 이두섭 「인왕산의 비트 – K아트의 탄생」
  - 전시작 12 김명식 「행복을 피우는 꽃 Flower 1」
  - 전시작 14 빈센트 반 고흐 「태양을 품은 해바라기 – 고흐의 꿈」
  - 전시작 16 소날 바르슈네야 「꽃이 피어나는 순간 – 튤립의 생명」
- 원본은 OneDrive `/Share/507GROUP/디지털아트/영상자료`의 대용량(3–27MB) JPEG이며, 웹 게재용으로
  긴 변 1200px 이하·품질 72–80·240KB 이하로 줄여 올렸습니다. 원본은 커밋하지 않았습니다.
- 디스플레이 규격(32"·55"·90")과 "연 6회(60일 주기) 교체", 홍보·안내 영상 삽입 옵션은
  2026-12-31 사용자 확인 사항(첨부 스케일 다이어그램·2027 세계디지털아트페스타 기획서)을 따랐습니다.
