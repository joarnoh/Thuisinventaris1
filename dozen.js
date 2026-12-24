/* Dozen: een QR-code om op een doos te plakken, met de inhoud en extra informatie in de app. */
const boxByCode=function(code){return boxes.find(function(b){return b.code===code;});};
const boxOf=function(itemId){return boxes.find(function(b){return b.id===boxItems[itemId];});};
const boxContents=function(b){return items.filter(function(i){return boxItems[i.id]===b.id;});};
const boxLocation=function(b){return locs.find(function(l){return locId[l]===b.location_id;})||"";};

/* De QR-code bevat een link, zodat ook de gewone camera van een telefoon de doos opent. Alleen familieleden zien de inhoud. */
const boxLink=function(b){return location.origin+location.pathname+"#doos/"+b.code;};
function boxCodeFrom(raw){
  const m=/(?:^|#doos\/)(BOX-[0-9A-F]{8})$/i.exec(String(raw||"").trim());
  return m?m[1].toUpperCase():"";
}
function qrFor(text){const qr=qrcode(0,"M");qr.addData(text);qr.make();return qr;}
/* Vier modules witruimte rondom: dat schrijft de QR-norm voor. */
function qrSvg(text){
  const qr=qrFor(text),n=qr.getModuleCount();
  let d="";
  for(let y=0;y<n;y+=1)for(let x=0;x<n;x+=1)if(qr.isDark(y,x))d+="M"+(x+4)+" "+(y+4)+"h1v1h-1z";
  return '<svg class="qr" viewBox="0 0 '+(n+8)+' '+(n+8)+'" role="img" aria-label="QR-code van deze doos" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h'+(n+8)+'v'+(n+8)+'H0z"/><path fill="#000" d="'+d+'"/></svg>';
}

/* Deel van de pagina Locaties */
function boxesSection(){
  if(boxState==="missing")return '<h2 class="s">Dozen</h2><p class="muted">Dozen zijn nog niet ingeschakeld. De beheerder van deze app moet eerst het bestand 20261225_boxes_and_chat.sql uitvoeren in Supabase.</p>';
  if(boxState==="error")return '<h2 class="s">Dozen</h2><p class="muted">Dozen laden lukt niet. Ververs de pagina om het opnieuw te proberen.</p>';
  return '<div class="section-head"><h2 class="s">Dozen</h2><button class="b2" data-a="boxedit">Nieuwe doos</button></div>'+
    '<p class="muted">Plak een QR-code op een doos en zie met één scan wat erin zit.</p><div class="lg box-list">'+(boxes.map(function(b){
      const n=boxContents(b).length;
      return '<a class="loc" href="#doos/'+E(b.code)+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg><div><strong translate="no">'+E(b.name)+'</strong><small><span translate="no">'+E(boxLocation(b))+'</span> <span>'+n+(n===1?' voorwerp':' voorwerpen')+'</span></small></div></a>';
    }).join("")||'<div class="empty small"><strong>Nog geen dozen</strong>Handig bij een verhuizing of voor op zolder.</div>')+'</div>';
}

V.doos=function(){
  const b=boxByCode(boxCodeFrom(location.hash));
  if(!b)return '<div class="top"><h1>Doos niet gevonden</h1><p>'+(boxState==="ok"?'Deze doos bestaat niet meer of hoort bij een andere familie.':'Dozen laden lukt niet. Ververs de pagina om het opnieuw te proberen.')+'</p></div>';
  if(typeof qrcode==="undefined"){
    loadScript("qrcode.js").then(render,function(error){oops(error,"Deze pagina kon niet laden. Controleer je internetverbinding.");});
    return '<div class="loading" role="status"><p>Laden…</p><i></i><i></i><i></i></div>';
  }
  const inside=boxContents(b),id='data-id="'+E(b.id)+'"';
  return '<div class="top pg"><div><h1 translate="no">'+E(b.name)+'</h1><p translate="no">'+E(boxLocation(b))+'</p></div><button class="b1" data-a="boxedit" '+id+'>Doos bewerken</button></div>'+
    '<div class="box-page"><section class="card box-label">'+qrSvg(boxLink(b))+'<span class="plate" translate="no">'+E(b.code)+'</span>'+
    '<label class="check"><input type="checkbox" id="label-contents" checked><span>Inhoud op het etiket zetten</span></label>'+
    '<button class="b2 full" data-a="boxprint" '+id+'>Etiket afdrukken</button><button class="b2 full" data-a="boxpng" '+id+'>QR-code opslaan</button></section>'+
    '<section><h2>Inhoud</h2>'+(inside.length?'<div class="items box-items">'+inside.map(function(i){
      return '<div class="it"><div class="it-main" data-a="detail" data-id="'+E(i.id)+'"><button class="it-name" data-a="detail" data-id="'+E(i.id)+'" translate="no">'+E(i.name)+'</button>'+(Number(i.quantity)>1?'<p class="it-meta">'+E(pieces(i.quantity))+'</p>':'')+'</div></div>';
    }).join("")+'</div>':'<p class="muted">Deze doos is nog leeg. Kies Doos bewerken om voorwerpen toe te voegen.</p>')+
    (b.notes?'<h2 class="s">Overige informatie</h2><p class="box-notes" translate="no">'+E(b.notes)+'</p>':'')+
    '<p class="back"><button class="tx red" data-a="boxdel" '+id+'>Doos verwijderen</button></p></section></div>';
};

A.boxedit=function(id){
  if(!locs.length){toast("Maak eerst een locatie aan.");return;}
  const b=boxes.find(function(x){return x.id===id;})||{};
  const rows=items.slice().sort(function(x,y){return (boxItems[y.id]===b.id&&!!b.id)-(boxItems[x.id]===b.id&&!!b.id)||x.name.localeCompare(y.name);}).map(function(i){
    const other=boxOf(i.id),here=!!b.id&&boxItems[i.id]===b.id;
    return '<label class="check"><input type="checkbox" name="items" value="'+E(i.id)+'"'+(here?' checked':'')+'><span><span translate="no">'+E(i.name)+'</span><small>'+(other&&!here?E("Zit nu in "+other.name):'<span translate="no">'+E(i.location)+'</span>')+'</small></span></label>';
  }).join("");
  $("#shw").innerHTML='<form id="box-editor" class="card sheet feature-sheet" data-id="'+E(b.id||"")+'"><h3>'+(b.id?'Doos bewerken':'Nieuwe doos')+'</h3><p>De spullen die je aanvinkt, krijgen de locatie van de doos.</p>'+
    '<div class="feature-grid"><label>Naam van de doos<input name="name" maxlength="80" required value="'+E(b.name||"")+'" placeholder="Bijvoorbeeld Kerstversiering"></label>'+
    '<label>Locatie<select name="location">'+locs.map(function(l){return '<option value="'+E(l)+'" translate="no"'+(locId[l]===b.location_id?' selected':'')+'>'+E(l)+'</option>';}).join("")+'</select></label>'+
    '<label class="wide">Overige informatie<textarea name="notes" maxlength="1000" placeholder="Bijvoorbeeld breekbaar, of van wie de spullen zijn">'+E(b.notes||"")+'</textarea></label></div>'+
    '<fieldset class="picker"><legend>Wat zit erin?</legend>'+(items.length?'<input type="search" class="search" data-pick-filter aria-label="Zoek in je spullen" placeholder="Zoek in je spullen"><div class="pick-list">'+rows+'</div>':'<p class="muted">Er staan nog geen voorwerpen in je inventaris.</p>')+'</fieldset>'+
    '<div class="feature-actions"><button type="button" class="b2" data-a="detail-close">Annuleren</button><button class="b1">Doos opslaan</button></div></form>';
  $("#shw").classList.add("on");
  $("#box-editor [name=name]").focus();
};
A.boxdel=function(id){
  const b=boxes.find(function(x){return x.id===id;});
  if(!b)return;
  sheet("Doos verwijderen?","De spullen uit "+E(b.name)+" blijven in je inventaris. De QR-code op de doos werkt daarna niet meer.",[],"Verwijderen",function(){
    dbDelBox(id).then(function(error){
      if(error)return oops(error);
      location.hash="#locaties";render();toast("Doos verwijderd.");
    });
  });
};
A.boxprint=function(id){
  const b=boxes.find(function(x){return x.id===id;});
  if(!b)return;
  const inside=boxContents(b),full=$("#label-contents").checked;
  printPage('<div class="label" translate="no"><div class="label-head">'+qrSvg(boxLink(b))+'<div><h1>'+E(b.name)+'</h1><p>'+E(boxLocation(b))+'</p><p>'+E(b.code)+'</p></div></div>'+
    (full?(b.notes?'<p class="label-notes">'+E(b.notes)+'</p>':'')+(inside.length?'<ul>'+inside.map(function(i){return '<li>'+E((Number(i.quantity)>1?i.quantity+" × ":"")+i.name)+'</li>';}).join("")+'</ul>':''):'')+'</div>');
};
A.boxpng=function(id){
  const b=boxes.find(function(x){return x.id===id;});
  if(!b)return;
  const qr=qrFor(boxLink(b)),n=qr.getModuleCount(),scale=Math.floor(960/(n+8)),size=scale*(n+8);
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d");
  canvas.width=size;canvas.height=size+170;
  ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle="#000";
  for(let y=0;y<n;y+=1)for(let x=0;x<n;x+=1)if(qr.isDark(y,x))ctx.fillRect((x+4)*scale,(y+4)*scale,scale,scale);
  const font='-apple-system, "Segoe UI", Roboto, Arial, sans-serif';
  const line=function(text,y,px,weight){
    ctx.textAlign="center";
    do ctx.font=weight+" "+px+"px "+font;while(ctx.measureText(text).width>size-60&&(px-=2)>18);
    let shown=text;
    while(ctx.measureText(shown).width>size-60)shown=shown.slice(0,-2)+"…";
    ctx.fillText(shown,size/2,y);
  };
  line(b.name,size+40,56,"700");line(boxLocation(b),size+92,34,"400");line(b.code,size+138,28,"400");
  canvas.toBlob(function(blob){
    if(!blob){toast("Er ging iets mis. Probeer het opnieuw.");return;}
    saveFile(blob,"doos-"+(b.name.normalize("NFKD").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()||"qr")+"-"+b.code+".png");
    toast("QR-code opgeslagen als afbeelding.");
  },"image/png");
};
function saveFile(blob,name){
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(function(){URL.revokeObjectURL(url);},1500);
}

document.addEventListener("input",function(e){
  if(!e.target.matches("[data-pick-filter]"))return;
  const term=e.target.value.trim().toLowerCase();
  document.querySelectorAll(".pick-list .check").forEach(function(l){l.hidden=!l.textContent.toLowerCase().includes(term);});
});
/* Enter in het zoekveld hoort te zoeken, niet de doos op te slaan. */
document.addEventListener("keydown",function(e){if(e.key==="Enter"&&e.target.matches("[data-pick-filter]"))e.preventDefault();});
document.addEventListener("submit",async function(e){
  const form=e.target;
  if(form.id!=="box-editor")return;
  e.preventDefault();
  const data=new FormData(form),name=String(data.get("name")).trim(),button=form.querySelector(".b1");
  if(!name){toast("Vul een naam in.");return;}
  button.disabled=true;
  const r=await dbSaveBox(form.dataset.id||null,{name:name,location:data.get("location"),notes:String(data.get("notes")).trim(),items:data.getAll("items")});
  button.disabled=false;
  if(r.error){oops(r.error,dbMsg(r.error)||"Doos opslaan lukt niet. Probeer het opnieuw.");return;}
  closeSheet();
  const b=boxes.find(function(x){return x.id===r.id;});
  if(b)location.hash="#doos/"+b.code;
  render();toast("Doos opgeslagen.");
});
