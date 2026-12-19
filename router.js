/* Pagina tonen, tabbalk bijwerken en zoeken */

function render() {
  const h = location.hash.slice(1);
  const r = V[h] ? h : "spullen";

  document.body.classList.toggle("out", !user);
  document.body.classList.toggle("nofamily", !!user && !hasFamily);

  let page;

  if (busy) {
    page = '<div class="empty" style="margin-top:80px">Laden…</div>';
  } else if (!user) {
    page = loginV();
  } else if (!hasFamily) {
    page = V.familieStart();
  } else {
    page = V[r]();
  }

  $("#app").innerHTML = page;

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
