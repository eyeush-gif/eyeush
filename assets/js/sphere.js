/* =========================================================
   Video sphere (home page, "Motion" section) + video popup.
   Tiles come from assets/js/motion.js. No need to edit.
   ========================================================= */
(function () {
  const CLIPS = window.MOTION || [];
  const root = document.querySelector(".sphere");
  if (!root || !CLIPS.length) return;
  const stage = root.querySelector(".sphere__stage");
  const label = document.querySelector(".sphere-label");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer:fine)").matches;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* MODE: "ring" = tilted circle of videos that turns as you scroll (like v1's work ring)
           "sphere" = ball of videos.  Switch with data-mode="ring|sphere" on .sphere in index.html */
  const RING = (root.dataset.mode || "ring") === "ring";
  root.classList.add(RING ? "sphere--ring" : "sphere--ball");

  /* ---------- build tiles ---------- */
  const N = RING ? Math.max(12, Math.min(18, CLIPS.length * 2)) : Math.max(24, Math.min(40, CLIPS.length * 4));
  const frameUse = CLIPS.map(() => 0);
  const tiles = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    let x, y, z;
    if (RING) {
      const a = (i / N) * Math.PI * 2;
      x = Math.cos(a); z = Math.sin(a);
      y = ((((i * 7) % 5) - 2) * 0.06); // small up/down stagger, like v1
    } else {
      y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y), th = golden * i;
      x = Math.cos(th) * r; z = Math.sin(th) * r;
    }
    const ci = i % CLIPS.length;
    const clip = CLIPS[ci];
    const frames = clip.frames && clip.frames.length ? clip.frames : [""];
    const src = frames[frameUse[ci]++ % frames.length];
    const el = document.createElement("button");
    el.className = "stile" + (clip.vertical ? " stile--v" : "");
    el.type = "button";
    el.setAttribute("aria-label", `Play ${clip.title}`);
    el.innerHTML = `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" draggable="false">`;
    stage.appendChild(el);
    tiles.push({ el, ci, x, y, z, fx: "" });
  }

  /* ---------- motion state ---------- */
  let BASE_X = RING ? -0.2 : -0.12; // resting tilt (ring is seen slightly from above); steeper on phones, see measure()
  let rotY = 0, rotX = BASE_X, velY = 0, tiltX = BASE_X, tiltY = 0, scrollRot = 0, scrollShown = 0;
  const BASE_SPIN = reduced ? 0 : RING ? 0.09 : 0.16; // rad / s
  let hover = null, dragging = false, moved = 0, lastX = 0, lastY = 0, visible = false;
  let R = 300, F = 800, TW = 140;

  function measure() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (RING) {
      if (w < 700) {
        // phones: a wider ring (its sides run off the screen edges) with bigger cards and a steeper
        // tilt, so it fills the tall screen instead of being a thin strip of tiny cards
        R = w * 0.62;
        F = R * 3.4;
        TW = Math.max(110, w * 0.36);
        BASE_X = -0.42;
      } else {
        R = Math.min(w * 0.4, 620);
        F = R * 3.2;
        TW = Math.max(90, Math.min(200, (2 * Math.PI * R) / (N * 1.4)));
        BASE_X = -0.2;
      }
      if (!dragging) tiltX = BASE_X;
    } else {
      R = Math.min(w, h) * (w < 700 ? 0.46 : 0.42);
      F = R * 2.8;
      TW = Math.max(70, Math.min(170, R * 0.37));
    }
    root.style.setProperty("--tw", TW + "px");
  }
  measure();
  addEventListener("resize", measure);

  function render() {
    const ry = rotY + scrollShown;
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rotX), sx = Math.sin(rotX);
    for (const t of tiles) {
      // rotate around Y, then X
      const x1 = t.x * cy + t.z * sy;
      const z1 = -t.x * sy + t.z * cy;
      const y2 = t.y * cx - z1 * sx;
      const z2 = t.y * sx + z1 * cx;
      const z = z2 * R;
      const s = F / (F - z);
      const d = Math.max(0, Math.min(1, (z2 + 1) / 2)); // 0 = back, 1 = front
      let fx, op, k;
      if (RING) { // v1 look: back of the ring fades and goes grey
        fx = d < 0.45 ? "grayscale(1)" : "";
        op = 0.14 + 0.86 * d ** 1.6;
        k = 0.8 + d * 0.3;
      } else {   // sphere: back tiles blur (quantised so filter only changes when needed)
        const blur = d < 0.5 ? Math.round((0.5 - d) * 12) : 0;
        fx = blur ? `blur(${blur}px)` : "";
        op = 0.35 + d * 0.65;
        k = 0.62 + d * 0.5;
      }
      t.el.style.transform = `translate(-50%, -50%) translate3d(${(x1 * R * s).toFixed(1)}px, ${(y2 * R * s).toFixed(1)}px, 0) scale(${(s * k).toFixed(3)})`;
      t.el.style.zIndex = String(Math.round(d * 1000));
      t.el.style.opacity = op.toFixed(2);
      t.el.style.pointerEvents = RING && d < 0.3 ? "none" : "";
      if (fx !== t.fx) { t.el.style.filter = fx; t.fx = fx; }
    }
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (visible) {
      const target = hover ? BASE_SPIN * 0.15 : BASE_SPIN;
      if (!dragging) velY += (target - velY) * Math.min(1, dt * 1.6);
      rotY += velY * dt + tiltY * dt * 0.6;
      rotX += (tiltX - rotX) * Math.min(1, dt * 3);
      scrollShown += (scrollRot - scrollShown) * Math.min(1, dt * 5);
      render();
    }
    requestAnimationFrame(loop);
  }
  render();
  new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "200px" }).observe(root);
  requestAnimationFrame(loop);

  /* ---------- headline: "THAT" slides in from the left, "MOVE." from the right, and they meet under the ring ---------- */
  const wl = root.querySelector(".sphere__w--l"), wr = root.querySelector(".sphere__w--r");
  function setWords(p) { // p: 0 = off-screen, 1 = locked in the middle
    if (!wl || !wr) return;
    const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, p)), 3);
    const dist = innerWidth * 0.75;
    wl.style.transform = `translateX(${(-(1 - e) * dist).toFixed(1)}px)`;
    wr.style.transform = `translateX(${((1 - e) * dist).toFixed(1)}px)`;
  }

  /* ---------- ring: pin the section and turn the ring as you scroll (v1) ---------- */
  if (window.gsap && window.ScrollTrigger && !reduced) {
    setWords(0);
    if (RING) {
      ScrollTrigger.create({
        trigger: root.closest("section"), start: "top top", end: "+=170%", pin: true, scrub: true,
        // this pin is created after main.js's triggers (e.g. the pinned Playground carousel further down),
        // so give it priority: GSAP must measure pins top-to-bottom or the ones below start in the wrong place
        refreshPriority: 1,
        onUpdate: self => { scrollRot = self.progress * Math.PI * 1.8; setWords(self.progress / 0.55); },
      });
    } else {
      ScrollTrigger.create({ trigger: root, start: "top 75%", end: "center 45%", scrub: true, refreshPriority: 1, onUpdate: self => setWords(self.progress) });
    }
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    // images/fonts above can change the page height after load; re-measure once everything is in
    addEventListener("load", () => ScrollTrigger.refresh());
  }

  /* ---------- mouse tilt ---------- */
  if (fine && !reduced) {
    root.addEventListener("pointermove", e => {
      if (dragging) return;
      const r = root.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      tiltX = BASE_X + ny * (RING ? 0.3 : 0.6);
      tiltY = nx * 0.5;
    });
    root.addEventListener("pointerleave", () => { tiltX = BASE_X; tiltY = 0; });
  }

  /* ---------- drag to spin (with momentum) ---------- */
  stage.addEventListener("pointerdown", e => {
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
    stage.setPointerCapture(e.pointerId);
    root.classList.add("is-dragging");
  });
  stage.addEventListener("pointermove", e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    rotY += dx * 0.006;
    if (!RING) { rotX = Math.max(-1.1, Math.min(1.1, rotX - dy * 0.004)); tiltX = rotX; }
    velY = dx * 0.35;
  });
  const endDrag = e => {
    if (!dragging) return;
    dragging = false;
    root.classList.remove("is-dragging");
    velY = Math.max(-4, Math.min(4, velY));
    if (moved < 6) {
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const tile = hit && hit.closest(".stile");
      const t = tile && tiles.find(t => t.el === tile);
      if (t) openModal(t.ci);
    }
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", () => { dragging = false; root.classList.remove("is-dragging"); });

  // keyboard: Enter / Space on a focused tile
  tiles.forEach(t => t.el.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(t.ci); }
  }));

  /* ---------- hover label ---------- */
  tiles.forEach(t => {
    t.el.addEventListener("pointerenter", () => {
      hover = t;
      const c = CLIPS[t.ci];
      if (label) { label.innerHTML = `${esc(c.title)} <span>— ${esc(c.year)}</span>`; label.classList.add("on"); }
    });
    t.el.addEventListener("pointerleave", () => {
      if (hover === t) hover = null;
      if (label) label.classList.remove("on");
    });
  });
  if (label) {
    let lx = 0, ly = 0, px = 0, py = 0;
    addEventListener("pointermove", e => { lx = e.clientX; ly = e.clientY; });
    (function follow() {
      px += (lx - px) * 0.2; py += (ly - py) * 0.2;
      label.style.transform = `translate(${px + 18}px, ${py + 18}px)`;
      requestAnimationFrame(follow);
    })();
  }

  /* ---------- entrance ---------- */
  if (window.gsap && window.ScrollTrigger && !reduced) {
    gsap.from(stage, { scale: 0.55, opacity: 0, duration: 1.6, ease: "expo.out", scrollTrigger: { trigger: root, start: "top 75%" },
      onStart: () => { velY = 3; } });
  }

  /* =========================================================
     Video popup — text underneath, ← → to step, ✕ / Esc closes
     ========================================================= */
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
    current = (i + CLIPS.length) % CLIPS.length;
    const c = CLIPS[current];
    modal.classList.toggle("is-vertical", !!c.vertical);
    video.poster = (c.frames && c.frames[0]) || "";
    video.src = c.src;
    video.muted = false;
    video.play().catch(() => { video.muted = true; video.play().catch(() => {}); });
    modal.querySelector(".vmodal__count").textContent = `(${String(current + 1).padStart(2, "0")}/${String(CLIPS.length).padStart(2, "0")}) Motion`;
    modal.querySelector(".vmodal__title").textContent = c.title;
    modal.querySelector(".vmodal__meta").textContent = [c.client, c.year, c.role].filter(Boolean).join("  ·  ");
    modal.querySelector(".vmodal__sum").textContent = c.summary || "";
  }
  function openModal(i) {
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.documentElement.classList.add("vmodal-open");
    if (window.__lenis) window.__lenis.stop();
    show(i);
    if (window.gsap && !reduced) gsap.fromTo(modal.querySelector(".vmodal__inner"), { y: 40, opacity: 0, scale: 0.96 }, { y: 0, opacity: 1, scale: 1, duration: 0.6, ease: "expo.out" });
    modal.querySelector(".vmodal__close").focus();
  }
  function closeModal() {
    video.pause();
    video.removeAttribute("src");
    video.load();
    modal.hidden = true;
    document.documentElement.classList.remove("vmodal-open");
    if (window.__lenis) window.__lenis.start();
    if (lastFocus) lastFocus.focus();
  }
  modal.querySelector(".vmodal__close").addEventListener("click", closeModal);
  modal.querySelector(".vmodal__prev").addEventListener("click", () => show(current - 1));
  modal.querySelector(".vmodal__next").addEventListener("click", () => show(current + 1));
  modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });
  addEventListener("keydown", e => {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    else if (e.key === "ArrowRight") show(current + 1);
    else if (e.key === "ArrowLeft") show(current - 1);
  });
})();
