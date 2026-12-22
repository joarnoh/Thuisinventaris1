/* Uitbreidingen: eigenschappen, EAN/ISBN, handleidingen en export. */
let manuals = [];

list = function(){
  const term=q.toLowerCase();
  const results=items.filter(function(i){
    return [i.name,i.location,i.category,i.brand,i.model,i.ean,i.isbn,i.author].join(" ").toLowerCase().includes(term);
  }).reverse();
  if(!results.length)return '<div class="empty"><strong>'+(items.length?'Niets gevonden':'Nog niets opgeslagen')+'</strong>'+(items.length?'Probeer een andere zoekterm.':'Voeg je eerste voorwerp toe om het hier te zien.')+'</div>';
  return '<div class="items">'+results.map(function(i){
    const id='data-id="'+E(i.id)+'"';
    const value=i.estimated_value===null||i.estimated_value===undefined?'':E(moneyFormat.format(Number(i.estimated_value)))+(Number(i.quantity)>1?'<small>per stuk</small>':'');
    return '<div class="it"><div class="it-main" data-a="detail" '+id+'>'+
      '<button class="it-name" data-a="detail" '+id+'>'+E(i.name)+'</button>'+
      '<p class="it-meta"><span class="plate">'+E(i.qr)+'</span><span>'+E(i.location)+'</span>'+(Number(i.quantity)>1?'<span>'+E(pieces(i.quantity))+'</span>':'')+
      (i.loanedTo?'<em class="loan">Uitgeleend aan '+E(i.loanedTo)+'</em>':'')+expiry(i)+'</p>'+
      '</div><div class="it-value">'+value+'</div>'+
      '<details class="menu"><summary aria-label="Acties voor '+E(i.name)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg></summary><div>'+
      '<button data-a="edit" '+id+'>Bewerken</button>'+
      '<button data-a="move" '+id+'>Verplaatsen</button>'+
      '<button data-a="loan" '+id+'>'+(i.loanedTo?'Retour':'Uitlenen')+'</button>'+
      '<button class="red" data-a="del" '+id+'>Verwijderen</button>'+
      '</div></details></div>';
  }).join('')+'</div>';
};

/* Menu per voorwerp: één tegelijk open, sluit na een keuze, een klik ernaast of Escape. */
function closeMenus(except){
  document.querySelectorAll(".menu[open]").forEach(function(m){ if(m!==except) m.open=false; });
}
document.addEventListener("click",function(e){
  const menu=e.target.closest(".menu");
  closeMenus(menu&&!e.target.closest(".menu button")?menu:null);
},true);
document.addEventListener("keydown",function(e){
  const open=e.key==="Escape"&&document.querySelector(".menu[open]");
  if(open){ open.open=false; open.querySelector("summary").focus(); }
});
document.addEventListener("toggle",function(e){
  if(!e.target.matches(".menu")) return;
  const menu=e.target;
  menu.classList.remove("up");
  if(!menu.open) return;
  /* Te weinig ruimte tot de onderkant of de navigatie onderin: open naar boven. */
  const bar=document.querySelector(".tabs").getBoundingClientRect();
  const limit=bar.bottom>=innerHeight-1?bar.top:innerHeight;
  const box=menu.getBoundingClientRect(), height=menu.querySelector("div").offsetHeight+8;
  menu.classList.toggle("up",box.bottom+height>limit&&box.top-height>60);
},true);

const moneyFormat = new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"});
const itemField = function(label,value){
  if(value===null||value===undefined||value==="") return "";
  return '<div class="detail-row"><span>'+E(label)+'</span><span>'+E(value)+'</span></div>';
};
const itemValue = function(value){
  return value===null||value===undefined||value==="" ? "Niet ingevuld" : moneyFormat.format(Number(value));
};


/* Indicatieve live prijsindicatie op basis van openbare, recente prijswaarnemingen. */
const livePriceEstimateCache = new Map();
const LIVE_PRICE_CACHE_MS = 5 * 60 * 1000;
const LIVE_PRICE_MAX_AGE_DAYS = 365;
const OPEN_PRICES_API = "https://prices.openfoodfacts.org/api/v1/prices";

function parseEuroAmount(value) {
  let text = String(value == null ? "" : value).trim().replace(/[€\s]/g, "");
  if (!text) return null;
  if (text.indexOf(",") >= 0) text = text.replace(/\./g, "").replace(",", ".");
  else if ((text.match(/\./g) || []).length > 1) text = text.replace(/\./g, "");
  if (!/^\d+(?:\.\d{1,2})?$/.test(text)) return NaN;
  const amount = Number(text);
  return Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) / 100 : NaN;
}

function estimateIsbn10To13(value) {
  const isbn = String(value || "").replace(/[-\s]/g, "").toUpperCase();
  if (!/^\d{9}[\dX]$/.test(isbn)) return "";
  const base = "978" + isbn.slice(0, 9);
  let sum = 0;
  for (let index = 0; index < base.length; index += 1) {
    sum += Number(base[index]) * (index % 2 === 0 ? 1 : 3);
  }
  return base + String((10 - (sum % 10)) % 10);
}

