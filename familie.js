/* Pagina: familie */
V.familie = function () {
  return `<div class="top"><h1>Familie</h1><p>Deel je inventaris met mensen die je vertrouwt.</p></div>
<div class="card panel" style="margin-top:24px"><h3>Familie uitnodigen</h3><p style="margin-top:0;color:var(--muted)">Iemand die zich met dit e-mailadres aanmeldt, ziet en beheert dezelfde inventaris.</p>
<form id="fam"><label>E-mailadres<input id="em" type="email" placeholder="naam@voorbeeld.nl" required></label><button class="b1 full">Uitnodiging opslaan</button></form><div id="res"></div></div>
<h2 class="s">Uitgenodigd</h2>${invs.length ? `<div class="card">${invs.map(v => `<div class="row"><span>${E(v.email)}</span><button class="tx red" data-a="rminv" data-id="${E(v.id)}">Intrekken</button></div>`).join("")}</div>` : `<div class="card empty">Nog niemand uitgenodigd.</div>`}`;
};
