# soofineday-portfolio — 한글 세부 · 영문 디스플레이 (v2.2)

수파인데이(Soofineday) 웹 포트폴리오. 정적 파일 4개 + 이미지.
v2.1 영문 에디토리얼 빌드에 **한글 세부 본문(Pretendard) 전환 · 수상 경력 통합 · History 페이지 · 근무처 블라인드**를 더한 **v2.2**입니다.

```
index.html      메인 (큰 타이틀 영문 유지, 세부 설명 한글)
history.html    연혁 페이지 (2011–2027, 영문 표제 + 한글 세부)
opinion.html    오피니언 칼럼 Vol.01 — 미래전망 리포트형 에디토리얼 (2026.12 추가)
class.html      AI 클래스 홍보·세일즈 랜딩 (포트폴리오와 분리된 별도 페이지 · 패럴랙스 · 스마트스토어 결제 연결)
class.css       class.html 전용 스타일 (크림 · 코발트 에디토리얼)
class.js        class.html 전용 스크립트 — 맨 위 SMARTSTORE_URL_PRO / SMARTSTORE_URL_BEGINNER 설정
style.css       디자인 토큰·레이아웃·반응형·한글 조판
script.js       스크롤·전환·모션 (단일 rAF 루프, 두 페이지 공용)
assets/         작업 이미지 3장 (포스터·강의 슬라이드·상장)
docs/design.md  설계안 (IA·카피·토큰·모션 스펙) — 배포 파일 아님
screens_v21/    v2.1 검증 스크린샷 — 배포 파일 아님
```

## v2.1 → v2.2에서 바뀐 것

| 항목 | v2.1 | v2.2 |
|---|---|---|
| 언어 | 전부 영문 | **큰 디스플레이 타이틀은 영문(Cormorant)**, 히어로 서브·소개·작업 설명·연혁·문의 안내 등 세부는 **한글** |
| 한글 폰트 | Plus Jakarta Sans 뒤 Pretendard 폴백 | **Pretendard Variable 우선**(`--ko` / `--sans` / `--font-sans`), 시스템 폰트 다단 폴백, `word-break:keep-all`·행간·자간 한글 조판 |
| 수상 경력 | Showroom 케이스 05에 흩어져 있음 | **`#awards` 전용 섹션 하나로 통합** (2022 부산 피란수도 · 2022 예천 장려상 · 2024 KOSAC 파이널리스트) |
| 연혁 | 없음 | **`history.html`** 추가 — 상단 메뉴·플로어 인덱스·모바일 메뉴에서 진입, 연도별 강의·수상·프로젝트·근무 |
| 근무처 표기 | 실명 일부 노출 | **1963 삼오정·레오 하이록스만 실명**, 나머지 근무처·클라이언트는 업종·역할만 남기고 비공개. 대학 출강·수상·자체 사업은 실명 유지 |
| 강의 표기 | 연도·과정 일부 뭉뚱그림 | 기관·과정명·시기·대상·시간까지 정확히 표기 (한국해양대 2023.07 · 동서대 특강 2026.12 · 시니어 AI 강사 양성 2027.01 · 여성멘토콘서트 PM) |
| 섹션 번호 | 01–06 | Awards 추가로 01–07, Opinion 추가로 01–08 (Lobby · Desk · Showroom · Studio · Awards · Archive · Opinion · Inquiry) |

유지된 것: `IN CREAM` ↔ `IN NOIR` 토글(localStorage 기억), 35mm 필름 그레인 + 오후 햇살,
zhenyary식 메뉴/조판, robin-noguier식 관성 스크롤·패럴랙스·섹션 색 크로스페이드, 플루이드 반응형.

## Opinion — 칼럼 Vol.01 (2026.12)

`opinion.html`은 사이트의 일곱 번째 섹션으로, 별도 페이지입니다. 상단 내비게이션(`Opinion` · `07 · 칼럼`),
모바일 메뉴, 메인 페이지의 `#opinion` 티저 섹션에서 진입합니다.
본문 「도구는 같아졌다, 기준은 아직 아니다」는 딜로이트 「AI 검색 최적화 시대의 소비시장 변화」(2026.09, 미국 리테일),
퍼플식스TV 「오피스코드」 2편(이승국 × 이진우, 2026.11.23) 대담, 그리고 1963 삼오정·레오 하이록스 브랜드 디렉팅과
동서대·한국해양대 특강·시니어 AI 강사 양성 과정의 현장 기록을 축으로 쓴 4챕터 리포트입니다.
숫자 인용은 하지 않고 리포트의 '방향과 구조'만 서술하며, 1인칭 지칭 없이 3인칭 문체로 씁니다.
스타일은 `style.css` §21 (`op-*` 클래스)에 모여 있습니다.

## Classes — 클래스 홍보 페이지 (`class.html`)

