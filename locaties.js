/* Pagina: locaties. Een klik op een locatie toont de spullen die er liggen. */
V.locaties=function(){
  const rows=locs.map(p=>{
    const here=items.filter(i=>i.location===p);
    const count=here.reduce((n,i)=>n+Number(i.quantity),0);
    return `<article class="loc" tabindex="0" role="button" data-a="go" data-n="${E(p)}">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
      <div><strong translate="no">${E(p)}</strong><small>${here.length} ${here.length===1?"voorwerp":"voorwerpen"}${here.length?`, ${pieces(count)}`:""}</small></div>
      <button class="tx red" data-a="delloc" data-n="${E(p)}">Verwijderen</button>
    </article>`;
  }).join("");

  return `<div class="top pg"><div><h1>Locaties</h1><p>Waar liggen je spullen?</p></div><button class="b1 add" data-a="addloc"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Nieuwe locatie</button></div>
    <div class="lg">${rows||`<div class="empty"><strong>Nog geen locaties</strong>Maak je eerste locatie aan, bijvoorbeeld Garage – Kast 1.</div>`}</div>${boxesSection()}`;
};
