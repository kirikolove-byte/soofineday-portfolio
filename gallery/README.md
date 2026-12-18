# Mockup Gallery — 케이스 교체 안내

`soofineday.com` 갤러리 섹션(`index.html#gallery`)과 6개 웹진 상세 페이지의 구조입니다.
디자인 파일이 도착하면 아래 순서대로 갈아끼우면 됩니다.

## 구성

| 케이스 | 제목 | 파일 | 상태 (2026-12-18) |
| --- | --- | --- | --- |
| 01 | 1963 삼오정 | `case-01.html` | 썸네일 있음 (`assets/gallery/case-01.jpg`) |
| 02 | LEO HYROX | `case-02.html` | 썸네일 있음 (`assets/gallery/case-02.jpg`) |
| 03 | 공공 · 기관 프로젝트 | `case-03.html` | **준비중** — 대표 이미지·작업 이미지 없음 |
| 04 | AI 특강 | `case-04.html` | 썸네일 있음 (`assets/gallery/case-04.jpg`) |
| 05 | 생성형 AI 영상 제작 1 | `case-05.html` | **준비중** — 영상·제작 과정·프롬프트 슬롯 |
| 06 | 생성형 AI 영상 제작 2 | `case-06.html` | **준비중** — 영상·제작 과정·프롬프트 슬롯 |

공통: `gallery.css`, `gallery.js`.
지켜야 할 규칙: 이미지 위에 글자·라벨·배지 금지(글자는 이미지 바깥 아래 캡션에), 수직수평 0도, 갤러리 썸네일은 1:1 정사각형.

## 1. 갤러리 썸네일 바꾸기 (index.html)

`index.html`의 `<!-- 03B MOCKUP GALLERY -->` 섹션 안, 각 케이스의 `<li class="gal-cell">` 주석(01~06)을 찾습니다.

- 썸네일 이미지는 `assets/gallery/case-0N.jpg` (1:1 정사각형)로 저장합니다.
- 준비중 칸(현재 03 · 05 · 06)은 이렇게 되어 있습니다.

```html
<figure class="gal-thumb gal-thumb--soon">
  <span class="gal-soon">
    <span class="gal-soon-en" lang="en">Archiving Soon</span>
    <span class="gal-soon-kr">준비중</span>
  </span>
</figure>
```

- 이미지가 생기면 위 블록을 아래처럼 바꾸고, 캡션의 `준비중` 문구를 연도·도구로 고칩니다.

```html
<figure class="gal-thumb">
  <img src="assets/gallery/case-03.jpg" alt="설명" width="1200" height="1200" loading="lazy" decoding="async">
</figure>
```

## 2. 웹진 상세 페이지 — 준비중 페이지(03) 채우기

`gallery/case-03.html`:

- `<div class="frame frame--soon frame--wide">…</div>` 를 지우고 그 자리에

```html
<div class="frame">
  <img src="../assets/…" alt="…" width="1200" height="800" loading="lazy" decoding="async">
</div>
```

- `<!-- 이미지가 준비되면 아래 목록을 실제 이미지 <figure> 로 바꾸고 … -->` 주석 아래 `soon-list` 블록은 지우고,
  같은 자리에 `<section class="case-seq">` 안에 `<figure class="seq-full">`(전체 폭) 또는 `<div class="seq-duo">`(2단)을 씁니다.
- 케이스 상단 kicker의 `준비중`, `<dd>준비중</dd>` 캡션도 실제 내용으로 고칩니다.

## 3. 웹진 상세 페이지 — 영상 케이스(05 · 06) 채우기

두 페이지 모두 같은 세 섹션이 있습니다: **01 샘플 영상 · 02 썸네일 · 제작 과정 · 03 프롬프트 공개**.

- **샘플 영상** — `<div class="film-slot">…</div>`(영상 준비중 슬롯)을 지우고 아래처럼 넣습니다.
  영상은 `assets/gallery/case-05.mp4`, 포스터는 `assets/gallery/case-05-poster.jpg` 권장.

```html
<div class="film-frame">
  <video controls playsinline preload="metadata" poster="../assets/gallery/case-05-poster.jpg">
    <source src="../assets/gallery/case-05.mp4" type="video/mp4">
  </video>
</div>
```

- **썸네일 · 제작 과정** — `<ol class="proc-grid">` 의 6칸(`proc-slot`)은 준비중 슬롯입니다.
  이미지가 생기면 각 칸의 `<span class="p-soon">준비중</span>` 을 지우고 `<img src="../assets/…">` 를 넣습니다.
  (1:1 정사각형 이미지 · `.proc-slot` 은 이미 aspect-ratio 1/1)

- **프롬프트 공개** — `<pre class="prompt-code" id="prompt-code">` 안의 샘플 6줄(`[SCENE]` … `[ACTION]`)을
  실제 사용한 프롬프트로 바꿉니다. `[ ]` 라벨은 `<span class="k">…</span>` 로 감싸면 코발트색이 됩니다.
  오른쪽 `프롬프트 복사` 버튼은 이 `<pre>` 안의 글자를 그대로 복사합니다.

## 4. 케이스 순서

하단 `← Prev · Gallery · Next →`(`<nav class="pager">`)와 갤러리 그리드를 같은 순서로 맞춥니다.
순서: 01 삼오정 → 02 레오 → 03 공공기관 → 04 AI 특강 → 05 영상제작 1 → 06 영상제작 2 → (01).
