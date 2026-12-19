/* Formulieren: inloggen, scannen, familie, profiel */
document.addEventListener("submit", async e => {
  const id = e.target.id;
  if (id === "scn") { e.preventDefault(); const c = $("#qr").value.trim().toLowerCase(), i = items.find(x => String(x.qr).toLowerCase() === c);
    $("#res").innerHTML = i ? `<div class="note">Gevonden: <strong>${E(i.name)}</strong><br>${E(i.location)}</div><button class="b2" data-a="go" data-n="${E(i.name)}">Bekijk voorwerp</button>` : `<div class="note">Geen voorwerp gevonden met deze QR-code.</div>`; }
  if (id === "pf") { e.preventDefault(); const f = new FormData(e.target), o = { ...pf };
    ["username", "first_name", "prefix", "last_name", "phone", "birthdate"].forEach(k => o[k] = String(f.get(k) || "").trim());
    const file = f.get("photo"); if (file && file.size) try { o.profile_picture = await shrink(file); } catch { toast("De foto kon niet worden gelezen."); }
    const er = await dbSaveProfile(o); if (er) return oops(er);
    pf = o; pe = false; render(); scrollTo(0, 0); toast("Je profiel is bijgewerkt."); }
  if (id === "fam") { e.preventDefault(); const to = $("#em").value.trim().toLowerCase(), er = await dbInvite(to);
    if (er) { $("#res").innerHTML = `<div class="note">${er.code === "23505" ? "Deze persoon is al uitgenodigd." : "De uitnodiging kon niet worden opgeslagen."}</div>`; return; }
    render();
    const body = `Hoi!\n\n${user} nodigt je uit voor Thuisinventaris. Maak een account met dit e-mailadres via deze link:\n${back()}\n\nGroetjes`;
    $("#res").innerHTML = `<div class="note">Uitnodiging opgeslagen voor <strong>${E(to)}</strong>. Zodra die persoon zich met dit e-mailadres aanmeldt, ziet hij of zij dezelfde inventaris.<br><a class="tx" href="mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent("Uitnodiging voor Thuisinventaris")}&body=${encodeURIComponent(body)}">Stuur de link per e-mail</a></div>`; }
  if (id === "lf") { e.preventDefault();
    const err = m => { const b = $("#err"); b.textContent = m; b.hidden = false; }, em = $("#e").value.trim().toLowerCase(), pw = $("#p").value, btn = $("#sb"), lbl = btn.textContent;
    $("#err").hidden = true;
    if (!sb) return err("De database is nog niet gekoppeld. Vul js/config.js in.");
    if (reg) { if (pw.length < 10) return err("Je wachtwoord moet minimaal 10 tekens bevatten."); if (pw !== $("#p2").value) return err("De wachtwoorden komen niet overeen."); }
    btn.disabled = true; btn.textContent = "Even wachten…";
    try {
      if (reg) {
        const r = await auth.signUp(em, pw);
        if (r.error) return err("Account maken lukt niet. Controleer je gegevens of probeer het later opnieuw.");
        reg = false; render(); const b = $("#err"); b.textContent = "Bijna klaar: bevestig je e-mailadres via de link die we hebben gestuurd en log daarna in."; b.hidden = false;
      } else {
        const r = await auth.signIn(em, pw);
        if (r.error) return err("Het e-mailadres of wachtwoord klopt niet, of je e-mailadres is nog niet bevestigd.");
      }
    } catch (x) { err("Er is iets misgegaan. Probeer opnieuw."); }
    finally { btn.disabled = false; btn.textContent = lbl; }
  }
});