function getLivePriceCode(form) {
  const ean = String(form.elements.ean && form.elements.ean.value || "")
    .replace(/[-\s]/g, "").trim();
  if (/^(?:\d{8}|\d{12,14})$/.test(ean)) return ean;

  const isbn = String(form.elements.isbn && form.elements.isbn.value || "")
    .replace(/[-\s]/g, "").trim().toUpperCase();
  if (/^(?:978|979)\d{10}$/.test(isbn)) return isbn;
  return estimateIsbn10To13(isbn);
}

function getLivePriceCodeVariants(code) {
  const value = String(code || "").replace(/\D/g, "");
  const variants = [value];
  if (value.length === 12) variants.push("0" + value);
  if (value.length === 13) variants.push("0" + value);
  if (value.length === 14 && value.charAt(0) === "0") variants.push(value.slice(1));
  return Array.from(new Set(variants.filter(function (candidate) {
    return /^(?:\d{8}|\d{12,14})$/.test(candidate);
  })));
}

function renderPriceResearchLinks(form) {
  const parts = ["name", "brand", "model"].map(function (key) {
    return String(form.elements[key] && form.elements[key].value || "").trim();
  }).filter(Boolean);
  const code = getLivePriceCode(form);
  const searchTerms = parts.concat(code ? [code] : []);
  const query = encodeURIComponent(searchTerms.join(" ") || "product");
  return '<div class="price-research-links"><strong>Prijs niet automatisch gevonden? Bekijk actuele winkelprijzen</strong>' +
    '<a href="https://www.google.com/search?tbm=shop&q=' + query + '" target="_blank" rel="noopener noreferrer">Google Shopping – prijzen bekijken ↗</a>' +
    '<a href="https://www.google.com/search?q=site%3Akieskeurig.nl+' + query + '" target="_blank" rel="noopener noreferrer">Kieskeurig ↗</a>' +
    '<a href="https://www.google.com/search?q=site%3Atweakers.net%2Fpricewatch+' + query + '" target="_blank" rel="noopener noreferrer">Tweakers Pricewatch ↗</a>' +
    '<p>Dit zijn zoekresultaten om zelf te controleren, geen gekoppelde prijs-API. Een tweedehandswaarde wordt niet automatisch berekend.</p></div>';
}

