/* Pagina: familie en familie-instellingen */

V.familieStart = function() {
  const invite = new URLSearchParams(location.search).get("invite");

  return `
    <section class="start">
      <div class="top">
        <h1>Alles thuis op één plek.</h1>
        <p>Bewaar overzicht over spullen, opslagplekken en uitnodigingen. Deel je inventaris eenvoudig met je huishouden.</p>
      </div>
      <div class="card family-start">
        <h2>Je bent nog niet gekoppeld aan een familie</h2>
        <p>Maak een nieuw huishouden aan of accepteer een uitnodiging om samen een inventaris te beheren.</p>
        ${invite ? `
          <div class="note">Je hebt een uitnodiging ontvangen. Accepteer deze om lid te worden van de familie.</div>
          <button class="b1 full" data-a="joinfam">Uitnodiging accepteren</button>
        ` : ""}
        <div class="family-actions">
          <button class="b1 full" data-a="createfam">Nieuwe familie aanmaken</button>
        </div>
      </div>
    </section>
  `;
};

/* De ledenlijst met Verwijderen, alleen bij de eigenaar. Wordt pas opgehaald als je deze pagina opent. */
function memberRows() {
  if (!famMembers) return '<div class="empty">Laden…</div>';
  if (famMembers === "error") return '<div class="empty"><strong>Leden laden lukt niet</strong>Ververs de pagina om het opnieuw te proberen.</div>';
  if (!famMembers.length) return '<div class="empty"><strong>Alleen jij</strong>Nodig iemand uit om samen te werken.</div>';

  return famMembers.map(m => `
    <div class="row invitation-row">
      <div class="invitation-info"><strong translate="no">${E(m.name)}</strong></div>
      <button class="tx red" data-a="rmmember" data-id="${E(m.user_id)}">Verwijderen</button>
    </div>
  `).join("");
}

async function showMembers() {
  const home = hh;
  const r = await dbTransferCandidates().catch(error => ({ error }));
  if (hh !== home) return;
  if (r.error) console.error(r.error);
  famMembers = r.error ? "error" : r.data;
  const box = $("#family-members");
  if (box) box.innerHTML = memberRows();
}

V.familie = function() {
  if (familyRole === "owner" && extras && !famMembers) showMembers();
  const invite = new URLSearchParams(location.search).get("invite");
  const uitnodigingen = invs.map(v => {
    const gebruikt = !!v.used_at;
    const verlopen = v.expires_at &&
      new Date(v.expires_at).getTime() < Date.now();
    const status = gebruikt ? "Gebruikt" : verlopen ? "Verlopen" : "Actief";
    const datum = v.expires_at
      ? new Date(v.expires_at).toLocaleDateString(locale())
      : "Onbekend";

    return `
      <div class="row invitation-row">
        <div class="invitation-info">
          <strong>${E(v.email || "Uitnodiging")}</strong>
          <div class="invitation-meta"><span class="tag ${gebruikt ? "used" : verlopen ? "" : "active"}">${status}</span> Verloopt: ${datum}</div>
        </div>
        <button class="tx red" data-a="rminv" data-id="${E(v.id)}">Intrekken</button>
      </div>
    `;
  }).join("");

  const verlaten = familyRole === "owner"
    ? `
      <section class="card family-card">
        <h2>Eigenaarschap beheren</h2>
        <p>Je bent eigenaar van deze familie. Wil je de familie verlaten, draag dan eerst het eigenaarschap over aan een ander lid.</p>
        <button class="b2 full" data-a="transferfam">Eigenaarschap overdragen</button>
      </section>
    `
    : `
      <section class="card family-card family-danger">
        <h2>Familie verlaten</h2>
        <p>Je kunt de familie verlaten. De familie en inventaris blijven beschikbaar voor de overige leden. Je verliest daarna zelf de toegang.</p>
        <button class="b1 full" data-a="leavefam">Familie verlaten</button>
      </section>
    `;

  return `
    <div class="family-layout">
      <header class="top">
        <h1>Familie</h1>
        <p>Werk samen aan één overzichtelijke inventaris voor je huishouden.</p>
      </header>

      ${invite ? `
        <section class="family-invite">
          <h2>Je bent uitgenodigd</h2>
          <p>Accepteer de uitnodiging om toegang te krijgen tot de gedeelde familie-inventaris.</p>
          <button class="b1" data-a="joinfam">Uitnodiging accepteren</button>
        </section>
      ` : ""}

      <div class="family-grid">
        ${familyRole === "owner" ? `<div class="family-column">
          <section class="card family-card family-invite-row">
            <div class="family-invite-copy">
              <h2>Leden uitnodigen</h2>
              <p>Voeg iemand toe aan je huishouden met een persoonlijke uitnodigingslink.</p>
            </div>
            <button class="b1" data-a="invite">Uitnodigingslink aanmaken</button>
          </section>

          ${extras ? `<h2 class="s">Leden</h2>
          <section class="card family-card invitation-card" id="family-members">${memberRows()}</section>` : ""}

          <h2 class="s">Uitnodigingen</h2>
          <section class="card family-card invitation-card">
            ${uitnodigingen || `<div class="empty"><strong>Nog geen uitnodigingen</strong>Wanneer je iemand uitnodigt, verschijnt die hier.</div>`}
          </section>
        </div>` : ""}

        <div class="family-column">
          ${verlaten}
        </div>
      </div>
    </div>
  `;
};
