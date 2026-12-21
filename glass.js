/* Glas: de lichtglans volgt de muis (of je vinger) over knoppen, kaarten, lijsten en balken */
(() => {
  const SEL = ".b1,.b2,.card,.tx,.it,.tabs a,.nav a,.search,label input,label select";
  const move = e => {
    if (e.type === 'pointermove' && e.pointerType === 'touch') return;
    const start = e.target.closest && e.target.closest(SEL);
    for (let t = start; t; t = t.parentElement && t.parentElement.closest(SEL)) {
      const r = t.getBoundingClientRect();
      t.style.setProperty("--mx", (e.clientX - r.left) + "px");
      t.style.setProperty("--my", (e.clientY - r.top) + "px");
    }
  };
  addEventListener("pointermove", move, { passive: true });
  addEventListener("pointerdown", move, { passive: true });
})();