function medianOfNumbers(values) {
  const sorted = values.slice().sort(function (a, b) { return a - b; });
  if (!sorted.length) return null;
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function formatEstimateDate(value) {
  if (!value) return "";
  const date = new Date(String(value).length === 10 ? value + "T12:00:00Z" : value);
  return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("nl-NL");
}

async function fetchOpenPriceEstimate(code) {
  const cacheKey = String(code || "");
  const cached = livePriceEstimateCache.get(cacheKey);
  if (cached && Date.now() - cached.fetchedAt < LIVE_PRICE_CACHE_MS) return cached.value;

  const controller = new AbortController();
  const timeout = setTimeout(function () { controller.abort(); }, 18000);

  try {
    const variants = getLivePriceCodeVariants(code);
    const attempts = await Promise.all(variants.map(async function (variant) {
      try {
        const params = new URLSearchParams({ product_code: variant, order_by: "-date", size: "100", page: "1" });
        const response = await fetch(OPEN_PRICES_API + "?" + params.toString(), {
          method: "GET", headers: { Accept: "application/json" }, cache: "no-store", signal: controller.signal
        });
        if (!response.ok) throw new Error("Open Prices gaf HTTP " + response.status + ".");
        const payload = await response.json();
        if (!payload || !Array.isArray(payload.items)) throw new Error("De prijsdatabase stuurde een onverwacht antwoord.");
        return { variant: variant, payload: payload };
      } catch (error) {
        return { variant: variant, error: error };
      }
    }));
    const responses = attempts.filter(function (attempt) { return !attempt.error; });
    if (!responses.length && attempts.length) throw attempts[0].error;

    const cutoff = Date.now() - LIVE_PRICE_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;
    const seen = new Set();
    const observations = [];
    let totalCount = 0;
    let truncated = false;
    responses.forEach(function (result) {
      const payload = result.payload;
      totalCount += Number(payload.total) || payload.items.length;
      truncated = truncated || Number(payload.total) > payload.items.length;
      payload.items.forEach(function (row) {
        const location = row.location || {};
        const dateText = row.date ? String(row.date).slice(0, 10) : "";
        const date = dateText ? new Date(dateText + "T12:00:00Z").getTime() : NaN;
        const discounted = !!row.price_is_discounted;
        const regularPrice = Number(row.price_without_discount);
        const actualPrice = Number(row.price);
        const amount = discounted && Number.isFinite(regularPrice) && regularPrice > 0 ? regularPrice : actualPrice;
        const identity = row.id !== undefined && row.id !== null
          ? String(row.id)
          : [result.variant, dateText, actualPrice, row.currency, location.id || ""].join("|");
        if (seen.has(identity)) return;
        seen.add(identity);
        observations.push({
          amount: amount, currency: String(row.currency || "EUR").toUpperCase(),
          dateText: dateText, date: date,
          country: String(location.osm_address_country_code || "").toUpperCase(),
          discounted: discounted
        });
      });
    });

    const recent = observations.filter(function (row) {
      return Number.isFinite(row.amount) && row.amount > 0 && row.currency === "EUR" &&
        Number.isFinite(row.date) && row.date >= cutoff && row.date <= Date.now() + 86400000;
    });
    if (!recent.length) {
      livePriceEstimateCache.set(cacheKey, { value: null, fetchedAt: Date.now() });
      return null;
    }

    const dutch = recent.filter(function (row) { return row.country === "NL"; });
    const useDutch = dutch.length >= 2;
    const selected = useDutch ? dutch : recent;
    const values = selected.map(function (row) { return row.amount; });
    const latest = selected.reduce(function (current, row) {
      return !current || row.date > current.date ? row : current;
    }, null);
    const estimate = {
      source: "Open Prices", currency: "EUR", median: medianOfNumbers(values),
      min: Math.min.apply(null, values), max: Math.max.apply(null, values),
      count: selected.length, latestDate: latest ? latest.dateText : "",
      scope: useDutch ? "Nederland" : (dutch.length ? "europrijzen uit meerdere landen" : "internationale europrijzen"),
      dutchCount: dutch.length, totalCount: totalCount, truncated: truncated,
      discountedCount: selected.filter(function (row) { return row.discounted; }).length,
      matchedCodes: responses.filter(function (result) { return result.payload.items.length > 0; }).map(function (result) { return result.variant; }),
      fetchedAt: Date.now()
    };
    livePriceEstimateCache.set(cacheKey, { value: estimate, fetchedAt: Date.now() });
    return estimate;
  } finally {
    clearTimeout(timeout);
  }
}
async function fetchGoogleBooksPriceEstimate(isbn) {
  if (!/^(?:978|979)\d{10}$/.test(isbn)) return null;

  const url = "https://www.googleapis.com/books/v1/volumes?q=isbn:" +
    encodeURIComponent(isbn) + "&country=NL&maxResults=5";
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });
  if (!response.ok) throw new Error("Google Books gaf HTTP " + response.status + ".");

  const payload = await response.json();
  const entry = (payload.items || []).find(function (candidate) {
    const identifiers = candidate.volumeInfo && candidate.volumeInfo.industryIdentifiers || [];
    return identifiers.some(function (identifier) {
      return String(identifier.identifier || "").replace(/[-\s]/g, "").toUpperCase() === isbn;
    });
  });
  if (!entry || !entry.saleInfo) return null;

  const sale = entry.saleInfo;
  // Do not mistake an e-book price for the value of a physical book.
  if (sale.country !== "NL" || sale.saleability !== "FOR_SALE" || sale.isEbook !== false) return null;
  const price = sale.retailPrice || sale.listPrice;
  const amount = price && Number(price.amount);
  if (!price || price.currencyCode !== "EUR" || !Number.isFinite(amount) || amount <= 0) return null;

  return {
    source: "Google Books",
    currency: "EUR",
    median: amount,
    min: amount,
    max: amount,
    count: 1,
    latestDate: "",
    scope: "Nederland",
    title: entry.volumeInfo && entry.volumeInfo.title || "",
    note: "Google Books geeft één actuele verkoopprijs voor een niet-e-bookuitgave; dit is geen tweedehandsprijs.",
    fetchedAt: Date.now()
  };
}

