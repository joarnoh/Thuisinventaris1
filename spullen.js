/* Pagina: spullen */
V.spullen=function(){
  const loans=items.filter(i=>i.loanedTo).length;
  return`<div class="hero"><h1>Welkom bij Thuisinventaris</h1><p>Sla in deze app al je spullen op.</p><button class="b1" data-a="add">Voorwerp toevoegen</button></div>
<h2>Mijn overzicht</h2><div class="g3">${[[items.length,"Opgeslagen spullen"],[locs.length,"Opbergplekken"],[loans,"Uitleningen"]].map(([n,l])=>`<div class="card stat"><b>${n}</b><span>${l}</span></div>`).join("")}</div>
<h2>Mijn spullen</h2><input id="q" class="search" type="search" placeholder="Zoek op naam of locatie" value="${E(q)}"><div id="list">${list()}</div>`};
