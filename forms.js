
/* Formulieren: inloggen, scannen, familie, profiel */

document.addEventListener("submit", async e => {
  const id = e.target.id;

  if (id === "scn") {
    e.preventDefault();
    await handleInventoryScan($("#qr").value);
  }

  if (id === "pf") {
    e.preventDefault();

    const f = new FormData(e.target);
    const o = { ...pf };

    ["username", "first_name", "prefix", "last_name", "phone", "birthdate"]
      .forEach(k => o[k] = String(f.get(k) || "").trim());

    const file = f.get("photo");

    if (file && file.size) {
      try {
        o.profile_picture = await shrink(file);
      } catch {
        toast("De foto kon niet worden gelezen.");
      }
    }

    const er = await dbSaveProfile(o);
    if (er) return oops(er);

    pf = o;
    pe = false;
    render();
    scrollTo(0, 0);
    toast("Je profiel is bijgewerkt.");
  }

  if (id === "fam") {
    e.preventDefault();

    const to = $("#em").value.trim().toLowerCase();
    const er = await dbInvite(to);

    if (er) {
      $("#res").innerHTML = `<div class="note">${er.code === "23505" ? "Deze persoon is al uitgenodigd." : "De uitnodiging kon niet worden opgeslagen."}</div>`;
      return;
    }

    render();

    const body = `Hoi!\n\n${user} nodigt je uit voor Thuisinventaris. Maak een account met dit e-mailadres via deze link:\n${back()}\n\nGroetjes`;

    $("#res").innerHTML = `<div class="note">Uitnodiging opgeslagen voor <strong>${E(to)}</strong>. Zodra die persoon zich met dit e-mailadres aanmeldt, ziet hij of zij dezelfde inventaris.<br><a class="tx" href="mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent("Uitnodiging voor Thuisinventaris")}&body=${encodeURIComponent(body)}">Stuur de link per e-mail</a></div>`;
  }

  if (id === "lf") {
    e.preventDefault();

    const err = m => {
      const b = $("#err");
      b.textContent = m;
      b.hidden = false;
    };

    const em = $("#e").value.trim().toLowerCase();
    const pw = $("#p").value;
    const btn = $("#sb");
    const lbl = btn.textContent;

    $("#err").hidden = true;

    if (!sb) {
      return err("De database is niet gekoppeld. Controleer config.js.");
    }

    if (reg) {
      if (pw.length < 10) {
        return err("Je wachtwoord moet minimaal 10 tekens bevatten.");
      }

      if (pw !== $("#p2").value) {
        return err("De wachtwoorden komen niet overeen.");
      }
    }

    if (!turnstileToken) {
      return err("Voltooi eerst de Cloudflare-controle.");
    }

    const captcha = turnstileToken;

    btn.disabled = true;
    btn.textContent = "Even wachten…";

    try {
      const r = reg
        ? await auth.signUp(em, pw, captcha)
        : await auth.signIn(em, pw, captcha);

      if (r.error) {
        console.error("Supabase authenticatiefout:", r.error);
        resetTurnstile();

        const limited = r.error.status === 429 ||
          /rate.?limit|too many requests/i.test(
            String(r.error.code || "") + " " + String(r.error.message || "")
          );

        return err(limited
          ? "Te veel verzoeken. Wacht enkele minuten en probeer opnieuw."
          : reg
            ? "Registreren is niet gelukt. Controleer je gegevens en probeer opnieuw."
            : "Inloggen is niet gelukt. Controleer je e-mailadres en wachtwoord.");
      }

      resetTurnstile();

      if (reg) {
        reg = false;
        render();

        const b = $("#err");
        if (b) {
          b.textContent = "Bijna klaar: bevestig je e-mailadres via de link die we hebben gestuurd en log daarna in.";
          b.hidden = false;
        }
      }
    } catch (x) {
      console.error("Inlogfout:", x);
      resetTurnstile();
      err(x.message || "Er is iets misgegaan. Probeer opnieuw.");
    } finally {
      btn.disabled = false;
      btn.textContent = lbl;
    }
  }
});
