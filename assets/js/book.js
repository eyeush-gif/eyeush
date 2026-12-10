/* =========================================================
   3D flip-book for book projects (project page hero).
   Used when a project in projects.js has a `book: { front, back, pages, ratio, chapters }`.
   Closed book → click / → to open, pages turn in 3D, ← → keys, swipe, chapter shortcuts.
   Spreads follow the printed book: cover | (p1 p2) (p3 p4) … (p59 p60) | back cover.
   ========================================================= */
(function () {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  window.initBook = function (stage, book, title) {
    const P = book.pages, ratio = book.ratio || 1.22; // page width / height
    // leaves (paper sheets): front face shows on the right, back face on the left once turned
    const leaves = [{ f: book.front, b: P[0], cover: "front" }];
    for (let k = 1; k < P.length - 1; k += 2) leaves.push({ f: P[k], b: P[k + 1] });
    leaves.push({ f: P[P.length - 1], b: book.back, cover: "back" });
    const N = leaves.length;
    let flipped = 0; // how many leaves are turned to the left

    stage.innerHTML = `
      <div class="book__head">
        <p class="book__title">${esc(title)}</p>
        <p class="small book__count">Cover</p>
      </div>
      <div class="book__view">
        <div class="book__shadow"></div>
        <div class="book__body">
          <div class="book__edge book__edge--l"></div>
          <div class="book__edge book__edge--r"></div>
          ${leaves.map((l, i) => `
            <div class="leaf${l.cover ? " leaf--" + l.cover : ""}" data-i="${i}">
              <div class="leaf__face leaf__front"><img alt="" draggable="false" data-src="${esc(l.f)}"></div>
              <div class="leaf__face leaf__back"><img alt="" draggable="false" data-src="${esc(l.b)}"></div>
            </div>`).join("")}
        </div>
      </div>
      <div class="book__ui">
        <button class="book__btn" data-go="prev" aria-label="Previous pages">−</button>
        <div class="book__chapters">${(book.chapters || []).map(c => `<button class="book__ch" data-page="${c.page}" style="--c:${esc(c.color)}">${esc(c.name)}</button>`).join("")}</div>
        <button class="book__btn" data-go="next" aria-label="Next pages">+</button>
      </div>`;
    const body = stage.querySelector(".book__body");
    const els = [...stage.querySelectorAll(".leaf")];
    const count = stage.querySelector(".book__count");
    const edgeL = stage.querySelector(".book__edge--l"), edgeR = stage.querySelector(".book__edge--r");

    /* size: the open spread must fit the stage */
    function size() {
      const phone = stage.clientWidth < 700;
      const w = stage.clientWidth * (phone ? 0.97 : 0.86), h = stage.clientHeight - (phone ? 190 : 210);
      const pw = Math.max(120, Math.min(w / 2, h * ratio));
      stage.style.setProperty("--pw", pw.toFixed(1) + "px");
      stage.style.setProperty("--ph", (pw / ratio).toFixed(1) + "px");
    }
    size();
    new ResizeObserver(size).observe(stage);

    /* load images near the current spread only (62 images in all) */
    function load() {
      for (let i = Math.max(0, flipped - 3); i < Math.min(N, flipped + 4); i++)
        els[i].querySelectorAll("img[data-src]").forEach(im => { im.src = im.dataset.src; im.removeAttribute("data-src"); });
    }

    let zTop = 1000;
    function render(turning) {
      els.forEach((el, i) => {
        const done = i < flipped;
        el.style.transform = `rotateY(${done ? -180 : 0}deg)`;
        if (el !== turning) el.style.zIndex = done ? i : N - i;
      });
      // closed book sits centred; open book centres the spread
      const shift = flipped === 0 ? -25 : flipped === N ? 25 : 0;
      body.style.transform = `translateX(${shift}%)`;
      stage.querySelector(".book__shadow").style.setProperty("--s", shift ? "25%" : "0%");
      stage.classList.toggle("is-open", flipped > 0 && flipped < N);
      edgeL.style.setProperty("--t", (flipped / N).toFixed(3));
      edgeR.style.setProperty("--t", ((N - flipped) / N).toFixed(3));
      edgeL.style.opacity = flipped ? 1 : 0;
      edgeR.style.opacity = flipped < N ? 1 : 0;
      if (flipped === 0) count.textContent = `${P.length} pages · Click to open`;
      else if (flipped === N) count.textContent = "Back cover";
      else count.textContent = `Pages ${2 * flipped}–${2 * flipped + 1}`; // printed page numbers start at 2
      const ch = book.chapters || [];
      stage.querySelectorAll(".book__ch").forEach((b, k) => {
        const from = +b.dataset.page, to = k + 1 < ch.length ? ch[k + 1].page : 1e9;
        b.classList.toggle("on", 2 * flipped + 1 >= from && 2 * flipped < to && flipped < N);
      });
      load();
    }
    function turn(dir) {
      if (dir > 0 && flipped >= N) return false;
      if (dir < 0 && flipped <= 0) return false;
      const el = els[dir > 0 ? flipped : flipped - 1];
      el.style.zIndex = ++zTop;
      el.classList.remove("turning"); void el.offsetWidth; el.classList.add("turning");
      flipped += dir;
      render(el);
      clearTimeout(el._t);
      el._t = setTimeout(() => { el.classList.remove("turning"); render(); }, 950);
      return true;
    }
    // jump several leaves with a quick ripple
    let jumpT = 0;
    function goTo(target) {
      clearTimeout(jumpT);
      target = Math.max(0, Math.min(N, target));
      const step = () => {
        if (flipped === target) return;
        turn(target > flipped ? 1 : -1);
        jumpT = setTimeout(step, 70);
      };
      step();
    }

    stage.querySelector('[data-go="prev"]').addEventListener("click", () => turn(-1));
    stage.querySelector('[data-go="next"]').addEventListener("click", () => turn(1));
    stage.querySelectorAll(".book__ch").forEach(b => b.addEventListener("click", () => goTo(Math.floor(+b.dataset.page / 2))));

    // click / tap: right half → next, left half → prev; swipe also works
    const view = stage.querySelector(".book__view");
    let sx = null;
    view.addEventListener("pointerdown", e => { sx = e.clientX; });
    view.addEventListener("pointerup", e => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 40) { turn(dx < 0 ? 1 : -1); return; }
      const r = body.getBoundingClientRect();
      const mid = flipped === 0 ? r.left + r.width * 0.25 : flipped === N ? r.left + r.width * 0.75 : r.left + r.width / 2;
      turn(e.clientX >= mid ? 1 : -1);
    });
    addEventListener("keydown", e => {
      if (e.target.closest && e.target.closest("input, textarea")) return;
      const r = stage.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return; // only while the book is on screen
      if (e.key === "ArrowRight") turn(1);
      else if (e.key === "ArrowLeft") turn(-1);
    });

    render();
    return { turn, goTo, get flipped() { return flipped; }, N };
  };
})();
