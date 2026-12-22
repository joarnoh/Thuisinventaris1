/* Productgegevens (EAN) en boeken (ISBN, titel, schrijver) opzoeken in openbare catalogi. */
async function fetchJson(url){
  const response=await fetch(url,{headers:{Accept:"application/json"},signal:AbortSignal.timeout(10000)});
  if(!response.ok&&response.status!==404)throw new Error("HTTP "+response.status+" van "+new URL(url).host);
  return response.json();
}

/* Controlecijfer van EAN-8, UPC-A, EAN-13 en GTIN-14: vangt vrijwel elke tikfout af. */
function validGtin(code){
  if(!/^(?:\d{8}|\d{12,14})$/.test(code))return false;
  const sum=code.slice(0,-1).split("").reverse().reduce(function(n,c,i){return n+Number(c)*(i%2?1:3);},0);
  return (10-sum%10)%10===Number(code.slice(-1));
}
function validIsbn(code){
  if(/^97[89]\d{10}$/.test(code))return validGtin(code);
  if(!/^\d{9}[\dX]$/.test(code))return false;
  return code.split("").reduce(function(n,c,i){return n+(c==="X"?10:Number(c))*(10-i);},0)%11===0;
}
const cleanCode=function(v){return String(v||"").replace(/[-\s]/g,"").toUpperCase();};
const isbn13=function(v){const c=cleanCode(v);return c.length===10?estimateIsbn10To13(c):c;};

async function lookupEan(form){
  const ean=cleanCode(form.elements.ean.value);
  const status=form.querySelector("#lookup-status");
  if(!validGtin(ean)){status.textContent="Deze EAN-barcode klopt niet. Controleer de cijfers.";toast("Vul een geldige EAN-barcode in.");return;}
  form.elements.ean.value=ean;
  /* 978/979 is een boek (979-0 is bladmuziek): dan geven de boekencatalogi betere gegevens. */
  if(/^97[89]/.test(ean)&&!/^9790/.test(ean)){form.elements.isbn.value=ean;return lookupIsbn(form);}

  status.textContent="Productgegevens ophalen…";
  const catalogues=[["world.openfoodfacts.org","Open Food Facts"],["world.openproductsfacts.org","Open Products Facts"],["world.openbeautyfacts.org","Open Beauty Facts"],["world.openpetfoodfacts.org","Open Pet Food Facts"]];
  let p=null,source="",answered=false;
  for(const [host,name] of catalogues){
    try{
      const data=await fetchJson("https://"+host+"/api/v2/product/"+ean+".json?product_type=all&cc=nl&lc=nl&fields=product_name,brands,generic_name,quantity,categories");
      answered=true;
      if(data.status===1&&data.product){p=data.product;source=name;break;}
    }catch(error){console.warn("Productcatalogus niet bereikbaar:",error);}
  }
  if(!p){
    status.textContent=answered
      ?"Deze barcode staat niet in de openbare productcatalogi. Vul de eigenschappen handmatig in."
      :"De productcatalogi zijn nu niet bereikbaar. Probeer het later opnieuw of vul de gegevens zelf in.";
    return;
  }
  const fill=function(name,value,max){
    const text=String(value||"").trim().slice(0,max);
    if(text&&!form.elements[name].value)form.elements[name].value=text;
  };
  fill("name",p.product_name||p.generic_name,120);
  fill("category",String(p.categories||"").split(",")[0].replace(/^\s*[a-z]{2}:/,"").replace(/-/g," "),120);
  fill("brand",String(p.brands||"").split(",")[0],120);
  fill("description",[p.generic_name,p.quantity&&t("Inhoud")+": "+p.quantity].filter(Boolean).join("\n"),2000);
  status.dataset.found="1";
  status.textContent="Productgegevens gevonden via "+source+". Controleer de ingevulde gegevens.";
}