`https://soofineday.com/class.html` — 포트폴리오(`index.html`)와 역할을 분리한 **클래스 홍보·세일즈 전용 랜딩**입니다.
진입 경로: 메인 히어로 하단 `Classes` 링크 · 모바일 메뉴 `Classes` · 직접 URL.
- **패럴랙스**: `class.js` 단일 rAF 루프가 `data-depth`(스크롤 깊이) · `data-mouse`(포인터 반응) · `data-tilt`(카드 3D 틸트)를 처리합니다. `prefers-reduced-motion: reduce`이면 모든 모션이 정지하고 카드는 정적으로 표시됩니다.
- **2트랙**: `Track 01 · AI 영상·콘텐츠 제작 실무 클래스`(5단계 파이프라인 · 4파트 커리큘럼) / `Track 02 · 완전 생초보·기계치 AI 입문 클래스`(4단계 입문 커리큘럼). 상단 비교 카드 + 아래 탭(`#tab-pro` · `#tab-beginner`, `#details`)으로 전환합니다. URL 해시 `#tab-beginner`로 특정 탭을 바로 열 수 있습니다.
- **스마트스토어 결제 연결** — 바꾸는 곳은 **`class.js` 맨 위 두 줄 한 곳뿐**입니다:

  ```js
  window.SMARTSTORE_URL_PRO = "";       // Track 01 · 실무 클래스 — 상품 URL을 넣으면 즉시 연결
  window.SMARTSTORE_URL_BEGINNER = "";  // Track 02 · 생초보 입문 클래스 — 상품 URL을 넣으면 즉시 연결
  ```

  상품 등록 후 각 변수에 `https://smartstore.naver.com/…/products/…` 전체 URL을 넣고 저장 → 커밋 → 푸시하면, `data-ss="pro"` / `data-ss="beginner"`가 붙은 모든 신청 버튼(상단 비교 카드 · 트랙 상세 하단 · 최종 CTA · 하단 고정 도크)이 새 창(`target="_blank"`)으로 그 상품에 연결됩니다. 값이 비어 있는 동안에는 버튼이 `https://smartstore.naver.com`을 기본 링크로 두고, 클릭 시 ‘스마트스토어 상품 준비 중’ 안내 모달을 엽니다(죽은 404 링크 없음). 한 트랙만 URL을 넣으면 그 트랙만 실제 결제 페이지로 연결됩니다.
- **검증 스크립트**: `work/class_page_check/check.py`(동작·접근성·모바일 오버플로), `work/class_page_check/shots.py`(섹션별 스크린샷). 결과는 `portfolio-checks/2026-12-18/class-*.png`.

## 여는 법

- 파일을 그냥 더블클릭해도 동작합니다(`index.html`).
- 폰트는 Google Fonts(Cormorant Garamond · Plus Jakarta Sans)와 jsDelivr(Pretendard)에서 불러옵니다. 오프라인이면 시스템 폰트(Apple SD Gothic Neo · Malgun Gothic · Noto Sans KR)로 대체됩니다.
- 로컬 서버로 볼 때: `python3 -m http.server 8000` → <http://localhost:8000>

## 손보는 곳

| 무엇 | 어디 |
|---|---|
| 색·타입 크기 | `style.css` 상단 `:root` 토큰 (`--display`는 로비 워드마크, `--h1~--h3`는 섹션 제목) |
| 한글 조판 | `style.css` §17 (폰트·크기·행간·`word-break`) |
| 폰트 | `index.html`·`history.html`의 Google Fonts·Pretendard 링크 + `style.css` `--ko`/`--serif` |
| 카피 | `index.html` 섹션 안 텍스트, `history.html` 연도 블록 |
| 수상 내역 | `index.html` `#awards` 섹션의 `.award-list` |
| 연혁 | `history.html`의 `.hy`/`.hx` 블록 |
| 칼럼 본문 | `opinion.html`의 `.op-article` 안 `.op-ch` 블록 · 요약은 `.op-brief` |
| 모션 속도 | `script.js` `frame()` 안의 `0.105`(관성), `data-speed`(패럴랙스) |
| 이미지 | `assets/` 파일 교체 (파일명 유지하면 코드 수정 불필요) |

## 메모

- 프로필 사진 원본 3장(`hero-sofa.jpg`·`about-bw.jpg`·`stamp-bw.jpg`)은 사이트에서 빼고 `work/soofineday-archive/removed-portraits-v2/`에 보관했습니다.
- 상장 이미지(`award-yecheon.jpg`)는 문서라서 그대로 두었습니다(이름이 감독으로 인쇄되어 있음).
- 근무처 블라인드 기준: 실명 공개는 `1963 삼오정`, `레오 하이록스` 두 곳만. 그 외는 `교육 아카데미 (비공개)`처럼 업종·역할만 표기. 대학·수상·수파인데이는 실명.
