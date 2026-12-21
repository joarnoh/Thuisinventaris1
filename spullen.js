/* Pagina: spullen */
V.spullen=function(){
  const loans=items.filter(i=>i.loanedTo).length;
  const total=items.reduce((sum,i)=>sum+(Number(i.estimated_value)||0)*(Number(i.quantity)||1),0);
  const money=new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"}).format(total);
  return '<div class="hero"><h1>Welkom bij Thuisinventaris</h1><p>Sla in deze app al je spullen op.</p><button class="b1" data-a="add">Voorwerp toevoegen</button></div>'+
  '<h2>Mijn overzicht</h2><div class="g3">'+
  [[items.length,"Opgeslagen spullen"],[locs.length,"Opbergplekken"],[loans,"Uitleningen"]].map(([n,l])=>'<div class="card stat"><b>'+n+'</b><span>'+E(l)+'</span></div>').join("")+
  '</div><div class="inventory-toolbar"><div><strong>Totale geschatte waarde</strong><span>'+E(money)+'</span></div>'+
  '<div class="inventory-tools"><button class="b2" data-a="export">Exporteren (CSV)</button><button class="b2" data-a="print">Afdrukken</button><button class="b2" data-a="manuals">Handleidingen</button></div></div>'+
  '<h2>Mijn spullen</h2><input id="q" class="search" type="search" placeholder="Zoek op naam, locatie of eigenschap" value="'+E(q)+'"><div id="list">'+list()+'</div>';
};
