/* Waarde zoeken: vraagt de serverfunctie price-search om prijzen uit Google Shopping, eBay en Google.
   Staat die functie nog niet klaar, dan blijven Open Prices en Google Books over (inventory.js). */
const AUTO_VALUE_KEY="thuisinventaris-auto-value";
let priceServiceMissing=false;
const autoValueOn=function(){try{return localStorage.getItem(AUTO_VALUE_KEY)!=="0";}catch{return true;}};
const PRICE_ERRORS={
  setup:"Zoeken in Google en eBay is nog niet ingeschakeld. De uitleg staat in INSTELLEN.md.",
  key:"De sleutel voor het zoeken klopt niet. De beheerder moet SERPAPI_KEY in Supabase nakijken.",
  quota:"Het tegoed voor zoekopdrachten is op. Probeer het later opnieuw.",
  total:"Het maximum aantal waarden voor vandaag is bereikt. Probeer het morgen opnieuw.",
  limit:"Je hebt vandaag het maximale aantal waarden opgezocht. Probeer het morgen opnieuw.",
  unavailable:"Google en eBay zijn nu niet bereikbaar. Probeer het later opnieuw."
};

/* Stuurt alleen de gegevens die nodig zijn om te zoeken, geen serienummer, locatie of persoonsgegevens. */
const valueCache=new Map(); /* dezelfde zoekvraag nog een keer: meteen antwoord */
function searchValue(d){
  const key=JSON.stringify([d.name,d.brand,d.model,d.author].map(function(x){return String(x||"").trim().toLowerCase();}));
  if(!valueCache.has(key))valueCache.set(key,askValue(d).then(function(r){if(r.error)valueCache.delete(key);return r;},function(e){valueCache.delete(key);console.warn(e);return {error:"unavailable"};}));
  return valueCache.get(key);
}
async function askValue(d){
  const r=await sb.functions.invoke("price-search",{body:{name:d.name||"",brand:d.brand||"",model:d.model||"",author:d.author||""}});
  if(r.error){
    const status=r.error.context&&r.error.context.status;
    priceServiceMissing=status===404;
    console.warn("Waarde zoeken lukt niet:",r.error);
    return {error:status===404?"setup":"unavailable"};
  }
  priceServiceMissing=!!r.data&&r.data.error==="setup";
  return r.data||{error:"unavailable"};
}
const valueOf=function(r){const s=r&&!r.error&&r.kind&&r[r.kind];return s&&Number(s.value)>0?Number(s.value):null;};

function renderValueResult(form,r,filled){
  const block=function(kind,label){
    const s=r[kind];
    if(!s)return "";
    return '<div class="value-option"><div><strong>'+label+'</strong><span class="price-estimate-value">'+E(moneyFormat.format(s.value))+'</span><small>'+
      E(t(s.count+(s.count===1?" prijs":" prijzen")))+(s.count>1?", "+E(moneyFormat.format(s.low))+" – "+E(moneyFormat.format(s.high)):"")+'</small></div>'+
      '<button type="button" class="b2" data-use-live-estimate data-value="'+E(Number(s.value).toFixed(2))+'">Gebruik deze waarde</button></div>';
  };
  form.querySelector("#price-estimate-results").innerHTML='<div class="price-estimate-card">'+
    block("used","Tweedehands")+block("new","Nieuwprijs")+
    (filled?'<p class="price-estimate-applied">'+(r.kind==="used"?"De tweedehandswaarde is ingevuld.":"De nieuwprijs is ingevuld. Tweedehands is je voorwerp meestal minder waard.")+'</p>':"")+
    '<details class="value-sources"><summary>Bekijk de gevonden prijzen</summary><ul>'+(r.offers||[]).map(function(o){
      const url=/^https:\/\//.test(o.url||"")?o.url:"",title=E(o.title);
      return '<li><span translate="no">'+(url?'<a href="'+E(url)+'" target="_blank" rel="noopener noreferrer">'+title+'</a>':title)+'<small>'+E(o.source)+'</small></span><strong>'+E(moneyFormat.format(Number(o.price)||0))+'</strong></li>';
    }).join("")+'</ul></details>'+
    '<p class="price-estimate-note">Schatting op basis van vraagprijzen. Controleer of de gevonden producten kloppen met jouw voorwerp.</p></div>';
}

/* Knop "Waarde zoeken" in het formulier. Overschrijft nooit een bedrag dat iemand zelf heeft ingevuld. */
async function findValue(form){
  const target=form.querySelector("#price-estimate-results"),field=form.elements.estimated_value;
  const d={};["name","brand","model","author"].forEach(function(k){d[k]=form.elements[k].value.trim();});
  if(d.name.length<2){target.innerHTML='<div class="price-estimate-empty">Vul eerst een naam in.</div>';form.elements.name.focus();return;}
  target.innerHTML='<div class="price-estimate-loading">Zoeken in Google Shopping, eBay en Google…</div>';
  const fill=function(value){
    if(field.value.trim()&&field.value!==form.dataset.foundValue)return false;
    field.value=form.dataset.foundValue=amountText(value);
    return true;
  };
  const r=await searchValue(d),value=valueOf(r);
  if(!form.isConnected)return;
  if(value!==null){renderValueResult(form,r,fill(value));return;}
  const other=await estimateItemValue(form);
  if(other&&form.isConnected&&fill(other.median))showValueNote(form);
  if(r.error&&form.isConnected){
    const p=document.createElement("p");p.className="price-estimate-note";p.textContent=PRICE_ERRORS[r.error]||PRICE_ERRORS.unavailable;
    (target.querySelector(".price-estimate-card, .price-estimate-empty")||target).prepend(p);
  }
}
function showValueNote(form){
  const result=form.querySelector("#price-estimate-results");
  if(!result||result.querySelector(".price-estimate-applied"))return;
  const note=document.createElement("p");
  note.className="price-estimate-applied";
  note.textContent="Waarde ingevuld. Sla het voorwerp op om deze waarde te bewaren.";
  result.appendChild(note);
}

