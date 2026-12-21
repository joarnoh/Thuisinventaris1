/* Pagina: inloggen en account maken */

let turnstileWidgetId = null;
let turnstileToken = "";

function mountTurnstile(targetId = "turnstile-container") {
  const el = document.getElementById(targetId);
  if (!el || !window.THUIS_CONFIG?.turnstileSiteKey) return;

  if (!window.turnstile || typeof window.turnstile.render !== "function") {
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

  if (typeof window.turnstile.ready === "function") {
    window.turnstile.ready(renderWidget);
  } else {
    renderWidget();
  }
}

function resetTurnstile() {
  turnstileToken = "";
  if (window.turnstile && turnstileWidgetId !== null) {
    window.turnstile.reset(turnstileWidgetId);
  }
}

function loginV() {
  return `<div class="auth">
    <div class="auth-intro">
      <h1>Thuisinventaris</h1>
      <p>Al je spullen overzichtelijk op één plek.</p>
    </div>
    <div class="card">
      <h3>${reg ? "Account maken" : "Inloggen"}</h3>
      <p style="margin-top:0;color:var(--muted)">
        ${reg ? "Maak een account om je inventaris te beheren." : "Log in om je spullen te bekijken."}
      </p>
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
        <div id="turnstile-container" aria-label="Cloudflare beveiligingscontrole"></div>
        <div id="err" class="note" role="alert" hidden></div>
        <button class="b1 full" id="sb">${reg ? "Account aanmaken" : "Inloggen"}</button>
      </form>
      <p style="text-align:center;margin:12px 0 0;font-size:14px;color:var(--muted)">
        <button class="tx" type="button" data-a="forgot">Wachtwoord vergeten?</button>
      </p>
      <p style="text-align:center;margin:16px 0 0;font-size:15px;color:var(--muted)">
        ${reg ? "Heb je al een account?" : "Nog geen account?"}
        <button class="tx" data-a="sw">${reg ? "Inloggen" : "Account maken"}</button>
      </p>
    </div>
    <p class="auth-footnote">Je account wordt beveiligd opgeslagen.</p>
  </div>`;
}
