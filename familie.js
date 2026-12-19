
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
  return `
    <div class="top">
      <h1>Familie</h1>
      <p>Beheer je familie en de gedeelde inventaris.</p>
    </div>

    <div class="card panel c" style="margin-top:24px">
      <p>De familie-instellingen worden verder ingericht.</p>
    </div>
  `;
};
