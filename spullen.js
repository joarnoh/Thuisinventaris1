/* Pagina: spullen */
const pieces=n=>n+(Number(n)===1?" stuk":" stuks");

V.spullen=function(){
  const loans=items.filter(i=>i.loanedTo).length;
  const total=items.reduce((sum,i)=>sum+(Number(i.estimated_value)||0)*(Number(i.quantity)||1),0);
  const money=new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"}).format(total);
  const street=(name,label,count)=>`<button type="button" data-a="go" data-n="${E(name)}" aria-pressed="${q===name}">${E(label)}<span>${count}</span></button>`;

  return `
    <section class="board sign">
      <div>
        <h1>${items.length?"Mijn spullen":"Welkom bij Thuisinventaris"}</h1>
        <p>${items.length
          ?`<b>${items.length}</b> opgeslagen, verdeeld over <b>${locs.length}</b> ${locs.length===1?"opbergplek":"opbergplekken"}${loans?`. <b>${loans}</b> uitgeleend.`:"."}`
          :"Sla in deze app al je spullen op."}</p>
      </div>
      <div class="board-side">
        ${items.length?`<div class="board-value"><span>Totale geschatte waarde</span><strong>${E(money)}</strong></div>`:""}
        <button class="b1" data-a="add">Voorwerp toevoegen</button>
      </div>
    </section>
    ${locs.length?`<div class="streets" role="group" aria-label="Opbergplekken">${street("","Alles",items.length)}${locs.map(l=>street(l,l,items.filter(i=>i.location===l).length)).join("")}</div>`:""}
    <div class="inventory-toolbar">
      <input id="q" class="search" type="search" aria-label="Zoek op naam, locatie of eigenschap" placeholder="Zoek op naam, locatie of eigenschap" value="${E(q)}">
      <div class="inventory-tools">
        <button class="tx" data-a="manuals">Handleidingen</button>
        <button class="tx" data-a="export">Exporteren (CSV)</button>
        <button class="tx" data-a="print">Afdrukken</button>
      </div>
    </div>
    <div id="list">${list()}</div>`;
};