function renderLivePriceEstimate(form, estimate) {
  const target = form.querySelector("#price-estimate-results");
  if (!target) return;

  const confidence = estimate.count === 1
    ? "Er is maar één prijswaarneming beschikbaar. Zie dit als een ruwe aanwijzing."
    : estimate.count < 5
      ? "Er zijn weinig waarnemingen; controleer de bandbreedte."
      : "De mediaan dempt uitschieters en is daarom geschikter dan alleen de laagste prijs.";

  const latest = estimate.latestDate
    ? "Laatste prijswaarneming: " + formatEstimateDate(estimate.latestDate) + "."
    : "Prijsinformatie is tijdens deze opzoeking live opgehaald.";
  const noteText = estimate.source === "Open Prices"
    ? "Open Prices bevat vooral prijswaarnemingen van levensmiddelen. Voor apparaten, meubels en gereedschap zijn vaak geen prijzen beschikbaar. Dit is een winkelprijsindicatie, geen tweedehandswaarde of taxatie."
    : (estimate.note || "Dit is een indicatieve winkelprijs, geen vastgestelde tweedehandswaarde of taxatie.");

  const extra = estimate.source === "Open Prices"
    ? "Prijswaarnemingen: " + estimate.count + " · Gebied: " + estimate.scope +
      (estimate.dutchCount ? " · Nederlandse waarnemingen: " + estimate.dutchCount : "") +
      (estimate.truncated ? " · Er zijn meer waarnemingen dan in deze eerste pagina getoond." : "")
    : estimate.note;

  target.innerHTML =
    '<div class="price-estimate-card">' +
      '<div class="price-estimate-heading"><strong>Indicatieve winkelprijs</strong><span>Live gegevens</span></div>' +
      '<div class="price-estimate-value">' + E(moneyFormat.format(estimate.median)) + '</div>' +
      '<div class="price-estimate-range">' +
        '<span><small>Laagste</small><strong>' + E(moneyFormat.format(estimate.min)) + '</strong></span>' +
        '<span><small>Mediaan</small><strong>' + E(moneyFormat.format(estimate.median)) + '</strong></span>' +
        '<span><small>Hoogste</small><strong>' + E(moneyFormat.format(estimate.max)) + '</strong></span>' +
      '</div>' +
      '<p class="price-estimate-meta">' + E(extra) + '</p>' +
      '<p class="price-estimate-meta">' + E(latest) + '</p>' +
      '<p class="price-estimate-note">' + E(confidence) + ' ' + E(noteText) + '</p>' +
      renderPriceResearchLinks(form) +
      '<div class="price-estimate-actions">' +
        '<a href="' + (estimate.source === "Google Books" ? "https://books.google.com/" : "https://prices.openfoodfacts.org/") + '" target="_blank" rel="noopener noreferrer">Bron: ' + E(estimate.source) + ' ↗</a>' +
        '<button type="button" class="b1" data-use-live-estimate data-value="' + E(Number(estimate.median).toFixed(2)) + '">Gebruik deze waarde</button>' +
      '</div>' +
    '</div>';
}

async function estimateItemValue(form) {
  const target = form.querySelector("#price-estimate-results");
  if (!target) return;

  const code = getLivePriceCode(form);
  if (!code) {
    target.innerHTML = '<div class="price-estimate-empty">Vul een geldige EAN- of ISBN-code in voor een exacte prijsopvraag. Je kunt ook op naam, merk en model vergelijken.</div>' + renderPriceResearchLinks(form);
    return;
  }

  target.innerHTML = '<div class="price-estimate-loading">Recente prijswaarnemingen ophalen…</div>';
  let openPricesError = null;

  try {
    const estimate = await fetchOpenPriceEstimate(code);
    if (estimate) {
      renderLivePriceEstimate(form, estimate);
      return;
    }
  } catch (error) {
    openPricesError = error;
    console.warn("Open Prices prijsopvraag mislukt:", error);
  }

  // Google Books is a narrow ISBN fallback; it is never used for ordinary EANs.
  if (/^(?:978|979)\d{10}$/.test(code)) {
    try {
      const bookEstimate = await fetchGoogleBooksPriceEstimate(code);
      if (bookEstimate) {
        renderLivePriceEstimate(form, bookEstimate);
        return;
      }
    } catch (error) {
      console.warn("Google Books prijsopvraag mislukt:", error);
    }
  }

  if (openPricesError) {
    target.innerHTML = '<div class="price-estimate-empty">Live prijsgegevens konden niet worden opgehaald. Controleer je internetverbinding en probeer het opnieuw. Je kunt de waarde ook handmatig invullen.</div>' + renderPriceResearchLinks(form);
    return;
  }

  target.innerHTML = '<div class="price-estimate-empty">Geen recente prijswaarnemingen gevonden voor deze barcode. De openbare prijsdatabase bevat niet voor elk product gegevens. Er wordt geen prijs verzonnen. Vergelijk hieronder zelf actuele winkel- en tweedehandsresultaten of vul de waarde handmatig in.</div>' + renderPriceResearchLinks(form);
}

