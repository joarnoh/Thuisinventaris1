/* Pagina: boedel verdelen na overlijden of scheiding. Alle bedragen worden in hele centen berekend. */
let estateFilter="";

function partyName(id){
  const p=estateParties.find(function(x){return x.id===id;});
  return p?p.name:"";
}
const itemCents=function(i){return Math.round((Number(i.estimated_value)||0)*100)*(Number(i.quantity)||1);};
const euro=function(cents){return moneyFormat.format(cents/100);};

/* Ieders deel van het totaal, afgerond op centen zonder dat er een cent verdwijnt (grootste rest eerst). */
function splitCents(total,shares){
  const sum=shares.reduce(function(a,b){return a+b;},0);
  const parts=shares.map(function(s,n){const exact=total*s/sum;return {n:n,cents:Math.floor(exact),rest:exact-Math.floor(exact)};});
  let left=total-parts.reduce(function(a,p){return a+p.cents;},0);
  parts.slice().sort(function(a,b){return b.rest-a.rest||a.n-b.n;}).forEach(function(p){if(left>0){p.cents+=1;left-=1;}});
  return parts.map(function(p){return p.cents;});
}

/* balance > 0: heeft te veel ontvangen en betaalt; balance < 0: krijgt nog geld. */
function estateResult(){
  const rows=estateParties.map(function(p){
    const own=items.filter(function(i){return estateAlloc[i.id]===p.id;});
    return {party:p,items:own,received:own.reduce(function(n,i){return n+itemCents(i);},0)};
  });
  const total=rows.reduce(function(n,r){return n+r.received;},0);
  if(rows.length)splitCents(total,rows.map(function(r){return r.party.share;})).forEach(function(c,n){rows[n].due=c;rows[n].balance=rows[n].received-c;});
  const assigned=rows.flatMap(function(r){return r.items;});
  return {rows:rows,total:total,open:items.filter(function(i){return !partyName(estateAlloc[i.id]);}),
    noValue:assigned.filter(function(i){return i.estimated_value===null;}).length};
}

/* Wie betaalt wat aan wie, met zo min mogelijk betalingen. */
function estatePayments(rows){
  const pay=rows.filter(function(r){return r.balance>0;}).map(function(r){return {name:r.party.name,left:r.balance};}).sort(function(a,b){return b.left-a.left;});
  const get=rows.filter(function(r){return r.balance<0;}).map(function(r){return {name:r.party.name,left:-r.balance};}).sort(function(a,b){return b.left-a.left;});
  const result=[];
  while(pay.length&&get.length){
    const cents=Math.min(pay[0].left,get[0].left);
    result.push({from:pay[0].name,to:get[0].name,cents:cents});
    if(!(pay[0].left-=cents))pay.shift();
    if(!(get[0].left-=cents))get.shift();
  }
  return result;
}
const balanceText=function(r){return r.balance>0?"Betaalt "+euro(r.balance):r.balance<0?"Krijgt nog "+euro(-r.balance):"In balans";};
const paymentLines=function(rows){return estatePayments(rows).map(function(p){return p.from+" betaalt "+euro(p.cents)+" aan "+p.to+".";});};
const noValueText=function(n){return n===1?"1 toegewezen voorwerp heeft nog geen waarde en telt als € 0.":n+" toegewezen voorwerpen hebben nog geen waarde en tellen als € 0.";};

