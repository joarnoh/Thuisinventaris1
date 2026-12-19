
/* Pagina: instellingen */

V.instellingen = function() {
  const dark = document.documentElement.dataset.theme === "dark";

  return `
    <div class="top">
      <h1>Instellingen</h1>
      <p>Beheer je account en algemene instellingen.</p>
    </div>

    <h2 class="s">Weergave</h2>

    <div class="card" style="padding:20px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:16px">
        <div>
          <strong>Uiterlijk</strong>
          <div style="font-size:14px;color:var(--muted)">
            ${dark ? "Donkere modus" : "Lichte modus"}
          </div>
        </div>

        <button
          type="button"
          data-a="theme"
          aria-label="Wissel tussen licht en donker"
          style="
            display:flex;
            align-items:center;
            gap:12px;
            padding:9px 15px;
            border:1px solid var(--line);
            border-radius:30px;
            background:var(--glass);
            backdrop-filter:blur(16px);
            -webkit-backdrop-filter:blur(16px);
            cursor:pointer;
          "
        >
          <span>${dark ? "🌙" : "☀️"}</span>
          <span style="font-size:14px">${dark ? "Donker" : "Licht"}</span>
        </button>
      </div>
    </div>

    <h2 class="s">Account</h2>

    <div class="card" style="margin-top:12px">
      <a class="row" href="#profiel">
        <span>Mijn profiel</span>
        <span>${E(user)} ›</span>
      </a>
      <div class="row">
        <span>Web-versie</span>
        <span>1.2</span>
      </div>
      <div class="row">
        <button class="tx red" data-a="out" style="font-size:17px;margin:-6px -12px">
          Uitloggen
        </button>
      </div>
    </div>
  `;
};
