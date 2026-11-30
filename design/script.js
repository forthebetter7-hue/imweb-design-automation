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

  const SCRIPT_VERSION = '20261130-b';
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
      '<h3 class="iw-festival-title">제2회 우산 문화예술제가 곧 찾아옵니다</h3>' +
      '<p class="iw-festival-desc">' +
      '  우산(右山) 윤현진 선생의 숭고한 뜻을 예술과 이야기로 잇는 자리.<br />' +
      '  제1회의 따뜻한 울림에 이어, 더욱 깊고 풍성한 무대로 채워질 <strong>제2회 우산 문화예술제</strong>를 정성껏 준비하고 있습니다.' +
      '</p>' +
      '<div class="iw-festival-meta">' +
      '  <span class="iw-festival-pill">일정 · 추후 공개 예정</span>' +
      '  <span class="iw-festival-pill">장소 · 양산 일대 (예정)</span>' +
      '  <span class="iw-festival-pill">모집 요강 · 곧 안내됩니다</span>' +
      '</div>' +
      '<div class="iw-festival-actions">' +
      '  <a href="/Deluxe?apply=festival2" class="iw-festival-cta">제2회 문화예술제 참가신청 →</a>' +
      '  <span class="iw-festival-subnote">세부 일정 확정 시 순차적으로 접수 오픈 예정</span>' +
      '</div>';

    bodySection.prepend(banner);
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
  }

  onReady(init);
})(window, document);