function openItemEditor(item){
  if(!locs.length){toast("Maak eerst een locatie aan.");location.hash="#locaties";return;}
  const i=item||{};
  const opts=locs.map(function(name){return '<option value="'+E(name)+'" '+(name===(i.location||locs[0])?'selected':'')+'>'+E(name)+'</option>';}).join("");
  const input=function(name,label,value,type,extra){
    return '<label>'+label+'<input name="'+name+'" type="'+(type||"text")+'" value="'+E(value||"")+'" '+(extra||"")+'></label>';
  };
  const html='<form id="item-editor" class="card sheet feature-sheet">'+
    '<h3>'+(item?'Voorwerp bewerken':'Nieuw voorwerp')+'</h3><p>Vul de eigenschappen van dit voorwerp in. Velden die je niet weet, kun je leeg laten.</p>'+
    '<div class="feature-grid">'+
    '<div class="wide">'+input("name","Naam",i.name,"text",'maxlength="120" required')+'</div>'+
    '<div>'+input("category","Categorie",i.category)+'</div><div>'+input("brand","Merk",i.brand)+'</div><div>'+input("model","Model / type",i.model)+'</div>'+
    '<div>'+input("serial_number","Serienummer",i.serial_number)+'</div>'+
    '<div>'+input("quantity","Aantal",i.quantity||1,"number",'min="1" max="9999" step="1" required')+'</div>'+
    '<div><label>Opslaglocatie<select name="location">'+opts+'</select></label></div>'+
    '<div class="wide price-estimate-field"><div class="price-estimate-input">'+input("estimated_value","Geschatte waarde (€)",i.estimated_value===null||i.estimated_value===undefined?"":Number(i.estimated_value).toFixed(2).replace(".",","),"text",'inputmode="decimal" autocomplete="off" placeholder="Bijv. 12,50"')+'<button type="button" class="b2" data-estimate-price>Prijs via databronnen zoeken</button></div><div id="price-estimate-results" class="price-estimate-results" role="status" aria-live="polite"></div></div>'+
    '<div>'+input("expiry","Houdbaar tot",i.expiry,"date")+'</div>'+
    '<div class="wide lookup-row">'+input("ean","EAN / barcode",i.ean,"text",'inputmode="numeric" maxlength="14"')+'<button type="button" class="b2" data-lookup="ean">EAN opzoeken</button></div>'+
    '<div class="wide lookup-row">'+input("isbn","ISBN",i.isbn,"text",'maxlength="17"')+'<button type="button" class="b2" data-lookup="isbn">Boek opzoeken</button></div>'+
    '<div>'+input("author","Schrijver / auteur",i.author)+'</div>'+
    '<label class="wide">Omschrijving<textarea name="description" maxlength="2000">'+E(i.description||"")+'</textarea></label>'+
    '</div><p class="lookup-status" id="lookup-status" role="status"></p>'+
    '<div class="feature-actions"><button type="button" class="b2" id="item-cancel">Annuleren</button><button class="b1">'+(item?'Wijzigingen opslaan':'Voorwerp toevoegen')+'</button></div>'+
    '</form>';
  $("#shw").innerHTML=html;
  $("#shw").classList.add("on");
  $("#item-cancel").onclick=closeSheet;
  $("#item-editor [name=name]").focus();
  $("#item-editor").dataset.itemId=item?item.id:"";
}

function openItemDetails(id){
  const i=items.find(function(x){return x.id===id;});
  if(!i){toast("Voorwerp niet gevonden.");return;}
  const attached=manuals.filter(function(m){return m.item_id===id;}).length;
  const html='<div class="card sheet feature-sheet"><div class="detail-head"><span class="plate">'+E(i.qr)+'</span><div><h3>'+E(i.name)+'</h3><p>'+E(i.location)+', '+E(pieces(i.quantity))+'</p></div></div>'+
    '<div class="detail-list">'+
    itemField("Categorie",i.category)+itemField("Merk",i.brand)+itemField("Model / type",i.model)+itemField("Serienummer",i.serial_number)+
    itemField("Omschrijving",i.description)+itemField("EAN",i.ean)+itemField("ISBN",i.isbn)+
    itemField("Schrijver / auteur",i.author)+itemField("Houdbaar tot",i.expiry)+
    itemField("Geschatte waarde per stuk",i.estimated_value===null?"":itemValue(i.estimated_value))+
    itemField("Geschatte waarde totaal",i.estimated_value===null?"":itemValue(Number(i.estimated_value)*Number(i.quantity||1)))+
    itemField("Uitgeleend aan",i.loanedTo)+itemField("Uitgeleend op",i.loanDate)+
    itemField("Handleidingen",attached)+'</div>'+
    '<div class="detail-actions"><button class="b2" data-a="move" data-id="'+E(i.id)+'">Verplaatsen</button>'+
    '<button class="b2" data-a="edit" data-id="'+E(i.id)+'">Bewerken</button>'+
    '<button class="b2" data-a="manuals" data-id="'+E(i.id)+'">Handleidingen</button>'+
    '<button class="b1" data-a="detail-close">Sluiten</button></div></div>';
  $("#shw").innerHTML=html;
  $("#shw").classList.add("on");
}

function openMoveEditor(id){
  const i=items.find(function(x){return x.id===id;});
  if(!i)return;
  const opts=locs.map(function(name){return '<option value="'+E(name)+'" '+(name===i.location?'selected':'')+'>'+E(name)+'</option>';}).join("");
  $("#shw").innerHTML='<form class="card sheet" id="move-editor"><h3>Voorwerp verplaatsen</h3><p>Kies de nieuwe opslaglocatie voor '+E(i.name)+'.</p><label>Nieuwe locatie<select name="location">'+opts+'</select></label><div class="bt"><button type="button" class="b2" id="move-cancel">Annuleren</button><button class="b1">Verplaatsen</button></div></form>';
  $("#shw").classList.add("on");
  $("#move-cancel").onclick=closeSheet;
  $("#move-editor").dataset.itemId=id;
}

