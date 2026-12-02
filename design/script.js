/**
 * ==========================================================================
 * 우산장학회 (woosanschol.imweb.me) Custom Interactive Script - script.js
 * ==========================================================================
 * 목적:
 *   아임웹 기본 스크립트(jQuery 등)와 충돌하지 않도록 격리된 환경(IIFE)에서
 *   우산장학회 메인 페이지의 UI 인터랙션과 템플릿 잔재 정리를 수행합니다.
 *
 * 작성 규칙 (Defensive JS Rules):
 *   1. 전역 오염 방지: IIFE 내부 캡슐화
 *   2. 중복 실행 방지: `window.__IW_CUSTOM_INIT__` 플래그
 *   3. Vanilla JS & Null-Safe: jQuery 비의존, 모든 DOM 조회에 존재 여부 확인
 * ==========================================================================
 */

(function (window, document) {
  'use strict';

  const SCRIPT_VERSION = '20261202-v2';
  if (window.__IW_CUSTOM_INIT_VER__ === SCRIPT_VERSION) {
    return;
  }
  window.__IW_CUSTOM_INIT_VER__ = SCRIPT_VERSION;
  window.__IW_CUSTOM_INIT__ = true;

  /* ------------------------------------------------------------------------
     01. Configuration
     ------------------------------------------------------------------------ */
  const CONFIG = {
    scrollHeaderThreshold: 40,
    revealRootMargin: '0px 0px 120px 0px',
    revealThreshold: 0.01,
    smoothAnchorSelector: '.iw-scope a[href^="#"][data-iw-smooth]',
    // 메인 페이지에서 부드럽게 등장시킬 주요 콘텐츠 블록
    autoRevealTargets: [
      '#text_w202611051c7462da5235e',
      '#text_w20261104f47a0b5d22a02',
      '#w20261104fd981dd5bf73d',
      '#s202611024bad952154152 .col-dz.col-dz-4',
    ],
  };

  /* ------------------------------------------------------------------------
     02. Utilities
     ------------------------------------------------------------------------ */
  function onReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
    } else {
      callback();
    }
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /* ------------------------------------------------------------------------
     03. Modules
     ------------------------------------------------------------------------ */

  /**
   * 모듈 A: 쇼핑몰·호텔 템플릿 잔재 DOM 완전 제거
   * 1) '+1,000 P' 적립금 툴팁
   * 2) /PremireDeluxe 영문 호텔 데모 갤러리(#s202611029de840ff9e3b3)
   * 3) 전 페이지 쇼핑 장바구니 모듈(fo-shopping-add-to-cart, magnet-shell)
   * 4) 동적 로그인 팝업 내 '비회원 예약 조회' / '비회원 주문조회' 모달(MutationObserver 감시)
   */
  function purgeShopAndHotelNodes(root) {
    const scope = root && typeof root.querySelectorAll === 'function' ? root : document;

    const joinTriggers = scope.querySelectorAll(
      '#doz_header_wrap a.join_tooltip, #w20261102fc0492b8dfdf8 a.join_tooltip'
    );
    joinTriggers.forEach(function (el) {
      el.removeAttribute('data-toggle');
      el.removeAttribute('data-original-title');
      el.removeAttribute('title');
    });

    // 정적·동적 쇼핑/호텔 잔재 노드 제거
    const removeSelectors = [
      '#doz_header_wrap .login_btn_item .tooltip',
      '#s202611029de840ff9e3b3',
      '#w20261102a6c2bc228966d',
      'magnet-shell[data-manifest-url*="fo-shopping"]',
      'fo-shopping-add-to-cart',
      '#fo-shopping-add-to-cart',
      '.modal_article.non_member_login',
    ];

    removeSelectors.forEach(function (selector) {
      scope.querySelectorAll(selector).forEach(function (node) {
        node.remove();
      });
    });

    // 로그인 팝업 내 '비회원 예약 조회' 버튼 및 바로 위 구분선 제거
    scope
      .querySelectorAll('.modal_article.login .non_btn, .modal_article.login a[onclick*="openGuestLogin"]')
      .forEach(function (btn) {
        const prev = btn.previousElementSibling;
        if (prev && prev.classList && prev.classList.contains('divider')) {
          prev.remove();
        }
        btn.remove();
      });
  }

  function cleanTemplateRemnants() {
    purgeShopAndHotelNodes(document);

    // 로그인/모달이 AJAX로 열릴 때마다 비회원 예약·주문조회 요소를 즉시 제거
    if (typeof window.MutationObserver === 'function' && document.body) {
      const observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (mutation) {
          mutation.addedNodes.forEach(function (node) {
            if (node.nodeType === 1) {
              purgeShopAndHotelNodes(node);
              if (
                node.matches &&
                node.matches(
                  '.modal_article.non_member_login, magnet-shell[data-manifest-url*="fo-shopping"], fo-shopping-add-to-cart'
                )
              ) {
                node.remove();
              }
            }
          });
        });
      });

      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  /**
   * 모듈 B: 스크롤 상태 감지 (body.iw-is-scrolled 토글)
   */
  function initScrollState() {
    let ticking = false;

    function update() {
      const isScrolled = window.scrollY > CONFIG.scrollHeaderThreshold;
      document.body.classList.toggle('iw-is-scrolled', isScrolled);
      ticking = false;
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );

    update();
  }

  /**
   * 모듈 C: 스크롤 리빌 애니메이션
   * 커스텀 `[data-iw-reveal]` 요소와 메인 페이지 주요 카드에 부드러운 등장 효과를 적용합니다.
   */
  function initScrollReveal() {
    // 메인 페이지 주요 블록에 data-iw-reveal 자동 마킹
    CONFIG.autoRevealTargets.forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el) {
        if (!el.hasAttribute('data-iw-reveal')) {
          el.setAttribute('data-iw-reveal', '');
        }
      });
    });

    const targets = document.querySelectorAll('[data-iw-reveal]');
    if (!targets.length) {
      return;
    }

    if (prefersReducedMotion() || typeof window.IntersectionObserver === 'undefined') {
      targets.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: CONFIG.revealRootMargin,
        threshold: CONFIG.revealThreshold,
      }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /**
   * 모듈 D: 부드러운 앵커 스크롤
   */
  function initSmoothAnchors() {
    const links = document.querySelectorAll(CONFIG.smoothAnchorSelector);
    if (!links.length) {
      return;
    }

    links.forEach(function (link) {
      link.addEventListener('click', function (event) {
        const href = link.getAttribute('href');
        if (!href || href === '#') {
          return;
        }

        const target = document.querySelector(href);
        if (!target) {
          return;
        }

        event.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion() ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    });
  }

  /**
   * 모듈 E: 후원 안내(/26) 원클릭 '계좌번호 복사' 카드 생성
   * 기존 일반 텍스트 계좌 문구를 스타일링된 카드 + 복사 버튼으로 업그레이드합니다.
   */
  function initDonateAccountCard() {
    const donateWidget = document.querySelector('#text_w20261108fc899b4cd386e');
    if (!donateWidget || donateWidget.querySelector('.iw-donate-card')) {
      return;
    }

    const paragraphs = donateWidget.querySelectorAll('p');
    let targetParagraph = null;
    paragraphs.forEach(function (p) {
      if (p.textContent && p.textContent.indexOf('807-15-0001362') !== -1) {
        targetParagraph = p;
      }
    });

    if (!targetParagraph) {
      return;
    }

    const accountNumber = '807-15-0001362';
    const card = document.createElement('div');
    card.className = 'iw-donate-card';
    card.innerHTML =
      '<div class="iw-donate-card__info">' +
      '  <span class="iw-donate-card__label">후원 계좌 안내</span>' +
      '  <strong class="iw-donate-card__account">산림조합 807-15-0001362</strong>' +
      '  <span class="iw-donate-card__holder">예금주: 우산장학회</span>' +
      '</div>' +
      '<button type="button" class="iw-copy-btn" aria-label="후원 계좌번호 복사">계좌번호 복사</button>';

    const copyBtn = card.querySelector('.iw-copy-btn');
    copyBtn.addEventListener('click', function () {
      function markCopied() {
        copyBtn.textContent = '복사 완료 ✓';
        copyBtn.classList.add('is-copied');
        window.setTimeout(function () {
          copyBtn.textContent = '계좌번호 복사';
          copyBtn.classList.remove('is-copied');
        }, 2400);
      }

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard
          .writeText(accountNumber)
          .then(markCopied)
          .catch(function () {
            fallbackCopy(accountNumber, markCopied);
          });
      } else {
        fallbackCopy(accountNumber, markCopied);
      }
    });

    targetParagraph.style.display = 'none';
    targetParagraph.insertAdjacentElement('afterend', card);

    // Phase 3 확정: 함께하기(/26) 하단에 '이사·협력위원 입회 안내' 통합 섹션 추가
    const donateSectionInside = document.querySelector('#s20261108e63c26e9f7012 .inside');
    if (donateSectionInside && !donateSectionInside.querySelector('.iw-join-section')) {
      const joinBox = document.createElement('section');
      joinBox.className = 'iw-join-section';
      joinBox.setAttribute('aria-label', '이사 및 협력위원 입회 안내');
      joinBox.innerHTML =
        '<span class="iw-support-tag">열린 참여 · 정관 제13조</span>' +
        '<h3 class="iw-support-title">이사 · 협력위원 입회 안내</h3>' +
        '<p class="iw-support-desc">' +
        '  우산장학회는 뜻을 함께하는 누구나 참여할 수 있는 우리 모두의 장학회입니다.<br />' +
        '  정관에 따른 연 분담금과 5단계 입회 절차를 통해 장학회의 든든한 동반자가 되어 주세요.' +
        '</p>' +
        '<div class="iw-tier-list">' +
        '  <div class="iw-tier-row"><strong>위촉직 자문위원</strong><span>연 50만 원</span></div>' +
        '  <div class="iw-tier-row"><strong>이사</strong><span>연 30만 원</span></div>' +
        '  <div class="iw-tier-row"><strong>협력위원</strong><span>연 12만 원</span></div>' +
        '</div>' +
        '<p style="font-size:13px; color:#5a6560; margin:-10px 0 20px;">※ 위원 경조비 연 3만 원 별도 (고문 및 당연직 자문 제외)</p>' +
        '<div class="iw-steps-grid">' +
        '  <div class="iw-step-box"><span class="iw-step-box__num">STEP 01</span><p class="iw-step-box__text">입회신청서·동의서 접수</p></div>' +
        '  <div class="iw-step-box"><span class="iw-step-box__num">STEP 02</span><p class="iw-step-box__text">회원관리위원회 자격 심의</p></div>' +
        '  <div class="iw-step-box"><span class="iw-step-box__num">STEP 03</span><p class="iw-step-box__text">운영위원회 최종 의결</p></div>' +
        '  <div class="iw-step-box"><span class="iw-step-box__num">STEP 04</span><p class="iw-step-box__text">결과 안내 및 회비 납부</p></div>' +
        '  <div class="iw-step-box"><span class="iw-step-box__num">STEP 05</span><p class="iw-step-box__text">분과 배정 및 채널 초대</p></div>' +
        '</div>' +
        '<div class="iw-apply-actions">' +
        '  <a href="tel:055-361-0102" class="iw-apply-btn iw-apply-btn--primary">장학회 사무국 입회 문의 (055-361-0102)</a>' +
        '  <a href="/Notice" class="iw-apply-btn iw-apply-btn--outline">열린마당 바로가기</a>' +
        '</div>';
      donateSectionInside.appendChild(joinBox);
    }
  }

  function fallbackCopy(text, onSuccess) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      if (typeof onSuccess === 'function') {
        onSuccess();
      }
    } catch (e) {
      // 클립보드 접근 불가 환경은 조용히 무시
    }
    document.body.removeChild(textarea);
  }

  /**
   * 모듈 F: 공통 푸터 오타 및 전화번호 형식 방어적 보정
   */
  function cleanFooterTypos() {
    const footerInfo = document.querySelector('#doz_footer_wrap .custom-text-info');
    if (footerInfo) {
      footerInfo.querySelectorAll('p').forEach(function (p) {
        if (p.textContent && p.textContent.indexOf('Lincense') !== -1) {
          p.textContent = p.textContent.replace('Lincense', 'License');
        }
      });
    }

    const companyLine = document.querySelector('#footer-company-info-line');
    if (companyLine) {
      companyLine.querySelectorAll('.footer-company-info__item').forEach(function (item) {
        if (item.textContent && item.textContent.indexOf('0553610102') !== -1) {
          item.textContent = item.textContent.replace('0553610102', '055-361-0102');
        }
      });
    }
  }

  /**
   * 모듈 G: '장학사업'(/Rooms) → '우산 문화예술제'(/Deluxe) 자동 연결
   * 1) /Rooms 경로로 진입 시 즉시 /Deluxe로 리다이렉트
   * 2) 헤더·모바일 메뉴·푸터의 /Rooms 링크도 /Deluxe로 바로 연결
   */
  function initProgramRedirect() {
    const pathname = window.location.pathname.replace(/\/+$/, '');
    if (pathname.toLowerCase() === '/rooms') {
      window.location.replace('/Deluxe');
      return true;
    }

    document.querySelectorAll('a[href="/Rooms"], a[href="/Rooms/"]').forEach(function (link) {
      link.setAttribute('href', '/Deluxe');
    });

    return false;
  }

  /**
   * 모듈 H: 우산 문화예술제(/Deluxe) — 제2회 티저 배너 & 참가신청(준비중) 페이지
   * - /Deluxe: 곧 다가올 제2회 우산 문화예술제 안내 및 참가신청 링크(/Deluxe?apply=festival2) 삽입
   * - /Deluxe?apply=festival2: '현재 준비중' 참가신청 안내 페이지 렌더링
   */
  function initArtsFestivalSection() {
    const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (pathname !== '/deluxe') {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('apply') === 'festival2') {
      renderFestivalApplyPreparingPage();
      return;
    }

    const bodySection = document.querySelector('#s20261102043323ce0802a .inside');
    if (!bodySection || bodySection.querySelector('.iw-festival-banner')) {
      return;
    }

    const banner = document.createElement('section');
    banner.className = 'iw-festival-banner';
    banner.setAttribute('aria-label', '제2회 우산 문화예술제 안내');
    banner.innerHTML =
      '<span class="iw-festival-badge">2ND WOOSAN ARTS FESTIVAL · COMING SOON</span>' +
      '<h3 class="iw-festival-title">제2회 우산 문화예술제 · 미술 경연대회가 곧 찾아옵니다</h3>' +
      '<p class="iw-festival-desc">' +
      '  우산(右山) 윤현진 선생의 나눔과 배려 정신을 예술로 잇는 자리.<br />' +
      '  제1회의 따뜻한 울림에 이어, <strong>미술 경연대회</strong>로 펼쳐질 제2회 우산 문화예술제를 정성껏 준비하고 있습니다.' +
      '</p>' +
      '<div class="iw-festival-meta">' +
      '  <span class="iw-festival-pill">분야 · 미술 경연대회</span>' +
      '  <span class="iw-festival-pill">일정 · 추후 공지 (미정)</span>' +
      '  <span class="iw-festival-pill">장소 · 추후 공지 (미정)</span>' +
      '</div>' +
      '<div class="iw-festival-actions">' +
      '  <a href="/Deluxe?apply=festival2" class="iw-festival-cta">제2회 문화예술제 참가신청 →</a>' +
      '  <span class="iw-festival-subnote">세부 일정 확정 시 순차적으로 접수 오픈 예정</span>' +
      '</div>';

    bodySection.prepend(banner);
  }

  /**
   * 모듈 I: 메인 페이지 Stitch 2차 확정 섹션 자동 렌더링
   * - 5대 맞춤형 장학금 체계 (시행세칙 기준)
   * - 제2회 우산 문화예술제 · 미술 경연대회 하이라이트 배너
   * - 함께하기 (후원 계좌 복사 + 이사·협력위원 입회 안내)
   * ※ 가상 통계·'재단' 표기·미확인 상금/장소 없이 공식 사실만 반영
   */
  function initHomeStitchSections() {
    const pathname = window.location.pathname.replace(/\/+$/, '').toLowerCase();
    if (pathname !== '' && pathname !== '/index') {
      return;
    }

    const programSection = document.querySelector('#s202611024bad952154152');
    if (!programSection || document.querySelector('#iw-home-tracks')) {
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.id = 'iw-home-stitch-sections';
    wrapper.innerHTML =
      /* 1) 5대 맞춤형 장학금 체계 */
      '<section id="iw-home-tracks" class="iw-home-band iw-home-band--ivory" aria-label="5대 맞춤형 장학금 체계">' +
      '  <div class="iw-home-inner">' +
      '    <div class="iw-home-header">' +
      '      <span class="iw-home-eyebrow">SCHOLARSHIP TRACKS</span>' +
      '      <h2 class="iw-home-title">5대 맞춤형 장학금 체계</h2>' +
      '      <span class="iw-home-badge">양산시 3년 이상 거주 학생 · 매년 2월 정기 선발</span>' +
      '      <p class="iw-home-sub">시행세칙에 따라 등록금·교재비·생활비까지 사각지대 없이 지원하며, 양산의 모든 학생들이 꿈에 집중할 수 있도록 돕습니다.</p>' +
      '    </div>' +
      '    <div class="iw-tracks-grid">' +
      '      <article class="iw-track-card"><span class="iw-track-num">01</span><h3 class="iw-track-name">학업성적 우수</h3><p class="iw-track-desc">품행이 단정하고 학업성적이 우수한 양산 관내 중·고·대학생 지원</p></article>' +
      '      <article class="iw-track-card"><span class="iw-track-num">02</span><h3 class="iw-track-name">특기 장학금</h3><p class="iw-track-desc">문화·예술·체육·과학·기능 분야 광역시·도 이상 1위(전국 3위 이상) 입상자</p></article>' +
      '      <article class="iw-track-card"><span class="iw-track-num">03</span><h3 class="iw-track-name">꿈드림 장학금</h3><p class="iw-track-desc">가정형편으로 수학이 곤란한 기초수급·차상위·한부모·무주택 가정 학생</p></article>' +
      '      <article class="iw-track-card"><span class="iw-track-num">04</span><h3 class="iw-track-name">미래인재육성</h3><p class="iw-track-desc">우수한 학업 역량을 갖춘 고등학교 1학년 재학생 및 4년제 대학 입학예정자</p></article>' +
      '      <article class="iw-track-card"><span class="iw-track-num">05</span><h3 class="iw-track-name">기타 장학금</h3><p class="iw-track-desc">유관단체 추천, 조손가정, 지역사회에 헌신·봉사하거나 의로운 일을 한 학생</p></article>' +
      '    </div>' +
      '  </div>' +
      '</section>' +
      /* 2) 제2회 우산 문화예술제 · 미술 경연대회 배너 */
      '<section class="iw-home-band iw-home-band--white" aria-label="제2회 우산 문화예술제 안내">' +
      '  <div class="iw-home-inner">' +
      '    <div class="iw-festival-banner" style="margin-bottom:0;">' +
      '      <span class="iw-festival-badge">2ND WOOSAN ARTS FESTIVAL · COMING SOON</span>' +
      '      <h2 class="iw-festival-title">제2회 우산 문화예술제 · 미술 경연대회가 곧 찾아옵니다</h2>' +
      '      <p class="iw-festival-desc">제1회의 따뜻한 울림을 이어, 양산의 청소년과 시민이 예술로 소통하는 <strong>미술 경연대회</strong>를 정성껏 준비하고 있습니다.</p>' +
      '      <div class="iw-festival-meta">' +
      '        <span class="iw-festival-pill">분야 · 미술 경연대회</span>' +
      '        <span class="iw-festival-pill">일정 · 추후 공지 (미정)</span>' +
      '        <span class="iw-festival-pill">장소 · 추후 공지 (미정)</span>' +
      '      </div>' +
      '      <div class="iw-festival-actions">' +
      '        <a href="/Deluxe?apply=festival2" class="iw-festival-cta">참가신청 안내 보기 →</a>' +
      '        <span class="iw-festival-subnote">세부 일정 확정 시 열린마당 및 본 페이지를 통해 공지</span>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</section>' +
      /* 3) 함께하기 (후원 계좌 복사 + 이사·협력위원 입회 안내) */
      '<section class="iw-home-band iw-home-band--ivory" aria-label="후원 및 위원 입회 안내">' +
      '  <div class="iw-home-inner">' +
      '    <div class="iw-home-header">' +
      '      <span class="iw-home-eyebrow">TOGETHER WITH WOOSAN</span>' +
      '      <h2 class="iw-home-title">함께 만드는 양산의 내일, 우산장학회와 동행해 주세요</h2>' +
      '    </div>' +
      '    <div class="iw-support-grid">' +
      '      <article class="iw-support-card">' +
      '        <div>' +
      '          <span class="iw-support-tag">장학기금 후원</span>' +
      '          <h3 class="iw-support-title">후원으로 함께하기</h3>' +
      '          <p class="iw-support-desc">보내주신 정성은 양산의 미래 인재를 위한 장학금과 문화예술·사회공헌 사업에 투명하게 사용됩니다.</p>' +
      '          <div class="iw-account-box">' +
      '            <span class="iw-account-box__label">우산장학회 공식 후원 계좌</span>' +
      '            <strong class="iw-account-box__num">산림조합 807-15-0001362</strong>' +
      '            <span class="iw-account-box__holder">예금주: 우산장학회</span>' +
      '          </div>' +
      '        </div>' +
      '        <button type="button" class="iw-copy-btn" data-iw-copy="807-15-0001362" style="width:100%;">계좌번호 복사</button>' +
      '      </article>' +
      '      <article class="iw-support-card">' +
      '        <div>' +
      '          <span class="iw-support-tag">열린 참여</span>' +
      '          <h3 class="iw-support-title">이사 · 협력위원 입회 안내</h3>' +
      '          <p class="iw-support-desc">뜻을 함께하는 누구나 참여할 수 있는 우리 모두의 장학회입니다.</p>' +
      '          <div class="iw-tier-list">' +
      '            <div class="iw-tier-row"><strong>위촉직 자문위원</strong><span>연 50만 원</span></div>' +
      '            <div class="iw-tier-row"><strong>이사</strong><span>연 30만 원</span></div>' +
      '            <div class="iw-tier-row"><strong>협력위원</strong><span>연 12만 원</span></div>' +
      '          </div>' +
      '        </div>' +
      '        <a href="/26" class="iw-apply-btn iw-apply-btn--outline" style="width:100%;">입회 절차 및 후원 자세히 보기 →</a>' +
      '      </article>' +
      '    </div>' +
      '  </div>' +
      '</section>';

    programSection.insertAdjacentElement('afterend', wrapper);

    // 메인 페이지 계좌 복사 버튼 동작 연결
    const homeCopyBtn = wrapper.querySelector('[data-iw-copy]');
    if (homeCopyBtn) {
      homeCopyBtn.addEventListener('click', function () {
        const account = homeCopyBtn.getAttribute('data-iw-copy');
        function markCopied() {
          homeCopyBtn.textContent = '복사 완료 ✓';
          homeCopyBtn.classList.add('is-copied');
          window.setTimeout(function () {
            homeCopyBtn.textContent = '계좌번호 복사';
            homeCopyBtn.classList.remove('is-copied');
          }, 2400);
        }
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(account).then(markCopied).catch(function () {
            fallbackCopy(account, markCopied);
          });
        } else {
          fallbackCopy(account, markCopied);
        }
      });
    }
  }

  function renderFestivalApplyPreparingPage() {
    if (document.querySelector('.iw-apply-page')) {
      return;
    }

    // 기존 /Deluxe 본문 섹션 숨김 (헤더·푸터는 그대로 유지)
    ['#s202611024132ac6e3cfba', '#s20261102043323ce0802a', '#s20261102d143a50262b5a'].forEach(
      function (selector) {
        const el = document.querySelector(selector);
        if (el) {
          el.style.display = 'none';
        }
      }
    );

    const footerWrap = document.querySelector('#doz_footer_wrap');
    const applySection = document.createElement('section');
    applySection.className = 'iw-apply-page';
    applySection.setAttribute('aria-label', '제2회 우산 문화예술제 참가신청 안내');
    applySection.innerHTML =
      '<div class="iw-apply-card">' +
      '  <span class="iw-apply-status">● 현재 준비중 · COMING SOON</span>' +
      '  <h1 class="iw-apply-title">제2회 우산 문화예술제 참가신청</h1>' +
      '  <p class="iw-apply-lead">현재 참가신청 페이지를 준비 중입니다.</p>' +
      '  <p class="iw-apply-desc">' +
      '    제2회 우산 문화예술제의 세부 일정과 모집 요강이 확정되는 대로<br />' +
      '    이 페이지에서 바로 참가신청을 진행하실 수 있도록 오픈할 예정입니다.' +
      '  </p>' +
      '  <div class="iw-apply-info">' +
      '    <strong>문의 안내</strong><br />' +
      '    우산장학회 사무국 · Tel 055-361-0102<br />' +
      '    공지사항은 열린마당을 통해 가장 먼저 안내해 드립니다.' +
      '  </div>' +
      '  <div class="iw-apply-actions">' +
      '    <a href="/Deluxe" class="iw-apply-btn iw-apply-btn--primary">우산 문화예술제 안내로 돌아가기</a>' +
      '    <a href="/Notice" class="iw-apply-btn iw-apply-btn--outline">열린마당(소식) 보기</a>' +
      '  </div>' +
      '</div>';

    if (footerWrap && footerWrap.parentNode) {
      footerWrap.parentNode.insertBefore(applySection, footerWrap);
    } else {
      document.body.appendChild(applySection);
    }

    document.title = '제2회 우산 문화예술제 참가신청 (준비중) | 우산장학회';
  }

  /* ------------------------------------------------------------------------
     04. Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    if (initProgramRedirect()) {
      return;
    }
    cleanTemplateRemnants();
    initScrollState();
    initScrollReveal();
    initSmoothAnchors();
    initDonateAccountCard();
    cleanFooterTypos();
    initArtsFestivalSection();
    initHomeStitchSections();
  }

  onReady(init);
})(window, document);
