/* Tabbalk: een glazen lens schuift onder het actieve tabblad en je kunt hem meeslepen */
(() => {
  const bar = document.querySelector(".tabs"), box = bar && bar.querySelector("div");
  if (!box) return;
  const lens = document.createElement("span");
  lens.className = "lens";
  box.prepend(lens);
  const tabs = () => [...box.querySelectorAll("a")];
  let down = null, dragging = false, peek = null;

  const put = (x, y, w, h) => {
    lens.style.setProperty("--lx", x + "px"); lens.style.setProperty("--ly", y + "px");
    lens.style.setProperty("--lw", w + "px"); lens.style.setProperty("--lh", h + "px");
  };
  const place = a => {
    const b = box.getBoundingClientRect(), r = a.getBoundingClientRect();
    put(r.left - b.left, r.top - b.top, r.width, r.height);
  };
  function sync() {
    if (dragging || !box.offsetWidth) return;
    const a = box.querySelector("a[aria-current]");
    lens.classList.toggle("off", !a);
    if (!a) return;
    place(a);
    if (!lens.classList.contains("ready")) requestAnimationFrame(() => requestAnimationFrame(() => lens.classList.add("ready")));
  }

  box.addEventListener("pointerdown", e => {
    down = { x: e.clientX, id: e.pointerId };
    if (e.target.closest("a[aria-current]")) lens.classList.add("press");
  });
  box.addEventListener("pointermove", e => {
    if (!down) return;
    const first = tabs()[0], f = first.getBoundingClientRect(), b = box.getBoundingClientRect();
    if (!dragging) {
      if (Math.abs(e.clientX - down.x) < 6) return;
      dragging = true;
      bar.classList.add("dragging");
      lens.classList.remove("off", "press");
      lens.classList.add("drag", "ready");
      box.setPointerCapture(down.id);
    }
    const x = Math.max(0, Math.min(box.clientWidth - f.width, e.clientX - b.left - f.width / 2));
    put(x, f.top - b.top, f.width, f.height);
    const cx = b.left + x + f.width / 2;
    let best = null, bd = Infinity;
    tabs().forEach(a => { const r = a.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - cx); if (d < bd) { bd = d; best = a; } });
    peek = best;
    tabs().forEach(a => a.classList.toggle("peek", a === best));
  });
  const end = () => {
    if (!down) return;
    lens.classList.remove("press");
    if (dragging) {
      dragging = false;
      bar.classList.remove("dragging");
      lens.classList.remove("drag");
      tabs().forEach(a => a.classList.remove("peek"));
      if (peek) { place(peek); if (peek.hash !== location.hash) location.hash = peek.hash; }
      peek = null;
      sync();
    }
    down = null;
  };
  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);

  new MutationObserver(sync).observe(box, { attributes: true, attributeFilter: ["aria-current"], subtree: true });
  new ResizeObserver(sync).observe(box);
  addEventListener("resize", sync);
  addEventListener("hashchange", () => setTimeout(sync, 0));
  if (document.fonts) document.fonts.ready.then(sync);
  sync();
})();