async function lookupEan(form){
  const ean=form.elements.ean.value.replace(/\s/g,"");
  if(!/^(?:\d{8}|\d{12,14})$/.test(ean)){toast("Vul een geldige EAN-barcode in.");return;}
  const status=form.querySelector("#lookup-status");
  status.textContent="Productgegevens ophalen…";
  try{
    let product=null;
    const catalogues=["world.openfoodfacts.org","world.openproductsfacts.org","world.openbeautyfacts.org","world.openpetfoodfacts.org"];
    for(const host of catalogues){
      try{
        const response=await fetch("https://"+host+"/api/v2/product/"+encodeURIComponent(ean)+".json?product_type=all&cc=nl&lc=nl&fields=product_name,brands,generic_name,quantity,categories");
        if(!response.ok)continue;
        const data=await response.json();
        if(data.status===1&&data.product){product=data.product;break;}
      }catch(error){}
    }
    if(!product)throw new Error("Geen productgegevens gevonden. Vul de eigenschappen handmatig in.");
    const p=product;
    if(p.product_name&&!form.elements.name.value)form.elements.name.value=p.product_name;
    if(p.categories&&!form.elements.category.value)form.elements.category.value=p.categories.split(",")[0].trim();
    if(p.brands&&!form.elements.brand.value)form.elements.brand.value=p.brands.split(",")[0].trim();
    if(p.generic_name&&!form.elements.description.value)form.elements.description.value=p.generic_name;
    form.elements.ean.value=ean;
    status.textContent="Productgegevens gevonden. Controleer de ingevulde gegevens.";
  }catch(error){status.textContent=error.message||"Opzoeken is niet gelukt.";}
}

async function lookupIsbn(form){
  const isbn=form.elements.isbn.value.replace(/[-\s]/g,"").toUpperCase();
  if(!/^(?:\d{9}[\dX]|\d{13})$/.test(isbn)){toast("Vul een geldig ISBN-10 of ISBN-13 in.");return;}
  const status=form.querySelector("#lookup-status");
  status.textContent="Boekgegevens zoeken via Google Books…";
  let book=null;
  let source="";
  try{
    const googleResponse=await fetch("https://www.googleapis.com/books/v1/volumes?q=isbn:"+encodeURIComponent(isbn)+"&maxResults=5");
    if(googleResponse.ok){
      const googleData=await googleResponse.json();
      const match=(googleData.items||[]).find(function(entry){
        const ids=(entry.volumeInfo&&entry.volumeInfo.industryIdentifiers)||[];
        return ids.some(function(id){return String(id.identifier||"").replace(/[-\s]/g,"").toUpperCase()===isbn;});
      })||(googleData.items||[])[0];
      if(match&&match.volumeInfo){book=match.volumeInfo;source="Google Books";}
    }
  }catch(error){}
  if(!book){
    status.textContent="Google Books gaf geen resultaat. Open Library proberen…";
    try{
      const response=await fetch("https://openlibrary.org/api/books?bibkeys=ISBN:"+encodeURIComponent(isbn)+"&format=json&jscmd=data");
      if(response.ok){
        const data=await response.json();
        const openBook=data["ISBN:"+isbn];
        if(openBook){
          book={
            title:openBook.title,
            authors:(openBook.authors||[]).map(function(a){return a.name;}),
            publisher:(openBook.publishers||[]).map(function(p){return p.name;}).join(", "),
            description:""
          };
          source="Open Library";
        }
      }
    }catch(error){}
  }
  if(!book){
    status.textContent="Geen boekgegevens gevonden bij Google Books of Open Library. Controleer het ISBN of vul de gegevens handmatig in.";
    return;
  }
  if(book.title)form.elements.name.value=book.title;
  if(!form.elements.category.value)form.elements.category.value=(book.categories&&book.categories[0])||"Boek";
  if(book.authors&&book.authors.length)form.elements.author.value=Array.isArray(book.authors)?book.authors.join(", "):book.authors;
  if(book.publisher&&!form.elements.description.value)form.elements.description.value="Uitgever: "+book.publisher;
  if(book.description&&!form.elements.description.value)form.elements.description.value=String(book.description).replace(/<[^>]*>/g," ").slice(0,2000);
  form.elements.isbn.value=isbn;
  status.textContent="Boekgegevens gevonden via "+source+". Controleer titel, schrijver en uitgever.";
}

