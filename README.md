# soofineday-portfolio — 영문 에디토리얼 빌드 (v2.1)

수파인데이(Soofineday) 웹 포트폴리오 최종 시안. 정적 파일 3개 + 이미지.
v2(영문 에디토리얼)를 사용자 확정 조건에 맞춰 다듬은 **v2.1**입니다.

```
index.html      구조·카피 (전부 영문, <html lang="en">)
style.css       디자인 토큰·레이아웃·반응형
script.js       스크롤·전환·모션 (단일 rAF 루프)
assets/         작업 이미지 3장 (포스터·강의 슬라이드·상장)
docs/design.md  설계안 (IA·카피·토큰·모션 스펙·v2.1 변경 기록)
screens_v21/    v2.1 검증 스크린샷 (데스크톱·모바일·누아르·메뉴) — 배포 파일 아님
```

## v2 → v2.1에서 바뀐 것

| 항목 | v2 | v2.1 |
|---|---|---|
| 프로필 사진 | 히어로 바우하우스 체어 컷 · 데스크 ELLE 흑백 · 문의 얼굴 스탬프 | **전부 제거.** 히어로는 세로 헤어라인+회전 캡스, 데스크는 타이포 명패, 문의는 SVG 원형 씰로 대체 |
| 제목 서체 | Instrument Serif | **Cormorant Garamond** (300–600, 로만·이탤릭) |
| 본문·캡션 | Pretendard | **Plus Jakarta Sans** (+ 한글은 Pretendard 폴백) |
| 문의 메일 | `hello@soofineday.com` (가짜) | **krystalssoo@naver.com** |
| 인스타그램 | `href="#"` | **https://www.instagram.com/soofined** |
| 노션 | `href="#"` 자리표시자 | **삭제** |
| 영문 이름 | Krystal Soo | **Krystal · Goo SooJeong** (명패·타이틀카드) |
| 작업 05 (수상) | 영화제 이름만, 연도 오기 | **상장 원본 기준 사실로 확정** — 2022 부산 피란수도 · 2022 예천국제스마트폰영화제 장려상 「별주부들의 특별한 출장」 · 2024 KOSAC 영상 콘텐츠 챌린지 파이널리스트 「City Beat」 |
| Case notes | `href="#"` 죽은 링크 5개 | **삭제** (케이스 상세 페이지는 2차 작업) |
| 푸터 | `Preview v2.0 · EN` | `Portfolio v2.1 · EN` |

유지된 것: `IN CREAM` ↔ `IN NOIR` 토글(localStorage 기억), 35mm 필름 그레인 + 오후 햇살,
zhenyary식 메뉴/조판, robin-noguier식 관성 스크롤·패럴랙스·섹션 색 크로스페이드, 플루이드 반응형.

## 여는 법

- 파일을 그냥 더블클릭해도 동작합니다(`index.html`).
- 폰트는 Google Fonts(Cormorant Garamond · Plus Jakarta Sans)와 jsDelivr(Pretendard)에서 불러옵니다. 오프라인이면 시스템 폰트로 대체됩니다.
- 로컬 서버로 볼 때: `python3 -m http.server 8000` → <http://localhost:8000>

## 손보는 곳

| 무엇 | 어디 |
|---|---|
| 색·타입 크기 | `style.css` 상단 `:root` 토큰 (`--display`는 로비 워드마크, `--h1~--h3`는 섹션 제목) |
| 폰트 | `index.html`의 Google Fonts 링크 + `style.css` `--serif`/`--sans` |
| 카피 | `index.html` 섹션 안 텍스트 |
| 수상 내역 | `index.html` 케이스 05의 `.award-list` |
| 모션 속도 | `script.js` `frame()` 안의 `0.105`(관성), `data-speed`(패럴랙스) |
| 이미지 | `assets/` 파일 교체 (파일명 유지하면 코드 수정 불필요) |

## 메모

- 프로필 사진 원본 3장(`hero-sofa.jpg`·`about-bw.jpg`·`stamp-bw.jpg`)은 사이트에서 빼고 `work/soofineday-archive/removed-portraits-v2/`에 보관했습니다.
- 상장 이미지(`award-yecheon.jpg`)는 문서라서 그대로 두었습니다(이름이 감독으로 인쇄되어 있음).
- 남은 일: 실제 호스팅 배포(Vercel/Cloudflare Pages + `soofineday.com` 연결), 케이스 상세 페이지(2차).
