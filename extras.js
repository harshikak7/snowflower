'use strict';

/**
 * Snowflower extras: hover speech bubble + pixel snowflakes while typing.
 *
 * Like `snowflowerMain` in renderer.js, `snowflowerExtras` runs inside the VS Code
 * workbench and is serialised with Function.prototype.toString(). It must stay
 * self-contained and Trusted-Types safe: DOM/SVG via createElement(NS) and
 * textContent only, never innerHTML.
 *
 * It talks to the main renderer through `window.__snowflower`:
 *   pet        -> { root, body, companion, hold(bool), hop() } or null
 *   addCleanup -> register a teardown function for destroy()
 */
function snowflowerExtras(CONFIG) {
  'use strict';

  var sf = window.__snowflower;
  if (!sf) return;

  var SVGNS = 'http://www.w3.org/2000/svg';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function svgEl(tag, attrs) {
    var node = document.createElementNS(SVGNS, tag);
    for (var k in attrs) if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, String(attrs[k]));
    return node;
  }

  /** Char-grid -> crisp pixel SVG (transparent where '.'). */
  function pixelSvg(rows, palette, px) {
    var w = rows[0].length, h = rows.length;
    var svg = svgEl('svg', {
      xmlns: SVGNS, viewBox: '0 0 ' + w + ' ' + h, width: w * px, height: h * px,
      'shape-rendering': 'crispEdges', 'aria-hidden': 'true'
    });
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w;) {
        var ch = rows[y][x], run = 1;
        while (x + run < w && rows[y][x + run] === ch) run++;
        if (palette[ch]) svg.appendChild(svgEl('rect', { x: x, y: y, width: run, height: 1, fill: palette[ch] }));
        x += run;
      }
    }
    return svg;
  }

  var INK = '#323352';
  var style = document.createElement('style');
  style.id = 'snowflower-extras-style';
  style.textContent = [
    // Only the sprite itself receives the mouse; the overlay stays click-through.
    '#snowflower-companion.sf-interactive .sf-body{pointer-events:auto;cursor:default;}',
    '.sf-bubble{position:fixed;left:0;top:0;z-index:100002;pointer-events:none;opacity:0;transition:opacity .15s ease;',
    '  max-width:220px;padding:5px 8px;background:#fff;color:' + INK + ';border:2px solid ' + INK + ';',
    '  box-shadow:2px 2px 0 rgba(50,51,82,.35);font:11px/1.35 ui-monospace,Consolas,"Courier New",monospace;white-space:nowrap;}',
    '.sf-bubble.sf-show{opacity:1;}',
    '.sf-bubble svg{position:absolute;display:block;}',
    '.sf-typeflake{position:fixed;left:0;top:0;z-index:100001;pointer-events:none;opacity:0;will-change:transform,opacity;}',
    '.sf-typeflake svg{display:block;}'
  ].join('\n');
  document.head.appendChild(style);

  var cleanups = [function () { style.remove(); }];

  /* ------------------------------------------------------------------ *
   * 1) Hover speech bubble
   * ------------------------------------------------------------------ */
  var MESSAGES = {
    catSnowman: [
      'Hi friend! ❄️',
      "You're doing great!",
      'Water break? 💧',
      'Bugs melt if you stare at them',
      'Almost there!',
      'So cozy in here',
      'Purr-fect code today',
      'My hat says you got this',
      'Snow day = ship day?',
      'Stretch those paws!'
    ],
    penguin: [
      'Hi friend! ❄️',
      'Waddle you build today?',
      'You\'re ice-olutely great!',
      'Water break? 💧',
      'Chill, it compiles',
      'Bugs slide right off',
      'Almost there! 🐧',
      'So cozy in this scarf',
      'Keep your flippers warm',
      'Tiny steps still count'
    ]
  };

  var pet = sf.pet;
  if (pet && CONFIG.hoverMessages !== false) {
    var pool = MESSAGES[pet.companion] || MESSAGES.catSnowman;
    var lastMsg = -1;
    var COOLDOWN = 350;      // ms after leaving before a new bubble may appear
    var lastLeave = 0;
    var showing = false;
    var hideTimer = 0;

    var bubble = document.createElement('div');
    bubble.className = 'sf-bubble';
    bubble.setAttribute('aria-hidden', 'true');
    var text = document.createElement('span');
    bubble.appendChild(text);
    // 6x4 pixel tail: dark outline, white fill.
    var tailDown = pixelSvg(['IWWWWI', '.IWWI.', '..II..', '......'], { I: INK, W: '#ffffff' }, 2);
    var tailUp = pixelSvg(['......', '..II..', '.IWWI.', 'IWWWWI'], { I: INK, W: '#ffffff' }, 2);
    bubble.appendChild(tailDown);
    bubble.appendChild(tailUp);
    document.body.appendChild(bubble);

    pet.root.classList.add('sf-interactive');

    var pickMessage = function () {
      var i;
      do { i = Math.floor(Math.random() * pool.length); } while (pool.length > 1 && i === lastMsg);
      lastMsg = i;
      return pool[i];
    };

    var placeBubble = function () {
      var r = pet.root.getBoundingClientRect();
      var bw = bubble.offsetWidth, bh = bubble.offsetHeight;
      var vw = window.innerWidth;
      var margin = 6, gap = 12;
      var cx = r.left + r.width / 2;
      var left = Math.min(Math.max(margin, cx - bw / 2), vw - bw - margin);
      var top = r.top - bh - gap;
      var below = top < margin;            // flip under the sprite if there is no room above
      if (below) top = r.bottom + gap;
      bubble.style.transform = 'translate3d(' + Math.round(left) + 'px,' + Math.round(top) + 'px,0)';
      // Keep the tail pointing at the sprite even when the bubble is shifted.
      var tailX = Math.min(Math.max(6, cx - left - 6), bw - 18);
      tailDown.style.display = below ? 'none' : 'block';
      tailUp.style.display = below ? 'block' : 'none';
      tailDown.style.left = tailUp.style.left = Math.round(tailX) + 'px';
      tailDown.style.top = (bh - 2) + 'px';
      tailUp.style.top = '-10px';
    };

    var onEnter = function () {
      if (performance.now() - lastLeave < COOLDOWN) return;
      clearTimeout(hideTimer);
      if (!showing) text.textContent = pickMessage();
      showing = true;
      pet.hold(true);
      placeBubble();
      bubble.classList.add('sf-show');
    };
    var onLeave = function () {
      if (!showing) return;
      showing = false;
      lastLeave = performance.now();
      bubble.classList.remove('sf-show');
      pet.hold(false);
    };
    var onClick = function () {
      pet.hop();
      if (showing) placeBubble();
    };

    pet.body.addEventListener('mouseenter', onEnter);
    pet.body.addEventListener('mouseleave', onLeave);
    pet.body.addEventListener('click', onClick);
    window.addEventListener('resize', onLeave);

    cleanups.push(function () {
      pet.body.removeEventListener('mouseenter', onEnter);
      pet.body.removeEventListener('mouseleave', onLeave);
      pet.body.removeEventListener('click', onClick);
      window.removeEventListener('resize', onLeave);
      pet.root.classList.remove('sf-interactive');
      bubble.remove();
    });
  }

  /* ------------------------------------------------------------------ *
   * 2) Pixel snowflake next to the caret while typing
   * ------------------------------------------------------------------ */
  if (CONFIG.typingSnowflake !== false && !reduceMotion) {
    var FLAKE_ROWS = [
      '....D....',
      '.D..W..D.',
      '..DWMWD..',
      '...MWM...',
      'DWMWWWMWD',
      '...MWM...',
      '..DWMWD..',
      '.D..W..D.',
      '....D....'
    ];
    var FLAKE_PAL = { D: '#323352', M: '#c6dcd0', W: '#ffffff' };
    var THROTTLE = 250;
    var LIFE = 600;
    var POOL_SIZE = 4;

    var flakePool = [];
    for (var i = 0; i < POOL_SIZE; i++) {
      var el = document.createElement('div');
      el.className = 'sf-typeflake';
      el.setAttribute('aria-hidden', 'true');
      el.appendChild(pixelSvg(FLAKE_ROWS, FLAKE_PAL, 1)); // 9x9 px
      document.body.appendChild(el);
      flakePool.push({ el: el, anim: null });
    }
    var nextSlot = 0;
    var lastSpawn = 0;
    var pendingFrame = 0;

    var isTypingKey = function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return false;
      return e.key.length === 1 || e.key === 'Enter' || e.key === 'Backspace' || e.key === 'Tab';
    };

    var spawnAtCaret = function (editor) {
      pendingFrame = 0;
      var cursor = editor.querySelector('.cursors-layer .cursor');
      if (!cursor) return;
      var r = cursor.getBoundingClientRect();
      if (!r.height) return;
      var slot = flakePool[nextSlot];
      nextSlot = (nextSlot + 1) % POOL_SIZE;
      if (slot.anim) slot.anim.cancel();
      // Slightly below-right of the caret so it never covers the text being typed.
      var x = Math.round(r.right + 3);
      var y = Math.round(r.bottom - 2);
      slot.anim = slot.el.animate([
        { transform: 'translate3d(' + x + 'px,' + y + 'px,0)', opacity: 0.55 },
        { transform: 'translate3d(' + (x + 2) + 'px,' + (y + 14) + 'px,0)', opacity: 0 }
      ], { duration: LIFE, easing: 'ease-out', fill: 'forwards' });
    };

    var onKey = function (e) {
      if (!isTypingKey(e)) return;
      var target = e.target;
      var editor = target && target.closest ? target.closest('.monaco-editor') : null;
      if (!editor) return;
      var now = performance.now();
      if (now - lastSpawn < THROTTLE || pendingFrame) return;
      lastSpawn = now;
      // Wait a frame so Monaco has moved the caret to its new position.
      pendingFrame = requestAnimationFrame(function () { spawnAtCaret(editor); });
    };

    window.addEventListener('keydown', onKey, true);
    cleanups.push(function () {
      window.removeEventListener('keydown', onKey, true);
      if (pendingFrame) cancelAnimationFrame(pendingFrame);
      flakePool.forEach(function (s) { if (s.anim) s.anim.cancel(); s.el.remove(); });
    });
  }

  if (typeof sf.addCleanup === 'function') {
    sf.addCleanup(function () { cleanups.forEach(function (fn) { fn(); }); });
  }
}

module.exports = { snowflowerExtras };
