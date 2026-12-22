/* Pagina: spullen */
let sortBy="",filterBy="";
const SORTS={
  "":["Nieuwste eerst"],
  name:["Naam (A–Z)",(a,b)=>a.name.localeCompare(b.name,lang)],
  high:["Hoogste waarde",(a,b)=>(b.estimated_value??-1)-(a.estimated_value??-1)],
  low:["Laagste waarde",(a,b)=>(a.estimated_value??Infinity)-(b.estimated_value??Infinity)],
  expiry:["Eerst over de datum",(a,b)=>(a.expiry||"9999").localeCompare(b.expiry||"9999")]
};
const FILTERS={
  loan:["Uitgeleend",i=>!!i.loanedTo],
  novalue:["Zonder waarde",i=>i.estimated_value===null],
  noserial:["Zonder serienummer",i=>!i.serial_number],
  nophoto:["Zonder foto",i=>!filesOf(i.id,"photo").length],
  noreceipt:["Zonder aankoopbon",i=>!filesOf(i.id,"receipt").length],
  warranty:["Met garantie",i=>!!i.warranty_until&&daysUntil(i.warranty_until)>=0]
};
const NEEDS_EXTRAS=["nophoto","noreceipt","warranty"];
const matchesFilter=i=>!filterBy||(filterBy.startsWith("cat:")?i.category===filterBy.slice(4):FILTERS[filterBy][1](i));
/* Bij gelijke stand blijft de nieuwste bovenaan. */
const sortItems=rows=>sortBy?rows.sort(SORTS[sortBy][1]):rows;

const listControls=function(){
  const categories=[...new Set(items.map(i=>i.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,lang));
  /* De laatste van een gekozen categorie kan net zijn verwijderd of aangepast. */
  if(filterBy.startsWith("cat:")&&!categories.includes(filterBy.slice(4)))filterBy="";
  const option=(value,label,chosen,own)=>`<option value="${E(value)}"${own?' translate="no"':""}${value===chosen?" selected":""}>${E(label)}</option>`;
  return `<div class="list-controls">
      <label>Tonen<select data-list="filter">${option("","Alle spullen",filterBy)}${Object.keys(FILTERS).filter(k=>extras||!NEEDS_EXTRAS.includes(k)).map(k=>option(k,FILTERS[k][0],filterBy)).join("")}${categories.length?`<optgroup label="Categorie">${categories.map(c=>option("cat:"+c,c,filterBy,true)).join("")}</optgroup>`:""}</select></label>
      <label>Sorteren<select data-list="sort">${Object.keys(SORTS).map(k=>option(k,SORTS[k][0],sortBy)).join("")}</select></label>
    </div>`;
};
document.addEventListener("change",e=>{
  const kind=e.target.dataset&&e.target.dataset.list;
  if(!kind)return;
  if(kind==="sort")sortBy=e.target.value;else filterBy=e.target.value;
  $("#list").innerHTML=list();
});

/* Datums zonder tijd: rekenen in hele dagen, los van de tijdzone. */
const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate());};
const daysUntil=day=>Math.round((Date.parse(day)-today())/864e5);
const dateText=day=>day?new Date(day+"T12:00").toLocaleDateString(locale(),{day:"numeric",month:"long",year:"numeric"}):"";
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
    ${reminderNote()}
    <input id="q" class="search" type="search" aria-label="Zoek op naam, locatie of eigenschap" placeholder="Zoek op naam, locatie of eigenschap" value="${E(q)}">
    ${locs.length?`<div class="streets" role="group" aria-label="Opbergplekken">${street("","Alles",items.length)}${locs.map(l=>street(l,l,items.filter(i=>i.location===l).length)).join("")}</div>`:""}
    ${items.length?listControls():""}
    <div id="list">${list()}</div>
    <div class="inventory-tools">
      <a class="tx" href="#herinneringen">Herinneringen</a>
      <a class="tx" href="#verzekering">Overzicht voor verzekering</a>
      <button class="tx" data-a="allvalues">Ontbrekende waarden zoeken</button>
      <button class="tx" data-a="manuals">Handleidingen</button>
      <button class="tx" data-a="estate">Boedel verdelen</button>
      <button class="tx" data-a="export">Exporteren (CSV)</button>
      <button class="tx" data-a="print">Afdrukken</button>
      <a class="tx" href="#prullenbak">Prullenbak</a>
    </div>
    <p class="made-by" translate="no" lang="en">Website made by <a href="${MAKER}" target="_blank" rel="noopener">JH Studio</a></p>`;
};
