'use strict';

function snowflowerMain(CONFIG) {
  'use strict';

  // Tear down a previous instance (e.g. hot re-run in devtools).
  if (window.__snowflower && typeof window.__snowflower.destroy === 'function') {
    try { window.__snowflower.destroy(); } catch (e) { /* ignore */ }
  }

  var SVGNS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs, children) {
    var node = document.createElementNS(SVGNS, tag);
    if (attrs) {
      for (var k in attrs) {
        if (Object.prototype.hasOwnProperty.call(attrs, k)) node.setAttribute(k, String(attrs[k]));
      }
    }
    if (children) {
      for (var i = 0; i < children.length; i++) if (children[i]) node.appendChild(children[i]);
    }
    return node;
  }

  function rand(min, max) { return min + Math.random() * (max - min); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  var SPRITES = {
    // Cat-eared snowman: tilted dark top hat with yellow band, carrot nose,
    // peach cheeks, dotted smile, cozy red scarf with a hanging tail.
    catSnowman: {
      scale: 1,
      palette: {
        N: '#333351', // navy outline
        H: '#3e3547', // top hat / coal eyes / mouth dots
        h: '#625669', // hat highlight
        Y: '#fbb826', // hat band
        O: '#f87f1e', // carrot nose (band shade)
        W: '#ffffff', // snow
        M: '#c6dcd1', // minty snow shading
        P: '#facdb4', // peach cheeks
        R: '#e73d3d', // scarf
        D: '#ac2334'  // scarf shade
      },
      rows: [
        '......NNNNNN................................',
        '....NNNNNNNNN...............................',
        '...NNNHHHHHHNN..............................',
        '..NNHHHHHhhHNN..............................',
        '.NNHHHHhHhhHNN..............................',
        'NNHHHHHhHHHHNN..............................',
        'NNHHHHHHHHHHNN..............................',
        'NNHHHHHHHYYYYNNNNNN.........................',
        '.NNHHHHYYYYYYNNNNNNNN.......................',
        '.NNHHYYYYYHHHHHHHHHNNN....NNN...............',
        '..NNYYOYHHHHHHhHhhHHHNN..NNNNN..............',
        '..NHYYHHHHHHHHHHHhhHHNN.NNWWWNN.............',
        '...NNHHHHHHHHHHHHHHHHNNNNWWWWWNN............',
        '...NNHHHHHHHHHHHHHHHHNNNWWWMWWNN............',
        '..NNHHHHHWWWHHHHHMMMMMMMWWWMMWNN............',
        '.NNHHHHHWWWWWHMMMMMMMMMMWWWMMWNN............',
        '.NNHHHHWWWMWWWMMMMMWWWWMWWWMMWWNN...........',
        'NNHHHHHWWWMMWWMMWWWWWWWWMWWWWWWWNN..........',
        'NNHHHHHWWWMMWWMWWWWWWWWWWWWWWWWWWNN.........',
        'NNHHHHMWWWMMWWWWWWWWWWWWWWWWWWWWWWNN........',
        '.NNHHMMWWWMWWWWWWWWWWWWWWWWWWWWWWWNN........',
        '.NNHHMMWWWWWWWWWWWWWWWWWWWWWWWWWWWWNN.......',
        '..NNMMMWWWWWWWWWWWWWWWWWWWWWWWWWWWWNN.......',
        '..NNMMMWWWWWWWWWWWWWWWWWWWHHHWWWWWWWNN......',
        '.NNMMMWWWWWWWWWWWWWWWWWWWHHHHHWWWWWWNN......',
        '.NNMMMWWWWWWWWWWWWWWWWWWWHHHHHWWWWWWNN......',
        '.NNMMMWWWWWWWWHHHWWWWWWWWHHHHHWPPWWWNN......',
        '.NNMMMWWWWWWWHHHHHWWWOOOYYYOYOYPPPWWNN......',
        '.NNMMMWWWWWWWHHHHHWWOOOYOOOOYYOPPPWWNN......',
        '.NNMMMWWWWWWWHHHHHWWOOYOOOOOOWWPPWWWNN......',
        '.NNMMMWWWWWWWWHHHWWWMOOOOOMMWWWWWWWWNN......',
        '.NNMMMWWWWWWPPWWWWWWWMMMMWWWWWWWWWWWNN......',
        '.NNMMMMWWWWPPPPWWWHWWWWWHWWWWWWWWWWNN.......',
        '..NNMMMWWWWPPPPWWWWWHWHWWWWWWWWWWWMNN.......',
        '..NNMMMWWWWWPPWWWWWWWWWWWWWWWWWWWWRRNN......',
        '...NNMMMWWWWWWWWWWWWWWWWWWWWWWWWMRRRRNN.....',
        '....NNMMWWWWWWWWWWWWWWWWWWWWWWWWRRRRRNN.....',
        '.....NNWMWWWWWWWWWWWWWWWWWWWWWWRRRRRRNN.....',
        '....NNDDMMWWWWWWWWWWWWWWWWWWMRRRRRRRRNN.....',
        '...NNDDDDDMWWWWWWWWWWWWWWWDRRRRRRRRRNNN.....',
        '...NNDDDDDDDMMWWWWWWMMDRRRRRRRRRRRRMMNN.....',
        '...NNDDDDDDDDDDDDRRRRRRRRRRRRRRRRDWWWWNN....',
        '...NNDDDDDDDDDDDRRRRRRRRRRRRRRRDMWWWWWMNN...',
        '...NNDDDDDDDDDDDRRRRRRRRRRRRRDWWWWWWWWWNN...',
        '....NNDDDDDDDDDDDRRRRRRRDDDDDRRRRRRWWWWMNN..',
        '....NNNMDDDDDDDDDDDDDMMDDDDDRRRRRRRRRWWWNN..',
        '...NNMMMMMMMMMMMMMMMMMMWDDDDRRRRRRRRRRWWNN..',
        '...NNMMMMMMMMMMWWWWWWWWMDDDDDRRRRRRRRRWWMNN.',
        '..NNMMMMMMMMWWWWWWWWWWWMWDDDDDDRRRRRRRWWWNN.',
        '..NNMMMMMMMMWWWWWWWWWWWWMDDDDDDDRRRRRWWWWNN.',
        '..NNMMMMMMMMWWWWWWWWWWWWWDDDRDDDDRRRWWWWWMNN',
        '..NNMMMMMMMWWWWWWWWWWWWWMWDDDRRDDDWWWWWWWMNN',
        '..NNMMMMMMMWWWWWWWWWWWWWWMDDDRRRDDWWWWWWWMNN',
        '..NNMMMMMMMWWWWWWWWWWWWWWMMDDDRRRDDWWWWWMMNN',
        '..NNMMMMMMMWWWWWWWWWWWWWWMMDDDRRDDDWWWWWMMNN',
        '..NNMMMMMMMWWWWWWWWWWWWWWWMDDDDDDDWWWWWMMMNN',
        '..NNMMMMMMMWWWWWWWWWWWWWWWMMDDDDDMWWWWWMMMNN',
        '..NNMMMMMMMMWWWWWWWWWWWWWWMMMDDDWWWWWWMMMNN.',
        '..NNMMMMMMMMWWWWWWWWWWWWWWWMMMMMWWWWWMMMMNN.',
        '...NNMMMMMMMWWWWWWWWWWWWWWWWWWWWWWWWMMMMMNN.',
        '...NNMMMMMMMWWWWWWWWWWWWWWWWWWWWWWWMMMMMMNN.',
        '...NNMMMMMMMMMWWWWWWWWWWWWWWWWWWWMMMMMMMNN..',
        '....NNMMMMMMMMMMWWWWWWWWWWWWWWWMMMMMMMMMNN..',
        '....NNMMMMMMMMMMMMMWWWWWWWWWMMMMMMMMMMMNN...',
        '.....NNMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMNN....',
        '......NNMMMMMMMMMMMMMMMMMMMMMMMMMMMMMNN.....',
        '.......NNMMMMMMMMMMMMMMMMMMMMMMMMMMMNN......',
        '........NNMMMMMMMMMMMMMMMMMMMMMMMMMNN.......',
        '.........NNMMMMMMMMMMMMMMMMMMMMMMMNN........',
        '..........NNMMMMMMMMMMMMMMMMMMMMNNN.........',
        '...........NNNMMMMMMMMMMMMMMMNNNNN..........',
        '............NNNNNMMMMMMMMNNNNNNN............',
        '..............NNNNNNNNNNNNNNN...............',
        '.................NNNNNNNN...................'
      ]
    },

    // Chubby penguin: glossy eyes, rosy cheeks, peach-yellow beak & feet,
    // red scarf wrapped around the neck with a tail hanging on the right.
    penguin: {
      scale: 2,
      palette: {
        K: '#16141a', // black body
        W: '#faf8f6', // white face & belly
        P: '#e8716a', // rosy cheeks
        Y: '#f6c587', // beak & feet
        R: '#d42b2b', // scarf
        D: '#991d1d'  // scarf shade
      },
      rows: [
        '............KKKKKKKKKK............',
        '..........KKKKKKKKKKKKKK..........',
        '.........KKKKKKKKKKKKKKKK.........',
        '........KKKKKKKKKKKKKKKKKK........',
        '.......KKKKKKKKKKKKKKKKKKKK.......',
        '.......KKKKKKKKKKKKKKKKKKKK.......',
        '......KKKKKKKKKKKKKKKKKKKKKK......',
        '.....KKKKWWWWKKKKKKKKWWWWKKKK.....',
        '.....KKKWWWWWWKKKKKKWWWWWWKKK.....',
        '....KKKWWWWWWWWKKKKWWWWWWWWKKK....',
        '....KKKWWWWWWWWKKKKWWWWWWWWKKK....',
        '....KKKWWWWKWWWKKKKWWWKWWWWKKK....',
        '....KKKWWWWKKWWKYYKWWKKWWWWKKK....',
        '....KKKWPPPKKWKYYYYKWKKPPPWKKK....',
        '....KKKWPPPWWWWKKKKWWWWPPPWKKK....',
        '.....KKWWWWWWWWWWWWWWWWWWWWKK.....',
        '......KKWWWWWWWWWWWWWWWWWWKK......',
        '.....KRKKKWWWWWWWWWWWWWWKKKKK.....',
        '....KRRRRKKKWWWWWWWWWWKKKRRRRK....',
        '....KRRRRRRRKKKKKKKKKKRRRRRRRK....',
        '....KKRRRRRRRRRRRRRRRRRRRRRRKK....',
        '...KKKKRRRRRRRRRRRRRRRRRRRKKKKK...',
        '..KKKKKKKKRRRRRRRRRRRDDDKKRKKKKK..',
        '.KKKKKKKKWKKKKRRRRRRKKRRRRRKKKKKK.',
        'KKKKKKKKKWWWWWKKKKKKWKRRRRRKKKKKKK',
        'KKKKKKKKWWWWWWWWWWWWWKRRRRRKKKKKKK',
        'KKKKKKKWWWWWWWWWWWWWWKRRRRRKKKKKKK',
        '.KKKKKKWWWWWWWWWWWWWWKRRRRRKKKKKK.',
        '....KKKWWWWWWWWWWWWWWKRRRRRKKK....',
        '....KKKKWWWWWWWWWWWWWKRRRRDKKK....',
        '.....KKKKWWWWWWWWWWWWWWWWKKKK.....',
        '......KKKKKKKKWWWWWWKKKKKKKK......',
        '......KKKKYYYKKWWWWKKYYYKKKK......',
        '........KYYYYYKKKKKKYYYYYK........',
        '........KYYYYYK....KYYYYYK........',
        '.........KKKKK......KKKKK.........'
      ]
    }
  };

  /**
   * Turn a char grid into a crisp SVG (shape-rendering="crispEdges"),
   * merging horizontal runs of one color into a single <rect>.
   * Built purely with createElementNS (Trusted Types safe).
   */
  function buildSprite(sprite) {
    var rows = sprite.rows;
    var pal = sprite.palette;
    var w = rows[0].length;
    var h = rows.length;
    var rects = [];
    for (var y = 0; y < h; y++) {
      var row = rows[y];
      var x = 0;
      while (x < row.length) {
        var ch = row[x];
        var run = 1;
        while (x + run < row.length && row[x + run] === ch) run++;
        if (pal[ch]) rects.push(svgEl('rect', { x: x, y: y, width: run, height: 1, fill: pal[ch] }));
        x += run;
      }
    }
    return svgEl('svg', {
      xmlns: SVGNS,
      viewBox: '0 0 ' + w + ' ' + h,
      width: w * sprite.scale,
      height: h * sprite.scale,
      'shape-rendering': 'crispEdges',
      'aria-hidden': 'true'
    }, rects);
  }

  function spriteSize(sprite) {
    return { w: sprite.rows[0].length * sprite.scale, h: sprite.rows.length * sprite.scale };
  }

  /* ------------------------------------------------------------------ *
   * Three distinct snowflake designs (viewBox -12..12)
   * Each is drawn twice: a faint dark-cyan halo underneath so flakes stay
   * visible on light themes, then the bright crystal on top.
   * ------------------------------------------------------------------ */
  var FLAKE_COLORS = ['#ffffff', '#bae6fd', '#e0f2fe'];
  var HALO = 'rgba(14, 116, 144, 0.28)';

  function arms(drawArm) {
    var g = [];
    for (var a = 0; a < 6; a++) g.push(svgEl('g', { transform: 'rotate(' + (a * 60) + ')' }, drawArm()));
    return g;
  }

  // 1) Crisp geometric crystal: straight arms, V-branches, hexagon core
  function crystalLayer(stroke, w) {
    var kids = arms(function () {
      return [
        svgEl('path', { d: 'M0,-2 L0,-10.5 M0,-4.6 L-2.8,-7 M0,-4.6 L2.8,-7 M0,-7.6 L-1.9,-9.4 M0,-7.6 L1.9,-9.4' })
      ];
    });
    kids.push(svgEl('polygon', { points: '0,-2.4 2.08,-1.2 2.08,1.2 0,2.4 -2.08,1.2 -2.08,-1.2', fill: 'none' }));
    return svgEl('g', {
      stroke: stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none'
    }, kids);
  }

  // 2) Six-pointed fern: feathery barbs that shorten toward the tip, dotted tips
  function fernLayer(stroke, w, fill) {
    var kids = arms(function () {
      return [
        svgEl('path', {
          d: 'M0,-1.6 L0,-10.6' +
             ' M0,-3.2 L-3.1,-5.4 M0,-3.2 L3.1,-5.4' +
             ' M0,-5.6 L-2.6,-7.5 M0,-5.6 L2.6,-7.5' +
             ' M0,-7.9 L-1.8,-9.3 M0,-7.9 L1.8,-9.3'
        }),
        svgEl('circle', { cx: 0, cy: -10.9, r: 0.95, fill: fill, stroke: 'none' })
      ];
    });
    kids.push(svgEl('circle', { cx: 0, cy: 0, r: 1.6, fill: fill, stroke: 'none' }));
    return svgEl('g', {
      stroke: stroke, 'stroke-width': w, 'stroke-linecap': 'round', fill: 'none'
    }, kids);
  }

  // 3) Tiny sparkle star: four-point twinkle with a softer diagonal glint
  function sparkleLayer(fill, haloStroke) {
    var star = 'M0,-11 C0.8,-3.2 3.2,-0.8 11,0 C3.2,0.8 0.8,3.2 0,11 C-0.8,3.2 -3.2,0.8 -11,0 C-3.2,-0.8 -0.8,-3.2 0,-11 Z';
    var attrs = haloStroke
      ? { fill: 'none', stroke: haloStroke, 'stroke-width': 2.2, 'stroke-linejoin': 'round' }
      : { fill: fill };
    return svgEl('g', null, [
      svgEl('path', Object.assign({ d: star }, attrs)),
      svgEl('path', Object.assign({ d: star, transform: 'rotate(45) scale(0.48)', opacity: haloStroke ? 1 : 0.75 }, attrs)),
      haloStroke ? null : svgEl('circle', { cx: 0, cy: 0, r: 1.3, fill: '#ffffff' })
    ]);
  }

  function buildFlakeSvg(kind, color, size) {
    var layers;
    if (kind === 0) layers = [crystalLayer(HALO, 2.6), crystalLayer(color, 1.25)];
    else if (kind === 1) layers = [fernLayer(HALO, 2.3, HALO), fernLayer(color, 1.0, color)];
    else layers = [sparkleLayer(null, HALO), sparkleLayer(color, null)];
    return svgEl('svg', {
      xmlns: SVGNS, viewBox: '-12 -12 24 24', width: size, height: size, 'aria-hidden': 'true'
    }, layers);
  }

  /* ------------------------------------------------------------------ *
   * Styles
   * ------------------------------------------------------------------ */
  var CSS = [
    '#snowflower-layer{position:fixed;inset:0;pointer-events:none;z-index:99999;overflow:hidden;contain:strict;}',
    '#snowflower-layer .sf-flake{position:absolute;top:0;left:0;will-change:transform;pointer-events:none;}',
    '#snowflower-layer .sf-flake svg{display:block;}',
    '#snowflower-companion{position:fixed;left:0;bottom:24px;width:48px;height:48px;z-index:100000;pointer-events:none;will-change:transform;}',
    '#snowflower-companion .sf-face{position:absolute;inset:0;transform-origin:50% 100%;}',
    '#snowflower-companion .sf-body{position:absolute;inset:0;transform-origin:50% 100%;transition:transform .35s ease;}',
    '#snowflower-companion .sf-body svg{display:block;image-rendering:pixelated;filter:drop-shadow(0 0 1px rgba(255,255,255,.55)) drop-shadow(0 1px 1px rgba(15,23,42,.35));}',
    '#snowflower-companion .sf-shadow{position:absolute;left:18%;right:18%;bottom:-3px;height:5px;border-radius:50%;background:rgba(0,0,0,.2);transition:transform .2s ease,opacity .2s ease;}',
    '#snowflower-companion.sf-walking .sf-body{animation:sf-waddle .62s linear infinite;}',
    '#snowflower-companion.sf-looking .sf-body{transform:translateY(-1px) rotate(-9deg);}',
    '#snowflower-companion.sf-hopping .sf-body{animation:sf-hop .72s cubic-bezier(.3,.7,.4,1) 1;}',
    '#snowflower-companion.sf-hopping .sf-shadow{animation:sf-shadow .72s ease 1;}',
    '#snowflower-companion .sf-heart{position:absolute;left:50%;top:-6px;font:bold 12px/1 sans-serif;color:#f472b6;text-shadow:0 0 2px #fff;animation:sf-heart 1.1s ease-out forwards;}',
    '@keyframes sf-waddle{0%,50%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-2px) rotate(-3deg)}75%{transform:translateY(-2px) rotate(3deg)}}',
    '@keyframes sf-hop{0%{transform:translateY(0) scale(1.1,.88)}30%{transform:translateY(-15px) scale(.94,1.07)}58%{transform:translateY(0) scale(1.12,.86)}78%{transform:translateY(-3px) scale(.98,1.02)}100%{transform:translateY(0) scale(1,1)}}',
    '@keyframes sf-shadow{0%,58%,100%{transform:scale(1);opacity:1}30%{transform:scale(.6);opacity:.5}}',
    '@keyframes sf-heart{0%{transform:translate(-50%,0) scale(.4);opacity:0}25%{opacity:1}100%{transform:translate(-50%,-26px) scale(1.1);opacity:0}}'
  ].join('\n');

  /* ------------------------------------------------------------------ *
   * Runtime
   * ------------------------------------------------------------------ */
  var INTENSITY = {
    gentle:   { count: 28,  speed: 0.85, wind: 0 },
    cozy:     { count: 60,  speed: 1.0,  wind: 4 },
    blizzard: { count: 130, speed: 1.75, wind: 26 }
  };

  function start() {
    var settings = INTENSITY[CONFIG.intensity] || INTENSITY.cozy;
    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var flakeCount = reduceMotion ? Math.ceil(settings.count / 3) : settings.count;

    var style = document.createElement('style');
    style.id = 'snowflower-style';
    style.textContent = CSS;
    document.head.appendChild(style);

    var layer = document.createElement('div');
    layer.id = 'snowflower-layer';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);

    var W = window.innerWidth;
    var H = window.innerHeight;
    function onResize() { W = window.innerWidth; H = window.innerHeight; }
    window.addEventListener('resize', onResize);

    // --- Snowflakes -----------------------------------------------------
    var flakes = [];
    function resetFlake(f, initial) {
      f.size = f.kind === 2 ? rand(6, 11) : rand(9, 20);
      f.x = rand(-20, W + 20);
      f.y = initial ? rand(-H, H) : rand(-60, -f.size);
      f.vy = rand(18, 42) * settings.speed * (f.size / 14 + 0.4);
      f.amp = rand(6, 26);
      f.freq = rand(0.35, 1.1);
      f.phase = rand(0, Math.PI * 2);
      f.rot = rand(0, 360);
      f.vr = rand(-40, 40);
      f.el.style.opacity = String(rand(0.55, 1));
      f.el.firstChild && f.el.removeChild(f.el.firstChild);
      f.el.appendChild(buildFlakeSvg(f.kind, pick(FLAKE_COLORS), f.size));
    }
    for (var i = 0; i < flakeCount; i++) {
      var el = document.createElement('div');
      el.className = 'sf-flake';
      layer.appendChild(el);
      // Weighted mix: crystals & ferns are the stars, sparkles are the glitter.
      var f = { el: el, kind: i % 5 === 4 ? 2 : (i % 2) };
      resetFlake(f, true);
      flakes.push(f);
    }

    // --- Companion ------------------------------------------------------
    var ROAM_SPEED = { slow: 0.65, normal: 1, fast: 1.5 };
    var roamFactor = ROAM_SPEED[CONFIG.roamSpeed] || 1;
    var pet = null;
    if (SPRITES[CONFIG.companion]) {
      var root = document.createElement('div');
      root.id = 'snowflower-companion';
      root.setAttribute('aria-hidden', 'true');
      var shadow = document.createElement('div');
      shadow.className = 'sf-shadow';
      var face = document.createElement('div');
      face.className = 'sf-face';
      var body = document.createElement('div');
      body.className = 'sf-body';
      var sprite = SPRITES[CONFIG.companion];
      var dims = spriteSize(sprite);
      root.style.width = dims.w + 'px';
      root.style.height = dims.h + 'px';
      body.appendChild(buildSprite(sprite));
      face.appendChild(body);
      root.appendChild(shadow);
      root.appendChild(face);
      document.body.appendChild(root);

      pet = {
        root: root, face: face, body: body, size: dims.w,
        x: rand(40, Math.max(60, W - 120)),
        dir: Math.random() < 0.5 ? -1 : 1,
        speed: rand(26, 38),
        mode: 'walk',
        until: performance.now() + rand(3000, 7000),
        target: null, // random x the companion is walking towards
        held: false   // true while the hover bubble is shown
      };
      setMode(pet, 'walk', performance.now());
    }

    /** Pick a new random spot along the bottom edge, at least ~80px away. */
    function pickTarget(p, minX, maxX) {
      var tx = rand(minX, maxX);
      if (Math.abs(tx - p.x) < 80 && maxX - minX > 160) tx = p.x < (minX + maxX) / 2 ? Math.min(maxX, p.x + rand(80, 240)) : Math.max(minX, p.x - rand(80, 240));
      p.target = tx;
      p.dir = tx >= p.x ? 1 : -1;
    }

    /** Hover hold: stop walking and face forward; resume walking on release. */
    function holdPet(on) {
      if (!pet || pet.held === on) return;
      pet.held = on;
      if (on) {
        pet.root.classList.remove('sf-walking', 'sf-looking', 'sf-hopping');
        pet.face.style.transform = 'scaleX(1)';
      } else {
        setMode(pet, 'walk', performance.now());
      }
    }

    function setMode(p, mode, now) {
      p.mode = mode;
      p.root.classList.remove('sf-walking', 'sf-looking', 'sf-hopping');
      if (mode === 'walk') {
        p.root.classList.add('sf-walking');
        p.until = now + rand(3500, 9000);
        p.speed = rand(26, 38) * roamFactor;
        p.target = null;
      } else if (mode === 'rest') {
        p.until = now + rand(1200, 2800);
      } else if (mode === 'look') {
        p.root.classList.add('sf-looking');
        p.until = now + rand(1600, 3200);
      } else if (mode === 'hop') {
        // Force animation restart.
        void p.root.offsetWidth;
        p.root.classList.add('sf-hopping');
        p.until = now + 760;
        var heart = document.createElement('span');
        heart.className = 'sf-heart';
        heart.textContent = Math.random() < 0.5 ? '♥' : '❄';
        p.root.appendChild(heart);
        setTimeout(function () { heart.remove(); }, 1200);
      }
    }

    function updatePet(p, dt, now) {
      var size = p.size;
      var minX = 6;
      var maxX = Math.max(minX + 1, W - size - 6);

      if (p.held) {
        if (p.x > maxX) { p.x = maxX; p.root.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,0,0)'; }
        return;
      }

      if (p.mode === 'walk') {
        // Bounds come from the live window size, so a resize just re-clamps the target.
        if (p.target === null || now > p.until) { pickTarget(p, minX, maxX); p.until = now + rand(3500, 9000); }
        p.target = Math.min(Math.max(p.target, minX), maxX);
        var step = p.speed * dt;
        if (Math.abs(p.target - p.x) <= step) {
          p.x = p.target;
          p.target = null;
          var r = Math.random();
          if (r < 0.3) setMode(p, 'look', now);
          else if (r < 0.55) setMode(p, 'hop', now);
          else if (r < 0.75) setMode(p, 'rest', now);
          else { p.speed = rand(26, 38) * roamFactor; }
        } else {
          p.dir = p.target > p.x ? 1 : -1;
          p.x += p.dir * step;
        }
      } else if (now > p.until) {
        if (Math.random() < 0.3) p.dir *= -1;
        setMode(p, 'walk', now);
      }
      if (p.x > maxX) p.x = maxX;

      p.root.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,0,0)';
      p.face.style.transform = p.dir < 0 ? 'scaleX(-1)' : 'scaleX(1)';
    }

    // --- Main loop ------------------------------------------------------
    var last = performance.now();
    var t = 0;
    var raf = 0;
    function frame(now) {
      var dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;

      for (var j = 0; j < flakes.length; j++) {
        var fl = flakes[j];
        fl.y += fl.vy * dt;
        fl.x += settings.wind * dt;
        fl.rot += fl.vr * dt;
        if (fl.y > H + 24 || fl.x > W + 40) { resetFlake(fl, false); continue; }
        var sway = Math.sin(t * fl.freq + fl.phase) * fl.amp;
        fl.el.style.transform =
          'translate3d(' + (fl.x + sway).toFixed(1) + 'px,' + fl.y.toFixed(1) + 'px,0) rotate(' + fl.rot.toFixed(1) + 'deg)';
      }
      if (pet) updatePet(pet, dt, now);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);

    // Pause the whole loop while the window is hidden; resume without a time jump.
    function onVisibility() {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }
    document.addEventListener('visibilitychange', onVisibility);

    var cleanups = [];
    window.__snowflower = {
      config: CONFIG,
      pet: pet ? {
        root: pet.root,
        body: pet.body,
        companion: CONFIG.companion,
        hold: holdPet,
        // While held, the hop plays in place: updatePet() skips movement until release.
        hop: function () { setMode(pet, 'hop', performance.now()); }
      } : null,
      addCleanup: function (fn) { cleanups.push(fn); },
      destroy: function () {
        cleanups.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
        cancelAnimationFrame(raf);
        document.removeEventListener('visibilitychange', onVisibility);
        window.removeEventListener('resize', onResize);
        layer.remove();
        style.remove();
        if (pet) pet.root.remove();
        window.__snowflower = null;
      }
    };
  }

  if (document.body && document.head) start();
  else document.addEventListener('DOMContentLoaded', start, { once: true });
}

