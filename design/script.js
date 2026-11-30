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

  if (window.__IW_CUSTOM_INIT__) {
    return;
  }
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
   * 모듈 A: 쇼핑몰 템플릿 잔재('+1,000 P' 툴팁) 안전 제거
   * CSS 숨김과 함께 호버 시 툴팁이 다시 생성되지 않도록 속성도 정리합니다.
   */
  function cleanTemplateRemnants() {
    const joinTriggers = document.querySelectorAll(
      '#doz_header_wrap a.join_tooltip, #w20261102fc0492b8dfdf8 a.join_tooltip'
    );
    joinTriggers.forEach(function (el) {
      el.removeAttribute('data-toggle');
      el.removeAttribute('data-original-title');
      el.removeAttribute('title');
    });

    const tooltips = document.querySelectorAll('#doz_header_wrap .login_btn_item .tooltip');
    tooltips.forEach(function (tip) {
      tip.remove();
    });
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

  /* ------------------------------------------------------------------------
     04. Bootstrap
     ------------------------------------------------------------------------ */
  function init() {
    cleanTemplateRemnants();
    initScrollState();
    initScrollReveal();
    initSmoothAnchors();
    initDonateAccountCard();
    cleanFooterTypos();
  }

  onReady(init);
})(window, document);