A.add=function(){openItemEditor(null);};
A.detail=function(id){openItemDetails(id);};
A["detail-close"]=function(){closeSheet();};
A.edit=function(id){const i=items.find(function(x){return x.id===id;});if(i)openItemEditor(i);};
A.move=function(id){openMoveEditor(id);};
A.manuals=function(id){
  try{if(id)sessionStorage.setItem("thuisinventaris-manual-item",id);}catch(e){}
  location.hash="#handleidingen";
};
A.export=function(){
  const headers=["Naam","Aantal","Locatie","QR-code","Categorie","Merk","Model","Serienummer","Omschrijving","EAN","ISBN","Schrijver","Houdbaar tot","Aantal handleidingen","Geschatte waarde per stuk (EUR)","Geschatte waarde totaal (EUR)"];
  const escapeCell=function(v){let s=String(v===null||v===undefined?"":v);if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  const rows=items.map(function(i){return [
    i.name,i.quantity,i.location,i.qr,i.category,i.brand,i.model,i.serial_number,i.description,i.ean,i.isbn,i.author,i.expiry,manuals.filter(function(m){return m.item_id===i.id;}).length,
    i.estimated_value===null?"":Number(i.estimated_value).toFixed(2),
    i.estimated_value===null?"":(Number(i.estimated_value)*Number(i.quantity||1)).toFixed(2)
  ].map(escapeCell).join(";");});
  const csv="\uFEFF"+headers.map(escapeCell).join(";")+"\r\n"+rows.join("\r\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download="thuisinventaris-"+new Date().toISOString().slice(0,10)+".csv";
  document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},1500);
  toast("Inventaris geëxporteerd als CSV.");
};
A.print=function(){
  const headers=["Voorwerp","Categorie","Aantal","Locatie","Merk / model","Serienummer","Omschrijving","EAN / ISBN","Schrijver","Geschatte waarde"];
  const rows=items.map(function(i){
    const value=i.estimated_value===null?"—":moneyFormat.format(Number(i.estimated_value)*Number(i.quantity||1));
    return "<tr><td>"+E(i.name)+"</td><td>"+E(i.category)+"</td><td>"+E(i.quantity)+"</td><td>"+E(i.location)+"</td><td>"+E([i.brand,i.model].filter(Boolean).join(" / "))+"</td><td>"+E(i.serial_number)+"</td><td>"+E(i.description)+"</td><td>"+E([i.ean,i.isbn].filter(Boolean).join(" / "))+"</td><td>"+E(i.author)+"</td><td>"+E(value)+"</td></tr>";
  }).join("");
  const total=items.reduce(function(sum,i){return sum+(Number(i.estimated_value)||0)*(Number(i.quantity)||1);},0);
  const area=document.createElement("section");area.id="print-area";
  area.innerHTML="<h1>Thuisinventaris</h1><p>Afgedrukt op "+E(new Date().toLocaleDateString("nl-NL"))+"</p><table><thead><tr>"+headers.map(function(h){return "<th>"+E(h)+"</th>";}).join("")+"</tr></thead><tbody>"+rows+"</tbody></table><p class='print-total'>Totale geschatte waarde: "+E(moneyFormat.format(total))+"</p>";
  document.body.appendChild(area);document.body.classList.add("print-mode");
  const cleanup=function(){document.body.classList.remove("print-mode");area.remove();window.removeEventListener("afterprint",cleanup);};
  window.addEventListener("afterprint",cleanup);
  window.print();
  setTimeout(cleanup,120000);
};

V.handleidingen=function(){
  let selectedItem="";
  try{selectedItem=sessionStorage.getItem("thuisinventaris-manual-item")||"";sessionStorage.removeItem("thuisinventaris-manual-item");}catch(e){}
  const options=items.map(function(i){return '<option value="'+E(i.id)+'" '+(i.id===selectedItem?'selected':'')+'>'+E(i.name)+' · '+E(i.location)+'</option>';}).join("");
  const cards=manuals.map(function(m){
    const item=items.find(function(i){return i.id===m.item_id;});
    return '<article class="card manual-card"><div><strong>'+E(m.title)+'</strong><small><span>'+E(item?item.name:"Voorwerp")+'</span><span>'+E(m.file_name)+'</span><span>'+E((m.file_size/1024/1024).toFixed(1).replace('.',','))+' MB</span></small></div><div class="manual-card-actions"><button class="tx" data-a="openManual" data-id="'+E(m.id)+'">Openen</button><button class="tx red" data-a="deleteManual" data-id="'+E(m.id)+'">Verwijderen</button></div></article>';
  }).join("");
  return '<div class="top"><h1>Handleidingen</h1><p>Bewaar apparaat-handleidingen bij het bijbehorende voorwerp.</p></div>'+
    '<form id="manual-upload" class="card manual-upload"><label>Bij welk voorwerp hoort de handleiding?<select name="item_id" required><option value="">Kies een voorwerp</option>'+options+'</select></label>'+
    '<label>Titel (optioneel)<input name="title" maxlength="120" placeholder="Bijvoorbeeld gebruikershandleiding wasmachine"></label>'+
    '<label>Bestand<input name="file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" required></label>'+
    '<p class="manual-help">PDF, afbeelding of Word-document van maximaal 20 MB. Bestanden zijn alleen zichtbaar voor leden van je huishouden.</p>'+
    '<button class="b1" '+(items.length?"":"disabled")+'>Handleiding opslaan</button></form>'+
    '<h2>Opgeslagen handleidingen</h2><div class="manual-list">'+(cards||'<div class="empty">Er zijn nog geen handleidingen opgeslagen.</div>')+'</div>';
};

A.openManual=async function(id){
  const tab=window.open("about:blank","_blank");
  if(tab)tab.opener=null;
  const result=await dbManualUrl(id);
  if(result.error||!result.url){if(tab)tab.close();oops(result.error||new Error("Geen downloadlink ontvangen."),"Handleiding openen lukt niet.");return;}
  if(tab)tab.location.href=result.url;
  else location.href=result.url;
};
A.deleteManual=function(id){
  if(!confirm("Weet je zeker dat je deze handleiding wilt verwijderen?"))return;
  dbDeleteManual(id).then(function(error){if(error) return oops(error,"Handleiding verwijderen lukt niet.");render();toast("Handleiding verwijderd.");});
};

