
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
          class="theme-switch"
          data-a="theme"
          role="switch"
          aria-checked="${dark}"
          aria-label="Wissel tussen licht en donker"
        >
          <span class="theme-switch-icon sun">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="1.8" stroke-linecap="round">
              <circle cx="12" cy="12" r="3.5"/>
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3
              1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42
              m11.3-11.3 1.42-1.42"/>
            </svg>
          </span>

          <span class="theme-switch-icon moon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
              stroke-width="1.8" stroke-linecap="round">
              <path d="M20.5 15.5A8.5 8.5 0 0 1 8.5 3.5
              8.5 8.5 0 1 0 20.5 15.5Z"/>
            </svg>
          </span>

          <span class="theme-switch-thumb"></span>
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
