/* Pagina: locaties. "Garage – Kast 1" wordt een straatnaambord met de kast als bovenregel. */
V.locaties=function(){
  const signs=locs.map(p=>{
    const here=items.filter(i=>i.location===p);
    const [name,...rest]=p.split(" – ");
    const count=here.reduce((n,i)=>n+Number(i.quantity),0);
    return `<article class="loc" tabindex="0" role="button" data-a="go" data-n="${E(p)}">
      <div class="sign">${rest.length?`<small>${E(rest.join(" – "))}</small>`:""}<strong>${E(name)}</strong></div>
      <div class="loc-info"><span>${here.length} ${here.length===1?"voorwerp":"voorwerpen"}${here.length?`, ${pieces(count)}`:""}</span><button class="tx red" data-a="delloc" data-n="${E(p)}">Verwijderen</button></div>
    </article>`;
  }).join("");

  return `<div class="top pg"><div><h1>Locaties</h1><p>Waar liggen je spullen?</p></div><button class="b1" data-a="addloc">Nieuwe locatie</button></div>
    <div class="lg">${signs||`<div class="card empty"><strong>Nog geen locaties</strong>Maak je eerste locatie aan, bijvoorbeeld Garage – Kast 1.</div>`}</div>`;
};
