# POSEIDON Front — 스타일 가이드라인

**브라우저에서 보기:** 로컬 서버 루트에서 [`/styleguide.html`](./styleguide.html) 을 열면 동일 규칙과 **`output.css` 기반 컴포넌트 미리보기**(Members 탭, 멘토 목록 등)를 함께 볼 수 있습니다.

이 문서는 `poseidon_front` 저장소에서 UI·스타일을 맞출 때의 **공통 규칙**입니다. Figma 시안과의 정합성, 유지보수, 빌드 파이프라인을 기준으로 정리했습니다.

---

## 1. 스타일 스택 (요약)

| 구분 | 용도 |
|------|------|
| **Tailwind CSS v4** | 유틸리티 + `@theme` + `@layer` + `@apply` |
| **`src/input.css`** | Tailwind 진입점. `@source`로 HTML/JS 스캔. **POSEIDON 서브페이지(레일, Members, Publications 등)** `@layer components` + **랜딩(`index.html`) 전용** 블록(생태계 트랙·데이터센터 탭 등, 레이어 밖 일반 규칙) |
| **`src/output.css`** | CLI 빌드 산출물 — **랜딩·서브 공통**으로 페이지에서 **반드시** 로드 |
| **`css/common.css`** | 폰트 face, 리셋 일부, **전역 스크롤바 비표시** 등 레거시·전역 |
| **`css/style.css`** | 기존 공통·팝업 등 |

모든 POSEIDON HTML은 **`/src/output.css`** 한 번으로 Tailwind·컴포넌트·랜딩 보조 스타일을 함께 로드합니다. **별도 `css/poseidon-*.css` 링크는 두지 않습니다.**

---

## 2. 하지 말 것 / 할 것

### 하지 말 것

- **`css/` 아래 페이지별 `poseidon-*.css`를 새로 쪼개서 두지 않기**  
  예: `poseidon-members.css`, `poseidon-architecture.css`처럼 파일을 페이지마다 늘리지 않습니다.
- 서브페이지 전용 스타일을 **`style.css`에 임의로 뭉치기** (역할이 겹침)

### 할 것

- **서브페이지·공통 POSEIDON UI** → `src/input.css`에만 추가  
  - 반복되는 블록은 `@layer components { ... }` 안에 **BEM 클래스 + `@apply`** 또는 필요 시 소량의 일반 속성.
- **페이지 한 장만의 특이 레이아웃** → 가능하면 **HTML에 Tailwind 유틸**을 직접 적어 길이를 줄이기 (`pages/architecture.html` Trident 섹션 참고).
- **랜딩 전용(애니메이션·복잡한 가상 요소 등)** → `src/input.css` 하단( `@layer components` **밖** )에 일반 CSS로 추가하거나, 가능하면 해당 HTML의 Tailwind 유틸로 처리.

---

## 3. Tailwind 빌드

```bash
npx @tailwindcss/cli -i ./src/input.css -o ./src/output.css --watch
```

- HTML/JS 변경 시 `@source` 경로에 포함되면 스캔됩니다.
- PR 전 **`output.css`가 최신인지** 확인하는 것을 권장합니다.

---

## 4. 디자인 토큰 (`src/input.css` — `@theme`)

프로젝트에서 정의한 예시:

- **`--color-poseidon-accent`**: `#4d97ff` — 라이트 서브 페이지 배지·강조 (Figma `4d97ff` 계열)
- **`--color-poseidon-accent-bright`**: `#9fd4ff` — 랜딩 데이터센터 탭 그라데이션 상단 등
- **`--color-poseidon-surface`**: `#212121` — 랜딩 다크 배경 등
- **`--font-rajdhani`**: Rajdhani 스택 — 유틸 **`font-rajdhani`**
- **`--font-pretendard`**: Pretendard 스택 — 유틸 **`font-pretendard`**

자주 쓰는 **하드코딩 색** (Figma와 맞춘 값):

- **브랜드 블루(로고·헤더 강조)**: `#006aff`
- **라이트 테두리**: `border-black/10`, `border-black/20`
- **멘토 카드 테두리**: `rgba(0,0,0,0.4)` → 유틸로는 `border-black/40` 등으로 맞출 것

새 Figma 색이 들어오면 **가능하면 `@theme`에 변수 추가** 후 유틸/ `@apply`에서 참조하는 방향을 권장합니다.

---

## 5. 타이포그래피

| 용도 | 폰트 | 비고 |
|------|------|------|
| 영문 타이틀·수치·네비 | **Rajdhani** | Google Fonts `400–700` 로드. 마크업에는 **`font-rajdhani`** (`@theme`의 `--font-rajdhani`) |
| 본문·한글 | **Pretendard** | `css/common.css` `@font-face` 로컬. 마크업에는 **`font-pretendard`** |
| 아이콘 폰트 | **XEIcon** | `xeicon.min.css` |