/* Na opslaan zonder waarde: op de achtergrond zoeken en invullen. */
async function autoValue(id){
  const item=items.find(function(i){return i.id===id;}),home=hh;
  if(!item||item.estimated_value!==null||priceServiceMissing)return;
  const r=await searchValue(item);
  if(hh!==home||priceServiceMissing)return;
  const value=valueOf(r),now=items.find(function(i){return i.id===id;});
  if(!now||now.estimated_value!==null)return;
  if(value===null){toast(r.error?PRICE_ERRORS[r.error]||PRICE_ERRORS.unavailable:"Geen waarde gevonden voor "+now.name+".");return;}
  const saved=await dbFillValue(id,value);
  if(saved.error){oops(saved.error,"De gevonden waarde kon niet worden opgeslagen.");return;}
  if(!saved.done)return;
  /* Alleen de lijst en het totaal verversen, zodat een zoekveld of open venster blijft zoals het is. */
  const box=$("#list"),sum=$("#item-summary");
  if(box&&!box.querySelector(".menu[open]"))box.innerHTML=list();
  if(sum)sum.textContent=itemSummary();
  toast("Waarde van "+now.name+" ingevuld: "+moneyFormat.format(value));
}
document.addEventListener("change",function(e){
  if(e.target.id!=="auto-value")return;
  try{localStorage.setItem(AUTO_VALUE_KEY,e.target.checked?"1":"0");}catch{}
});

/* Alle voorwerpen zonder waarde na elkaar opzoeken. Stopt bij een fout, bij de daglimiet of als het venster dicht gaat. */
A.allvalues=function(){
  const todo=items.filter(function(i){return i.estimated_value===null;});
  if(!todo.length){toast(items.length?"Alle voorwerpen hebben al een waarde.":"Voeg eerst een voorwerp toe.");return;}
  $("#shw").innerHTML='<div class="card sheet" id="all-values"><h3>Ontbrekende waarden zoeken</h3><p>'+todo.length+(todo.length===1?" voorwerp heeft":" voorwerpen hebben")+' nog geen waarde. De app zoekt de prijzen op en vult een schatting in. Je kunt per dag 20 waarden laten zoeken.</p>'+
    '<div id="all-values-status" role="status"></div><ul class="found-values"></ul>'+
    '<div class="bt"><button type="button" class="b2" data-a="detail-close">Annuleren</button><button type="button" class="b1" data-a="startvalues">Zoeken starten</button></div></div>';
  $("#shw").classList.add("on");
  $("#shw .b1").focus();
};
A.startvalues=async function(){
  const box=$("#all-values"),home=hh,status=$("#all-values-status"),found=box.querySelector("ul"),stop=box.querySelector(".b2");
  const todo=items.filter(function(i){return i.estimated_value===null;});
  const active=function(){return box.isConnected&&$("#shw").classList.contains("on")&&hh===home;};
  box.querySelector(".b1").remove();
  stop.textContent="Stoppen";stop.focus();
  let n=0,filled=0,problem="";
  const progress=function(){status.innerHTML='<progress max="'+todo.length+'" value="'+n+'"></progress><p>'+n+' van '+todo.length+' opgezocht</p>';};
  progress();
  /* Drie tegelijk: dan is een lange lijst ongeveer drie keer zo snel klaar. */
  const queue=todo.slice();
  const work=async function(){
    while(queue.length&&!problem&&active()){
      const item=queue.shift(),r=await searchValue(item),value=valueOf(r);
      if(r.error){problem=problem||PRICE_ERRORS[r.error]||PRICE_ERRORS.unavailable;return;}
      n+=1;
      if(value!==null&&hh===home){
        const saved=await dbFillValue(item.id,value);
        if(saved.error){console.error(saved.error);problem="De gevonden waarde kon niet worden opgeslagen.";return;}
        if(saved.done){
          filled+=1;
          found.insertAdjacentHTML("beforeend",'<li translate="no"><span>'+E(item.name)+'</span><strong>'+E(moneyFormat.format(value))+'</strong></li>');
        }
      }
      progress();
    }
  };
  await Promise.all([work(),work(),work()]);
  if(hh!==home)return;
  /* Niet opnieuw tekenen als er iets anders open staat of iemand aan het zoeken is. */
  if($("#list")){$("#list").innerHTML=list();$("#item-summary").textContent=itemSummary();}
  if(!active())return;
  status.innerHTML='<p><strong>'+filled+(filled===1?" waarde ingevuld":" waarden ingevuld")+'</strong></p>'+(problem?'<p>'+E(problem)+'</p>':filled<n?'<p>Voor '+(n-filled)+(n-filled===1?" voorwerp":" voorwerpen")+' is niets gevonden. Vul merk en model in voor een beter resultaat.</p>':'');
  stop.textContent="Sluiten";
};