document.addEventListener("click",async function(e){
  const useEstimate=e.target.closest("[data-use-live-estimate]");
  if(useEstimate){
    const form=useEstimate.closest("#item-editor");
    const amount=Number(useEstimate.dataset.value);
    if(form&&Number.isFinite(amount)&&amount>0){
      form.elements.estimated_value.value=amount.toFixed(2).replace('.',',');
      const result=form.querySelector("#price-estimate-results");
      if(result){
        const note=document.createElement("p");
        note.className="price-estimate-applied";
        note.textContent="Waarde ingevuld. Sla het voorwerp op om deze waarde te bewaren.";
        result.appendChild(note);
      }
    }
    return;
  }

  const estimateButton=e.target.closest("[data-estimate-price]");
  if(estimateButton){
    const form=estimateButton.closest("#item-editor");
    if(!form)return;
    estimateButton.disabled=true;
    estimateButton.textContent="Prijsgegevens ophalen…";
    try{
      await estimateItemValue(form);
    }finally{
      estimateButton.disabled=false;
      estimateButton.textContent="Prijs via databronnen zoeken";
    }
    return;
  }

  const lookup=e.target.closest("[data-lookup]");
  if(lookup){
    const form=lookup.closest("#item-editor");
    if(!form)return;
    lookup.disabled=true;
    if(lookup.dataset.lookup==="ean")await lookupEan(form);
    else await lookupIsbn(form);
    lookup.disabled=false;
  }
});

document.addEventListener("submit",async function(e){
  const form=e.target;
  if(form.id==="item-editor"){
    e.preventDefault();
    const data=new FormData(form);
    const d={};
    ["name","location","expiry","description","category","brand","model","serial_number","ean","isbn","author"].forEach(function(k){d[k]=String(data.get(k)||"").trim();});
    const rawEstimatedValue=String(data.get("estimated_value")||"").trim();
    const parsedEstimatedValue=parseEuroAmount(rawEstimatedValue);
    d.estimated_value=rawEstimatedValue===""? "": parsedEstimatedValue;
    d.quantity=Math.min(9999,Math.max(1,Math.floor(Number(data.get("quantity"))||1)));
    d.name=d.name.slice(0,120);
    if(!d.name){toast("Vul een naam in.");return;}
    if(d.estimated_value!==""&&!Number.isFinite(d.estimated_value)){toast("Vul een geldige waarde in, bijvoorbeeld 12,50.");return;}
    const id=form.dataset.itemId;
    const error=id?await dbUpdateItem(id,d):await dbAddItem(d);
    if(error){oops(error,"Opslaan lukt niet. Controleer of de database-uitbreiding is uitgevoerd.");return;}
    closeSheet();render();toast(id?"Voorwerp bijgewerkt.":"Voorwerp toegevoegd.");
  }
  if(form.id==="move-editor"){
    e.preventDefault();
    const id=form.dataset.itemId;
    const locationName=new FormData(form).get("location");
    const item=items.find(function(i){return i.id===id;});
    if(!item||!locId[locationName])return;
    const result=await sb.from("items").update({location_id:locId[locationName]}).eq("id",id).eq("household_id",hh);
    if(result.error){oops(result.error,"Verplaatsen lukt niet.");return;}
    item.location=locationName;item.location_id=locId[locationName];
    closeSheet();render();toast("Voorwerp verplaatst.");
  }
  if(form.id==="manual-upload"){
    e.preventDefault();
    const data=new FormData(form);
    const file=data.get("file");
    const button=form.querySelector("button[type=submit],button:not([type])");
    if(button){button.disabled=true;button.textContent="Uploaden…";}
    const error=await dbAddManual(file,data.get("item_id"),String(data.get("title")||"").trim());
    if(button){button.disabled=false;button.textContent="Handleiding opslaan";}
    if(error){oops(error,"Handleiding opslaan lukt niet.");return;}
    render();toast("Handleiding opgeslagen.");
  }
});


const originalDeleteItem=A.del;
A.del=function(id){
  const attached=manuals.filter(function(m){return m.item_id===id;});
  if(!attached.length){originalDeleteItem(id);return;}
  const item=items.find(function(i){return i.id===id;});
  if(!confirm("Bij dit voorwerp horen "+attached.length+" handleiding(en). Als je het voorwerp verwijdert, worden deze bestanden ook verwijderd. Doorgaan?"))return;
  (async function(){
    for(const manual of attached){
      const error=await dbDeleteManual(manual.id);
      if(error){oops(error,"De handleidingen konden niet allemaal worden verwijderd. Het voorwerp is behouden.");return;}
    }
    const error=await dbDelItem(id);
    if(error){oops(error);return;}
    render();toast("Voorwerp en bijbehorende handleidingen verwijderd.");
  })();
};
