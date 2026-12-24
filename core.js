/* Thema herstellen vóór de eerste render; licht is de standaard. */
try {
  const savedTheme = localStorage.getItem("thuisinventaris-theme");
  document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "light";
} catch {
  document.documentElement.dataset.theme = "light";
}

/* Basis: hulpfuncties en de gegevens die de app in het geheugen houdt */

/* Bestanden die niet bij elke start nodig zijn (vertalingen, QR-codes, voorwaarden, scanner), worden pas opgehaald als het moet. */
const APP_VERSION = new URL(document.currentScript.src).search;
const loadedScripts = {};

function loadScript(src) {
  return loadedScripts[src] || (loadedScripts[src] = new Promise((done, fail) => {
    const script = document.createElement("script");
    script.src = /^https:/.test(src) ? src : src + APP_VERSION;
    script.onload = () => done();
    script.onerror = () => {
      // Volgende keer opnieuw proberen, bijvoorbeeld als het internet even weg was.
      delete loadedScripts[src];
      script.remove();
      fail(new Error("Niet geladen: " + src));
    };
    document.head.appendChild(script);
  }));
}

const $ = s => document.querySelector(s);

const E = v => String(v ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
}[c]));

/* Op een telefoon scrolt alleen de inhoud tussen de balken, op een computer de hele pagina. */
const pageY = () => $("#app").scrollTop || scrollY;
const pageTop = (y = 0) => {
  $("#app").scrollTop = y;
  scrollTo(0, y);
};

let user = "";
let uid = null;
let hh = null;
let hasFamily = false;
let familyRole = null;

let items = [];
let locs = [];
let locId = {};
let pf = {};
let invs = [];

let q = "";
let reg = false;
let pe = false;

let busy = !!(
  window.THUIS_CONFIG &&
  /supabase\.co/.test(window.THUIS_CONFIG.url)
);

function clearState() {
  user = "";
  uid = null;
  hh = null;
  hasFamily = false;
  familyRole = null;

  items = [];
  locs = [];
  locId = {};
  pf = {};
  invs = [];
  manuals = [];
  trash = [];
  shopping = [];
  sortBy = filterBy = "";
  forgetPhotos();
  resetPush();
  resetEstate();
  resetBoxes();
  onboarding = false;

  q = "";
  pe = false;
}

let tt;

function toast(m) {
  const t = $("#t");
  t.textContent = m;
  t.classList.add("on");

  clearTimeout(tt);

  tt = setTimeout(() => {
    t.classList.remove("on");
  }, 2800);
}

const shrink = f => new Promise((ok, no) => {
  const r = new FileReader();

  r.onerror = no;

  r.onload = () => {
    const i = new Image();

    i.onerror = no;

    i.onload = () => {
      const s = Math.min(1, 256 / Math.min(i.width, i.height));
      const c = document.createElement("canvas");

      c.width = Math.round(i.width * s);
      c.height = Math.round(i.height * s);

      c.getContext("2d").drawImage(
        i,
        0,
        0,
        c.width,
        c.height
      );

      ok(c.toDataURL("image/jpeg", .85));
    };

    i.src = r.result;
  };

  r.readAsDataURL(f);
});
