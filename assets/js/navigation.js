/* ============================================================================
   Alimentação Saudável 360 — Accessible Mobile Menu, Modal & Legal Controller
   Funciona com e sem JavaScript (via nojs.css e <details> nativos no rodape).
   ============================================================================ */
(function () {
  'use strict';

  var lastTrigger = null;

  function openModal(modalId, triggerEl) {
    var modal = document.getElementById(modalId);
    if (!modal) return;
    lastTrigger = triggerEl || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var focusTarget = modal.querySelector('[data-modal-close], button, a, input');
    if (focusTarget) focusTarget.focus();
  }

  function closeModal(modal) {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
    lastTrigger = null;
  }

  function openFooterDetailsFromHash(targetId) {
    if (!targetId) return;
    var el = document.getElementById(targetId);
    if (el && el.tagName === 'DETAILS') {
      el.open = true;
    }
  }

  function initMobileMenu() {
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('menu-principal');
    if (!toggle || !nav) return;

    function setOpen(open, returnFocus) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
      if (!open && returnFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.contains('is-open');
      setOpen(!isOpen, false);
    });

    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        setOpen(false, false);
      }
    });

    document.addEventListener('click', function (event) {
      if (!nav.classList.contains('is-open')) return;
      if (!event.target.closest('.site-header')) {
        setOpen(false, false);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false, true);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960 && nav.classList.contains('is-open')) {
        setOpen(false, false);
      }
    });
  }

  function initUI() {
    initMobileMenu();

    document.addEventListener('click', function (event) {
      var openBtn = event.target.closest('[data-modal-open]');
      if (openBtn) {
        event.preventDefault();
        openModal(openBtn.getAttribute('data-modal-open'), openBtn);
        return;
      }

      var closeBtn = event.target.closest('[data-modal-close]');
      if (closeBtn) {
        event.preventDefault();
        closeModal(closeBtn.closest('.modal-backdrop'));
        return;
      }

      var legalLink = event.target.closest('a[data-open-details]');
      if (legalLink) {
        openFooterDetailsFromHash(legalLink.getAttribute('data-open-details'));
        return;
      }

      if (event.target.classList && event.target.classList.contains('modal-backdrop')) {
        closeModal(event.target);
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        var openModals = document.querySelectorAll('.modal-backdrop:not([hidden])');
        openModals.forEach(function (modal) {
          closeModal(modal);
        });
      }
    });

    if (window.location.hash) {
      openFooterDetailsFromHash(window.location.hash.slice(1));
    }
  }

  window.AS360UI = {
    openModal: openModal,
    closeModal: closeModal
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }
})();
