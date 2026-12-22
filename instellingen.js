
/* Pagina: instellingen */

V.instellingen = function() {
  const dark = document.documentElement.dataset.theme === "dark";

  return `
    <div class="narrow">
    <div class="top">
      <h1>Instellingen</h1>
      <p>Beheer je account en algemene instellingen.</p>
    </div>

    <h2 class="s">Weergave</h2>

    <div class="card">
      <div class="row">
        <div>
          <strong>Uiterlijk</strong>
          <small>${dark ? "Donkere modus" : "Lichte modus"}</small>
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
      <div class="row">
        ${languageSelect()}
      </div>
    </div>

    ${pushSection()}
    <h2 class="s">Account</h2>

    <div class="card">
      <a class="row" href="#profiel">
        <span>Mijn profiel</span>
        <span translate="no">${E(user)} ›</span>
      </a>

      <div class="row">
        <span>Web-versie</span>
        <span>1.6</span>
      </div>

      <div class="row">
        <button class="tx red" data-a="out">
          Uitloggen
        </button>
      </div>
    </div>

    <h2 class="s">Hulp en informatie</h2>

    <div class="card">
      <button type="button" class="row" data-a="help">
        <span class="help-label"><i class="help-mark" aria-hidden="true" translate="no">?</i>Uitleg van de app</span>
        <span aria-hidden="true">›</span>
      </button>
      <a class="row" href="#voorwaarden"><span>Gebruiksvoorwaarden</span><span aria-hidden="true">›</span></a>
      <a class="row" href="#privacy"><span>Privacyverklaring</span><span aria-hidden="true">›</span></a>
      <a class="row" href="${MAKER}" target="_blank" rel="noopener" translate="no" lang="en"><span>Website made by</span><span>JH Studio ›</span></a>
    </div>
    </div>
  `;
};
