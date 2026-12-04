/* ============================================================================
   Alimentação Saudável 360 — Main Interactive Enhancements
   1. Delegacao de cliques em links afiliados (restrita ao consentimento LGPD).
   2. Checklist educativo local (sem armazenamento externo nem dados clinicos).
   3. Guia visual interativo de rotulagem (com fallback completo em HTML puro).
   ============================================================================ */
(function () {
  'use strict';

  function initOfferLinks() {
    document.addEventListener('click', function (event) {
      var link = event.target.closest('a[data-offer-label]');
      if (!link) return;
      if (window.AS360Consent && typeof window.AS360Consent.trackOutboundOffer === 'function') {
        window.AS360Consent.trackOutboundOffer(link.getAttribute('data-offer-label'));
      }
    });
  }

  function initInfoChecklist() {
    var root = document.querySelector('[data-edu-checklist]');
    if (!root) return;
    var boxes = Array.prototype.slice.call(root.querySelectorAll('input[type="checkbox"]'));
    var output = root.querySelector('[data-checklist-output]');
    var resetBtn = root.querySelector('[data-checklist-reset]');
    if (!boxes.length || !output) return;

    function updateSummary() {
      var checked = boxes.filter(function (b) { return b.checked; }).length;
      var total = boxes.length;
      if (checked === 0) {
        output.textContent = 'Marque os critérios atendidos pelo conteúdo que você está avaliando (nenhum dado é salvo ou enviado).';
      } else if (checked === total) {
        output.textContent = checked + ' de ' + total + ' critérios marcados: o material reúne bons sinais de transparência editorial. Mesmo assim, decisões sobre sua saúde devem ser discutidas com nutricionista ou médico.';
      } else if (checked >= Math.ceil(total / 2)) {
        output.textContent = checked + ' de ' + total + ' critérios marcados: há sinais positivos, mas vale checar os itens não marcados antes de confiar na recomendação.';
      } else {
        output.textContent = checked + ' de ' + total + ' critérios marcados: atenção redobrada. Poucos sinais de transparência costumam indicar conteúdo promocional ou sem base sólida.';
      }
    }

    boxes.forEach(function (box) {
      box.addEventListener('change', updateSummary);
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        boxes.forEach(function (box) { box.checked = false; });
        updateSummary();
      });
    }

    updateSummary();
  }

  function initLabelExplorer() {
    var explorer = document.querySelector('[data-label-explorer]');
    if (!explorer) return;
    var buttons = Array.prototype.slice.call(explorer.querySelectorAll('[data-label-part]'));
    var titleEl = explorer.querySelector('[data-label-detail-title]');
    var bodyEl = explorer.querySelector('[data-label-detail-body]');
    if (!buttons.length || !titleEl || !bodyEl) return;

    function selectButton(btn) {
      buttons.forEach(function (item) {
        item.setAttribute('aria-pressed', item === btn ? 'true' : 'false');
      });
      titleEl.textContent = btn.getAttribute('data-detail-title') || '';
      bodyEl.textContent = btn.getAttribute('data-detail-body') || '';
    }

    buttons.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        selectButton(btn);
      });

      btn.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
          event.preventDefault();
          var next = buttons[(index + 1) % buttons.length];
          next.focus();
          selectButton(next);
        } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
          event.preventDefault();
          var prev = buttons[(index - 1 + buttons.length) % buttons.length];
          prev.focus();
          selectButton(prev);
        }
      });
    });

    selectButton(buttons[0]);
  }

  function initAll() {
    initOfferLinks();
    initInfoChecklist();
    initLabelExplorer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
