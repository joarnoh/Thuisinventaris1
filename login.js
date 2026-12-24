/* Pagina: inloggen en account maken */

let turnstileWidgetId = null;
let turnstileToken = "";
const TURNSTILE_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TERMS_VERSION = "2026-12-22"; /* Bij een inhoudelijke wijziging van juridisch.js ook deze datum aanpassen. */

function mountTurnstile(targetId = "turnstile-container", again = false) {
  const el = document.getElementById(targetId);
  if (!el || !window.THUIS_CONFIG?.turnstileSiteKey) return;

  if (!window.turnstile || typeof window.turnstile.render !== "function") {
    if (!again) {
      loadScript(TURNSTILE_URL).catch(console.error).then(() => mountTurnstile(targetId, true));
      return;
    }
    if (document.getElementById(targetId) !== el) return;
    el.textContent = "De Cloudflare-controle kon niet laden. Controleer je internetverbinding en vernieuw de pagina.";
    console.error("Turnstile API ontbreekt. Controleer of api.js geladen mag worden door de browser en Content Security Policy.");
    return;
  }

  const renderWidget = () => {
    if (document.getElementById(targetId) !== el) return;

    try {
      if (turnstileWidgetId !== null) {
        try { window.turnstile.remove(turnstileWidgetId); } catch {}
        turnstileWidgetId = null;
      }

      turnstileToken = "";
      turnstileWidgetId = window.turnstile.render(el, {
        sitekey: window.THUIS_CONFIG.turnstileSiteKey,
        callback: token => { turnstileToken = token; },
        "expired-callback": () => { turnstileToken = ""; },
        "error-callback": code => {
          turnstileToken = "";
          console.error("Turnstile widgetfout:", code);
        }
      });
    } catch (error) {
      turnstileToken = "";
      el.textContent = "De Cloudflare-controle kon niet worden weergegeven. Vernieuw de pagina.";
      console.error("Turnstile renderfout:", error);
    }
  };

  // Niet turnstile.ready() gebruiken: dat geeft een fout als het bestand later is geladen. Hier is het al klaar.
  renderWidget();
}

function resetTurnstile() {
  turnstileToken = "";
  if (window.turnstile && turnstileWidgetId !== null) {
    window.turnstile.reset(turnstileWidgetId);
  }
}

function loginV() {
  return `<div class="auth">
    <div class="auth-brand"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg><div><h1>Thuisinventaris</h1><p>Al je spullen overzichtelijk op één plek.</p></div></div>
    <div class="auth-form">
      <h2>${reg ? "Account maken" : "Inloggen"}</h2>
      <p class="lead">${reg ? "Maak een account om je inventaris te beheren." : "Log in om je spullen te bekijken."}</p>
      <form id="lf">
        <label>E-mailadres
          <input id="e" type="email" autocomplete="username" placeholder="naam@voorbeeld.nl" required>
        </label>
        <label>Wachtwoord
          <input id="p" type="password" minlength="8" autocomplete="${reg ? "new" : "current"}-password" required>
        </label>
        ${reg ? `<label>Herhaal wachtwoord
          <input id="p2" type="password" autocomplete="new-password" required>
        </label>` : ""}
        ${reg ? `<label class="check"><input id="agree" type="checkbox" required><span>Ik ga akkoord met de gebruiksvoorwaarden en heb de privacyverklaring gelezen.</span></label>` : ""}
        <div id="turnstile-container" aria-label="Cloudflare beveiligingscontrole"></div>
        <div id="err" class="note" role="alert" hidden></div>
        <button class="b1 full" id="sb">${reg ? "Account aanmaken" : "Inloggen"}</button>
      </form>
      <p class="auth-links">
        <button class="tx" type="button" data-a="forgot">Wachtwoord vergeten?</button><br>
        ${reg ? "Heb je al een account?" : "Nog geen account?"}
        <button class="tx" type="button" data-a="sw">${reg ? "Inloggen" : "Account maken"}</button>
      </p>
    </div>
    <footer class="auth-footer">
      <label class="lang-pick"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg><select data-language aria-label="Taal">${languageOptions()}</select></label>
      <p class="legal-links"><a href="#voorwaarden" target="_blank">Gebruiksvoorwaarden</a><a href="#privacy" target="_blank">Privacyverklaring</a></p>
    </footer>
  </div>`;
}
