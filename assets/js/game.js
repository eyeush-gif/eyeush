/* =========================================================
   CAT WORLD — the "other world" behind the HUMAN / CAT switch.
   Fly the cat over the night-time rooftops, collect every project,
   dodge the cucumbers (cats hate those).
   Projects come from projects.js automatically.
   ========================================================= */
(() => {
  const PROJECTS = (window.PROJECTS || []).filter(p => p.cover);
  const CAT_SRC = 'assets/img/logo.png';
  const LIVES = 9; // a cat has nine lives
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const C = { pink: '#ff3ea5', yellow: '#ffe94d', cyan: '#7fe7ff', lime: '#c6ff00', ink: '#0a0a0a', white: '#ffffff' };

  const catImg = new Image(); catImg.src = CAT_SRC;
  // project covers load only when the cat world is opened (not during the page's first load)
  const covers = {};
  const loadCovers = () => PROJECTS.forEach(p => { if (covers[p.slug]) return; const im = new Image(); im.src = p.cover; covers[p.slug] = im; });

  let root, cv, ctx, ui = {}, W = 0, H = 0, dpr = 1;
  let built = false, isOpen = false, running = false, raf = 0, last = 0, closeTimer = 0;
  let state = 'intro';            // intro | play | pause | over | win
  let G = null;                   // game state
  let layers = [], stars = [], clouds = [];
  const input = { keys: {}, zoom: false, px: null, py: null };

  /* ---------- build the overlay once ---------- */
  function build() {
    built = true;
    root = document.createElement('div');
    root.className = 'cw';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Cat world mini game');
    root.innerHTML = `
      <canvas class="cw__cv"></canvas>
      <div class="cw__hud">
        <div class="cw__tl">
          <span class="cw__lvl">Level · 1</span>
          <div class="cw__lives">${'<i></i>'.repeat(LIVES)}</div>
          <span>Zoomies</span><div class="cw__bar"><i></i></div>
        </div>
        <div class="cw__tc">
          <div class="cw__time">00:00</div>
          <div class="cw__slots">${PROJECTS.map(p => `<a class="cw__slot" data-slug="${esc(p.slug)}" title="???"><img src="${esc(p.cover)}" alt=""></a>`).join('')}</div>
        </div>
        <div class="cw__tr">
          <button class="cw__btn" data-act="help" aria-label="How to play">?</button>
          <button class="cw__btn" data-act="pause" aria-label="Pause">II</button>
          <button class="cw__btn" data-act="human" aria-label="Back to the human world">✕</button>
        </div>
        <div class="cw__score">🐟 <b>0</b></div>
        <div class="cw__keys"><kbd>↑↓←→</kbd>/ mouse  move · <kbd>click</kbd>/<kbd>space</kbd> zoomies</div>
        <button class="cw__zoomies" data-act="zoom">Zoomies</button>
        <div class="cw__toast"></div>
      </div>
      <div class="cw__panel"><div class="cw__card"></div></div>`;
    document.body.appendChild(root);
    cv = root.querySelector('.cw__cv');
    ctx = cv.getContext('2d');
    ui = {
      lvl: root.querySelector('.cw__lvl'), lives: [...root.querySelectorAll('.cw__lives i')], bar: root.querySelector('.cw__bar i'),
      time: root.querySelector('.cw__time'), slots: [...root.querySelectorAll('.cw__slot')], score: root.querySelector('.cw__score b'),
      toast: root.querySelector('.cw__toast'), panel: root.querySelector('.cw__panel'), card: root.querySelector('.cw__card'),
    };

    // buttons
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-act]');
      if (!b) return;
      const a = b.dataset.act;
      if (a === 'start' || a === 'retry') start();
      else if (a === 'resume') resume();
      else if (a === 'pause') state === 'play' ? pause() : state === 'pause' && resume();
      else if (a === 'help') { if (state === 'play') pause(); showPanel('help'); }
      else if (a === 'human') close();
    });
    const zb = root.querySelector('.cw__zoomies');
    zb.addEventListener('pointerdown', e => { e.preventDefault(); input.zoom = true; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => zb.addEventListener(t, () => (input.zoom = false)));

    // pointer = where the cat flies to; mouse button = zoomies
    const setTarget = e => { input.px = e.clientX; input.py = e.clientY; };
    cv.addEventListener('pointermove', setTarget);
    cv.addEventListener('pointerdown', e => {
      setTarget(e);
      if (e.pointerType === 'mouse') input.zoom = true;
      if (state === 'intro') start();
    });
    addEventListener('pointerup', () => (input.zoom = false));

    addEventListener('keydown', e => {
      if (!isOpen) return;
      const k = e.key.toLowerCase();
      if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
      if (k === 'escape') { state === 'play' ? pause() : close(); return; }
      if (k === 'p') { state === 'play' ? pause() : state === 'pause' && resume(); return; }
      if ((k === ' ' || k === 'enter') && (state === 'intro' || state === 'over' || state === 'win')) { start(); return; }
      if (k === ' ' ) input.zoom = true;
      input.keys[k] = true;
    });
    addEventListener('keyup', e => {
      const k = e.key.toLowerCase();
      if (k === ' ') input.zoom = false;
      input.keys[k] = false;
    });
    addEventListener('resize', () => isOpen && resize());
    document.addEventListener('visibilitychange', () => { if (document.hidden && state === 'play') pause(); });
  }

  /* ---------- world setup ---------- */
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // background layers: far + near rooftops
    layers = [
      { f: 0.12, color: '#2a1561', edge: 'rgba(255,62,165,.35)', min: 0.16, max: 0.34, items: genRoofs(0.16, 0.34, 1) },
      { f: 0.42, color: '#0a0a0a', edge: C.pink, min: 0.07, max: 0.2, items: genRoofs(0.07, 0.2, 2) },
    ];
    stars = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: rand(0, W), y: rand(0, H * 0.75), r: rand(0.6, 2.2), tw: rand(0, 6) }));
    clouds = Array.from({ length: 6 }, (_, i) => ({ x: rand(0, W), y: rand(H * 0.1, H * 0.55), s: rand(0.6, 1.4), seed: i * 7 }));
    if (G) { G.cat.x = clamp(G.cat.x, 0, W); G.cat.y = clamp(G.cat.y, 0, H); }
  }
  function genRoofs(min, max, seed) {
    const out = []; let x = 0, i = 0;
    const L = Math.max(W, 900) * 2.2;
    while (x < L) {
      const w = (60 + hash(seed * 99 + i) * 150) * (H / 800 + 0.3);
      out.push({ x, w, h: H * (min + hash(seed * 31 + i * 3) * (max - min)), roof: Math.floor(hash(seed * 7 + i * 5) * 4), seed: seed * 1000 + i });
      x += w + hash(seed + i * 11) * 14; i++;
    }
    return { list: out, L: x };
  }

  function catSize() { const h = clamp(H * 0.15, 64, 140); return { h, w: h * 367 / 388 }; }

  function reset() {
    const s = catSize();
    G = {
      t: 0, dist: 0, lvl: 1, lives: LIVES, fish: 0,
      queue: PROJECTS.map(p => p.slug), found: [], items: [], parts: [], trail: [], lines: [],
      cat: { x: W * 0.25, y: H * 0.5, rot: 0, inv: 0 }, size: s,
      zoom: 1, zooming: false, nextProj: 2.2, nextFish: 0.8, nextCuc: 2.6, projOnScreen: false, shake: 0,
    };
    ui.lives.forEach(i => i.classList.remove('off'));
    ui.slots.forEach(s => { s.classList.remove('got'); s.removeAttribute('href'); s.title = '???'; });
    ui.score.textContent = '0'; ui.lvl.textContent = 'Level · 1'; ui.time.textContent = '00:00';
    ui.toast.classList.remove('on');
  }

  /* ---------- states ---------- */
  function showPanel(kind) {
    const n = PROJECTS.length;
    const t = G ? fmt(G.t) : '00:00';
    const how = `<div class="cw__how">
        <kbd>Mouse / ↑↓←→</kbd><span>fly the cat</span>
        <kbd>Click / Space</kbd><span>zoomies (go fast + smash cucumbers)</span>
        <kbd>Esc / P</kbd><span>pause</span></div>`;
    const cat = `<img class="cw__hero" src="${CAT_SRC}" alt="">`;
    const html = {
      intro: `${cat}<h2>Cat world</h2><p>Fly over the rooftops and collect all <b>${n}</b> projects hidden in the night. Dodge the cucumbers, cats hate those. You've got ${LIVES} lives.</p>${how}
        <div class="cw__actions"><button class="go" data-act="start">Start ✦</button><button data-act="human">Back to human</button></div>`,
      help: `${cat}<h2>How to play</h2><p>Grab the glowing cards, each one is a real project you can open. Fish are snacks for points.</p>${how}
        <div class="cw__actions"><button class="go" data-act="${G && G.t > 0 && state !== 'over' && state !== 'win' ? 'resume' : 'start'}">Let's go</button><button data-act="human">Back to human</button></div>`,
      pause: `${cat}<h2>Paused</h2><p>The cat is licking its paw. Take your time.</p>
        <div class="cw__actions"><button class="go" data-act="resume">Resume</button><button data-act="human">Back to human</button></div>`,
      over: `${cat}<h2>Nap time</h2><p>All ${LIVES} lives used. The cat needs a nap.</p>
        <div class="cw__stats"><div><small>Found</small>${G.found.length}/${n}</div><div><small>Time</small>${t}</div><div><small>Fish</small>${G.fish}</div></div>
        <div class="cw__actions"><button class="go" data-act="retry">Try again</button><a href="work.html">See all work</a><button data-act="human">Back to human</button></div>`,
      win: `${cat}<h2>All ${n} found!</h2><p>You found every project. Not bad for a cat.</p>
        <div class="cw__stats"><div><small>Time</small>${t}</div><div><small>Fish</small>${G.fish}</div><div><small>Lives</small>${G.lives}</div></div>
        <div class="cw__actions"><a class="go" href="work.html">See all work →</a><button data-act="retry">Play again</button><button data-act="human">Back to human</button></div>`,
    }[kind];
    ui.card.innerHTML = html;
    ui.panel.classList.add('on');
    const go = ui.card.querySelector('.go');
    go && setTimeout(() => go.focus({ preventScroll: true }), 50);
  }
  const hidePanel = () => ui.panel.classList.remove('on');

  function start() { reset(); state = 'play'; hidePanel(); }
  function pause() { if (state !== 'play') return; state = 'pause'; input.zoom = false; showPanel('pause'); }
  function resume() { state = 'play'; hidePanel(); last = performance.now(); }
  function end(kind) { state = kind; input.zoom = false; setTimeout(() => showPanel(kind), kind === 'win' ? 700 : 500); }

  function open() {
    if (isOpen) return;
    loadCovers();
    if (!built) build();
    clearTimeout(closeTimer);
    isOpen = true;
    resize();
    reset();
    state = 'intro';
    showPanel('intro');
    root.classList.remove('closing');
    requestAnimationFrame(() => root.classList.add('open'));
    document.body.classList.add('cat-mode');
    window.__lenis && __lenis.stop();
    document.documentElement.style.overflow = 'hidden';
    dispatchEvent(new CustomEvent('catworld', { detail: { open: true } }));
    if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    if (state === 'play') state = 'pause';
    root.classList.add('closing');
    root.classList.remove('open');
    document.body.classList.remove('cat-mode');
    document.documentElement.style.overflow = '';
    window.__lenis && __lenis.start();
    dispatchEvent(new CustomEvent('catworld', { detail: { open: false } }));
    closeTimer = setTimeout(() => { running = false; cancelAnimationFrame(raf); root.classList.remove('closing'); }, 950);
  }

  /* ---------- update ---------- */
  const fmt = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function update(dt) {
    const g = G, c = g.cat, s = g.size;
    const playing = state === 'play';
    const lvlMul = 1 + (g.lvl - 1) * 0.14;
    // zoomies meter
    g.zooming = playing && input.zoom && g.zoom > 0.04;
    g.zoom = clamp(g.zoom + (g.zooming ? -0.7 : 0.2) * dt, 0, 1);
    const speed = Math.max(W < 600 ? 190 : 260, W * 0.26) * lvlMul * (g.zooming ? 2.1 : 1) * (state === 'intro' ? 0.8 : 1);
    g.speed = speed;
    g.dist += speed * dt;

    // cat movement
    let tx = c.x, ty = c.y;
    if (state === 'intro') { tx = W * 0.3 + Math.sin(g.dist / 900) * W * 0.06; ty = H * 0.5 + Math.sin(g.dist / 420) * H * 0.18; }
    else if (playing) {
      if (input.px != null) { tx = input.px; ty = input.py; }
      const k = input.keys;
      const kx = (k.arrowright || k.d ? 1 : 0) - (k.arrowleft || k.a ? 1 : 0);
      const ky = (k.arrowdown || k.s ? 1 : 0) - (k.arrowup || k.w ? 1 : 0);
      if (kx || ky) { tx = c.x + kx * W * 0.6 * dt * 4; ty = c.y + ky * H * 0.9 * dt * 4; input.px = null; }
    }
    tx = clamp(tx, W * 0.08, W * 0.62); ty = clamp(ty, H * 0.1, H * 0.9);
    const py = c.y;
    c.x += (tx - c.x) * Math.min(1, dt * 5);
    c.y += (ty - c.y) * Math.min(1, dt * 6);
    const vy = (c.y - py) / Math.max(dt, 0.001);
    c.rot += (clamp(vy / 1400, -0.45, 0.45) - c.rot) * Math.min(1, dt * 8);
    c.inv = Math.max(0, c.inv - dt);

    // rainbow scribble trail behind the cat
    g.trail.push({ x: c.x - s.w * 0.22, y: c.y + s.h * 0.12 });
    g.trail.forEach(p => (p.x -= speed * dt));
    while (g.trail.length > 70 || (g.trail[0] && g.trail[0].x < -60)) g.trail.shift();

    // speed lines while zooming
    if (g.zooming && Math.random() < 0.7) g.lines.push({ x: W + 20, y: rand(0, H), l: rand(60, 220) });
    g.lines.forEach(l => (l.x -= speed * 2.4 * dt));
    g.lines = g.lines.filter(l => l.x + l.l > -10);

    if (playing) {
      g.t += dt;
      // spawns
      g.nextProj -= dt; g.nextFish -= dt; g.nextCuc -= dt;
      if (g.queue.length && !g.items.some(i => i.type === 'proj') && g.nextProj <= 0) {
        const cw = clamp(H * 0.2, 110, 200);
        g.items.push({ type: 'proj', slug: g.queue[0], x: W + cw, y0: rand(H * 0.22, H * 0.75), w: cw, h: cw * 0.66, ph: rand(0, 6), rot: rand(-0.14, 0.14) });
      }
      if (g.nextFish <= 0) { g.nextFish = rand(0.7, 1.5); g.items.push({ type: 'fish', x: W + 40, y0: rand(H * 0.15, H * 0.85), r: s.h * 0.17, ph: rand(0, 6) }); }
      if (g.nextCuc <= 0) {
        g.nextCuc = Math.max(0.55, rand(1.3, 2.1) - g.lvl * 0.12);
        g.items.push({ type: 'cuc', x: W + 80, y0: rand(H * 0.12, H * 0.88), len: s.h * 0.75, rot: rand(0, 6), vr: rand(-3, 3), amp: rand(0, H * 0.08), ph: rand(0, 6) });
      }
    }

    // move + collide
    const cr = s.h * 0.32;
    g.items.forEach(it => {
      const mul = it.type === 'cuc' ? 1.18 : 1;
      it.x -= speed * mul * dt;
      it.ph += dt * 2.2;
      it.y = it.y0 + Math.sin(it.ph) * (it.type === 'cuc' ? it.amp : H * 0.025);
      if (it.type === 'cuc') it.rot += it.vr * dt;
      if (!playing || it.dead) return;
      const d = Math.hypot(it.x - c.x, it.y - c.y);
      if (it.type === 'proj' && d < it.w * 0.42 + cr * 0.6) collect(it);
      else if (it.type === 'fish' && d < cr + it.r) { it.dead = true; g.fish++; ui.score.textContent = g.fish; burst(it.x, it.y, [C.yellow, C.white], 10); }
      else if (it.type === 'cuc' && d < cr + it.len * 0.3) {
        if (g.zooming) { it.dead = true; g.fish += 2; ui.score.textContent = g.fish; burst(it.x, it.y, ['#5ccf4a', '#2f8a2a', C.white], 18); }
        else if (c.inv <= 0) hit(it);
      }
    });
    g.items = g.items.filter(it => {
      if (it.dead) return false;
      if (it.x < -(it.w || 80) - 40) { if (it.type === 'proj') g.nextProj = 1.5; return false; } // missed project → comes back later
      return true;
    });

    // particles
    g.parts.forEach(p => { p.x += p.vx * dt - speed * 0.3 * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.life -= dt; });
    g.parts = g.parts.filter(p => p.life > 0);
    g.shake = Math.max(0, g.shake - dt * 3);

    // HUD
    if (playing) ui.time.textContent = fmt(g.t);
    ui.bar.style.transform = `scaleX(${g.zoom.toFixed(3)})`;
  }

  function collect(it) {
    const g = G;
    it.dead = true;
    g.found.push(it.slug);
    g.queue = g.queue.filter(s => s !== it.slug);
    g.nextProj = 3.2;
    g.lvl = 1 + Math.floor(g.found.length / 2);
    ui.lvl.textContent = `Level · ${g.lvl}`;
    burst(it.x, it.y, [C.lime, C.pink, C.yellow, C.cyan], 34);
    const p = PROJECTS.find(p => p.slug === it.slug);
    const href = `project.html?p=${encodeURIComponent(p.slug)}`;
    const slot = ui.slots.find(s => s.dataset.slug === p.slug);
    if (slot) { slot.classList.add('got'); slot.href = href; slot.title = p.title; }
    ui.toast.innerHTML = `<img src="${esc(p.cover)}" alt=""><div><span class="small">Found ${String(g.found.length).padStart(2, '0')}/${String(PROJECTS.length).padStart(2, '0')} · ${esc(p.category || '')}</span><b>${esc(p.title)}</b><a href="${href}">Open project ↗</a></div>`;
    ui.toast.classList.add('on');
    clearTimeout(ui.toastT);
    ui.toastT = setTimeout(() => ui.toast.classList.remove('on'), 3400);
    if (g.found.length >= PROJECTS.length) end('win');
  }
  function hit(it) {
    const g = G;
    it.dead = true;
    g.lives--;
    g.cat.inv = 1.6;
    g.shake = 1;
    ui.lives.forEach((l, i) => l.classList.toggle('off', i >= g.lives));
    burst(it.x, it.y, ['#5ccf4a', C.white], 14);
    root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake');
    if (g.lives <= 0) end('over');
  }
  function burst(x, y, colors, n) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(120, 520);
      G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: rand(0.4, 0.9), r: rand(2, 6), c: colors[i % colors.length] });
    }
  }

  /* ---------- draw ---------- */
  let boil = 0;
  const j = (n, amp) => (hash(n * 3.17 + boil * 13.1) - 0.5) * amp; // "boiling" hand-drawn wobble

  function draw(now) {
    const g = G;
    boil = Math.floor(now / 120);
    ctx.save();
    if (g.shake > 0) ctx.translate(j(1, 18 * g.shake), j(2, 18 * g.shake));

    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0c0724'); sky.addColorStop(0.55, '#2b1466'); sky.addColorStop(1, '#8a2c8f');
    ctx.fillStyle = sky; ctx.fillRect(-30, -30, W + 60, H + 60);

    // stars
    stars.forEach((st, i) => {
      const x = ((st.x - g.dist * 0.02) % W + W) % W;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(now / 700 + st.tw));
      ctx.fillStyle = i % 9 === 0 ? C.yellow : C.white;
      ctx.fillRect(x, st.y, st.r, st.r);
    });
    ctx.globalAlpha = 1;

    // lime moon with a scribbly outline
    const mx = W * 0.8, my = H * 0.2, mr = Math.min(W, H) * 0.09;
    ctx.save();
    ctx.shadowColor = C.lime; ctx.shadowBlur = 60;
    ctx.fillStyle = C.lime; ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#a9d900';
    [[-0.3, -0.2, 0.18], [0.25, 0.1, 0.13], [-0.05, 0.35, 0.1]].forEach(([a, b, r]) => { ctx.beginPath(); ctx.arc(mx + a * mr, my + b * mr, r * mr, 0, Math.PI * 2); ctx.fill(); });
    scribbleCircle(mx, my, mr, 5, C.ink, 3);

    // clouds
    // one puffy shape per cloud: round bumps on top, flat bottom, filled in a single pass
    // (so the bumps don't overlap into darker blotches)
    clouds.forEach(cl => {
      const s = cl.s, cw = 250 * s, span = W + cw + 200;
      const x = ((cl.x - g.dist * 0.06) % span + span) % span - cw - 100;
      const y = cl.y + 22 * s; // flat base line
      ctx.save();
      ctx.beginPath(); ctx.rect(x - 60 * s, y - 200 * s, cw + 120 * s, 200 * s); ctx.clip();
      ctx.fillStyle = 'rgba(255,170,220,.13)';
      const n = 4 + (cl.seed % 2);
      const puffs = [];
      for (let k = 0; k < n; k++) {
        const t = (k + 0.5) / n;
        const r = (26 + 30 * Math.sin(t * Math.PI) + 10 * hash(cl.seed + k)) * s; // biggest in the middle
        puffs.push([x + t * cw + (hash(cl.seed * 3 + k) - 0.5) * 14 * s, y - r * 0.45, r]);
      }
      ctx.beginPath();
      puffs.forEach(([px, py, r]) => { ctx.moveTo(px + r, py); ctx.arc(px, py, r, 0, Math.PI * 2); });
      if (ctx.roundRect) ctx.roundRect(x - 6 * s, y - 30 * s, cw + 12 * s, 40 * s, 20 * s); // same path as the puffs
      else ctx.rect(x - 6 * s, y - 30 * s, cw + 12 * s, 40 * s);
      ctx.fill();
      ctx.restore();
    });

    // rooftops
    layers.forEach((ly, li) => drawRoofs(ly, li, now));

    // speed lines
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
    g.lines.forEach(l => { ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(l.x + l.l, l.y); ctx.stroke(); });

    // items
    g.items.forEach(it => (it.type === 'proj' ? drawCard(it, now) : it.type === 'fish' ? drawFish(it) : drawCucumber(it)));

    // trail: three hand-drawn strands (the cat's pink / yellow / cyan) that braid around
    // each other and taper off, like the scribble lines in the logo
    const s = g.size;
    const n = g.trail.length;
    if (n > 2) {
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      [C.pink, C.yellow, C.cyan].forEach((col, k) => {
        ctx.strokeStyle = col;
        for (let i = 1; i < n; i++) {
          const a = g.trail[i - 1], b = g.trail[i];
          const t = i / n;                                   // 0 at the tail, 1 at the cat
          const wave = ph => Math.sin((g.dist - (n - ph) * 18) / 60 + k * 2.1) * s.h * 0.12 * (0.4 + t);
          ctx.lineWidth = Math.max(1, s.h * (g.zooming ? 0.07 : 0.05) * t);
          ctx.beginPath();
          ctx.moveTo(a.x + j(i * 5 + k * 77, 4), a.y + wave(i - 1) + j(i * 9 + k * 31, 4));
          ctx.lineTo(b.x + j(i * 5 + k * 77 + 1, 4), b.y + wave(i) + j(i * 9 + k * 31 + 1, 4));
          ctx.stroke();
        }
      });
    }

    // the cat
    const c = g.cat;
    if (!(c.inv > 0 && Math.floor(now / 90) % 2)) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot + (g.zooming ? -0.08 : 0));
      const bob = Math.sin(now / 180) * s.h * 0.03;
      if (g.zooming) { ctx.shadowColor = C.pink; ctx.shadowBlur = 30; }
      if (catImg.complete && catImg.naturalWidth) ctx.drawImage(catImg, -s.w / 2, -s.h / 2 + bob, s.w, s.h);
      ctx.restore();
    }

    // particles
    g.parts.forEach(p => { ctx.globalAlpha = clamp(p.life * 1.6, 0, 1); ctx.fillStyle = p.c; ctx.fillRect(p.x - p.r / 2, p.y - p.r / 2, p.r, p.r); });
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function scribbleCircle(x, y, r, seed, color, lw) {
    ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * Math.PI * 2.1;
      const rr = r + j(seed * 50 + i, r * 0.08);
      i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.stroke();
  }

  function drawRoofs(ly, li, now) {
    const off = (G.dist * ly.f) % ly.items.L;
    const base = H;
    for (let rep = 0; rep < 2; rep++) {
      ly.items.list.forEach(b => {
        const x = b.x - off + rep * ly.items.L;
        if (x > W + 20 || x + b.w < -20) return;
        const top = base - b.h;
        ctx.fillStyle = ly.color;
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.lineTo(x, top);
        if (b.roof === 1) { ctx.lineTo(x + b.w / 2, top - b.w * 0.35); }          // pointy roof
        ctx.lineTo(x + b.w, top);
        ctx.lineTo(x + b.w, base);
        ctx.closePath(); ctx.fill();
        if (b.roof === 2) { ctx.fillRect(x + b.w * 0.7, top - b.h * 0.18, b.w * 0.12, b.h * 0.18); }     // chimney
        // hand-drawn edge on the near layer
        if (li === 1) {
          ctx.strokeStyle = ly.edge; ctx.lineWidth = 2.5; ctx.beginPath();
          ctx.moveTo(x + j(b.seed, 3), top + j(b.seed + 1, 3));
          if (b.roof === 1) ctx.lineTo(x + b.w / 2 + j(b.seed + 2, 3), top - b.w * 0.35 + j(b.seed + 3, 3));
          ctx.lineTo(x + b.w + j(b.seed + 4, 3), top + j(b.seed + 5, 3));
          ctx.stroke();
          // antenna
          if (b.roof === 3) {
            ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.beginPath();
            ctx.moveTo(x + b.w * 0.3, top); ctx.lineTo(x + b.w * 0.3, top - b.h * 0.35);
            ctx.moveTo(x + b.w * 0.18, top - b.h * 0.28); ctx.lineTo(x + b.w * 0.42, top - b.h * 0.3); ctx.stroke();
          }
          // lit windows
          const cols = Math.max(1, Math.floor(b.w / 34)), rows = Math.max(1, Math.floor(b.h / 40));
          for (let cx = 0; cx < cols; cx++) for (let ry = 0; ry < rows; ry++) {
            const on = hash(b.seed * 13 + cx * 7 + ry * 3) > 0.62;
            if (!on) continue;
            const flick = hash(b.seed + cx + ry + Math.floor(now / 2000)) > 0.04;
            ctx.fillStyle = flick ? (hash(b.seed + cx * ry) > 0.8 ? C.pink : C.yellow) : '#3a2a10';
            ctx.fillRect(x + 10 + cx * 34, top + 14 + ry * 40, 12, 16);
          }
        } else {
          ctx.strokeStyle = ly.edge; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + b.w, top); ctx.stroke();
        }
      });
    }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }
  function drawCard(it, now) {
    const im = covers[it.slug];
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.rot + Math.sin(it.ph * 0.7) * 0.06);
    const pulse = 1 + Math.sin(now / 220) * 0.04;
    ctx.scale(pulse, pulse);
    const w = it.w, h = it.h;
    // glow ring
    ctx.save(); ctx.shadowColor = C.lime; ctx.shadowBlur = 40;
    ctx.fillStyle = C.lime; roundRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 16); ctx.fill(); ctx.restore();
    ctx.fillStyle = C.white; roundRect(-w / 2, -h / 2, w, h, 10); ctx.fill();
    ctx.save(); roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 7); ctx.clip();
    if (im && im.complete && im.naturalWidth) ctx.drawImage(im, -w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
    ctx.restore();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 3; roundRect(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 16); ctx.stroke();
    // little "?" sticker
    ctx.fillStyle = C.pink; ctx.beginPath(); ctx.arc(w / 2, -h / 2, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = C.white; ctx.font = '900 16px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('?', w / 2, -h / 2 + 1);
    ctx.restore();
  }
  function drawFish(it) {
    const r = it.r;
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(Math.sin(it.ph * 2) * 0.25);
    ctx.fillStyle = C.yellow; ctx.strokeStyle = C.ink; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r * 0.85, 0); ctx.lineTo(r * 1.6, -r * 0.55); ctx.lineTo(r * 1.6, r * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(-r * 0.45, -r * 0.1, r * 0.13, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawCucumber(it) {
    const L = it.len, R = L * 0.2;
    ctx.save();
    ctx.translate(it.x, it.y);
    ctx.rotate(it.rot);
    ctx.fillStyle = '#5ccf4a'; ctx.strokeStyle = C.ink; ctx.lineWidth = 3;
    roundRect(-L / 2, -R, L, R * 2, R); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2f8a2a';
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(k * L * 0.16, (k % 2) * R * 0.35, R * 0.18, R * 0.1, 0.4, 0, Math.PI * 2); ctx.fill(); }
    // angry little face
    ctx.fillStyle = C.white;
    [-1, 1].forEach(sx => { ctx.beginPath(); ctx.arc(L * 0.28 + sx * R * 0.45, -R * 0.15, R * 0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    ctx.fillStyle = C.ink;
    [-1, 1].forEach(sx => { ctx.beginPath(); ctx.arc(L * 0.28 + sx * R * 0.45, -R * 0.08, R * 0.12, 0, Math.PI * 2); ctx.fill(); });
    ctx.lineWidth = 2.5; ctx.beginPath();
    ctx.moveTo(L * 0.28 - R * 0.8, -R * 0.62); ctx.lineTo(L * 0.28 - R * 0.15, -R * 0.42);
    ctx.moveTo(L * 0.28 + R * 0.8, -R * 0.62); ctx.lineTo(L * 0.28 + R * 0.15, -R * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- loop ---------- */
  function loop(now) {
    if (!running) return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    if (!G) return;
    if (state !== 'pause') update(dt);
    draw(now);
  }

  /* ---------- still picture of the world (used by the hero cursor trail in main.js) ----------
     Paints sky, stars, moon, clouds, rooftops and a few fish + cucumbers onto any 2D canvas.
     The scene is laid out once per size; `t` (ms) only moves twinkles, window flicker and drift. */
  let still = null;
  function paintStill(target, w, h, t = performance.now()) {
    const keep = { ctx, W, H, layers, stars, clouds, G };
    ctx = target.getContext('2d'); W = w; H = h;
    if (!still || still.w !== w || still.h !== h) {
      layers = [
        { f: 0.12, color: '#2a1561', edge: 'rgba(255,62,165,.35)', min: 0.16, max: 0.34, items: genRoofs(0.16, 0.34, 1) },
        { f: 0.42, color: '#0a0a0a', edge: C.pink, min: 0.07, max: 0.2, items: genRoofs(0.07, 0.2, 2) },
      ];
      stars = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: rand(0, W), y: rand(0, H * 0.75), r: rand(0.6, 2.2), tw: rand(0, 6) }));
      clouds = Array.from({ length: 6 }, (_, i) => ({ x: rand(0, W), y: rand(H * 0.1, H * 0.55), s: rand(0.6, 1.4), seed: i * 7 }));
      const r = clamp(H * 0.15, 64, 140);
      const items = [];
      // fish and cucumbers spread over the sky, kept clear of the moon (top right)
      [[0.12, 0.3], [0.34, 0.16], [0.56, 0.42], [0.9, 0.55], [0.24, 0.62], [0.7, 0.2]].forEach(([x, y], i) =>
        items.push({ type: 'fish', x: W * x, y: H * y, r: r * 0.17, ph: i * 1.7 }));
      [[0.46, 0.24], [0.8, 0.44], [0.08, 0.5]].forEach(([x, y], i) =>
        items.push({ type: 'cuc', x: W * x, y: H * y, len: r * 0.75, rot: 0.6 + i * 1.9 }));
      still = { w, h, layers, stars, clouds, items };
    }
    ({ layers, stars, clouds } = still);
    G = { shake: 0, dist: t * 0.02, lines: [], items: still.items, trail: [], parts: [], size: catSize(), cat: { x: -1e4, y: -1e4, rot: 0, inv: 0 }, zooming: false };
    draw(t);
    ({ ctx, W, H, layers, stars, clouds, G } = keep);
  }

  window.CatWorld = { open, close, paintStill, get isOpen() { return isOpen; }, get state() { return state; } };
})();
