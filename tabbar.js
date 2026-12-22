
/* Navigatie met een vlak dat meeschuift; op mobiel kun je er ook overheen slepen */
(() => {
  const bar = document.querySelector(".tabs");
  const box = bar && bar.querySelector("div");
  if (!box || box.dataset.glassReady) return;
  box.dataset.glassReady = "1";

  const lens = document.createElement("span");
  lens.className = "lens";
  box.prepend(lens);

  const tabs = () => [...box.querySelectorAll("a")];
  let down = null;
  let dragging = false;
  let peek = null;
  let hovered = null;

  const put = (x, y, w, h) => {
    lens.style.setProperty("--lx", x + "px");
    lens.style.setProperty("--ly", y + "px");
    lens.style.setProperty("--lw", w + "px");
    lens.style.setProperty("--lh", h + "px");
  };

  const place = a => {
    if (!a) return;
    const b = box.getBoundingClientRect();
    const r = a.getBoundingClientRect();
    put(r.left - b.left, r.top - b.top, r.width, r.height);
  };

  function sync() {
    if (dragging || hovered || !box.offsetWidth) return;
    const a = box.querySelector("a[aria-current]");
    lens.classList.toggle("off", !a);
    if (!a) return;
    place(a);
    if (!lens.classList.contains("ready")) {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => lens.classList.add("ready"))
      );
    }
  }

  function hover(a) {
    if (!a || dragging || down || hovered === a) return;
    hovered = a;
    lens.classList.remove("off", "press", "drag");
    lens.classList.add("ready", "hover");
    place(a);
  }

  function leave() {
    hovered = null;
    lens.classList.remove("hover");
    sync();
  }

  box.addEventListener("pointermove", e => {
    if (!down) {
      if (e.pointerType === "mouse") {
        hover(e.target.closest("a"));
      }
      return;
    }

    const first = tabs()[0];
    if (!first) return;
    const f = first.getBoundingClientRect();
    const b = box.getBoundingClientRect();

    /* In de verticale zijbalk op desktop is er niets te slepen. */
    if (getComputedStyle(box).flexDirection === "column") return;

    if (!dragging) {
      if (Math.abs(e.clientX - down.x) < 6) return;
      dragging = true;
      hovered = null;
      bar.classList.add("dragging");
      lens.classList.remove("off", "press", "hover");
      lens.classList.add("drag", "ready");
      box.setPointerCapture(down.id);
    }

    const x = Math.max(
      0,
      Math.min(box.clientWidth - f.width, e.clientX - b.left - f.width / 2)
    );

    put(x, f.top - b.top, f.width, f.height);

    const cx = b.left + x + f.width / 2;
    let best = null;
    let bd = Infinity;

    tabs().forEach(a => {
      const r = a.getBoundingClientRect();
      const d = Math.abs(r.left + r.width / 2 - cx);
      if (d < bd) {
        bd = d;
        best = a;
      }
    });

    peek = best;
    tabs().forEach(a => a.classList.toggle("peek", a === best));
  });

  box.addEventListener("pointerleave", e => {
    if (e.pointerType === "mouse" && !down) leave();
  });

  box.addEventListener("pointerdown", e => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    down = { x: e.clientX, id: e.pointerId };
    if (e.target.closest("a[aria-current]")) {
      lens.classList.add("press");
    }
  });

  const end = () => {
    if (!down) return;

    lens.classList.remove("press");

    if (dragging) {
      dragging = false;
      bar.classList.remove("dragging");
      lens.classList.remove("drag");

      tabs().forEach(a => a.classList.remove("peek"));

      if (peek) {
        place(peek);
        if (peek.hash !== location.hash) {
          location.hash = peek.hash;
        }
      }

      peek = null;
    }

    down = null;
    hovered = null;
    sync();
  };

  box.addEventListener("pointerup", end);
  box.addEventListener("pointercancel", end);

  new MutationObserver(sync).observe(box, {
    attributes: true,
    attributeFilter: ["aria-current"],
    subtree: true
  });

  new ResizeObserver(sync).observe(box);
  addEventListener("resize", sync);
  addEventListener("hashchange", () => setTimeout(sync, 0));

  if (document.fonts) document.fonts.ready.then(sync);
  sync();
})();
