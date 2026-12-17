(function () {
  var deck = document.querySelector('.doc-deck');
  if (!deck) return;

  var slots = Array.prototype.slice.call(deck.querySelectorAll('.doc-deck-slot'));
  var total = slots.length;
  if (!total) return;

  var current = 0;
  var hud = document.querySelector('.doc-hud');
  var hudCounter = document.querySelector('.doc-hud-counter');
  var hudTitle = document.querySelector('.doc-hud-title');
  var btnPrev = document.querySelector('.doc-hud-btn[data-act="prev"]');
  var btnNext = document.querySelector('.doc-hud-btn[data-act="next"]');
  var btnNotes = document.querySelector('.doc-hud-btn[data-act="notes"]');
  var btnList = document.querySelector('.doc-hud-btn[data-act="list"]');
  var btnIndex = document.querySelector('.doc-hud-btn[data-act="index"]');
  var btnTheme = document.querySelector('.doc-hud-btn[data-act="theme"]');
  var btnFull = document.querySelector('.doc-hud-btn[data-act="full"]');
  var btnPrint = document.querySelector('.doc-hud-btn[data-act="print"]');
  var notesTitle = document.querySelector('.doc-notes-title');
  var notesDur = document.querySelector('.doc-notes-dur');
  var notesSlides = Array.prototype.slice.call(document.querySelectorAll('.doc-notes-slide'));
  var index = document.querySelector('.doc-deck-index');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.doc-deck-index-card'));

  function slideOf(i) { return slots[i] ? slots[i].querySelector('.doc-slide') : null; }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function isList() { return document.body.classList.contains('is-list'); }

  function fitStages() {
    if (isList()) {
      slots.forEach(function (slot) {
        var frame = slot.querySelector('.doc-deck-frame');
        var stage = slot.querySelector('.doc-deck-stage');
        frame.style.width = '';
        frame.style.height = '';
        stage.style.transform = 'scale(' + (frame.clientWidth / 1920) + ')';
      });
      return;
    }
    var style = getComputedStyle(deck);
    var availW = Math.max(240, deck.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight));
    var availH = Math.max(135, deck.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom));
    var scale = Math.min(availW / 1920, availH / 1080);
    var width = Math.floor(1920 * scale);
    var height = Math.floor(1080 * scale);
    var slot = slots[current];
    if (!slot) return;
    var frame = slot.querySelector('.doc-deck-frame');
    var stage = slot.querySelector('.doc-deck-stage');
    frame.style.width = width + 'px';
    frame.style.height = height + 'px';
    stage.style.transform = 'scale(' + (width / 1920) + ')';
  }

  function show(i, updateHash) {
    current = Math.max(0, Math.min(total - 1, i));
    slots.forEach(function (slot, at) { slot.classList.toggle('is-active', at === current); });
    cards.forEach(function (card) { card.setAttribute('aria-current', String(card.getAttribute('data-jump') === String(current))); });
    var slide = slideOf(current);
    var title = slide ? slide.getAttribute('data-title') || '' : '';
    var duration = slide ? slide.getAttribute('data-duration') || '' : '';
    if (hudCounter) hudCounter.textContent = pad(current + 1) + ' / ' + pad(total);
    if (hudTitle) hudTitle.textContent = title;
    if (notesTitle) notesTitle.textContent = 'Lámina ' + pad(current + 1) + ' · ' + title;
    if (notesDur) notesDur.textContent = duration;
    notesSlides.forEach(function (block, at) { block.classList.toggle('is-active', at === current); });
    if (btnPrev) btnPrev.disabled = current === 0;
    if (btnNext) btnNext.disabled = current === total - 1;
    if (updateHash !== false) {
      try { history.replaceState(null, '', '#slide-' + pad(current + 1)); } catch (e) {}
    }
    fitStages();
  }

  function readHash() {
    var match = (location.hash || '').match(/slide-(\d+)/i);
    if (match) {
      var n = parseInt(match[1], 10) - 1;
      if (n >= 0 && n < total) return n;
    }
    return 0;
  }

  function setPressed(button, on) { if (button) button.setAttribute('aria-pressed', String(on)); }

  function toggleNotes() {
    if (isList()) return;
    setPressed(btnNotes, document.body.classList.toggle('is-notes'));
    fitStages();
  }

  function toggleList() {
    var on = !isList();
    document.body.classList.toggle('is-list', on);
    setPressed(btnList, on);
    fitStages();
    if (on && slots[current]) slots[current].scrollIntoView({ block: 'start' });
  }

  function setIndex(open) {
    if (!index) return;
    index.classList.toggle('is-open', open);
    setPressed(btnIndex, open);
  }

  function toggleTheme() {
    var root = document.documentElement;
    var currentTheme = root.getAttribute('data-theme');
    var isDark = currentTheme === 'dark' || (currentTheme !== 'light' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var next = isDark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('tema', next); } catch (e) {}
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    } else if (document.exitFullscreen) {
      document.exitFullscreen();
    }
  }

  function applyNodeState(svg, value) {
    svg.querySelectorAll('.d-iso-node').forEach(function (node) {
      if (value === 'all') {
        node.classList.remove('is-dimmed', 'is-selected');
        return;
      }
      var id = node.getAttribute('data-id');
      var group = node.getAttribute('data-group');
      var match = id === value || group === value;
      node.classList.toggle('is-selected', match);
      node.classList.toggle('is-dimmed', !match);
    });
    svg.querySelectorAll('.d-iso-item').forEach(function (item) {
      item.classList.toggle('is-dimmed', value !== 'all' && item.getAttribute('data-step') !== value);
    });
  }

  var diagrams = Array.prototype.slice.call(document.querySelectorAll('svg[data-diagram]'));
  diagrams.forEach(function (svg) {
    var name = svg.getAttribute('data-diagram');
    var seg = document.querySelector('.doc-seg[data-ctrl="' + name + '"]');
    var buttons = seg ? Array.prototype.slice.call(seg.querySelectorAll('.doc-seg-btn')) : [];

    function pick(value) {
      applyNodeState(svg, value);
      buttons.forEach(function (button) {
        button.setAttribute('aria-pressed', String(button.getAttribute('data-val') === value));
      });
    }

    buttons.forEach(function (button) {
      button.addEventListener('click', function () { pick(button.getAttribute('data-val')); });
    });

    svg.querySelectorAll('.d-iso-node').forEach(function (node) {
      function toggle() {
        var selected = node.classList.contains('is-selected');
        var value = selected ? 'all' : node.getAttribute('data-id');
        pick(value);
      }
      node.addEventListener('click', toggle);
      node.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
      });
    });
  });

  if (btnPrev) btnPrev.addEventListener('click', function () { show(current - 1); });
  if (btnNext) btnNext.addEventListener('click', function () { show(current + 1); });
  if (btnNotes) btnNotes.addEventListener('click', toggleNotes);
  if (btnList) btnList.addEventListener('click', toggleList);
  if (btnIndex && index) btnIndex.addEventListener('click', function () { setIndex(!index.classList.contains('is-open')); });
  if (btnTheme) btnTheme.addEventListener('click', toggleTheme);
  if (btnFull) btnFull.addEventListener('click', toggleFullscreen);
  if (btnPrint) btnPrint.addEventListener('click', function () { window.print(); });
  if (index) {
    index.querySelectorAll('[data-close]').forEach(function (button) {
      button.addEventListener('click', function () { setIndex(false); });
    });
  }
  cards.forEach(function (card) {
    card.addEventListener('click', function () {
      var target = parseInt(card.getAttribute('data-jump'), 10);
      setIndex(false);
      show(target);
      if (isList() && slots[target]) slots[target].scrollIntoView({ block: 'start' });
    });
  });

  function isEditable(el) {
    return !!(el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)));
  }

  function isActivatable(el) {
    return !!(el && el.closest && el.closest('button, a[href], [role="button"], summary'));
  }

  document.addEventListener('keydown', function (event) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || isEditable(event.target)) return;
    if (index && index.classList.contains('is-open')) {
      if (event.key === 'Escape' || event.key === 'g' || event.key === 'G') { event.preventDefault(); setIndex(false); }
      return;
    }
    var key = event.key;
    if (key === ' ' && isActivatable(event.target)) return;
    if (key === 'ArrowRight' || key === 'PageDown' || key === ' ' || key === 'j' || key === 'J') {
      if (!isList()) { event.preventDefault(); show(current + 1); }
    } else if (key === 'ArrowLeft' || key === 'PageUp' || key === 'k' || key === 'K') {
      if (!isList()) { event.preventDefault(); show(current - 1); }
    } else if (key === 'Home') { event.preventDefault(); show(0); }
    else if (key === 'End') { event.preventDefault(); show(total - 1); }
    else if (key === 'n' || key === 'N') { event.preventDefault(); toggleNotes(); }
    else if (key === 'g' || key === 'G') { event.preventDefault(); setIndex(true); }
    else if (key === 'v' || key === 'V') { event.preventDefault(); toggleList(); }
    else if (key === 't' || key === 'T') { event.preventDefault(); toggleTheme(); }
    else if (key === 'f' || key === 'F') { event.preventDefault(); toggleFullscreen(); }
    else if (key === 'h' || key === 'H') {
      event.preventDefault();
      document.body.classList.toggle('is-hud-off');
      fitStages();
    } else if (key === 'p' || key === 'P') { event.preventDefault(); window.print(); }
  });

  var touchX = null;
  deck.addEventListener('touchstart', function (event) { if (event.touches.length === 1) touchX = event.touches[0].clientX; }, { passive: true });
  deck.addEventListener('touchend', function (event) {
    if (touchX === null || isList()) return;
    var dx = event.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });

  window.addEventListener('resize', fitStages);
  window.addEventListener('hashchange', function () { show(readHash(), false); });
  document.addEventListener('fullscreenchange', function () { setTimeout(fitStages, 50); });

  var query = new URLSearchParams(location.search || '');
  if (query.get('theme') === 'dark' || query.get('theme') === 'light') document.documentElement.setAttribute('data-theme', query.get('theme'));
  if (query.get('notes') === '1') { document.body.classList.add('is-notes'); setPressed(btnNotes, true); }
  if (query.get('view') === 'list') { document.body.classList.add('is-list'); setPressed(btnList, true); }
  if (!hud) document.body.classList.add('is-hud-off');

  show(readHash(), false);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitStages);
  setTimeout(fitStages, 80);
})();