/* ===== Boeken ===== */
function googleBook(entry){
  const v=entry.volumeInfo||{};
  const ids=(v.industryIdentifiers||[]).filter(function(x){return /^ISBN/.test(x.type||"");}).map(function(x){return cleanCode(x.identifier);});
  return {
    title:[v.title,v.subtitle].filter(Boolean).join(": "),author:(v.authors||[]).join(", "),publisher:v.publisher||"",
    year:String(v.publishedDate||"").slice(0,4),isbn:ids.find(function(x){return x.length===13;})||ids[0]||"",ids:ids,
    category:(v.categories||[])[0]||"",summary:String(v.description||"").replace(/<[^>]*>/g," "),source:"Google Books"
  };
}
async function googleBooks(query){
  const data=await fetchJson("https://www.googleapis.com/books/v1/volumes?"+new URLSearchParams({q:query,maxResults:"20",printType:"books",country:"NL"}));
  return (data.items||[]).map(googleBook).filter(function(b){return b.title;});
}

async function bookByIsbn(isbn){
  let answered=false;
  try{
    const books=await googleBooks("isbn:"+isbn);
    answered=true;
    /* Alleen een exacte ISBN-overeenkomst; Google geeft soms ook andere boeken terug. */
    const match=books.find(function(b){return b.ids.some(function(id){return isbn13(id)===isbn13(isbn);});});
    if(match)return {book:match};
  }catch(error){console.warn("Google Books niet beschikbaar:",error);}
  try{
    const data=await fetchJson("https://openlibrary.org/api/books?bibkeys=ISBN:"+isbn+"&format=json&jscmd=data");
    answered=true;
    const b=data["ISBN:"+isbn];
    const names=function(list){return (list||[]).map(function(x){return x.name;}).join(", ");};
    if(b&&b.title)return {book:{title:b.title,author:names(b.authors),publisher:names(b.publishers),year:(String(b.publish_date||"").match(/\d{4}/)||[""])[0],isbn:isbn,category:"",summary:"",source:"Open Library"}};
  }catch(error){console.warn("Open Library niet beschikbaar:",error);}
  return {book:null,answered:answered};
}

async function openLibraryBooks(title,author){
  const params=new URLSearchParams({limit:"15",fields:"key,title,author_name,first_publish_year,editions,editions.title,editions.isbn,editions.publisher,editions.publish_date"});
  if(title)params.set("title",title);
  if(author)params.set("author",author);
  const data=await fetchJson("https://openlibrary.org/search.json?"+params);
  return (data.docs||[]).map(function(d){
    const e=(d.editions&&d.editions.docs||[])[0]||{};
    const ids=[].concat(e.isbn||[]).map(cleanCode);
    return {
      title:e.title||d.title||"",author:(d.author_name||[]).join(", "),publisher:[].concat(e.publisher||[])[0]||"",
      year:(String([].concat(e.publish_date||[])[0]||d.first_publish_year||"").match(/\d{4}/)||[""])[0],
      isbn:ids.find(function(x){return x.length===13;})||ids[0]||"",category:"",summary:"",source:"Open Library"
    };
  }).filter(function(b){return b.title;});
}