const { snowflowerExtras } = require('./extras');

const COMPANIONS = ['catSnowman', 'penguin', 'none'];
// Settings from v1.0 map onto the new companions.
const LEGACY = { snowman: 'catSnowman', polarbear: 'penguin' };
const INTENSITIES = ['gentle', 'cozy', 'blizzard'];
const ROAM_SPEEDS = ['slow', 'normal', 'fast'];

/**
 * Build the standalone browser script that gets written next to workbench.html.
 * @param {{companion?: string, intensity?: string}} config
 * @returns {string}
 */
function normalizeCompanion(id) {
  if (LEGACY[id]) return LEGACY[id];
  return COMPANIONS.includes(id) ? id : 'catSnowman';
}

function getRendererScript(config) {
  const safe = {
    companion: normalizeCompanion(config && config.companion),
    intensity: INTENSITIES.includes(config && config.intensity) ? config.intensity : 'cozy',
    hoverMessages: !(config && config.hoverMessages === false),
    typingSnowflake: !(config && config.typingSnowflake === false),
    roamSpeed: ROAM_SPEEDS.includes(config && config.roamSpeed) ? config.roamSpeed : 'normal'
  };
  return (
    '/* Snowflower ❄ — injected by the Snowflower VS Code extension. Remove with "Snowflower: Stop & Remove". */\n' +
    ';(' + snowflowerMain.toString() + ')(' + JSON.stringify(safe) + ');\n' +
    // Extras run after the main renderer has started (it may wait for DOMContentLoaded).
    ';(function () { var run = function () { (' + snowflowerExtras.toString() + ')(' + JSON.stringify(safe) + '); };\n' +
    'if (document.body && document.head) run(); else document.addEventListener(\'DOMContentLoaded\', run, { once: true }); })();\n'
  );
}

module.exports = { getRendererScript, normalizeCompanion, COMPANIONS, INTENSITIES, ROAM_SPEEDS };
