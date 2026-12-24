
/* Start de app: luister naar in- en uitloggen en laad de gegevens */

let recover = false;

async function onAuth(ev, s) {
  if (ev === "PASSWORD_RECOVERY") recover = true;

  if (s && /[?&]code=/.test(location.search)) {
    history.replaceState(null, "", location.pathname + location.hash);
  }

  if (s && s.user) {
    if (uid !== s.user.id) {
      uid = s.user.id;
      user = s.user.email;
      busy = true;

      const account = s.user.user_metadata || {};
      if (account.language) setLanguage(account.language);
      // Alleen accounts van na de invoering van de voorwaarden krijgen het welkomscherm.
      onboarding = !!account.terms_version && !account.onboarded;
      render();

      try {
        await loadAll();
      } catch (x) {
        oops(x, "Gegevens laden lukt niet. Ververs de pagina.");
      }

      busy = false;
      syncPush();

      const invite = new URLSearchParams(location.search).get("invite");

      if (invite) {
        location.hash = "#familie";
      } else if (!hasFamily) {
        location.hash = "#familie-start";
      } else if (!location.hash || location.hash === "#familie-start") {
        location.hash = "#spullen";
      }

      render();
    }

    if (recover && !busy) {
      recover = false;
      A.pw();
    }
  } else if (ev === "SIGNED_OUT" || ev === "INITIAL_SESSION") {
    keepHome("");
    clearState();
    busy = false;
    render();
  }
}

if (sb) {
  sb.auth.onAuthStateChange((ev, s) => {
    setTimeout(() => onAuth(ev, s), 0);
  });
}

render();
