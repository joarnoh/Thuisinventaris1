/* Pagina: spullen */
const pieces=n=>n+(Number(n)===1?" stuk":" stuks");

const itemSummary=function(){
  if(!items.length)return "Sla in deze app al je spullen op.";
  const loans=items.filter(i=>i.loanedTo).length;
  const total=items.reduce((sum,i)=>sum+(Number(i.estimated_value)||0)*(Number(i.quantity)||1),0);
  return `${items.length} ${items.length===1?"voorwerp":"voorwerpen"}${loans?`, waarvan ${loans} uitgeleend`:""}. Geschatte waarde ${moneyFormat.format(total)}.`;
};

V.spullen=function(){
  const street=(name,label,count)=>`<button type="button" data-a="go" data-n="${E(name)}" aria-pressed="${q===name}"><b${name?' translate="no"':""}>${E(label)}</b><span>${count}</span></button>`;

  return `
    <div class="top pg">
      <div>
        <h1>Spullen</h1>
        <p id="item-summary">${E(itemSummary())}</p>
      </div>
      <button class="b1 add" data-a="add"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Voorwerp toevoegen</button>
    </div>
    <input id="q" class="search" type="search" aria-label="Zoek op naam, locatie of eigenschap" placeholder="Zoek op naam, locatie of eigenschap" value="${E(q)}">
    ${locs.length?`<div class="streets" role="group" aria-label="Opbergplekken">${street("","Alles",items.length)}${locs.map(l=>street(l,l,items.filter(i=>i.location===l).length)).join("")}</div>`:""}
    <div id="list">${list()}</div>
    <div class="inventory-tools">
      <button class="tx" data-a="manuals">Handleidingen</button>
      <button class="tx" data-a="estate">Boedel verdelen</button>
      <button class="tx" data-a="export">Exporteren (CSV)</button>
      <button class="tx" data-a="print">Afdrukken</button>
    </div>`;
};
