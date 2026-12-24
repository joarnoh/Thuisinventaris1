/* Pagina tonen, tabbalk bijwerken en zoeken */

/* Pagina's zonder eigen knop in het menu horen bij een andere pagina. Ze krijgen bovenaan vanzelf een link terug. */
const PARENT = {
  herinneringen: "spullen",
  verzekering: "spullen",
  handleidingen: "spullen",
  verdeling: "spullen",
  prullenbak: "spullen",
  doos: "locaties",
  instellingen: "spullen",
  profiel: "instellingen",
  voorwaarden: "instellingen",
  privacy: "instellingen"
};

const backLink = (href, text) => `<p class="crumb"><a class="tx" href="${href}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>${text}</a></p>`;

/* De maker, op Spullen en bij Instellingen. Blijft in elke taal hetzelfde. */
const MAKER = "https://joarnoh.github.io/jh-studio/";

function render() {
  const h = location.hash.slice(1);
  const name = h.split("/")[0];
  const legal = name === "voorwaarden" || name === "privacy";
  const r = legal || Object.hasOwn(V, name) ? name : "spullen";

  document.body.classList.toggle("out", !user);
  document.body.classList.toggle("nofamily", !!user && (!hasFamily || onboarding));

  let page;

  if (busy) {
    page = '<div class="loading" role="status"><p>Laden…</p><i></i><i></i><i></i></div>';
  } else if (legal && !V[r]) {
    page = '<div class="loading" role="status"><p>Laden…</p><i></i><i></i><i></i></div>';
    loadScript("juridisch.js").then(render, error => oops(error, "Deze pagina kon niet laden. Controleer je internetverbinding."));
  } else if (legal) {
    page = V[r]();
  } else if (!user) {
    page = loginV();
  } else if (onboarding) {
    page = V.welkom();
  } else if (!hasFamily) {
    page = V.familieStart();
  } else {
    page = (PARENT[r] ? backLink("#" + PARENT[r], "Terug naar " + PARENT[r]) : "") + V[r]();
  }

  $("#app").innerHTML = page;

  const tab = r === "instellingen" ? r : PARENT[r] || r;

  document.querySelectorAll(".tabs a").forEach(a => {
    if (a.hash === "#" + tab && user && hasFamily) {
      a.setAttribute("aria-current", "page");
    } else {
      a.removeAttribute("aria-current");
    }
  });

  document.querySelector(".settings-link").toggleAttribute("aria-current", tab === "instellingen");

  syncChat();

  if (!user && !busy && typeof mountTurnstile === "function") {
    mountTurnstile();
  }
}

/* Terug naar een lijst: dan sta je weer op de plek waar je was, niet bovenaan. */
const leftAt = {};
let shown = location.hash, goingBack = false;

document.addEventListener("click", e => {
  if (e.target.closest(".crumb a")) goingBack = true;
});

addEventListener("hashchange", () => {
  leftAt[shown] = pageY();
  shown = location.hash;
  render();
  pageTop(goingBack ? leftAt[shown] : 0);
  goingBack = false;
});

document.addEventListener("input", e => {
  if (e.target.id === "q") {
    q = e.target.value;
    $("#list").innerHTML = list();
    document.querySelectorAll(".streets button").forEach(b =>
      b.setAttribute("aria-pressed", b.dataset.n === q));
  }
});
