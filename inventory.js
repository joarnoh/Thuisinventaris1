/* Uitbreidingen: eigenschappen, EAN/ISBN, handleidingen en export. */
let manuals = [];

list = function(){
  const term=q.toLowerCase();
  const results=items.filter(function(i){
    return [i.name,i.location,i.category,i.brand,i.model,i.ean,i.isbn,i.author].join(" ").toLowerCase().includes(term);
  }).reverse();
  if(!results.length)return '<div class="card empty"><strong>'+(items.length?'Niets gevonden':'Nog niets opgeslagen')+'</strong>'+(items.length?'Probeer een andere zoekterm.':'Voeg je eerste voorwerp toe om het hier te zien.')+'</div>';
  return '<div class="card">'+results.map(function(i){
    const value=i.estimated_value===null||i.estimated_value===undefined?'':'<span class="item-value">'+E(moneyFormat.format(Number(i.estimated_value)))+' per stuk</span>';
    return '<div class="it"><div class="it-main">'+
      '<button class="tx" data-a="detail" data-id="'+E(i.id)+'"><strong>'+E(i.name)+'</strong></button>'+
      '<span class="item-meta">'+E(i.location)+' · '+E(i.quantity)+' stuks · '+E(i.qr)+'</span>'+
      (i.category||i.brand||i.model?'<span class="item-meta">'+E([i.category,i.brand,i.model].filter(Boolean).join(" · "))+'</span>':'')+
      value+(i.loanedTo?'<em>Uitgeleend aan '+E(i.loanedTo)+'</em>':'')+expiry(i)+
      '</div><div class="it-actions">'+
      '<button class="tx" data-a="edit" data-id="'+E(i.id)+'">Bewerken</button>'+
      '<button class="tx" data-a="move" data-id="'+E(i.id)+'">Verplaatsen</button>'+
      '<button class="tx" data-a="loan" data-id="'+E(i.id)+'">'+(i.loanedTo?'Retour':'Uitlenen')+'</button>'+
      '<button class="tx red" data-a="del" data-id="'+E(i.id)+'">Verwijderen</button>'+
      '</div></div>';
  }).join('')+'</div>';
};

const moneyFormat = new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"});
const itemField = function(label,value){
  if(value===null||value===undefined||value==="") return "";
  return '<div class="detail-row"><span>'+E(label)+'</span><span>'+E(value)+'</span></div>';
};
const itemValue = function(value){
  return value===null||value===undefined||value==="" ? "Niet ingevuld" : moneyFormat.format(Number(value));
};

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
    '<div>'+input("estimated_value","Geschatte waarde (€)",i.estimated_value,"number",'min="0" max="999999999" step="0.01')+'</div>'+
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
  const html='<div class="card sheet feature-sheet"><h3>'+E(i.name)+'</h3><p>'+E(i.location)+' · '+E(i.quantity)+' stuks · QR '+E(i.qr)+'</p>'+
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
    const catalogues=["world.openfoodfacts.org","world.openproductsfacts.org"];
    for(const host of catalogues){
      try{
        const response=await fetch("https://"+host+"/api/v2/product/"+encodeURIComponent(ean)+".json?fields=product_name,brands,generic_name,quantity,categories");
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
  const isbn=form.elements.isbn.value.replace(/[-\\s]/g,"").toUpperCase();
  if(!/^(?:\\d{9}[\\dX]|\\d{13})$/.test(isbn)){toast("Vul een geldig ISBN-10 of ISBN-13 in.");return;}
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
        return ids.some(function(id){return String(id.identifier||"").replace(/[-\\s]/g,"").toUpperCase()===isbn;});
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
    return '<article class="card manual-card"><div><strong>'+E(m.title)+'</strong><small>'+E(item?item.name:"Voorwerp")+' · '+E(m.file_name)+' · '+E((m.file_size/1024/1024).toFixed(1))+' MB</small></div><div class="manual-card-actions"><button class="tx" data-a="openManual" data-id="'+E(m.id)+'">Openen</button><button class="tx red" data-a="deleteManual" data-id="'+E(m.id)+'">Verwijderen</button></div></article>';
  }).join("");
  return '<div class="top"><h1>Handleidingen</h1><p>Bewaar apparaat-handleidingen bij het bijbehorende voorwerp.</p></div>'+
    '<form id="manual-upload" class="card manual-upload"><label>Bij welk voorwerp hoort de handleiding?<select name="item_id" required><option value="">Kies een voorwerp</option>'+options+'</select></label>'+
    '<label>Titel (optioneel)<input name="title" maxlength="120" placeholder="Bijvoorbeeld gebruikershandleiding wasmachine"></label>'+
    '<label>Bestand<input name="file" type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" required></label>'+
    '<p class="manual-help">PDF, afbeelding of Word-document · maximaal 20 MB. Bestanden zijn alleen zichtbaar voor leden van je huishouden.</p>'+
    '<button class="b1" '+(items.length?"":"disabled")+'>Handleiding opslaan</button></form>'+
    '<h2>Opgeslagen handleidingen</h2><div class="manual-list">'+(cards||'<div class="card empty">Er zijn nog geen handleidingen opgeslagen.</div>')+'</div>';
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
    ["name","location","expiry","description","category","brand","model","serial_number","ean","isbn","author","estimated_value"].forEach(function(k){d[k]=String(data.get(k)||"").trim();});
    d.quantity=Math.min(9999,Math.max(1,Math.floor(Number(data.get("quantity"))||1)));
    d.name=d.name.slice(0,120);
    if(!d.name){toast("Vul een naam in.");return;}
    if(d.estimated_value!==""&&(!Number.isFinite(Number(d.estimated_value))||Number(d.estimated_value)<0)){toast("Vul een geldige geschatte waarde in.");return;}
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
