/* Pagina: familie en familie-instellingen */

V.familieStart = function() {
  const invite = new URLSearchParams(location.search).get("invite");

  return `
    <div class="auth">
      <h1 style="margin:0;font-size:36px;letter-spacing:-.03em">
        Welkom bij Thuisinventaris
      </h1>

      <div class="card panel c" style="margin-top:24px;text-align:left">
        <h3>Je bent nog niet gekoppeld aan een familie</h3>

        <p style="color:var(--muted)">
          Maak een nieuwe familie aan of word lid van een bestaande familie
          via een uitnodigingslink.
        </p>

        ${invite ? `
          <div class="note">
            Je hebt een uitnodigingslink geopend. Je kunt hieronder lid worden.
          </div>
          <button class="b1 full" data-a="joinfam">
            Lid worden van familie
          </button>
        ` : ""}

        <button class="b1 full" style="margin-top:12px" data-a="createfam">
          Nieuwe familie aanmaken
        </button>
      </div>
    </div>
  `;
};

V.familie = function() {
  const invite = new URLSearchParams(location.search).get("invite");
  const uitnodigingen = invs.map(v => {
    const gebruikt = !!v.used_at;
    const verlopen = v.expires_at &&
      new Date(v.expires_at).getTime() < Date.now();

    const status = gebruikt
      ? "Gebruikt"
      : verlopen
        ? "Verlopen"
        : "Actief";

    const datum = v.expires_at
      ? new Date(v.expires_at).toLocaleDateString("nl-NL")
      : "Onbekend";

    return `
      <div class="row" style="align-items:center;gap:12px">
        <div style="flex:1;min-width:0">
          <strong>${E(v.email || "Uitnodiging")}</strong>
          <div style="font-size:13px;color:var(--muted)">
            ${status} · Verloopt: ${datum}
          </div>
        </div>
        <button class="tx red" data-a="rminv" data-id="${E(v.id)}">
          Intrekken
        </button>
      </div>
    `;
  }).join("");

  const verlaten = familyRole === "owner"
    ? `
      <div class="card panel c">
        <strong>Familie verlaten</strong>
        <p style="color:var(--muted)">
          Je bent eigenaar. Draag eerst het eigenaarschap over voordat je de familie kunt verlaten.
          Zo blijft de familie beheerd en gaat de inventaris niet verloren.
        </p>
      </div>
    `
    : `
      <div class="card panel c">
        <p style="color:var(--muted)">
          Je kunt deze familie verlaten. De familie en de inventaris blijven bestaan
          voor de overige leden. Je verliest zelf daarna de toegang tot deze inventaris.
        </p>
        <button class="b1 full" data-a="leavefam"
          style="background:var(--danger,#c62828);color:white">
          Familie verlaten
        </button>
      </div>
    `;

  return `
    <div class="top">
      <h1>Familie</h1>
      <p>Beheer de uitnodigingen voor je gedeelde inventaris.</p>
    </div>

    ${invite ? `
      <div class="card panel c" style="margin-bottom:20px">
        <h2>Je bent uitgenodigd!</h2>
        <p>Je hebt een uitnodiging ontvangen om lid te worden van een familie.</p>
        <button class="b1 full" data-a="joinfam">
          Uitnodiging accepteren
        </button>
      </div>
    ` : ""}

    <h2 class="s">Leden uitnodigen</h2>

    <div class="card panel c">
      <p style="color:var(--muted)">
        Maak een persoonlijke uitnodigingslink aan om iemand aan je
        familie toe te voegen.
      </p>
      <button class="b1 full" data-a="invite">
        Uitnodigingslink aanmaken
      </button>
    </div>

    <h2 class="s">Uitnodigingen</h2>

    <div class="card panel">
      ${uitnodigingen || `
        <div class="empty">
          Er zijn nog geen uitnodigingen.
        </div>
      `}
    </div>

    <h2 class="s">Familiebeheer</h2>
    ${verlaten}
  `;
};
