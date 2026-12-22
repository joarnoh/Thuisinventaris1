/* Pagina tonen, tabbalk bijwerken en zoeken */

/* Staat onder elke pagina. Blijft in elke taal hetzelfde. */
const MADE_BY = '<p class="made-by" translate="no" lang="en">Website made by <a href="https://joarnoh.github.io/jh-studio/" target="_blank" rel="noopener">JH Studio</a></p>';

function render() {
  const h = location.hash.slice(1);
  const name = h.split("/")[0];
  const r = Object.hasOwn(V, name) ? name : "spullen";

  document.body.classList.toggle("out", !user);
  document.body.classList.toggle("nofamily", !!user && (!hasFamily || onboarding));

  let page;

  if (busy) {
    page = '<div class="loading" role="status"><p>Laden…</p><i></i><i></i><i></i></div>';
  } else if (r === "voorwaarden" || r === "privacy") {
    page = V[r]();
  } else if (!user) {
    page = loginV();
  } else if (onboarding) {
    page = V.welkom();
  } else if (!hasFamily) {
    page = V.familieStart();
  } else {
    page = V[r]();
  }

  $("#app").innerHTML = page + (busy ? "" : MADE_BY);

  // Pagina's zonder eigen knop horen bij een knop uit het menu.
  const tab = { doos: "locaties", herinneringen: "spullen", verzekering: "spullen", prullenbak: "spullen", handleidingen: "spullen", verdeling: "spullen" }[r] || r;

  document.querySelectorAll(".tabs a").forEach(a => {
    if (a.hash === "#" + tab && user && hasFamily) {
      a.setAttribute("aria-current", "page");
    } else {
      a.removeAttribute("aria-current");
    }
  });

  document.querySelector(".settings-link").toggleAttribute("aria-current", ["instellingen", "profiel", "voorwaarden", "privacy"].includes(r));

  syncChat();

  if (!user && !busy && typeof mountTurnstile === "function") {
    mountTurnstile();
  }
}

addEventListener("hashchange", () => {
  render();
  pageTop();
});

document.addEventListener("input", e => {
  if (e.target.id === "q") {
    q = e.target.value;
    $("#list").innerHTML = list();
    document.querySelectorAll(".streets button").forEach(b =>
      b.setAttribute("aria-pressed", b.dataset.n === q));
  }
});
