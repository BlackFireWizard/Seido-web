// Live-Vorschau fuer den eigenen Namen / Betriebsnamen. Alles passiert lokal im Browser.
(function () {
  'use strict';

  var nameInput = document.getElementById('businessNameInput');
  var previewDomain = document.getElementById('previewDomain');
  var previewEmail = document.getElementById('previewEmail');
  var fieldWrap = document.getElementById('fieldWrap');
  var resultCards = document.getElementById('resultCards');
  var tapHint = document.querySelector('.tap-hint');
  var statusMsg = document.getElementById('statusMsg');

  function slugifyGerman(text) {
    return String(text)
      .toLowerCase()
      .trim()
      .replace(/ä/g, 'ae')
      .replace(/ö/g, 'oe')
      .replace(/ü/g, 'ue')
      .replace(/ß/g, 'ss')
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40);
  }

  function updatePreview() {
    var slug = slugifyGerman(nameInput.value);
    if (slug.length > 0) {
      previewDomain.textContent = 'www.' + slug + '.de';
      previewEmail.textContent = 'info@' + slug + '.de';
      resultCards.classList.remove('result-idle');
    } else {
      previewDomain.textContent = 'www.ihr-name.de';
      previewEmail.textContent = 'info@ihr-name.de';
      resultCards.classList.add('result-idle');
    }
  }

  function setActive() {
    var active = document.activeElement === nameInput || nameInput.value.length > 0;
    fieldWrap.classList.toggle('active', active);
  }

  function calmDown() {
    fieldWrap.classList.remove('pulse');
    if (tapHint) tapHint.classList.add('done');
  }

  if (nameInput && fieldWrap && resultCards) {
    nameInput.addEventListener('focus', function () { calmDown(); setActive(); });
    nameInput.addEventListener('blur', setActive);
    nameInput.addEventListener('input', function () { calmDown(); updatePreview(); setActive(); });
  }

  // Kopierfunktion ohne Popups (Clipboard API mit iOS-Fallback)
  function announce(msg) {
    if (!statusMsg) return;
    statusMsg.textContent = '';
    setTimeout(function () { statusMsg.textContent = msg; }, 50);
  }

  function copyText(text, button) {
    var original = button.textContent;
    function done() {
      button.textContent = 'Kopiert ✓';
      button.classList.add('text-sage', 'border-sage');
      announce('In die Zwischenablage kopiert');
      setTimeout(function () {
        button.textContent = original;
        button.classList.remove('text-sage', 'border-sage');
      }, 2000);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '0';
      ta.style.left = '0';
      ta.style.fontSize = '16px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, text.length);
      try { if (document.execCommand('copy')) done(); } catch (e) { /* ignorieren */ }
      document.body.removeChild(ta);
      button.focus();
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy'), btn); });
  });
})();