async function booksByText(title,author){
  const quoted=function(v){return '"'+v.replace(/"/g," ")+'"';};
  const results=await Promise.allSettled([
    googleBooks([title&&"intitle:"+quoted(title),author&&"inauthor:"+quoted(author)].filter(Boolean).join(" ")),
    openLibraryBooks(title,author)
  ]);
  const ok=results.filter(function(r){return r.status==="fulfilled";});
  results.forEach(function(r){if(r.status==="rejected")console.warn("Boekencatalogus niet beschikbaar:",r.reason);});
  const seen=new Set();
  return {answered:ok.length>0,books:ok.flatMap(function(r){return r.value;}).filter(function(b){
    const key=b.isbn?isbn13(b.isbn):[b.title,b.author,b.year].join("|").toLowerCase();
    return !seen.has(key)&&seen.add(key);
  }).slice(0,25)};
}

function bookDraft(b){
  const facts=[b.publisher&&t("Uitgever")+": "+b.publisher,b.year&&t("Jaar")+": "+b.year].filter(Boolean).join("\n");
  return {
    name:b.title.slice(0,120),author:b.author.slice(0,180),isbn:b.isbn,ean:b.isbn.length===13?b.isbn:"",
    category:(b.category||t("Boek")).slice(0,120),description:[facts,b.summary.trim()].filter(Boolean).join("\n\n").slice(0,2000)
  };
}

async function lookupIsbn(form){
  const isbn=cleanCode(form.elements.isbn.value);
  const status=form.querySelector("#lookup-status");
  if(!validIsbn(isbn)){status.textContent="Dit ISBN klopt niet. Controleer de cijfers.";toast("Vul een geldig ISBN-10 of ISBN-13 in.");return;}
  form.elements.isbn.value=isbn;
  status.textContent="Boekgegevens zoeken…";
  const {book,answered}=await bookByIsbn(isbn);
  if(!book){
    status.textContent=answered
      ?"Geen boek met dit ISBN gevonden bij Google Books of Open Library. Vul de gegevens handmatig in."
      :"De boekencatalogi zijn nu niet bereikbaar. Probeer het later opnieuw of vul de gegevens zelf in.";
    return;
  }
  const d=bookDraft(book);
  form.elements.name.value=d.name;
  if(d.author)form.elements.author.value=d.author;
  ["category","description"].forEach(function(k){if(!form.elements[k].value)form.elements[k].value=d[k];});
  status.dataset.found="1";
  status.textContent="Boekgegevens gevonden via "+book.source+". Controleer titel, schrijver en uitgever.";
}

let foundBooks=[];
A.book=function(){
  if(!locs.length){toast("Maak eerst een locatie aan.");closeSheet();location.hash="#locaties";return;}
  foundBooks=[];
  $("#shw").innerHTML='<form id="book-search" class="card sheet feature-sheet"><h3>Boek zoeken</h3><p>Vul in wat je weet. Eén veld is genoeg.</p>'+
    '<div class="feature-grid"><label>Titel<input name="title" maxlength="120"></label><label>Schrijver<input name="author" maxlength="120"></label>'+
    '<label class="wide">ISBN<input name="isbn" maxlength="17" autocomplete="off"></label></div>'+
    '<div class="feature-actions"><button type="button" class="b2" data-a="detail-close">Annuleren</button><button class="b1">Zoeken</button></div>'+
    '<p class="lookup-status" id="book-status" role="status"></p><div class="book-results" id="book-results"></div></form>';
  $("#shw").classList.add("on");
  $("#book-search [name=title]").focus();
};

document.addEventListener("submit",async function(e){
  const form=e.target;
  if(form.id!=="book-search")return;
  e.preventDefault();
  const title=form.elements.title.value.trim(),author=form.elements.author.value.trim(),isbn=cleanCode(form.elements.isbn.value);
  const status=form.querySelector("#book-status"),results=form.querySelector("#book-results"),button=form.querySelector(".b1");
  results.innerHTML="";
  if(!title&&!author&&!isbn){status.textContent="Vul een titel, schrijver of ISBN in.";return;}
  if(isbn&&!validIsbn(isbn)){status.textContent="Dit ISBN klopt niet. Controleer de cijfers.";return;}
  button.disabled=true;
  status.textContent="Boeken zoeken…";
  let answered,books;
  if(isbn){
    const r=await bookByIsbn(isbn);
    answered=!!r.book||r.answered;books=r.book?[r.book]:[];
  }else ({answered,books}=await booksByText(title,author));
  button.disabled=false;
  foundBooks=books;
  status.textContent=books.length
    ?"Kies je boek. Let op het ISBN: van één titel bestaan vaak meer uitgaven."
    :answered?"Niets gevonden. Probeer minder woorden of voeg het boek handmatig toe."
    :"De boekencatalogi zijn nu niet bereikbaar. Probeer het later opnieuw.";
  results.innerHTML=books.map(function(b,n){
    return '<button type="button" data-book="'+n+'" translate="no"><strong>'+E(b.title)+'</strong><small>'+
      E([b.author||t("Schrijver onbekend"),b.publisher,b.year,b.isbn&&"ISBN "+b.isbn,b.source].filter(Boolean).join(" · "))+'</small></button>';
  }).join("");
});
document.addEventListener("click",function(e){
  const b=e.target.closest("[data-book]");
  if(b&&foundBooks[b.dataset.book])openItemEditor(null,bookDraft(foundBooks[b.dataset.book]));
});
