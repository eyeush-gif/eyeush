/* =========================================================
   Portfolio — main script
   You normally don't need to edit this file.
   Content lives in site.config.js and projects.js
   ========================================================= */
(() => {
  const SITE = window.SITE || {};
  const PROJECTS = window.PROJECTS || [];
  const page = document.body.dataset.page;
  const hasGSAP = !!window.gsap;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fullName = `${SITE.firstName || ''} ${SITE.lastName || ''}`.trim();
  const yy = String(new Date().getFullYear()).slice(2);

  if (hasGSAP && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  const CAT = 'assets/img/logo.png';

  /* ---------- Shared chrome: top bar, HUMAN/CAT switch, floating cat ---------- */
  function buildChrome() {
    const home = page === 'home';
    const items = [['Work', home ? '#work' : 'index.html#work'], ['About', home ? '#about' : 'index.html#about'], ['Contact', home ? '#contact' : 'index.html#contact']];
    document.body.insertAdjacentHTML('afterbegin', `
      <header class="topbar">
        <a class="topbar__logo" href="index.html" aria-label="Home"><img src="${CAT}" alt=""><span>${esc(fullName)}</span></a>
        <nav class="topbar__nav" aria-label="Main">
          ${items.map(([l, h]) => `<a href="${h}"${page === 'work' && l === 'Work' ? ' class="is-current"' : ''}>${l}</a>`).join('')}
        </nav>
        <p class="topbar__info">${esc(SITE.location || '')} <b data-clock></b><br><span class="muted">${esc(SITE.role || '')}</span></p>
      </header>
      <div class="switch" role="group" aria-label="Choose a world">
        <span class="switch__knob"></span>
        <button class="on" data-world="human" aria-pressed="true">Human</button>
        <button data-world="cat" aria-pressed="false"><img src="${CAT}" alt="">Cat</button>
      </div>
      <button class="mascot" aria-label="Enter the cat world">
        <span class="mascot__tilt"><span class="mascot__bob"><span class="mascot__pop"><img src="${CAT}" alt=""></span></span></span>
        <span class="mascot__say">psst… flip to cat world ↓</span>
      </button>`);

    // clock (local time in India)
    const clock = $('[data-clock]');
    if (clock) {
      const fmt = () => { try { clock.textContent = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }); } catch (e) {} };
      fmt(); setInterval(fmt, 15000);
    }

    const onScroll = () => document.body.classList.toggle('scrolled', scrollY > innerHeight * 0.5);
    addEventListener('scroll', onScroll, { passive: true }); onScroll();

    // HUMAN / CAT switch
    const sw = $('.switch');
    const setWorld = w => {
      $$('button', sw).forEach(b => { const on = b.dataset.world === w; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    };
    sw.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b || !window.CatWorld) return;
      b.dataset.world === 'cat' ? CatWorld.open() : CatWorld.close();
    });
    addEventListener('catworld', e => setWorld(e.detail.open ? 'cat' : 'human'));
    $('.mascot').addEventListener('click', () => window.CatWorld && CatWorld.open());
  }

  /* ---------- Fill data-site bindings ---------- */
  function bindSite() {
    const alias = SITE.alias || ['', ''];
    const map = { ...SITE, alias0: alias[0], alias1: alias[1] };
    $$('[data-site]').forEach(el => {
      const v = map[el.dataset.site];
      if (v == null) return;
      if (v === '' && el.parentElement.classList.contains('ln')) { el.parentElement.remove(); return; }
      el.textContent = v;
      if (el.dataset.siteHref === 'mailto') el.href = `mailto:${v}`;
    });
    $$('[data-year]').forEach(el => (el.textContent = yy));
    const years = PROJECTS.map(p => +p.year).filter(Boolean);
    if (years.length) $$('[data-years]').forEach(el => (el.textContent = `${String(Math.min(...years)).slice(2)}-${String(Math.max(...years)).slice(2)}`));
    const cv = $('[data-resume]');
    if (cv && SITE.resume) { cv.href = SITE.resume; cv.hidden = false; cv.setAttribute('download', ''); }
    const soc = $('.socials');
    if (soc) soc.innerHTML = (SITE.socials || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}">${esc(s.short)}</a>`).join('');

    // hero name, split into letters (each one animates in on its own)
    $$('[data-site-name]').forEach(el => {
      const name = (fullName || 'Your name').replace(/\s+/g, ' ');
      el.setAttribute('aria-label', name);
      el.innerHTML = [...name].map(c => c === ' ' ? '<span class="chm">&nbsp;</span>' : `<span class="chm" aria-hidden="true"><span class="ch">${esc(c)}</span></span>`).join('');
    });
    const badge = $('[data-badge]');
    if (badge) badge.textContent = `${SITE.role || 'Designer'} ✦ ${SITE.location || ''} ✦ `.toUpperCase();
    $$('[data-work-count]').forEach(el => (el.textContent = `(${String(PROJECTS.length).padStart(2, '0')})`));
  }

  /* ---------- Hero name always fills the full width ---------- */
  function initFit() {
    const els = $$('[data-fit]');
    if (!els.length) return;
    const fit = () => els.forEach(el => {
      el.style.fontSize = '100px';
      const range = document.createRange(); range.selectNodeContents(el);
      const w = range.getBoundingClientRect().width, avail = el.parentElement.clientWidth - parseFloat(getComputedStyle(el.parentElement).paddingLeft) * 2;
      if (w) el.style.fontSize = Math.min(100 * avail / w, innerHeight * 0.42) + 'px';
    });
    fit();
    addEventListener('resize', fit);
    // also refit when the container's width changes without a window resize
    // (e.g. the scrollbar appears once the page has loaded → the word was ~15px too wide and got clipped)
    if (window.ResizeObserver) {
      let lastW = new Map();
      const ro = new ResizeObserver(entries => {
        if (entries.some(en => lastW.get(en.target) !== en.contentRect.width)) {
          entries.forEach(en => lastW.set(en.target, en.contentRect.width));
          fit();
        }
      });
      new Set(els.map(el => el.parentElement)).forEach(p => ro.observe(p));
    }
    document.fonts && document.fonts.ready.then(() => { fit(); window.ScrollTrigger && ScrollTrigger.refresh(); });
  }

  /* ---------- Floating cat: big in the hero, then flies to the corner and follows you ---------- */
  function initMascot() {
    const el = $('.mascot');
    if (!el) return;
    const tilt = $('.mascot__tilt', el);
    const spot = $('.hero__spot');
    const ratio = 388 / 367;
    let tiltV = 0, lastY = scrollY, talked = false;
    const dock = () => {
      const h = innerWidth < 860 ? 78 : 118;
      const w = h / ratio;
      return { x: innerWidth - w - (innerWidth < 860 ? 12 : 26), y: innerHeight - h - (innerWidth < 860 ? 78 : 26), w, h };
    };
    const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    function frame() {
      requestAnimationFrame(frame);
      const d = dock();
      let r = d, p = 1;
      if (spot) {
        const s = spot.getBoundingClientRect();
        const heroH = spot.offsetParent ? spot.offsetParent.offsetHeight : innerHeight;
        p = Math.min(1, Math.max(0, scrollY / (heroH * 0.75)));
        const e = ease(p);
        r = { x: s.left + (d.x - s.left) * e, y: s.top + (d.y - s.top) * e, w: s.width + (d.w - s.width) * e, h: s.height + (d.h - s.height) * e };
      }
      el.style.width = d.w + 'px'; el.style.height = d.h + 'px';
      el.style.transform = `translate3d(${r.x}px, ${r.y}px, 0) scale(${r.w / d.w})`;
      el.classList.toggle('is-big', p < 0.98);
      // tilt with scroll speed
      const v = scrollY - lastY; lastY = scrollY;
      tiltV += (Math.max(-30, Math.min(30, v * 0.6)) - tiltV) * 0.12;
      tilt.style.transform = `rotate(${tiltV.toFixed(2)}deg) translateY(${(-Math.abs(tiltV) * 0.6).toFixed(1)}px)`;
      if (!talked && p >= 1 && !document.documentElement.classList.contains('js-loading')) {
        talked = true;
        setTimeout(() => { el.classList.add('talk'); setTimeout(() => el.classList.remove('talk'), 3800); }, 600);
      }
    }
    frame();
  }

  /* ---------- About statement: [lime] and {scribble circle} words, blur-to-sharp on scroll ---------- */
  function initStatement() {
    const el = $('[data-statement]');
    if (!el) return;
    const src = SITE.statement || '';
    const html = esc(src)
      .replace(/\[([^\]]+)\]/g, (_, w) => `\u0001mark\u0002${w}\u0001/mark\u0002`)
      .replace(/\{([^}]+)\}/g, (_, w) => `\u0001circ\u0002${w}\u0001/circ\u0002`);
    // wrap every word so it can blur in on its own
    let out = '', open = null;
    html.split(/(\u0001\/?(?:mark|circ)\u0002)/).forEach(part => {
      if (part === '\u0001mark\u0002') { out += '<mark>'; open = 'mark'; return; }
      if (part === '\u0001circ\u0002') { out += '<span class="circ">'; open = 'circ'; return; }
      if (part === '\u0001/mark\u0002') { out += '</mark>'; open = null; return; }
      if (part === '\u0001/circ\u0002') { out += '<svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path d="M150 8 C 90 -4, 10 6, 6 40 S 90 82, 160 70 S 206 30, 170 14 S 120 4, 96 10"/></svg></span>'; open = null; return; }
      out += part.split(/(\s+)/).map(w => (w.trim() ? `<span class="w">${w}</span>` : w)).join('');
    });
    el.innerHTML = out;
    if (!hasGSAP || !window.ScrollTrigger || reduced) return;
    gsap.fromTo($$('.w, mark', el), { opacity: 0.12, filter: 'blur(10px)' }, {
      opacity: 1, filter: 'blur(0px)', stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 85%', end: 'bottom 55%', scrub: 0.6 },
    });
    $$('.circ path', el).forEach(p => {
      const len = p.getTotalLength();
      gsap.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 60%', end: 'bottom 45%', scrub: 0.6 } });
    });
    // big pink scribble behind the section draws itself as you scroll
    const sc = $('.scribble path');
    if (sc) {
      const len = sc.getTotalLength();
      gsap.fromTo(sc, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top 75%', end: 'bottom 60%', scrub: 0.8 } });
    }
  }

  /* ---------- Disciplines: hover a line to light it up (centre line lights up on touch screens) ---------- */
  function initSkills() {
    const list = $('.skills__list');
    if (!list) return;
    list.innerHTML = (SITE.disciplines || []).map((d, i) => `
      <li class="skill"><span class="skill__n">(${String(i + 1).padStart(2, '0')})</span><span class="skill__name">${esc(d.name)}</span><span class="skill__note">${esc(d.note || '')}</span></li>`).join('');
    const items = $$('.skill', list);
    const set = el => items.forEach(i => i.classList.toggle('on', i === el));
    if (finePointer) {
      items.forEach(i => i.addEventListener('mouseenter', () => set(i)));
      list.addEventListener('mouseleave', () => set(null));
    } else if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && set(e.target)), { rootMargin: '-45% 0px -45% 0px' });
      items.forEach(i => io.observe(i));
    }
    if (hasGSAP && window.ScrollTrigger && !reduced) {
      gsap.from(items, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: list, start: 'top 80%' } });
    }
  }

  /* ---------- Selected work: magazine-style rows ---------- */
  function initRows() {
    const box = $('.rows');
    if (!box) return;
    let list = PROJECTS.filter(p => p.featured);
    if (!list.length) list = PROJECTS.slice();
    const kinds = ['a', 'b', 'c', 'd'];
    box.innerHTML = list.map((p, i) => {
      const href = `project.html?p=${encodeURIComponent(p.slug)}`;
      return `
      <a class="row row--${kinds[i % kinds.length]}" href="${href}">
        <h3 class="row__title"><span>${esc(p.title)}</span></h3>
        <div class="row__meta"><span class="yr">${esc(p.year || '')}</span><span>${esc(p.category || '')}</span><span class="muted">${esc(p.client || '')}</span></div>
        <div class="row__media">${p.coverVideo
          ? `<video src="${esc(p.coverVideo)}" muted loop playsinline autoplay preload="metadata"></video>`
          : `<img src="${esc(p.cover)}" alt="${esc(p.title)}" loading="lazy">`}</div>
      </a>`;
    }).join('');
    // round "View" sticker follows the cursor over the images
    const cur = $('.row-cursor');
    if (cur && finePointer) {
      let mx = 0, my = 0, x = 0, y = 0;
      addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
      $$('.row__media', box).forEach(m => {
        m.addEventListener('mouseenter', () => cur.classList.add('on'));
        m.addEventListener('mouseleave', () => cur.classList.remove('on'));
      });
      (function loop() { requestAnimationFrame(loop); x += (mx - x) * 0.2; y += (my - y) * 0.2; cur.style.left = x + 'px'; cur.style.top = y + 'px'; })();
    }
    if (hasGSAP && window.ScrollTrigger && !reduced) {
      $$('.row', box).forEach(r => {
        gsap.from($('.row__media', r), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: r, start: 'top 85%' } });
        gsap.from([$('.row__title', r), $('.row__meta', r)], { y: 40, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: r, start: 'top 85%' } });
      });
    }
  }

  /* ---------- Smooth scroll ---------- */
  function initLenis() {
    if (reduced || !window.Lenis) return;
    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 });
    window.__lenis = lenis;
    if (hasGSAP) {
      lenis.on('scroll', () => window.ScrollTrigger && ScrollTrigger.update());
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    // same-page anchor links
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href*="#"]');
      if (!a) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || !url.hash) return;
      const target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      setTimeout(() => lenis.scrollTo(target, { duration: 1.6 }), document.body.classList.contains('menu-open') ? 350 : 0);
    });
  }

  /* ---------- Scramble / decode text effect ---------- */
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=<>/\\_-0123456789';
  function scramble(el, dur = 0.9) {
    if (reduced) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) nodes.push(walker.currentNode);
    if (el.__scrambling) return;
    el.__scrambling = true;
    const finals = nodes.map(n => n.nodeValue);
    const total = finals.join('').length || 1;
    const t0 = performance.now();
    (function frame(now) {
      const p = Math.min(1, (now - t0) / (dur * 1000));
      let budget = Math.floor(p * total);       // characters already resolved
      nodes.forEach((n, k) => {
        const f = finals[k];
        let out = '';
        for (let i = 0; i < f.length; i++) {
          const ch = f[i];
          if (ch === ' ' || ch === '\n') out += ch;
          else if (budget > i) out += ch;
          else if (i < budget + 7) out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
        }
        budget -= f.length; // carry over so the scramble flows into the next line
        n.nodeValue = out;
      });
      if (p < 1) requestAnimationFrame(frame);
      else { nodes.forEach((n, k) => (n.nodeValue = finals[k])); el.__scrambling = false; }
    })(t0);
  }
  function initScrambleOnScroll() {
    const els = $$('[data-scramble]').filter(e => !(page === 'home' && e.closest('.hero') && window.__intro));
    if (!els.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (!en.isIntersecting) return;
      io.unobserve(en.target);
      scramble(en.target, 0.8);
    }), { threshold: 0.6 });
    els.forEach(e => io.observe(e));
  }

  /* ---------- Loader (0 → 100%) + hero intro ---------- */
  function initIntro() {
    const html = document.documentElement;
    const finish = () => html.classList.remove('js-loading', 'line-in');
    if (page !== 'home' || !hasGSAP || reduced) { finish(); return; }
    window.__intro = true;
    if (window.__lenis) __lenis.stop();

    let seen = null;
    try { seen = sessionStorage.getItem('introSeen'); sessionStorage.setItem('introSeen', '1'); } catch (e) {}
    const total = seen ? 1.1 : 2.6;   // first visit: full count, repeat visits: quick

    // lime screen with a big 000 → 100 counter while the cat climbs up from the bottom
    const loader = document.createElement('div');
    loader.className = 'loader';
    loader.setAttribute('aria-hidden', 'true');
    loader.innerHTML = `<div class="loader__count"><span><b>000</b></span><i>%</i></div>
      <img class="loader__cat" src="${CAT}" alt="">
      <div class="loader__tag small"><span>${esc(fullName)}</span><span>Loading the good stuff</span></div>`;
    document.body.appendChild(loader);
    const num = $('b', loader), cat = $('.loader__cat', loader);

    const loaded = new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true })));
    const c = { v: 0 };
    const render = () => {
      num.textContent = String(Math.round(c.v)).padStart(3, '0');
      cat.style.transform = `translate(-50%, ${100 - c.v * 0.9}%) rotate(${Math.sin(c.v / 6) * 6}deg)`;
    };

    const tl = gsap.timeline();
    tl.to(c, { v: 86, duration: total * 0.72, ease: 'power2.inOut', onUpdate: render })
      .add(() => { tl.pause(); loaded.then(() => tl.resume()); })
      .to(c, { v: 100, duration: total * 0.28, ease: 'power1.out', onUpdate: render })
      .to(cat, { y: -40, duration: 0.25, ease: 'power2.out' }, '+=0.05')
      .to(cat, { y: innerHeight, duration: 0.5, ease: 'power3.in' })
      .to(loader, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut' }, '-=0.35')
      .add(reveal, '-=0.55');

    function reveal() {
      const chars = $$('.hero__name .ch');
      const pop = $('.mascot__pop');
      gsap.set(chars, { yPercent: 110 });
      gsap.set(['.topbar', '.switch', '.hero__bottom'], { opacity: 0 });
      gsap.set(['.hero__badge', '.hero__sticker'], { scale: 0 });
      if (pop) gsap.set(pop, { scale: 0, rotate: -25 });
      finish();
      $$('.hero [data-scramble]').forEach((e, i) => setTimeout(() => scramble(e, 1), 300 + i * 200));
      const t = gsap.timeline({ onComplete: () => { loader.remove(); window.ScrollTrigger && ScrollTrigger.refresh(); } });
      t.to(chars, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: 0.06 })
       .to(pop, { scale: 1, rotate: 0, duration: 1.1, ease: 'elastic.out(1, 0.55)' }, 0.35)
       .to('.hero__badge', { scale: 1, duration: 0.9, ease: 'back.out(2)' }, 0.6)
       .to('.hero__sticker', { scale: 1, duration: 0.8, ease: 'back.out(2.4)' }, 0.75)
       .to(['.topbar', '.switch', '.hero__bottom'], { opacity: 1, duration: 0.6, stagger: 0.08 }, 0.5)
       .add(() => window.__lenis && __lenis.start(), 0.6);
    }
  }

  /* ---------- Line-by-line text reveals ---------- */
  function initLineReveals(root = document) {
    if (!hasGSAP || reduced) return;
    $$('[data-anim="lines"]', root).forEach(el => {
      gsap.from($$('.ln > span', el), {
        yPercent: 145, duration: 1.15, ease: 'expo.out', stagger: 0.07,
        scrollTrigger: window.ScrollTrigger ? { trigger: el, start: 'top 88%' } : undefined,
      });
    });
  }

  /* ---------- Hero: fluid cursor trail (WebGL2) ----------
     A small ink/velocity field is simulated on the GPU: the cursor injects "ink",
     the ink drifts with the mouse's motion, spreads softly and dissolves slowly.
     The display pass turns ink thickness into the halo ring, lime ring and project image.
     Returns false if WebGL2 isn't available, so the 2D-canvas trail is used instead. */
  function initFluidReveal(canvas, hero) {
    // ---- tweak these to taste ----
    const DECAY    = 0.55;   // how fast the trail dissolves (lower = lasts longer)
    const SPREAD   = 0.32;   // how much the ink softens/spreads each frame
    const FRICTION = 2.6;    // how quickly the smear motion calms down
    const PUSH     = 0.55;   // how much the mouse movement drags the ink along
    const WOBBLE   = 2.2;    // organic wobble of the edges
    const INK      = 3.0;    // ink strength at the cursor
    const SIZE     = 1.35;   // brush size multiplier (bigger window into the cat world)
    const T_HALO = 0.22, T_LIME = 0.48, T_IMG = 0.95; // ink levels where each ring starts
    const SIM = 320;         // simulation resolution (short side)

    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false });
    if (!gl || !gl.getExtension('EXT_color_buffer_float')) return false;

    const hexRgb = (h, fb) => {
      h = (h || '').trim().replace('#', '');
      if (h.length === 3) h = h.split('').map(c => c + c).join('');
      if (!/^[0-9a-f]{6}$/i.test(h)) return fb;
      return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
    };
    const css = getComputedStyle(document.documentElement);
    const HALO = hexRgb(css.getPropertyValue('--halo'), [0.925, 0.925, 0.925]);
    const LIME = [198 / 255, 1, 0];

    const VERT = `#version 300 es
      in vec2 aPos; out vec2 vUv;
      void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;
    const NOISE = `
      float hash(vec2 p){ p = fract(p * vec2(127.1, 311.7)); p += dot(p, p + 19.19); return fract(p.x * p.y); }
      float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ return noise(p) * 0.55 + noise(p * 2.3) * 0.3 + noise(p * 5.7) * 0.15; }`;
    // add ink + velocity around a point
    const SPLAT = `#version 300 es
      precision highp float; in vec2 vUv; out vec4 o;
      uniform sampler2D uField; uniform float uAspect, uRadius, uInk; uniform vec2 uPoint, uVel;
      void main(){
        vec2 p = vUv - uPoint; p.x *= uAspect;
        float g = exp(-dot(p, p) / uRadius);
        vec4 f = texture(uField, vUv);
        float d = max(f.r, g * uInk);
        vec2 v = mix(f.gb, uVel, clamp(g, 0.0, 1.0));
        o = vec4(d, v, 1.0);
      }`;
    // advect, spread, decay
    const STEP = `#version 300 es
      precision highp float; in vec2 vUv; out vec4 o;
      uniform sampler2D uField; uniform vec2 uTexel; uniform float uDt, uSpread, uDecay, uFriction, uWobble, uTime;
      ${NOISE}
      void main(){
        vec2 vel = texture(uField, vUv).gb;
        vec2 c = vUv - vel * uDt;
        vec4 s = texture(uField, c);
        float t = uTime * 0.3;
        vec2 w = (vec2(fbm(vUv * 10.0 + t), fbm(vUv * 10.0 + 41.3 - t)) - 0.5) * 2.0 * uWobble * uTexel;
        vec4 a = texture(uField, c + vec2(-uTexel.x, 0.0) + w);
        vec4 b = texture(uField, c + vec2( uTexel.x, 0.0) + w);
        vec4 e = texture(uField, c + vec2(0.0,  uTexel.y) + w);
        vec4 f = texture(uField, c + vec2(0.0, -uTexel.y) + w);
        float d = mix(s.r, (a.r + b.r + e.r + f.r) * 0.25, uSpread);
        vec2 v = mix(s.gb, (a.gb + b.gb + e.gb + f.gb) * 0.25, uSpread * 0.5);
        float n = fbm(vUv * 14.0 + 3.7 + t * 0.6);
        d /= 1.0 + uDecay * (0.6 + 0.8 * n) * uDt;
        v /= 1.0 + uFriction * uDt;
        o = vec4(max(d, 0.0), v, 1.0);
      }`;
    // ink -> halo / lime / image
    const SHOW = `#version 300 es
      precision highp float; in vec2 vUv; out vec4 o;
      uniform sampler2D uField, uImg; uniform vec2 uSize; uniform vec4 uFrame; uniform float uHasImg, uTime;
      uniform vec3 uHalo, uLime; uniform vec3 uT;
      ${NOISE}
      void main(){
        float d = texture(uField, vUv).r;
        d += (fbm(vUv * vec2(uSize.x / uSize.y, 1.0) * 7.0 + uTime * 0.15) - 0.5) * 0.12;
        float aw = fwidth(d) + 0.015;
        float aH = smoothstep(uT.x - aw, uT.x + aw, d);
        float aL = smoothstep(uT.y - aw, uT.y + aw, d);
        float aI = smoothstep(uT.z - aw, uT.z + aw, d);
        vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uSize;
        vec2 iuv = (px - uFrame.xy) / uFrame.zw;
        vec2 bd = 14.0 / uFrame.zw;
        bool inBorder = all(greaterThanEqual(iuv, -bd)) && all(lessThanEqual(iuv, 1.0 + bd));
        bool inImg = all(greaterThanEqual(iuv, vec2(0.0))) && all(lessThanEqual(iuv, vec2(1.0)));
        vec3 imgCol = vec3(0.039);
        if (inImg && uHasImg > 0.5) imgCol = texture(uImg, iuv).rgb;
        if (!inBorder) aI = 0.0;
        vec3 col = mix(uHalo, uLime, aL);
        col = mix(col, imgCol, aI);
        o = vec4(col, aH);
      }`;

    const sh = (type, src) => {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; }
      return s;
    };
    const vs = sh(gl.VERTEX_SHADER, VERT);
    const prog = src => {
      const fs = sh(gl.FRAGMENT_SHADER, src); if (!vs || !fs) return null;
      const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs);
      gl.bindAttribLocation(p, 0, 'aPos'); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); return null; }
      const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    const pSplat = prog(SPLAT), pStep = prog(STEP), pShow = prog(SHOW);
    if (!pSplat || !pStep || !pShow) { canvas.replaceWith(canvas.cloneNode()); return false; } // fresh canvas for the 2D fallback

    const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const texParams = () => {
      [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR));
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
    };
    const target = (w, h) => {
      const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); texParams();
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      return { tex, fbo, w, h };
    };
    let A = null, B = null, simW = 1, simH = 1;
    const swap = () => { const t = A; A = B; B = t; };
    const bindTex = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); return unit; };
    const draw = t => {
      if (t) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.viewport(0, 0, t.w, t.h); }
      else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    // the trail reveals the CAT WORLD (night sky, moon, rooftops — painted by game.js) across the whole hero
    let W = 0, H = 0, dpr = 1;
    const imgTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, imgTex); texParams();
    let hasImg = false;

    const world = document.createElement('canvas');
    let frame = null, lastPaint = 0;
    const paintWorld = t => {
      if (!window.CatWorld || !CatWorld.paintStill) return false;
      world.width = Math.max(1, Math.round(W * dpr)); world.height = Math.max(1, Math.round(H * dpr));
      const g = world.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      CatWorld.paintStill(world, W, H, t);
      gl.bindTexture(gl.TEXTURE_2D, imgTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, world);
      lastPaint = t;
      return true;
    };

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = hero.offsetWidth; H = Math.min(hero.offsetHeight, innerHeight * 1.15);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      const asp = W / Math.max(H, 1);
      const w = asp >= 1 ? Math.round(SIM * asp) : SIM, h = asp >= 1 ? SIM : Math.round(SIM / asp);
      if (!A || A.w !== w || A.h !== h) {
        [A, B].forEach(t => { if (t) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fbo); } });
        A = target(w, h); B = target(w, h); simW = w; simH = h;
      }
      if (frame) { frame.w = W; frame.h = H; hasImg = paintWorld(performance.now()); }
    }
    resize();
    addEventListener('resize', resize);

    const m = { x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, init: false, moved: false, t: 0 };
    let lastMove = -1e9, running = false, raf = 0, lastT = 0, visible = true;
    const LIFE_MS = 1000 * Math.log(INK / T_HALO) / (DECAY * 0.6) + 500; // after this long idle the trail has fully faded

    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > Math.min(r.height, H)) { m.init = false; return; } // listen on window so the big cat doesn't block the trail
      const now = performance.now();
      if (!frame || now - lastMove > LIFE_MS) {
        // new stroke -> the cat world fills the whole hero behind the trail
        frame = { x: 0, y: 0, w: W, h: H };
        hasImg = paintWorld(now);
      }
      const u = x / W, v = 1 - y / H;
      const dt = Math.max((now - m.t) / 1000, 0.004); m.t = now;
      if (!m.init || now - lastMove > 200) { m.px = u; m.py = v; m.init = true; } else { m.px = m.x; m.py = m.y; }
      m.vx = (u - m.px) / dt; m.vy = (v - m.py) / dt; m.x = u; m.y = v; m.moved = true;
      lastMove = now;
      start();
    });

    function splat() {
      const asp = W / Math.max(H, 1);
      const dist = Math.hypot((m.x - m.px) * asp, m.y - m.py);
      const speed = Math.min(1.5, 0.85 + dist * 9);
      const base = Math.max(46, Math.min(W, 1400) * 0.055) / Math.max(H, 1); // brush radius in height units
      const R = (base * base * speed * speed * SIZE * SIZE) / Math.log(INK / T_IMG);
      const vx = Math.max(-4, Math.min(4, m.vx)) * PUSH, vy = Math.max(-4, Math.min(4, m.vy)) * PUSH;
      const steps = Math.max(1, Math.ceil(dist / (0.35 * Math.sqrt(R))));
      gl.useProgram(pSplat.p);
      gl.uniform1f(pSplat.u.uAspect, asp); gl.uniform1f(pSplat.u.uRadius, R); gl.uniform1f(pSplat.u.uInk, INK);
      gl.uniform2f(pSplat.u.uVel, vx, vy);
      for (let i = 1; i <= steps; i++) {
        const k = i / steps;
        gl.uniform1i(pSplat.u.uField, bindTex(0, A.tex));
        gl.uniform2f(pSplat.u.uPoint, m.px + (m.x - m.px) * k, m.py + (m.y - m.py) * k);
        draw(B); swap();
      }
    }

    function loop() {
      raf = requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min((now - lastT) / 1000, 0.033); lastT = now;
      gl.disable(gl.BLEND);
      if (m.moved) { splat(); m.moved = false; }

      gl.useProgram(pStep.p);
      gl.uniform1i(pStep.u.uField, bindTex(0, A.tex));
      gl.uniform2f(pStep.u.uTexel, 1 / simW, 1 / simH);
      gl.uniform1f(pStep.u.uDt, dt); gl.uniform1f(pStep.u.uSpread, SPREAD);
      gl.uniform1f(pStep.u.uDecay, DECAY); gl.uniform1f(pStep.u.uFriction, FRICTION);
      gl.uniform1f(pStep.u.uWobble, WOBBLE); gl.uniform1f(pStep.u.uTime, now / 1000);
      draw(B); swap();

      if (frame && now - lastPaint > 180) hasImg = paintWorld(now); // ~5 fps is enough for twinkling stars + flickering windows
      gl.useProgram(pShow.p);
      gl.uniform1i(pShow.u.uField, bindTex(0, A.tex));
      gl.uniform1i(pShow.u.uImg, bindTex(1, imgTex));
      gl.uniform2f(pShow.u.uSize, W, H);
      gl.uniform4f(pShow.u.uFrame, frame ? frame.x : -1e5, frame ? frame.y : -1e5, frame ? frame.w : 1, frame ? frame.h : 1);
      gl.uniform1f(pShow.u.uHasImg, hasImg ? 1 : 0);
      gl.uniform1f(pShow.u.uTime, now / 1000);
      gl.uniform3f(pShow.u.uHalo, HALO[0], HALO[1], HALO[2]);
      gl.uniform3f(pShow.u.uLime, LIME[0], LIME[1], LIME[2]);
      gl.uniform3f(pShow.u.uT, T_HALO, T_LIME, T_IMG);
      draw(null);

      if (now - lastMove > LIFE_MS) stop(true);
    }
    function start() {
      if (running || !visible) return;
      running = true; lastT = performance.now(); loop();
    }
    function stop(clearAll) {
      running = false; cancelAnimationFrame(raf);
      if (!clearAll) return;
      [A, B].forEach(t => { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fbo); gl.viewport(0, 0, t.w, t.h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      m.init = false;
    }
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      if (!visible) { if (running) stop(false); }
      else if (performance.now() - lastMove < LIFE_MS) start();
    }).observe(hero);
    return true;
  }

  /* ---------- Hero: cursor trail that reveals the cat world ---------- */
  function initReveal() {
    let canvas = $('.reveal-canvas');
    if (!canvas || !finePointer || reduced) return;
    const hero = canvas.parentElement;
    if (initFluidReveal(canvas, hero)) return;
    canvas = $('.reveal-canvas'); // smooth WebGL trail; falls back to the 2D one below
    const ctx = canvas.getContext('2d');
    const mk = () => document.createElement('canvas');
    const layers = { halo: mk(), lime: mk(), img: mk() };
    const tmp = mk();
    let W = 0, H = 0, dpr = 1;

    const world = mk();
    let frame = null, lastMove = 0, lastPaint = 0;
    const paintWorld = t => {
      if (!window.CatWorld || !CatWorld.paintStill) return;
      world.width = Math.round(W * dpr); world.height = Math.round(H * dpr);
      world.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      CatWorld.paintStill(world, W, H, t); lastPaint = t;
    };
    const haloColor = getComputedStyle(document.documentElement).getPropertyValue('--halo').trim() || '#ececec';

    function resize() {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = hero.offsetWidth; H = Math.min(hero.offsetHeight, innerHeight * 1.15);
      [canvas, tmp, ...Object.values(layers)].forEach(c => { c.width = W * dpr; c.height = H * dpr; });
      [canvas, tmp, ...Object.values(layers)].forEach(c => c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0));
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    }
    resize();
    addEventListener('resize', resize);

    // Smooth, long-lasting trail.
    // The brush eases toward the mouse every frame, dropping dense points along its path.
    // Each point lives for a while and shrinks as it ages, so the trail tapers off smoothly.
    // Points are redrawn every frame (no alpha fading), so nothing leaves faint residue.
    const LIFE = { halo: 2600, lime: 2300, img: 2000 };   // ms each layer lasts — raise for an even longer trail
    const SIZE = { halo: 1.9, lime: 1.18, img: 1 };       // ring sizes relative to the image hole
    const EASE = 0.16;                                    // brush follow speed (lower = smoother/laggier)
    const shape = () => { const n = 22; return Array.from({ length: n }, (_, i) => [(i / n) * Math.PI * 2 + Math.random() * 0.12, 0.88 + Math.random() * 0.22]); };

    let points = [];
    let mouse = null, brush = null, lastT = performance.now();

    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = hero.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > Math.min(r.height, H)) return; // listen on window so the big cat doesn't block the trail
      const now = performance.now();
      if (!frame || (now - lastMove > 1200 && !points.length)) {
        // new stroke → the cat world fills the hero behind the trail
        frame = true; paintWorld(now);
        brush = { x, y };
      }
      if (!brush) brush = { x, y };
      mouse = { x, y };
      lastMove = now;
    });

    function addPoints(dt) {
      if (!mouse || !brush) return;
      const k = 1 - Math.pow(1 - EASE, dt / 16.67);
      const nx = brush.x + (mouse.x - brush.x) * k, ny = brush.y + (mouse.y - brush.y) * k;
      const dist = Math.hypot(nx - brush.x, ny - brush.y);
      if (dist < 0.3) return;
      const base = Math.max(46, Math.min(W, 1400) * 0.055);
      const speed = Math.min(1.5, 0.85 + dist / 60);
      const r = base * speed;
      const steps = Math.max(1, Math.ceil(dist / (r * 0.18)));
      const now = performance.now();
      for (let i = 1; i <= steps; i++) {
        points.push({
          x: brush.x + ((nx - brush.x) * i) / steps,
          y: brush.y + ((ny - brush.y) * i) / steps,
          r, s: shape(), t: now - (dt * (steps - i)) / steps,
        });
      }
      brush.x = nx; brush.y = ny;
    }

    function drawMask(c, key, now) {
      const g = c.getContext('2d');
      g.clearRect(0, 0, W, H);
      g.fillStyle = '#000';
      g.beginPath();
      const life = LIFE[key], mul = SIZE[key];
      for (const p of points) {
        const a = (now - p.t) / life;
        if (a >= 1) continue;
        const k = 1 - a * a * (3 - 2 * a);            // smoothstep shrink
        const rr = p.r * mul * k;
        if (rr < 0.5) continue;
        p.s.forEach(([ang, m], i) => {
          const px = p.x + Math.cos(ang) * rr * m, py = p.y + Math.sin(ang) * rr * m;
          i ? g.lineTo(px, py) : g.moveTo(px, py);
        });
        g.closePath();
      }
      g.fill();
    }
    function composite(maskC, paint) {
      const g = tmp.getContext('2d');
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, W, H);
      paint(g);
      g.globalCompositeOperation = 'destination-in';
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(maskC, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.globalCompositeOperation = 'source-over';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(tmp, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    let visible = true;
    new IntersectionObserver(([en]) => (visible = en.isIntersecting)).observe(hero);
    (function loop() {
      requestAnimationFrame(loop);
      const now = performance.now();
      const dt = Math.min(50, now - lastT); lastT = now;
      if (!visible || !frame) return;
      addPoints(dt);
      points = points.filter(p => now - p.t < LIFE.halo);
      ctx.clearRect(0, 0, W, H);
      if (!points.length && now - lastMove > 300) { frame = null; mouse = brush = null; return; }
      drawMask(layers.halo, 'halo', now);
      drawMask(layers.lime, 'lime', now);
      drawMask(layers.img, 'img', now);
      composite(layers.halo, g => { g.fillStyle = haloColor; g.fillRect(0, 0, W, H); });
      composite(layers.lime, g => { g.fillStyle = '#c6ff00'; g.fillRect(0, 0, W, H); });
      if (now - lastPaint > 180) paintWorld(now);
      composite(layers.img, g => {
        g.fillStyle = '#0c0724'; g.fillRect(0, 0, W, H);
        if (world.width) g.drawImage(world, 0, 0, W, H);
      });
    })();
  }

  /* ---------- Experience table ---------- */
  function initExperience() {
    const box = $('.exp__table');
    if (!box) return;
    const groups = [];
    (SITE.experience || []).forEach(r => {
      const g = groups.find(g => g.year === r.year);
      g ? g.rows.push(r) : groups.push({ year: r.year, rows: [r] });
    });
    box.innerHTML = groups.map(g => `<div class="exp__group">${g.rows.map((r, i) => `
      <div class="exp__row">
        <div class="exp__cell${i ? ' exp__cell--blank' : ''}">${i ? '' : esc(g.year)}</div>
        <div class="exp__cell">${esc(r.title)}</div>
        <div class="exp__cell exp__cell--org">${esc(r.org)}</div>
        <div class="exp__cell">${esc(r.note)}</div>
      </div>`).join('')}</div>`).join('');
    if (hasGSAP && window.ScrollTrigger && !reduced) {
      $$('.exp__group', box).forEach(g => gsap.from($$('.exp__cell', g), { opacity: 0, y: 14, duration: .7, stagger: .025, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 90%' } }));
    }
  }

  /* ---------- Playground strip ---------- */
  function initPlayground() {
    const track = $('.play__track');
    if (!track) return;
    track.innerHTML = (SITE.playground || []).map((m, i) => `
      <figure class="play__item" style="--ar: ${esc(m.ratio || '4 / 5')}">
        <div class="media">${m.type === 'video'
          ? `<video src="${esc(m.src)}" muted loop playsinline autoplay preload="metadata"></video>`
          : `<img src="${esc(m.src)}" alt="${esc(m.caption || '')}" loading="lazy">`}</div>
        <p class="small"><span>${esc(m.caption || '')}</span><span>(${String(i + 1).padStart(2, '0')})</span></p>
      </figure>`).join('');
    if (!hasGSAP || !window.ScrollTrigger || reduced) return;
    gsap.matchMedia().add('(min-width: 861px)', () => {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: { trigger: '.play__viewport', start: 'center center', end: () => '+=' + dist(), pin: '.play', pinSpacing: true, scrub: 1, invalidateOnRefresh: true },
      });
    });
  }

  /* ---------- Contact form ---------- */
  function initForm() {
    const form = $('.form');
    if (!form) return;
    const msg = $('.form__msg', form), btn = $('.btn-send', form);
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      if (d._gotcha) return;
      if (!d.name || !d.message || !/^\S+@\S+\.\S+$/.test(d.email || '')) { msg.textContent = 'Please fill in your name, a valid email and a message.'; return; }
      if (!SITE.formspreeId) {
        const body = encodeURIComponent(`${d.message}\n\n— ${d.name} (${d.email})`);
        location.href = `mailto:${SITE.email}?subject=${encodeURIComponent('[Project Inquiry] Hello!')}&body=${body}`;
        return;
      }
      btn.disabled = true; msg.textContent = 'Sending…';
      try {
        const res = await fetch(`https://formspree.io/f/${SITE.formspreeId}`, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
        if (!res.ok) throw 0;
        form.reset(); msg.textContent = 'Thanks! I’ll get back to you soon.';
      } catch { msg.textContent = `Something went wrong — email me at ${SITE.email}`; }
      btn.disabled = false;
    });
  }

  /* ---------- All Works page ---------- */
  function initWorkPage() {
    const list = $('.list');
    if (!list) return;
    document.title = `All Works — ${fullName}`;
    // projects, then the motion clips from motion.js (they open in the video popup from reel.js)
    const MOTION = window.MOTION || [];
    const rows = [
      ...PROJECTS.map(p => ({ href: `project.html?p=${encodeURIComponent(p.slug)}`, title: p.title, cat: p.category, year: p.year, cover: p.cover })),
      ...MOTION.map((m, k) => ({ href: '#motion', title: m.title, cat: 'Motion', year: m.year, cover: (m.frames || [])[0] || '', motion: k })),
    ];
    list.innerHTML = rows.map((r, i) => `
      <a class="list__row${r.motion != null ? ' list__row--motion' : ''}" href="${esc(r.href)}" data-cat="${esc(r.cat)}" data-cover="${esc(r.cover)}"${r.motion != null ? ` data-motion="${r.motion}"` : ''}>
        <span class="small">${String(i + 1).padStart(2, '0')}</span>
        <span class="list__title">${esc(r.title)}</span>
        <span class="small cat-col">${esc(r.cat)}</span>
        <span class="small year-col">${esc(r.year)}</span>
        <span class="arrow">${r.motion != null ? '▶' : '→'}</span>
      </a>`).join('');
    list.addEventListener('click', e => {
      const r = e.target.closest('[data-motion]');
      if (!r || !window.__openMotion) return;
      e.preventDefault();
      window.__openMotion(+r.dataset.motion);
    });
    const cats = ['All', ...new Set(rows.map(r => r.cat))];
    const fb = $('.filters');
    fb.innerHTML = cats.map((c, i) => `<button class="${i ? '' : 'on'}" data-f="${esc(c)}">${esc(c)}</button>`).join('');
    fb.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', fb).forEach(x => x.classList.toggle('on', x === b));
      $$('.list__row', list).forEach(r => r.classList.toggle('hide', b.dataset.f !== 'All' && r.dataset.cat !== b.dataset.f));
      window.ScrollTrigger && ScrollTrigger.refresh();
    });
    // floating preview that follows the cursor
    const pv = $('.preview'), pimg = $('img', pv);
    let mx = 0, my = 0, px = 0, py = 0;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; });
    $$('.list__row', list).forEach(r => {
      r.addEventListener('mouseenter', () => { pimg.src = r.dataset.cover; pv.classList.add('on'); });
      r.addEventListener('mouseleave', () => pv.classList.remove('on'));
    });
    (function loop() {
      requestAnimationFrame(loop);
      px += (mx - px) * 0.15; py += (my - py) * 0.15;
      pv.style.left = px + 'px'; pv.style.top = py + 'px';
    })();
    if (hasGSAP && !reduced) gsap.from($$('.list__row', list), { opacity: 0, y: 30, duration: .9, stagger: .06, ease: 'expo.out', delay: .2 });
  }

  /* ---------- Project (case study) page ----------
     full-width hero + giant title bar → sticky info column next to the story → "Explore" mosaic */
  function initProjectPage() {
    const root = $('.project');
    if (!root) return;
    const slug = new URLSearchParams(location.search).get('p');
    const i = PROJECTS.findIndex(p => p.slug === slug);
    if (i < 0) {
      root.innerHTML = `<div class="notfound"><h1 class="display">Not found.</h1><p style="margin-top:24px"><a class="btn-big" href="work.html">See all works <span>→</span></a></p></div>`;
      return;
    }
    const p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length];
    document.title = `${p.title} — ${fullName}`;
    const media = (m, controls) => m.type === 'video'
      ? `<video src="${esc(m.src)}" muted loop playsinline autoplay${controls ? ' controls' : ''} preload="metadata"></video>`
      : `<img src="${esc(m.src)}" alt="${esc(m.caption || p.title)}" loading="lazy">`;
    const gallery = p.gallery || [];
    const lead = gallery[0];
    const meta = [['Client', p.client], ['Year', p.year], ['Category', p.category], ['Role', p.role], ['Tools', (p.tools || []).join(', ')]];
    root.innerHTML = `
      <header class="ph">
        <div class="ph__media${p.book ? ' ph__media--book' : ''}">${p.book ? '<div class="book"></div>' : p.coverVideo ? media({ type: 'video', src: p.coverVideo }) : `<img src="${esc(p.cover)}" alt="${esc(p.title)}">`}
          <div class="ph__actions"><a class="chip" href="index.html#contact">Get in touch</a><a class="chip chip--dark" href="work.html">← All works</a></div></div>
        <div class="ph__bar">
          <div><span class="chip ph__cat">(${String(i + 1).padStart(2, '0')}) ${esc(p.category || '')}</span><h1 class="ph__title" data-anim="lines"><span class="ln"><span>${esc(p.title)}</span></span></h1></div>
          <div class="ph__quick small"><span class="muted">Client</span><span>${esc(p.client || '—')}</span><span class="muted" style="margin-top:8px">Year</span><span>${esc(p.year || '—')}</span></div>
        </div>
      </header>
      <section class="ps">
        <dl class="ps__meta">${meta.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v || '—')}</dd></div>`).join('')}</dl>
        <div class="ps__body">
          ${p.summary ? `<p class="ps__summary">${esc(p.summary)}</p>` : ''}
          ${lead ? `<div class="ps__img">${media(lead, true)}</div>` : ''}
          ${(p.sections || []).map(s => `<div class="ps__section"><h3>${esc(s.heading)}</h3><p>${esc(s.text)}</p></div>`).join('')}
        </div>
      </section>
      ${gallery.length > 1 ? `
      <section class="explore">
        <div class="explore__head small"><span>Explore</span><span>${gallery.length - 1} assets</span></div>
        <div class="mosaic">${gallery.slice(1).map(m => `<figure class="${m.wide ? 'wide' : ''}"><div class="m">${media(m, true)}</div>${m.caption ? `<figcaption class="small">${esc(m.caption)}</figcaption>` : ''}</figure>`).join('')}</div>
      </section>` : ''}
      <a class="next" href="project.html?p=${encodeURIComponent(next.slug)}">
        <p class="small">Next project →</p>
        <span class="display xl">${esc(next.title)}</span>
      </a>`;
    // book projects: the hero is a 3D flip-book (assets/js/book.js) instead of a cover image
    if (p.book && window.initBook) initBook($('.book', root), p.book, p.title);
    if (hasGSAP && window.ScrollTrigger && !reduced && !p.book) {
      gsap.from('.ph__media img, .ph__media video', { scale: 1.15, duration: 1.8, ease: 'expo.out' });
      gsap.to('.ph__media img, .ph__media video', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.ph', start: 'top top', end: 'bottom top', scrub: true } });
    }
    if (hasGSAP && window.ScrollTrigger && !reduced) {
      $$('.mosaic figure, .ps__img, .ps__section', root).forEach(f => gsap.from(f, { y: 60, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: f, start: 'top 92%' } }));
    }
  }

  /* ---------- Boot ---------- */
  buildChrome();
  bindSite();
  if (page === 'home') document.title = `${fullName} — ${SITE.role || 'Portfolio'}`;
  initLenis();
  initFit();
  initIntro();
  initScrambleOnScroll();
  initWorkPage();
  initProjectPage();
  initReveal();
  initMascot();
  initStatement();
  initSkills();
  initRows();
  initExperience();
  initPlayground();
  initForm();
  initLineReveals();

  addEventListener('load', () => {
    window.ScrollTrigger && ScrollTrigger.refresh();
    if (location.hash) {
      const t = document.querySelector(location.hash);
      if (t) window.__lenis ? __lenis.scrollTo(t, { immediate: true }) : t.scrollIntoView();
    }
  });
})();
