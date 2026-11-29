# Imweb Design & Automation Project

아임웹(Imweb) 웹사이트의 **커스텀 디자인 고도화(`design/`)**와 추후 **아임웹 Open API 기반 데이터 자동화 및 MCP 서버(`automation/`)** 확장을 함께 관리하기 위한 통합 프로젝트입니다.

---

## 폴더 구조

```text
imweb-design-automation/
├── design/                 # 아임웹 디자인 고도화용 커스텀 CSS / JS
│   ├── style.css           # 방어적 CSS 규칙과 디자인 토큰이 적용된 스타일시트
│   └── script.js           # 전역 충돌을 방지한 IIFE 기반 인터랙션 스크립트
├── automation/             # (예정) 아임웹 Open API 연동 및 MCP 서버 확장 공간
│   ├── .env.example        # API 인증 정보 환경변수 템플릿
│   └── README.md           # 추후 자동화 아키텍처 가이드
├── .gitignore              # 민감 정보(.env) 및 빌드 산출물 제외 설정
└── README.md               # 프로젝트 전체 가이드
```

---

## 방어적 CSS & JS 작성 규칙

아임웹은 자체 레이아웃 클래스(`.doz_sys`, `.section_wrap`, `.inside`, `.col-dz`)와 Bootstrap 기반 스타일, jQuery를 기본으로 사용합니다. 충돌을 막기 위해 아래 규칙을 유지합니다.

### CSS (`design/style.css`)
1. **접두사 통일**: 모든 커스텀 클래스는 `.iw-`, CSS 변수는 `--iw-` 접두사를 사용합니다.
2. **스코프 격리**: 커스텀 HTML/코드 위젯 최상단에 `.iw-scope` 클래스를 감싸고, 모든 스타일을 `.iw-scope` 내부로 제한합니다.
3. **전역 태그/리셋 금지**: `body`, `p`, `a`, `h1~h6`, `*` 등에 전역 스타일을 직접 지정하지 않습니다.
4. **`!important` 최소화**: 아임웹 인라인 스타일이나 기본 위젯을 덮어써야 할 때만 섹션/위젯 ID(`#s...`, `#w...`) 하위로 범위를 좁혀 사용하고 `/* [override] 사유 */` 주석을 남깁니다.
5. **z-index 안전 대역**: 아임웹 헤더/모달과 겹치지 않도록 커스텀 요소는 `1~99` 범위를 사용합니다.
6. **반응형 분기점**: 아임웹 기본 기준인 `991px`(태블릿/모바일)과 `767px`(소형 모바일)에 맞춰 작성합니다.

### JavaScript (`design/script.js`)
1. **IIFE 격리**: 전역 스코프(`window`)를 오염시키지 않습니다.
2. **중복 실행 방지**: `window.__IW_CUSTOM_INIT__` 플래그로 1회 초기화를 보장합니다.
3. **Vanilla JS**: 아임웹 내부 jQuery 버전과 충돌하지 않도록 순수 JS로 작성합니다.
4. **Null-Safe**: 페이지마다 존재하지 않는 요소가 있을 수 있으므로 항상 DOM 존재 여부를 확인합니다.

---

## 아임웹 적용 방법

### 방법 1. 관리자 페이지에 직접 붙여넣기 (빠른 적용)
1. 아임웹 관리자 > **환경설정 > SEO, 헤더설정**으로 이동합니다.
2. **Header Code** 영역에 `<style>...</style>` 태그로 감싸 `design/style.css` 내용을 붙여넣습니다.
3. **Body Code** 영역에 `<script>...</script>` 태그로 감싸 `design/script.js` 내용을 붙여넣습니다.

### 방법 2. 외부 CDN(GitHub + jsDelivr 등)으로 연결 (버전 관리 추천)
이 프로젝트를 GitHub 저장소에 올린 뒤 태그/커밋 버전으로 로드하면 코드 수정 및 롤백이 편합니다.

```html
<!-- Header Code -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/<USER>/<REPO>@<TAG>/design/style.css" />

<!-- Body Code -->
<script defer src="https://cdn.jsdelivr.net/gh/<USER>/<REPO>@<TAG>/design/script.js"></script>
```

### 코드 위젯 사용 예시
아임웹 디자인 모드에서 **코드 위젯**을 추가할 때 최상위 래퍼에 `.iw-scope`를 부여합니다.

```html
<section class="iw-scope">
  <div class="iw-container">
    <span class="iw-eyebrow">Featured</span>
    <h2 class="iw-heading" data-iw-reveal>아임웹 커스텀 섹션 예시</h2>
    <div class="iw-grid iw-grid--3">
      <article class="iw-card" data-iw-reveal>카드 1</article>
      <article class="iw-card" data-iw-reveal>카드 2</article>
      <article class="iw-card" data-iw-reveal>카드 3</article>
    </div>
  </div>
</section>
```

---

## 추후 확장 로드맵 (`automation/`)

1. **Imweb Open API 클라이언트**: OAuth/API Key 기반 액세스 토큰 발급 및 상품·주문·회원 데이터 조회 모듈 구현
2. **MCP 서버 구축**: AI 에이전트가 아임웹 주문 현황, 재고, 고객 문의를 안전하게 조회·자동화할 수 있는 MCP 툴셋 제공
3. **운영 자동화 워크플로우**: 일일 매출 요약, 품절 알림, 외부 시트/CRM 동기화 등 자동화 스크립트 확장