V.verdeling=function(){
  const head=function(action){return '<div class="top pg"><div><h1>Boedel verdelen</h1><p>Verdeel de spullen na een overlijden of scheiding en zie wat ieder krijgt.</p></div>'+(action||'')+'</div>';};
  if(estateState==="missing")return head()+'<div class="empty"><strong>Nog niet ingeschakeld</strong>De beheerder van deze app moet eerst het bestand 20261224_estate_division.sql uitvoeren in Supabase. De uitleg staat in INSTELLEN.md.</div>';
  if(estateState==="error")return head()+'<div class="empty"><strong>Verdeling laden lukt niet</strong>Ververs de pagina om het opnieuw te proberen.</div>';

  const add='<button class="b1 add" data-a="party"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Persoon toevoegen</button>';
  if(!estateParties.length)return head(add)+'<div class="empty"><strong>Wie verdelen er?</strong>Voeg de erfgenamen of ex-partners toe. Daarna kies je per voorwerp naar wie het gaat.</div>';

  const r=estateResult(),lines=paymentLines(r.rows);
  if(estateFilter&&estateFilter!=="open"&&!partyName(estateFilter))estateFilter="";
  const parties=r.rows.map(function(x){
    const id='data-id="'+E(x.party.id)+'"';
    return '<div class="row party"><div><strong translate="no">'+E(x.party.name)+'</strong><small>'+x.items.length+(x.items.length===1?' voorwerp':' voorwerpen')+', aandeel '+x.party.share+'</small></div>'+
      '<div class="party-amounts"><strong>'+E(euro(x.received))+'</strong><small>Recht op '+E(euro(x.due))+'. '+E(balanceText(x))+'</small></div>'+
      '<div class="party-actions"><button class="tx" data-a="party" '+id+' aria-label="'+E(x.party.name)+' wijzigen">Wijzigen</button><button class="tx red" data-a="delparty" '+id+' aria-label="'+E(x.party.name)+' verwijderen">Verwijderen</button></div></div>';
  }).join("");
  const filter=function(key,label,count,own){return '<button type="button" data-a="estatefilter" data-n="'+E(key)+'" aria-pressed="'+(estateFilter===key)+'"><b'+(own?' translate="no"':'')+'>'+E(label)+'</b><span>'+count+'</span></button>';};
  const shown=items.filter(function(i){const p=partyName(estateAlloc[i.id])?estateAlloc[i.id]:"open";return !estateFilter||p===estateFilter;});
  const rows=shown.map(function(i){
    return '<div class="estate-item"><div><span translate="no">'+E(i.name)+'</span><small><span translate="no">'+E(i.location)+'</span>, <span>'+E(pieces(i.quantity))+'</span></small></div><div class="it-value">'+(i.estimated_value===null?'<small>Geen waarde</small>':E(euro(itemCents(i))))+'</div>'+
      '<label><select data-allocate="'+E(i.id)+'" aria-label="'+E(i.name)+' gaat naar"><option value="">Nog niet verdeeld</option>'+
      estateParties.map(function(p){return '<option value="'+E(p.id)+'" translate="no"'+(estateAlloc[i.id]===p.id?' selected':'')+'>'+E(p.name)+'</option>';}).join("")+'</select></label></div>';
  }).join("");

  return head(add)+'<div class="card">'+parties+'</div>'+
    (lines.length?'<div class="note"><strong>Verrekening</strong><br>'+lines.map(E).join('<br>')+'</div>':'')+
    (r.noValue?'<p class="estate-help">'+noValueText(r.noValue)+' Vul de waarde in via Spullen, Bewerken.</p>':'')+
    '<p class="estate-help">Alleen toegewezen spullen tellen mee. Ga uit van de huidige marktwaarde (wat je er bij verkoop voor krijgt), niet van de nieuwprijs, en spreek samen één waarderingsdatum af. Dit is een rekenhulp, geen juridisch advies. Schulden, geld en het huis zitten er niet in. Alle leden van je familie kunnen deze pagina zien en wijzigen.</p>'+
    '<h2 class="s">Spullen</h2><div class="streets" role="group" aria-label="Filter op verdeling">'+filter("","Alles",items.length)+filter("open","Nog niet verdeeld",r.open.length)+
    r.rows.map(function(x){return filter(x.party.id,x.party.name,x.items.length,true);}).join("")+'</div>'+
    '<div>'+(rows||'<div class="empty">'+(items.length?'Hier staan geen voorwerpen.':'Er staan nog geen voorwerpen in je inventaris.')+'</div>')+'</div>'+
    '<div class="inventory-tools"><button class="tx" data-a="printestate">Verdeling afdrukken</button><a class="tx" href="#spullen">Terug naar spullen</a></div>';
};

