# Mockup Gallery — 케이스 교체 안내

`soofineday.com` 갤러리 섹션(`index.html#gallery`)과 6개 매거진 상세 페이지의 구조입니다.
디자인 파일이 도착하면 아래 순서대로 갈아끼우면 됩니다.

## 구성

| 케이스 | 제목 | 파일 | 상태 (2026-12-18) |
| --- | --- | --- | --- |
| 01 | 1963 삼오정 | `case-01.html` | 사진 뷰어 7장 |
| 02 | LEO HYROX | `case-02.html` | 사진 뷰어 7장 |
| 03 | 공공 · 기관 프로젝트 | `case-03.html` | **준비중** — 대표 이미지·작업 이미지 없음 (글 서사는 있음) |
| 04 | AI 특강 | `case-04.html` | 사진 뷰어 4장 |
| 05 | 생성형 AI 영상 제작 1 | `case-05.html` | **준비중** — 샘플 영상·제작 과정·프롬프트 슬롯 + 글 서사 |
| 06 | 생성형 AI 영상 제작 2 | `case-06.html` | **준비중** — 샘플 영상·제작 과정·프롬프트 슬롯 + 글 서사 |

공통: `gallery.css`, `gallery.js`, 뷰어 썸네일 `assets/gallery/thumbs/`.

지켜야 할 규칙
- 이미지 위에 글자·라벨·배지 금지 → 모든 캡션은 이미지 바깥 아래에.
- 수직수평 0도. 갤러리 썸네일은 1:1 정사각형, 뷰어는 16:10(모바일 4:3) 매트 안에 contain.
- 썸네일이 없는 칸은 ‘준비중’(Archiving Soon).

## 상세 페이지 구조 (01 · 02 · 04)

```
case-head      케이스 번호 · 분류 · 연도 / 제목 / 리드
case-meta      Client · Role · Period · Tools
viewer         큰 사진 + ◀ ▶ 버튼 + "1 / 7" 카운터 + 캡션 + 썸네일 스트립(가운데 정렬)
essay          블로그·오피니언 스타일 작업 서사 (720px 컬럼)
case-nav       ← 이전 케이스 · 포트폴리오로 돌아가기 · 다음 케이스 보기 →
```

### 뷰어에 사진 추가·교체하기

`<section class="viewer" data-viewer>` 안에서 세 곳을 맞춥니다.

1. **썸네일 버튼** (`.v-thumb`) — `data-src`(큰 사진 경로), `data-alt`, `data-cap`(캡션),
   안쪽 `<img src="../assets/gallery/thumbs/case-0N-tK.jpg">`(240px 정사각형 썸네일).
   순서 = 보여지는 순서. 개수가 늘거나 줄어도 스트립은 자동으로 가운데 정렬됩니다.
2. **첫 사진** — `.v-frame` 안 첫 번째 `<img class="v-img is-on">`의 `src`·`alt`를
   1번 썸네일과 같게 둡니다. (두 번째 `.v-img`는 전환용 빈 레이어입니다 — 건드리지 않습니다.)
3. **카운터** — `[data-total]` 숫자와 `<p class="v-count">`·라이트박스의 `v-lb-total`을 장수에 맞춥니다.
   (JS가 썸네일 개수로 덮어쓰지만, HTML 숫자도 맞춰 두면 깔끔합니다.)

동작: 썸네일 클릭·◀ ▶ 버튼·← → 키(뷰어에 포커스가 있을 때)·모바일 좌우 스와이프로 전환,
큰 사진을 클릭(또는 Enter)하면 라이트박스로 확대, Esc로 닫기.

### 서사(essay) 교체하기

`<article class="essay">` 안의 `<h2>`(제목), `.essay-dek`(한 줄 요약), `<p>`(본문),
`<h3><span class="h-no">01</span>소제목</h3>`, `<blockquote>`(인용)를 그대로 씁니다.

## 준비중 채우기

### 03 · 공공 · 기관 프로젝트

- `.soon-hero` 블록(준비중 상자)을 지우고, `case-01.html`의 `<section class="viewer">`를 복사해
  사진 수에 맞게 고칩니다.
- 맨 아래 `soon-list`("수록 예정") 표는 사진이 채워지면 지웁니다.
- kicker의 `준비중` 글자를 지웁니다.

### 05 · 06 · 영상 제작

세 영역이 이미 잡혀 있습니다: **01 샘플 영상 · 02 썸네일 · 제작 과정 · 03 프롬프트 공개**.

- **샘플 영상** — `.film-slot`을 지우고:

```html
<div class="film-frame">
  <video controls playsinline preload="metadata" poster="../assets/gallery/case-05-poster.jpg">
    <source src="../assets/gallery/case-05.mp4" type="video/mp4">
  </video>
</div>
```

- **썸네일 · 제작 과정** — `.proc-grid`의 6칸(`proc-slot`)에서 `<span class="p-soon">준비중</span>`을 지우고
  `<img src="../assets/…" alt="…">`을 넣습니다. (1:1 정사각형)
- **프롬프트 공개** — `<pre class="prompt-code" id="prompt-code">` 안의 샘플을 실제 프롬프트로 교체합니다.
  `[ ]` 라벨은 `<span class="k">…</span>` 로 감싸면 코발트색이 됩니다. `프롬프트 복사` 버튼은 이 글자를 그대로 복사합니다.
- 서사 끝의 `.essay-note`("준비중 — …")는 실제 공개 후 지웁니다.
- 갤러리 카드(03·05·06)는 `index.html`의 `<!-- 03B MOCKUP GALLERY -->` 섹션에서
  `gal-thumb--soon` 블록을 이미지로 교체하고 `.gal-foot`의 `준비중`을 고칩니다.

## 갤러리 카드 (index.html)

- 썸네일 이미지: `assets/gallery/case-0N.jpg` (1:1 정사각형).
- 각 카드: `01 — F&B Branding` / 제목 / 한 줄 설명 / 연도·도구, 링크는 새 창(`target="_blank"`).
- 케이스 순서: 01 삼오정 → 02 레오 → 03 공공기관 → 04 AI 특강 → 05 영상제작 1 → 06 영상제작 2 → (01).
  하단 `case-nav`의 이전/다음 링크도 같은 순서로 맞춥니다.
