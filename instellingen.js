/* Pagina: instellingen */
V.instellingen = function () {
  return `<div class="top"><h1>Instellingen</h1><p>Beheer je account en algemene instellingen.</p></div><div class="card" style="margin-top:24px">
<a class="row" href="#profiel"><span>Mijn profiel</span><span>${E(user)} ›</span></a>
<div class="row"><button class="tx" data-a="pw" style="font-size:17px;margin:-6px -12px">Wachtwoord wijzigen</button></div>
<div class="row"><span>Web-versie</span><span>2.0</span></div>
<div class="row"><button class="tx" data-a="out" style="font-size:17px;margin:-6px -12px">Uitloggen</button></div>
<div class="row"><button class="tx red" data-a="delacc" style="font-size:17px;margin:-6px -12px">Account verwijderen</button></div></div>`;
};