**`style="font-family: …"` 인라인은 쓰지 않습니다.** 필요한 요소에 `font-rajdhani` / `font-pretendard`를 붙입니다.

---

## 6. 레이아웃·브레이크포인트

- **좌측 레일(세로 고정 링크)**: `xl` (**1280px**) 이상에서만 표시 (`poseidon-members-rail`).  
  본문 행 높이까지만 스트레치하고, 링크 블록은 `sticky`로 헤더 아래에 붙이는 패턴을 유지합니다.
- **Members 사이드 네비 폭**: **1280~1535px** 구간 **300px**, **1536px** 이상 **400px** (`poseidon-members-sidenav`, `src/input.css`).
- **Members 사이드 섹션 구분선**: 좌우에서 띄운 가로선(Figma **65:3368** — `__section:not(:last-child)::after`, 패딩과 동일 인셋).
- **서브페이지 본문 가로 패딩**: `xl:px-[120px]` 등 Figma와 맞춘 값 사용.
- **최대 폭**: 페이지별로 `max-w-[1920px]`, 콘텐츠 블록 `max-w-5xl` / `max-w-[1080px]` 등 시안에 맞게 조정.

---

## 7. HTML·컴포넌트 규칙

### 헤더 / 푸터

- **헤더**: `js/script.js`가 **`components/header.html` 한 종류**를 `<header id="header"></header>`에 로드합니다(루트는 `components/`, `pages/*`는 `../components/`). **랜딩(`index.html`)**도 동일하게 로드합니다. URL별 GNB 활성 표시는 사용하지 않습니다.
- 푸터는 `js/script.js`에서 `#footer` 로드 (`components/footer.html`).
- **동작 스크립트**는 페이지별 파일로 쪼개지 않고 **`js/script.js`** 한 곳에 두고, 필요 시 `init*` 함수로 나눕니다 (예: 멘토 필터 `initMentorFilters`, 랜딩 탭 `initDataCenterTabs`). 외부 라이브러리(`jquery.js`, `swiper.min.js` 등)만 별도 파일로 둡니다.

### `<body>` / 페이지 루트

- **`body`에는 Tailwind 등 유틸 클래스를 붙이지 않습니다.** 배경·텍스트 색·안티앨리어싱·최소 높이 등은 `<body>` 직하위 **단일 래퍼 `div`**에만 적습니다 (랜딩: `bg-[#212121] text-white antialiased`, 서브·스타일가이드: `min-h-screen bg-white text-black antialiased`). 스크립트 태그는 래퍼 밖·`body` 안쪽에 둡니다.

### BEM (서브페이지)

- **레일**: `poseidon-members-rail`, `__body`, `__stack`, `__slot`, `__rotated`, `__icon`, `__label`, `__rule`
- **사이드 네비(Members)**: `poseidon-members-sidenav`, `__section`, `__head`, `__eyebrow`, `__title`, `__list`, `poseidon-members-filter`, `poseidon-members-tab` — 섹션 타이틀(`__title`)은 **항상 검정**(Figma). 다른 페이지 구역은 `poseidon-members-sidenav__section--not-current`로 **해당 섹션의 목록 링크 행만** 연하게.
- **멘토 카드**: `mentor-card`, `__inner`, `__top`, `__photo`, `__intro`, `__intro-head`, `__names`, `__logo-inline`, `__below`, `__section`, `__footer`, 상태 `is-filtered-out`
- **Publications**: `poseidon-publications`, `__title`, `__toolbar`, … `pub-card`, `__media`, `__external`, …

새 섹션을 추가할 때 **이미 있는 블록과 같은 역할이면 클래스를 재사용**하고, 정말 새 패턴만 BEM으로 추가합니다.

### 라우팅·경로

- 세부 페이지 HTML은 **`pages/`** 에 둡니다 (`pages/members.html` 등).
- 내부 내비·푸터 링크는 **`/pages/members.html`**, **`/pages/publications.html`**, **`/pages/architecture.html`** 처럼 **`/pages/`** 접두를 사용합니다. 랜딩만 루트 **`/index.html`** 입니다.

### Members 상단 분야 탭 (`poseidon-members-tab`)

- Figma 노드 **65:3418** 기준: 활성 탭은 **하단 `2px solid #006aff`**, **`padding-bottom: 24px` (`1.5rem`)**, 라벨은 검정·Rajdhani. 비활성은 **`opacity: 0.4`**.
- 스타일 정의는 **`src/input.css`** 의 `@layer components` 에 둡니다. 탭에 **`border-transparent` 같은 하단 보더를 덮는 유틸을 붙이지 않습니다** (컴포넌트 `border-bottom-color`가 무력화됨).
- `js/script.js` 의 **`initMentorFilters()`** 가 탭 클릭 시 **`is-active`** 와 **`aria-selected`** 를 함께 갱신합니다.

### 멘토 카드 · 연구 분야 목록

