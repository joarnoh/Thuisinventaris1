/* Pagina: inloggen en account maken */

let turnstileWidgetId = null;
let turnstileToken = "";
let turnstileLoadListenerAttached = false;
let turnstilePendingTargetId = "turnstile-container";
let turnstileMountSequence = 0;

function mountTurnstile(targetId = "turnstile-container") {
  const el = document.getElementById(targetId);
  if (!el || !window.THUIS_CONFIG?.turnstileSiteKey) return;

  turnstilePendingTargetId = targetId;
  const sequence = ++turnstileMountSequence;

  if (!window.turnstile) {
    const script = document.querySelector(
      'script[src^="https://challenges.cloudflare.com/turnstile/v0/api.js"]'
    );

    if (script && !turnstileLoadListenerAttached) {
      turnstileLoadListenerAttached = true;
      script.addEventListener("load", () => {
        turnstileLoadListenerAttached = false;
        mountTurnstile(turnstilePendingTargetId);
      }, { once: true });
      script.addEventListener("error", () => {
        turnstileLoadListenerAttached = false;
      }, { once: true });
    }
    return;
  }

  window.turnstile.ready(() => {
    if (sequence !== turnstileMountSequence) return;

    const target = document.getElementById(targetId);
    if (!target) return;

    if (turnstileWidgetId !== null) {
      try {
        window.turnstile.remove(turnstileWidgetId);
      } catch {}
      turnstileWidgetId = null;
    }

    turnstileToken = "";

    turnstileWidgetId = window.turnstile.render(target, {
      sitekey: window.THUIS_CONFIG.turnstileSiteKey,
      callback: token => {
        turnstileToken = token;
      },
      "expired-callback": () => {
        turnstileToken = "";
      },
      "error-callback": () => {
        turnstileToken = "";
      }
    });
  });
}

function resetTurnstile() {
  turnstileToken = "";

  if (window.turnstile && turnstileWidgetId !== null) {
    try {
      window.turnstile.reset(turnstileWidgetId);
    } catch {
      turnstileWidgetId = null;
    }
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
