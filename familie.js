/* Pagina: familie en familie-instellingen */

V.familieStart = function() {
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

        <div class="note">
          De mogelijkheden worden hier beschikbaar zodra de familie-instellingen
          zijn ingericht.
        </div>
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
      <p>De familie-instellingen worden voorbereid.</p>
    </div>
  `;
};
