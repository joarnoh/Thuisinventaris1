
/* Pagina tonen, tabbalk bijwerken en zoeken */

ffunction render() {
  const h = location.hash.slice(1);
  const r = V[h] ? h : "spullen";

  document.body.classList.toggle("out", !user);
  document.body.classList.toggle("nofamily", !!user && !hasFamily);

  const page = !hasFamily && user
    ? V.familieStart()
    : user
      ? V[r]()
      : loginV();

  $("#app").innerHTML = busy
    ? '<div class="empty" style="margin-top:80px">Laden…</div>'
    : page;

  document.querySelectorAll(".tabs a").forEach(a => {
    if (a.hash === "#" + r && user && hasFamily) {
      a.setAttribute("aria-current", "page");
    } else {
      a.removeAttribute("aria-current");
    }
  });

  if (!user && !busy && typeof mountTurnstile === "function") {
    mountTurnstile();
  }
}

addEventListener("hashchange", () => {
  render();
  scrollTo(0, 0);
});

document.addEventListener("input", e => {
  if (e.target.id === "q") {
    q = e.target.value;
    $("#list").innerHTML = list();
  }
});
