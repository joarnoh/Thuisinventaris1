/* Pagina: inloggen en account maken */

let turnstileWidgetId = null;
let turnstileToken = "";
let turnstilePendingTarget = null;
let turnstileLoadListenerBound = false;
let turnstileMountGeneration = 0;

function mountTurnstile(targetId = "turnstile-container") {
  const el = document.getElementById(targetId);
  if (!el || !window.THUIS_CONFIG?.turnstileSiteKey) return;

  const generation = ++turnstileMountGeneration;

  if (!window.turnstile) {
    turnstilePendingTarget = targetId;
    const script = [...document.scripts].find(s =>
      s.src.startsWith("https://challenges.cloudflare.com/turnstile/v0/api.js")
    );

    if (script && !turnstileLoadListenerBound) {
      turnstileLoadListenerBound = true;
      script.addEventListener("load", () => {
        turnstileLoadListenerBound = false;
        const pendingTarget = turnstilePendingTarget;
        turnstilePendingTarget = null;
        if (pendingTarget) mountTurnstile(pendingTarget);
      }, { once: true });

      script.addEventListener("error", () => {
        turnstileLoadListenerBound = false;
        const target = document.getElementById(turnstilePendingTarget || targetId);
        if (target) {
          target.textContent =
            "De Cloudflare-controle kon niet laden. Vernieuw de pagina en probeer opnieuw.";
        }
      }, { once: true });
    }
    return;
  }

  const renderWidget = () => {
    if (
      generation !== turnstileMountGeneration ||
      document.getElementById(targetId) !== el
    ) return;

    if (turnstileWidgetId !== null) {
      try {
        window.turnstile.remove(turnstileWidgetId);
      } catch {}
    }

    turnstileToken = "";
    turnstileWidgetId = window.turnstile.render(el, {
      sitekey: window.THUIS_CONFIG.turnstileSiteKey,
      callback: token => { turnstileToken = token; },
      "expired-callback": () => { turnstileToken = ""; },
      "error-callback": () => { turnstileToken = ""; }
    });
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
    <h1 style="margin:0;font-size:40px;letter-spacing:-.03em">Thuisinventaris</h1>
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
        <div id="turnstile-container"></div>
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
    <p style="font-size:13px;color:var(--muted);margin-top:16px">
      Je account wordt beveiligd opgeslagen.
    </p>
  </div>`;
}
