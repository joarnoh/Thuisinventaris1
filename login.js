/* Pagina: inloggen en account maken */
function loginV() {
  return `<div class="auth"><h1 style="margin:0;font-size:40px;letter-spacing:-.03em">Thuisinventaris</h1><div class="card"><h3>${reg ? "Account maken" : "Inloggen"}</h3><p style="margin-top:0;color:var(--muted)">${reg ? "Maak een account om je inventaris te beheren." : "Log in om je spullen te bekijken."}</p>
${sb ? "" : `<div class="note">De database is nog niet gekoppeld. Vul js/config.js in (zie INSTELLEN.md).</div>`}
<form id="lf"><label>E-mailadres<input id="e" type="email" autocomplete="username" placeholder="naam@voorbeeld.nl" required></label>
<label>Wachtwoord<input id="p" type="password" ${reg ? 'minlength="10"' : ""} autocomplete="${reg ? "new" : "current"}-password" required></label>
${reg ? `<label>Herhaal wachtwoord<input id="p2" type="password" autocomplete="new-password" required></label><p style="font-size:13px;color:var(--muted);margin:-6px 0 14px">Minimaal 10 tekens.</p>` : ""}
<div id="err" class="note" role="alert" hidden></div><button class="b1 full" id="sb">${reg ? "Account aanmaken" : "Inloggen"}</button></form>
<p style="text-align:center;margin:16px 0 0;font-size:15px;color:var(--muted)">${reg ? "Heb je al een account?" : "Nog geen account?"} <button class="tx" data-a="sw">${reg ? "Inloggen" : "Account maken"}</button></p>
${reg ? "" : `<p style="text-align:center;margin:0"><button class="tx" data-a="forgot">Wachtwoord vergeten?</button></p>`}</div></div>`;
}
