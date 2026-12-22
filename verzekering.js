/* Overzicht voor de verzekering: per locatie de spullen met foto, serienummer, aankoop en waarde. */
const totalOf=function(rows){return rows.reduce(function(sum,i){return sum+(Number(i.estimated_value)||0)*(Number(i.quantity)||1);},0);};
const itemsPerLocation=function(){
  return locs.map(function(l){return [l,items.filter(function(i){return i.location===l;}).sort(function(a,b){return a.name.localeCompare(b.name,lang);})];}).filter(function(x){return x[1].length;});
};

V.verzekering=function(){
  const missing=["nophoto","noserial","noreceipt","novalue"].filter(function(k){return extras||!NEEDS_EXTRAS.includes(k);}).map(function(k){
    return [k,items.filter(FILTERS[k][1]).length];
  }).filter(function(x){return x[1];});
  return '<p class="crumb"><a class="tx" href="#spullen">Terug naar spullen</a></p>'+
    '<div class="top pg"><div><h1>Overzicht voor de verzekering</h1><p>Handig bij brand, inbraak of waterschade: alles op papier of als pdf.</p></div>'+(items.length?'<button class="b1" data-a="printinsurance">Afdrukken of pdf maken</button>':'')+'</div>'+
    (items.length?'<div class="card">'+itemsPerLocation().map(function(x){
      return '<div class="row"><div><strong translate="no">'+E(x[0])+'</strong><small>'+x[1].length+(x[1].length===1?" voorwerp":" voorwerpen")+'</small></div><span translate="no">'+E(moneyFormat.format(totalOf(x[1])))+'</span></div>';
    }).join("")+'<div class="row total"><strong>Totaal</strong><span translate="no">'+E(moneyFormat.format(totalOf(items)))+'</span></div></div>'+
    (missing.length?'<h2 class="s">Nog aan te vullen</h2><p class="muted">Hoe completer de gegevens, hoe makkelijker je laat zien wat je had. Dit hoeft niet voor alles, begin met je duurste spullen.</p><div class="card">'+missing.map(function(x){
      return '<button type="button" class="row" data-a="showfilter" data-n="'+x[0]+'"><span>'+FILTERS[x[0]][0]+'</span><span>'+x[1]+' ›</span></button>';
    }).join("")+'</div>':'')+
    '<p class="muted insurance-tip">Bewaar het overzicht ook buiten je huis, bijvoorbeeld in je e-mail. Je verzekeraar kan om de originele bonnen vragen.</p>':
    '<div class="empty"><strong>Nog niets opgeslagen</strong>Voeg eerst voorwerpen toe bij Spullen.</div>');
};
A.showfilter=function(id,n){filterBy=n;q="";location.hash="#spullen";};

/* Kleiner dan het origineel: honderden grote foto's passen niet in het geheugen van een telefoon. */
async function printPhoto(m){
  try{
    const r=await sb.storage.from("manuals").download(m.storage_path);
    if(r.error)throw r.error;
    return URL.createObjectURL((await preparePhoto(r.data,480)).blob);
  }catch(error){console.warn("Foto niet geladen voor het overzicht:",error);return okThumb(m);}
}
A.printinsurance=async function(){
  const button=$('[data-a="printinsurance"]'),label=button.textContent,covers=photoCovers();
  const work=items.filter(function(i){return covers.has(i.id);}).map(function(i){return covers.get(i.id);}),urls={},total=work.length;
  button.disabled=true;
  let ready=0;
  const next=async function(){
    while(work.length&&button.isConnected){
      const m=work.shift();
      urls[m.item_id]=await printPhoto(m);
      button.textContent="Foto's laden, "+(++ready)+" van "+total;
    }
  };
  await Promise.all([next(),next(),next(),next()]);
  const free=function(){Object.values(urls).forEach(function(u){if(u.startsWith("blob:"))URL.revokeObjectURL(u);});};
  if(!button.isConnected)return free();
  button.disabled=false;button.textContent=label;
  const cell=function(v){return "<td>"+v+"</td>";};
  const heads=(extras?["Foto"]:[]).concat("Voorwerp","Serienummer",extras?["Gekocht","Bon"]:[],"Aantal","Waarde totaal");
  printPage("<h1>Overzicht voor de verzekering</h1><p>Afgedrukt op "+E(new Date().toLocaleDateString(locale()))+"</p>"+
    itemsPerLocation().map(function(x){
      return "<h2 translate='no'>"+E(x[0])+"</h2><table class='insurance'><thead><tr>"+heads.map(function(h){return "<th>"+h+"</th>";}).join("")+"</tr></thead><tbody translate='no'>"+x[1].map(function(i){
        return "<tr>"+(extras?cell(urls[i.id]?"<img src='"+E(urls[i.id])+"' alt=''>":""):"")+
          cell("<strong>"+E(i.name)+"</strong>"+[[i.brand,i.model].filter(Boolean).join(" "),i.description].filter(Boolean).map(function(v){return "<br>"+E(v);}).join(""))+cell(E(i.serial_number))+
          (extras?cell([dateText(i.purchase_date),i.purchase_price===null?"":moneyFormat.format(i.purchase_price)].filter(Boolean).map(E).join("<br>"))+cell(filesOf(i.id,"receipt").length?E(t("Ja")):"—"):"")+
          cell(E(i.quantity))+cell(i.estimated_value===null?"—":E(moneyFormat.format(totalOf([i]))))+"</tr>";
      }).join("")+"</tbody></table><p class='print-total'>Totaal: "+E(moneyFormat.format(totalOf(x[1])))+"</p>";
    }).join("")+"<h2>Totale geschatte waarde: "+E(moneyFormat.format(totalOf(items)))+"</h2><p>De waarden zijn schattingen, ingevuld door de gebruikers.</p>");
  addEventListener("afterprint",function(){setTimeout(free,1000);},{once:true});
};