A.estate=function(){estateFilter="";location.hash="#verdeling";};
A.estatefilter=function(id,key){
  estateFilter=key;render();
  const b=document.querySelector('.streets [aria-pressed="true"]');
  if(b)b.focus({preventScroll:true});
};
A.party=function(id){
  const p=estateParties.find(function(x){return x.id===id;});
  sheet(p?"Persoon wijzigen":"Persoon toevoegen","Heeft iedereen recht op evenveel, laat het aandeel dan overal 1. Met 2 krijgt iemand twee keer zoveel als iemand met 1.",
    [{n:"name",l:"Naam",v:p&&p.name,r:1},{n:"share",l:"Aandeel",t:"number",v:p?p.share:1,r:1}],p?"Wijzigingen opslaan":"Persoon toevoegen",
    function(d){
      const name=d.name.trim().slice(0,80);
      if(!name){toast("Vul een naam in.");return false;}
      dbSaveParty(p&&p.id,name,Math.min(1000,Math.max(1,Math.floor(Number(d.share))||1))).then(done(p?"Persoon bijgewerkt.":"Persoon toegevoegd."));
    });
};
A.delparty=function(id){
  sheet("Persoon verwijderen?","De spullen van "+E(partyName(id))+" staan daarna weer op nog niet verdeeld. De spullen zelf blijven bestaan.",[],"Verwijderen",
    function(){dbDelParty(id).then(done("Persoon verwijderd."));});
};
A.printestate=function(){
  const r=estateResult();
  const table=function(list){
    return "<table><thead><tr><th>Voorwerp</th><th>Merk / model</th><th>Serienummer</th><th>Locatie</th><th>Aantal</th><th>Waarde totaal</th></tr></thead><tbody translate='no'>"+list.map(function(i){
      return "<tr>"+[i.name,[i.brand,i.model].filter(Boolean).join(" / "),i.serial_number,i.location,i.quantity,i.estimated_value===null?t("Geen waarde"):euro(itemCents(i))].map(function(v){return "<td>"+E(v)+"</td>";}).join("")+"</tr>";
    }).join("")+"</tbody></table>";
  };
  printPage("<h1>Boedelverdeling</h1><p>Afgedrukt op "+E(new Date().toLocaleDateString(locale()))+". Geschatte waarden, ingevuld door de gebruikers. Totaal verdeeld: "+E(euro(r.total))+".</p>"+
    "<table><thead><tr><th>Persoon</th><th>Aandeel</th><th>Recht op</th><th>Ontvangt aan spullen</th><th>Verrekening</th></tr></thead><tbody translate='no'>"+r.rows.map(function(x){
      return "<tr>"+[x.party.name,x.party.share,euro(x.due),euro(x.received),t(balanceText(x))].map(function(v){return "<td>"+E(v)+"</td>";}).join("")+"</tr>";
    }).join("")+"</tbody></table>"+paymentLines(r.rows).map(function(l){return "<p>"+E(l)+"</p>";}).join("")+
    (r.noValue?"<p>"+noValueText(r.noValue)+"</p>":"")+
    r.rows.map(function(x){return "<h2 translate='no'>"+E(x.party.name)+"</h2>"+(x.items.length?table(x.items):"<p>Geen voorwerpen.</p>");}).join("")+
    (r.open.length?"<h2>Nog niet verdeeld</h2>"+table(r.open):"")+
    "<h2>Akkoord</h2>"+r.rows.map(function(x){return "<p class='sign'><span translate='no'>"+E(x.party.name)+"</span><br><br>Datum: ____________________ &nbsp; Handtekening: ______________________________</p>";}).join(""));
};

document.addEventListener("change",async function(e){
  const select=e.target.closest("[data-allocate]");
  if(!select)return;
  const id=select.dataset.allocate;
  select.disabled=true;
  const error=await dbAllocate(id,select.value);
  if(error)oops(error,"Toewijzen lukt niet. Probeer het opnieuw.");
  if(location.hash!=="#verdeling")return;
  render();
  const next=document.querySelector('[data-allocate="'+id+'"]');
  if(next)next.focus({preventScroll:true});
});