- 카드 마크업·아이콘(`icon_mail`, `icon_website` 등)·이름/리스트 타이포는 **`pages/members.html`** 첫 카드를 기준으로 통일합니다.
- 연구 키워드 **`ul`**: 카드 그리드 정렬용 **`min-h-[5.5rem] sm:min-h-[6.5rem]`** (약 4줄 분량)만 두고, **`max-height`는 두지 않습니다** (내용이 늘면 아래로 확장).
- 각 **`li`** 에 **`font-rajdhani`**, `ul`에는 `text-black`·`leading-snug` 등 공통 타이포를 둡니다.

### 접근성

- 스크린리더 전용 문구는 Tailwind **`sr-only`** (또는 동일 역할 유틸).
- 아이콘만 있는 버튼·링크는 **`aria-label`**.
- 탭·필터는 **`role`**, **`aria-current`**, **`aria-selected`** 등 HTML 시맨틱에 맞게 유지.

---

## 8. 이미지·에셋

- POSEIDON 정적 이미지 기본 경로: **`/images/`** (파일은 `images/` 루트에 두고, URL은 `/images/파일명` 형태로 참조).
- Figma MCP 등으로 받은 에셋은 **가능하면 로컬에 저장**하고 URL은 만료를 고려해 **상대 경로**로 참조합니다.

---

## 9. 시각 가이드 (`styleguide.html`)

- 이 MD와 **`styleguide.html`** 은 **동일 규칙**을 반영합니다. 브라우저에서는 **`/styleguide.html`** 에서 요약과 함께 **`output.css`가 적용된 컴포넌트 미리보기**(Members 탭, 멘토 연구 `ul`, 토큰 칩 등)를 확인할 수 있습니다. 스타일·마크업 규칙을 바꾸면 **데모 블록도 함께** 맞춥니다.

---

## 10. 스크롤바

- **전역으로 스크롤바를 표시하지 않음** (`css/common.css`). 스크롤 동작은 유지합니다.  
  특정 영역만 스크롤이 필요하면 `overflow-auto` 등은 그대로 두고, 디자인상 막대가 필요할 때만 예외를 팀과 합의해 별도 처리합니다.

---

## 11. 랜딩 vs 서브

| 페이지 유형 | 대표 파일 | 스타일 참고 |
|-------------|-----------|--------------|
| 다크 랜딩 | `index.html` | `src/output.css`(input 하단 랜딩 블록 포함) + HTML 유틸 |
| 라이트 서브 | `pages/members.html`, `pages/architecture.html`, … | `src/output.css` + `input.css` `@layer components` |

---

## 12. Figma와의 작업 순서 (권장)

1. 노드 URL에서 `fileKey`, `node-id` 추출.
2. 시안에 맞춰 **토큰·간격·타이포**를 위 규칙에 맞게 배치.
3. 스타일은 **`input.css` 또는 HTML 유틸**로만 추가하고, **페이지별 `css/poseidon-*.css` 신설은 지양**.
4. 정적 빌드 후 주요 뷰포트(`xl`, `sm`)에서 한 번씩 확인.

---

## 13. 변경 이력 메모

- **CSS 한 파이프라인**: `css/poseidon-landing.css` 제거. 랜딩 보조(생태계 트랙·데이터센터 탭 등)는 **`src/input.css` 하단**( `@layer components` 밖)에 두고 **`output.css`** 로만 배포합니다.
- **헤더 단일화**: `header-architecture.html` 등 분리 파일 제거. **`components/header.html`** 만 로드합니다. **`index.html`** 도 빈 `#header`에 동일 파일을 로드합니다.
- **스크립트**: **`js/members-page.js`** 제거 → **`js/script.js`** 의 `initMentorFilters`, `initDataCenterTabs` 등으로 통합합니다.
- **경로**: 세부 페이지는 **`pages/`** , 링크는 **`/pages/*.html`** 입니다.
- **마크업**: **`body`에 유틸 클래스를 붙이지 않습니다.** 테마는 **`body` 직하위 단일 `div`** 에만 둡니다.
- **폰트**: **`style="font-family: …"` 인라인 금지.** `@theme` 의 **`font-rajdhani`**, **`font-pretendard`** 유틸을 사용합니다.
- **이미지**: **`images/`** 루트에 파일만 두고 URL은 **`/images/파일명`** 입니다 (`images/poseidon/` 등 하위 폴더 없음).
- **Members 탭**: Figma **65:3418** — 활성 **`#006aff` 2px** 하단선, **`aria-selected`** 와 `is-active` 동기화.
- **멘토 카드**: 카드 간 **`ul` 최소 높이**만 통일, **최대 높이 제한 없음**; 카드 마크업·아이콘 경로는 첫 카드 기준으로 맞춥니다.

---

문의나 예외가 필요하면 팀 컨벤션에 맞춰 이 파일을 업데이트하면 됩니다.
