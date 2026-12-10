/* =========================================================
   Motion carousel (home page, "Motion" section) + video popup.
   Clips come from assets/js/motion.js (first frame = slide image).

   The section pins and scrolling moves the slides sideways (drag works too).
   While the slides move they bulge like a lens (WebGL), then settle flat and
   snap to the nearest one. Click a slide to play it in the popup.
   Without WebGL / with reduced motion it falls back to a plain sideways strip.
   (The old ring/sphere is still in assets/js/sphere.js — swap the script tag to bring it back.)
   ========================================================= */
(function () {
  const CLIPS = window.MOTION || [];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer:fine)").matches;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = i => String(i).padStart(2, "0");
  const N = CLIPS.length;
  if (!N) return;
  const root = document.querySelector(".reel");
  // pages without the carousel (e.g. All works) still get the video popup: window.__openMotion(i)
  if (!root) { buildModal(); return; }
  const stage = root.querySelector(".reel__stage");
  const track = root.querySelector(".reel__track");
  const canvas = root.querySelector(".reel__gl");
  const fill = root.querySelector(".reel__fill");
  const count = root.querySelector(".reel__count");

  /* ---------- slides (DOM: click/focus targets, titles, fallback images) ---------- */
  const slides = CLIPS.map((c, i) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "reel__slide" + (c.vertical ? " reel__slide--v" : "");
    el.setAttribute("aria-label", `Play ${c.title}`);
    const src = (c.frames && c.frames[0]) || "";
    el.innerHTML = `
      <img src="${esc(src)}" alt="" loading="lazy" decoding="async" draggable="false">
      <span class="reel__title" aria-hidden="true"><span class="reel__no">${pad(i + 1)}</span><span class="reel__name">${esc(c.title)}</span></span>
      <span class="reel__meta small" aria-hidden="true">${esc(c.client)} <i>·</i> ${esc(c.year)}</span>`;
    track.appendChild(el);
    return { el, src, vertical: !!c.vertical, x: 0, y: 0, w: 0, h: 0, left: 0, tex: null, aspect: c.vertical ? 9 / 16 : 16 / 9 };
  });

  const canPin = !reduced && window.gsap && window.ScrollTrigger;
  if (!canPin) { root.classList.add("reel--static"); wireClicks(() => false); buildModal(); return; }

  /* ---------- layout ---------- */
  let W = 0, H = 0, anchor = 0, lefts = [];
  function measure() {
    W = stage.clientWidth; H = stage.clientHeight;
    const phone = W < 700;
    const gap = phone ? W * 0.08 : Math.max(48, W * 0.07);
    // phones: taller 4:3-ish slides (images are cover-cropped) so they fill the screen better
    let h = phone ? Math.min(H * 0.5, W * 0.84 * 3 / 4) : Math.min(H * 0.56, W * 0.62 * 9 / 16);
    anchor = phone ? W * 0.09 : W * 0.14;
    const top = H * (phone ? 0.47 : 0.5) - h / 2;
    let x = 0;
    lefts = [];
    for (const s of slides) {
      s.h = h; s.w = s.vertical ? h * 9 / 16 : Math.min(h * 16 / 9, W * (phone ? 0.84 : 0.66));
      if (phone && s.vertical) { s.w = W * 0.44; s.h = Math.min(H * 0.56, s.w * 16 / 9); } // phones: reels taller than the row
      s.y = top + (h - s.h) / 2; s.left = x; lefts.push(x);
      s.el.style.width = s.w + "px"; s.el.style.height = s.h + "px";
      x += s.w + gap;
    }
    stage.style.setProperty("--fs-title", Math.round(phone ? Math.max(24, W * 0.074) : Math.max(34, Math.min(W * 0.05, 88))) + "px");
    sizeCanvas();
  }
  // left edge of the track at a fractional slide index
  const trackAt = p => {
    const i = Math.max(0, Math.min(N - 1, Math.floor(p))), f = p - i;
    return i >= N - 1 ? lefts[N - 1] : lefts[i] + (lefts[i + 1] - lefts[i]) * f;
  };

  /* ---------- scroll: pin the section, scroll position → slide index ---------- */
  let target = 0, shown = 0, warp = 0, active = -1, st;
  st = ScrollTrigger.create({
    trigger: root, start: "top top", end: () => "+=" + innerHeight * 0.62 * (N - 1),
    pin: true, refreshPriority: 1, // measured before main.js's pins further down
    onUpdate: self => { target = self.progress * (N - 1); },
  });
  ScrollTrigger.sort();
  const scrollFor = i => st.start + (st.end - st.start) * (i / (N - 1));
  const lenis = () => window.__lenis;
  function scrollTo(y, immediate) {
    const l = lenis();
    if (l) l.scrollTo(y, immediate ? { immediate: true, force: true } : { duration: 0.9, force: true });
    else window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
  }

  // settle on the nearest slide once scrolling stops (only while pinned)
  let idleT = 0, dragging = false;
  function armSnap() {
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      if (dragging || !st.isActive) return;
      const i = Math.round(target);
      if (Math.abs(target - i) > 0.02) scrollTo(scrollFor(i));
    }, 170);
  }
  addEventListener("scroll", armSnap, { passive: true });

  /* ---------- drag (mouse / sideways swipe) ---------- */
  let sx = 0, sy = 0, lastX = 0, lastT = 0, vx = 0, moved = 0, startScroll = 0, axis = "";
  track.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    dragging = true; moved = 0; axis = e.pointerType === "mouse" ? "x" : "";
    sx = lastX = e.clientX; sy = e.clientY; lastT = performance.now(); vx = 0;
    startScroll = window.scrollY;
  });
  addEventListener("pointermove", e => {
    if (!dragging) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (!axis && Math.abs(dx) + Math.abs(dy) > 8) axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (axis !== "x") { if (axis === "y") dragging = false; return; }
    moved = Math.max(moved, Math.abs(dx));
    if (moved > 6) root.classList.add("is-dragging");
    const now = performance.now();
    vx = (e.clientX - lastX) / Math.max(1, now - lastT); lastX = e.clientX; lastT = now;
    const perPx = (st.end - st.start) / Math.max(1, lefts[N - 1]); // scroll px per track px
    scrollTo(Math.max(st.start, Math.min(st.end, startScroll - dx * perPx)), true);
  });
  addEventListener("pointerup", () => {
    if (!dragging) return;
    dragging = false;
    root.classList.remove("is-dragging");
    if (moved > 6) {
      let i = Math.round(target);
      if (Math.abs(vx) > 0.35) i = vx < 0 ? Math.ceil(target - 0.05) : Math.floor(target + 0.05); // flick → next/prev
      scrollTo(scrollFor(Math.max(0, Math.min(N - 1, i))));
    }
  });
  wireClicks(() => moved > 6);

  /* ---------- WebGL: textured quads that bulge with speed ---------- */
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: true });
  let prog, buf, ibuf, nIdx, U = {};
  if (gl) {
    const vs = `
      attribute vec2 aPos;
      uniform vec4 uRect; uniform vec2 uRes; uniform float uWarp;
      varying vec2 vUv;
      void main() {
        vUv = aPos;
        vec2 c = aPos * 2.0 - 1.0;
        float a = abs(uWarp);
        vec2 p = uRect.xy + aPos * uRect.zw;
        // edges bow outward (pillow), corners stay put
        p.x += c.x * (1.0 - c.y * c.y) * a * 0.05 * uRect.z;
        p.y += c.y * (1.0 - c.x * c.x) * a * 0.11 * uRect.w;
        // a little lean into the direction of travel
        p.x -= sign(uWarp) * (1.0 - c.y * c.y) * a * 0.025 * uRect.z;
        vec2 clip = p / uRes * 2.0 - 1.0;
        gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
      }`;
    const fs = `
      precision mediump float;
      uniform sampler2D uTex; uniform float uHas, uImgAspect, uRadius, uBorder, uA, uDim;
      uniform vec2 uSize;
      varying vec2 vUv;
      float sdBox(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
      void main() {
        vec2 px = (vUv - 0.5) * uSize;
        float d = sdBox(px, uSize * 0.5, uRadius);
        float inside = 1.0 - smoothstep(-0.8, 0.8, d);
        if (inside <= 0.0) discard;
        vec2 cc = vUv * 2.0 - 1.0;
        vec2 uv = vUv - 0.5;
        uv *= 1.0 - uA * 0.16 * (1.0 - dot(cc, cc) * 0.5); // fisheye: centre swells
        float pa = uSize.x / uSize.y;
        if (pa > uImgAspect) uv.y *= uImgAspect / pa; else uv.x *= pa / uImgAspect; // cover
        uv += 0.5;
        vec3 col = uHas > 0.5 ? texture2D(uTex, uv).rgb : vec3(0.52, 0.82, 1.0);
        col *= 1.0 - uDim;
        float edge = smoothstep(-uBorder - 0.8, -uBorder + 0.8, d);
        col = mix(col, vec3(0.039), edge);
        gl_FragColor = vec4(col * inside, inside);
      }`;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) prog = null;
  }
  if (prog) {
    // subdivided plane so the edges can curve
    const S = 28, pos = [], idx = [];
    for (let y = 0; y <= S; y++) for (let x = 0; x <= S; x++) pos.push(x / S, y / S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const a = y * (S + 1) + x, b = a + 1, c = a + S + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    nIdx = idx.length;
    buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
    ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.useProgram(prog);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ["uRect", "uRes", "uWarp", "uTex", "uHas", "uImgAspect", "uRadius", "uBorder", "uA", "uDim", "uSize"].forEach(n => (U[n] = gl.getUniformLocation(prog, n)));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    // textures load once the section is within ~1.5 screens, so they don't hold up the page's first load
    const loadTextures = () => slides.forEach(s => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(p => gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE));
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        s.tex = t; s.aspect = img.naturalWidth / img.naturalHeight;
      };
      img.src = s.src;
    });
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); loadTextures(); } }, { rootMargin: "150% 0px" });
    near.observe(root);
    root.classList.add("reel--gl");
  }
  let dpr = 1;
  function sizeCanvas() {
    if (!prog) return;
    dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
  }
  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uRes, W, H);
    gl.uniform1f(U.uWarp, warp); gl.uniform1f(U.uA, Math.abs(warp));
    gl.uniform1f(U.uRadius, 14); gl.uniform1f(U.uBorder, 2);
    slides.forEach((s, i) => {
      if (s.x + s.w * 1.1 < 0 || s.x - s.w * 0.1 > W) return;
      gl.uniform4f(U.uRect, s.x, s.y, s.w, s.h);
      gl.uniform2f(U.uSize, s.w, s.h);
      gl.uniform1f(U.uHas, s.tex ? 1 : 0);
      gl.uniform1f(U.uImgAspect, s.aspect);
      gl.uniform1f(U.uDim, Math.min(1, Math.abs(shown - i)) * 0.12);
      if (s.tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform1i(U.uTex, 0); }
      gl.drawElements(gl.TRIANGLES, nIdx, gl.UNSIGNED_SHORT, 0);
    });
  }

  /* ---------- frame loop ---------- */
  let visible = false, last = performance.now(), hold = null;
  root.__reel = { state: () => ({ shown, target, warp }), hold: v => (hold = v) }; // for testing in the console
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100px" }).observe(stage);
  function setActive(i) {
    if (i === active) return;
    active = i;
    slides.forEach((s, k) => s.el.classList.toggle("is-active", k === i));
    if (count) count.textContent = `${pad(i + 1)} / ${pad(N)}`;
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visible) {
      const prev = shown;
      shown += (target - shown) * (1 - Math.exp(-dt * 9));
      if (Math.abs(target - shown) < 0.0005) shown = target;
      const vel = ((shown - prev) / Math.max(dt, 0.001)) * (lefts[1] - lefts[0] || 400); // px / s
      const goal = Math.max(-1, Math.min(1, vel / 2600));
      warp += (goal - warp) * (1 - Math.exp(-dt * (Math.abs(goal) > Math.abs(warp) ? 14 : 6)));
      if (hold !== null) warp = hold; // debug: root.__reel.hold(0.8)
      const off = anchor - trackAt(shown);
      slides.forEach(s => {
        s.x = off + s.left;
        s.el.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px, 0)`;
      });
      setActive(Math.round(shown));
      if (fill) fill.style.transform = `translateX(${(shown * 100).toFixed(2)}%)`;
      if (prog) draw();
    }
    requestAnimationFrame(frame);
  }
  measure();
  if (fill) fill.style.width = 100 / N + "%";
  addEventListener("resize", () => { measure(); });
  new ResizeObserver(measure).observe(stage);
  addEventListener("load", () => ScrollTrigger.refresh());
  requestAnimationFrame(frame);

  /* ---------- cursor: dot that turns into a PLAY disc over a slide ---------- */
  if (fine) {
    const cur = document.createElement("div");
    cur.className = "reel-cursor";
    cur.innerHTML = "<span>Play</span>";
    document.body.appendChild(cur);
    let mx = 0, my = 0, cx = 0, cy = 0, inside = false;
    stage.addEventListener("pointerenter", () => { inside = true; cur.classList.add("on"); });
    stage.addEventListener("pointerleave", () => { inside = false; cur.classList.remove("on", "play"); });
    addEventListener("pointermove", e => {
      mx = e.clientX; my = e.clientY;
      if (inside) cur.classList.toggle("play", !!(e.target.closest && e.target.closest(".reel__slide")) && !dragging);
    });
    (function follow() {
      cx += (mx - cx) * 0.22; cy += (my - cy) * 0.22;
      cur.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
      requestAnimationFrame(follow);
    })();
  }

  buildModal();

  /* ---------- helpers ---------- */
  function wireClicks(wasDrag) {
    slides.forEach((s, i) => s.el.addEventListener("click", e => {
      if (wasDrag()) { e.preventDefault(); return; }
      window.__openMotion && window.__openMotion(i);
    }));
  }

  /* =========================================================
     Video popup — text underneath, ← → to step, ✕ / Esc closes
     ========================================================= */
  function buildModal() {
    const modal = document.createElement("div");
    modal.className = "vmodal";
    modal.hidden = true;
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-label", "Motion work");
    modal.innerHTML = `
      <button class="vmodal__btn vmodal__close" aria-label="Close">✕</button>
      <button class="vmodal__btn vmodal__prev" aria-label="Previous video">←</button>
      <button class="vmodal__btn vmodal__next" aria-label="Next video">→</button>
      <div class="vmodal__inner">
        <div class="vmodal__media"><video controls playsinline preload="metadata"></video></div>
        <div class="vmodal__text">
          <p class="small vmodal__count"></p>
          <h3 class="vmodal__title"></h3>
          <p class="small vmodal__meta"></p>
          <p class="vmodal__sum"></p>
        </div>
      </div>`;
    document.body.appendChild(modal);
    const video = modal.querySelector("video");
    let current = 0, lastFocus = null;
    function show(i) {
      current = (i + N) % N;
      const c = CLIPS[current];
      modal.classList.toggle("is-vertical", !!c.vertical);
      video.poster = (c.frames && c.frames[0]) || "";
      video.src = c.src;
      video.muted = false;
      video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
      modal.querySelector(".vmodal__count").textContent = `(${pad(current + 1)}/${pad(N)}) Motion`;
      modal.querySelector(".vmodal__title").textContent = c.title;
      modal.querySelector(".vmodal__meta").textContent = [c.client, c.year, c.role].filter(Boolean).join("  ·  ");
      modal.querySelector(".vmodal__sum").textContent = c.summary || "";
    }
    function open(i) {
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.documentElement.classList.add("vmodal-open");
      if (window.__lenis) window.__lenis.stop();
      show(i);
      if (window.gsap && !reduced) gsap.fromTo(modal.querySelector(".vmodal__inner"), { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "expo.out" });
      modal.querySelector(".vmodal__close").focus();
    }
    function close() {
      video.pause();
      video.removeAttribute("src");
      video.load();
      modal.hidden = true;
      document.documentElement.classList.remove("vmodal-open");
      if (window.__lenis) window.__lenis.start();
      if (lastFocus) lastFocus.focus();
    }
    window.__openMotion = open;
    modal.querySelector(".vmodal__close").addEventListener("click", close);
    modal.querySelector(".vmodal__prev").addEventListener("click", () => show(current - 1));
    modal.querySelector(".vmodal__next").addEventListener("click", () => show(current + 1));
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    addEventListener("keydown", e => {
      if (modal.hidden) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "ArrowLeft") show(current - 1);
    });
  }
})();
