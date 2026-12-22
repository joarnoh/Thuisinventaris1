/* Foto's en aankoopbonnen bij een voorwerp. Ze staan in dezelfde privé-opslag als de handleidingen. */
const MAX_PHOTOS=10;
const FILE_ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>';
const okThumb=function(m){return m&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(m.thumb||"")?m.thumb:"";};
/* Opgehaalde foto's blijven in het geheugen tot je uitlogt, zodat ze maar één keer worden gedownload. */
let photoUrls={};
function forgetPhotos(){Object.values(photoUrls).forEach(function(u){URL.revokeObjectURL(u);});photoUrls={};}

/* Tekent een foto opnieuw op maat. Dat scheelt opslag en haalt ook de verborgen gegevens weg, zoals de plek waar hij is gemaakt. */
async function preparePhoto(file,size){
  const url=URL.createObjectURL(file),img=new Image();
  try{
    img.src=url;
    await img.decode();
    const draw=function(w,h,sx,sy,sw,sh){
      const c=document.createElement("canvas"),x=c.getContext("2d");
      c.width=w;c.height=h;x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(img,sx,sy,sw,sh,0,0,w,h);
      return c;
    };
    const w=img.naturalWidth,h=img.naturalHeight,s=Math.min(1,size/Math.max(w,h)),side=Math.min(w,h);
    const blob=await new Promise(function(ok){draw(Math.max(1,Math.round(w*s)),Math.max(1,Math.round(h*s)),0,0,w,h).toBlob(ok,"image/jpeg",.82);});
    if(!blob)throw new Error("Afbeelding omzetten mislukt.");
    return {blob:blob,thumb:draw(144,144,(w-side)/2,(h-side)/2,side,side).toDataURL("image/jpeg",.7)};
  }finally{URL.revokeObjectURL(url);}
}

/* Slaat bestanden één voor één op. Geeft een tekst terug als er iets misging, anders niets. */
async function saveFiles(itemId,files){
  for(const [file,kind] of files){
    if(kind==="photo"&&filesOf(itemId,"photo").length>=MAX_PHOTOS)return "Je kunt per voorwerp 10 foto's bewaren.";
    let upload=file,thumb=null;
    if(kind==="photo"||file.type!=="application/pdf"){
      try{
        const p=await preparePhoto(file,kind==="photo"?1600:2200);
        thumb=p.thumb;
        upload=new File([p.blob],(file.name.replace(/\.[^.]*$/,"")||"foto").slice(0,100)+".jpg",{type:"image/jpeg"});
      }catch(error){
        console.warn("Afbeelding niet leesbaar:",error);
        return kind==="photo"?"Deze foto kan niet worden gelezen. Kies een JPG- of PNG-bestand.":"Dit bestand kan niet worden gelezen. Kies een foto of een pdf.";
      }
    }
    let error;
    try{error=await dbAddManual(upload,itemId,file.name,kind,thumb);}catch(e){error=e;}
    if(error){console.error(error);return file.size>20*1024*1024?"Het bestand mag maximaal 20 MB zijn.":kind==="photo"?"De foto kon niet worden opgeslagen.":"De bon kon niet worden opgeslagen.";}
  }
  return "";
}

async function photoUrl(m){
  if(photoUrls[m.id])return photoUrls[m.id];
  const r=await sb.storage.from("manuals").download(m.storage_path);
  if(r.error)throw r.error;
  return photoUrls[m.id]=URL.createObjectURL(r.data);
}

/* Lijst: per voorwerp de eerste foto. Eén keer door alle bestanden lopen is genoeg. */
function photoCovers(){
  const covers=new Map();
  manuals.forEach(function(m){if(m.kind==="photo")covers.set(m.item_id,m);});
  return covers;
}
const photoCover=function(m){
  const src=okThumb(m);
  return src?'<img class="it-photo" src="'+src+'" alt="" width="48" height="48">':'<span class="it-photo">'+FILE_ICON+'</span>';
};

/* Detailvenster */
const pickButton=function(i,kind,label){
  return '<label class="b2 file-button"><input type="file" data-add-file="'+kind+'" data-id="'+E(i.id)+'" accept="image/*'+(kind==="photo"?'" multiple':',application/pdf"')+'><span>'+label+'</span></label>';
};
function photoStrip(i){
  if(!extras)return "";
  const photos=photosOf(i.id);
  return '<div class="photo-strip">'+photos.map(function(m,n){
    return '<button type="button" data-a="photo" data-id="'+E(m.id)+'" aria-label="Foto '+(n+1)+' van '+photos.length+' bekijken"><img src="'+okThumb(m)+'" alt="" width="96" height="96"></button>';
  }).join("")+(photos.length<MAX_PHOTOS?pickButton(i,"photo",photos.length?"Foto toevoegen":"Foto's toevoegen"):"")+'</div>';
}
function receiptList(i){
  if(!extras)return "";
  return '<div class="receipts"><h4>Aankoopbon</h4>'+filesOf(i.id,"receipt").map(function(m){
    return '<div class="receipt"><span translate="no">'+E(m.title)+'</span><button type="button" class="tx" data-a="openManual" data-id="'+E(m.id)+'">Openen</button><button type="button" class="tx red" data-a="delfile" data-id="'+E(m.id)+'">Verwijderen</button></div>';
  }).join("")+pickButton(i,"receipt","Bon toevoegen")+'</div>';
}
const warrantyText=function(i){
  if(!i.warranty_until)return "";
  const d=daysUntil(i.warranty_until);
  return t(d<0?"Verlopen op "+dateText(i.warranty_until):"Tot en met "+dateText(i.warranty_until));
};

document.addEventListener("change",async function(e){
  const input=e.target,kind=input.dataset&&input.dataset.addFile;
  if(!kind||!input.files.length)return;
  const id=input.dataset.id,sheetNow=input.closest(".sheet"),label=input.parentElement.querySelector("span");
  const files=Array.from(input.files).map(function(f){return [f,kind];});
  input.disabled=true;label.textContent="Opslaan…";
  const problem=await saveFiles(id,files);
  toast(problem||(kind==="receipt"?"Bon opgeslagen.":files.length===1?"Foto opgeslagen.":"Foto's opgeslagen."));
  refreshList();
  if(sheetNow.isConnected&&$("#shw").classList.contains("on"))openItemDetails(id);
});
/* Alleen de lijst verversen, zodat een open venster blijft staan. */
function refreshList(){const box=$("#list");if(box)box.innerHTML=list();}

A.photo=async function(id){
  const m=manuals.find(function(x){return x.id===id;});
  if(!m)return;
  const all=photosOf(m.item_id),n=all.indexOf(m),item=items.find(function(i){return i.id===m.item_id;});
  const step=function(x,label){return x?'<button type="button" class="b2" data-a="photo" data-id="'+E(x.id)+'">'+label+'</button>':'<button type="button" class="b2" disabled>'+label+'</button>';};
  $("#shw").innerHTML='<div class="card sheet feature-sheet photo-view"><h3 translate="no">'+E(item?item.name:"")+'</h3><p>Foto '+(n+1)+' van '+all.length+'</p>'+
    '<div class="photo-frame"><img id="photo-full" src="'+okThumb(m)+'" alt="Foto '+(n+1)+' van '+all.length+'"></div>'+
    '<div class="detail-actions">'+(all.length>1?step(all[n-1],"Vorige")+step(all[n+1],"Volgende"):'')+
    '<button type="button" class="tx red" data-a="delfile" data-id="'+E(id)+'">Foto verwijderen</button>'+
    '<button type="button" class="b1" data-a="detail" data-id="'+E(m.item_id)+'">Terug</button></div></div>';
  $("#shw").classList.add("on");
  $("#shw .b1").focus({preventScroll:true});
  const img=$("#photo-full");
  try{const url=await photoUrl(m);if(img.isConnected)img.src=url;}
  catch(error){if(img.isConnected)oops(error,"De foto kan niet worden geladen. Probeer het opnieuw.");}
};
A.delfile=async function(id){
  const m=manuals.find(function(x){return x.id===id;});
  if(!m||!confirm(t(m.kind==="photo"?"Deze foto definitief verwijderen?":"Deze bon definitief verwijderen?")))return;
  const error=await dbDeleteManual(id);
  if(error)return oops(error,"Verwijderen lukt niet. Probeer het opnieuw.");
  if(photoUrls[id]){URL.revokeObjectURL(photoUrls[id]);delete photoUrls[id];}
  refreshList();
  openItemDetails(m.item_id);
  toast(m.kind==="photo"?"Foto verwijderd.":"Bon verwijderd.");
};

/* Knoppen 1, 2 en 5 jaar: rekenen vanaf de aankoopdatum, of vanaf vandaag als die leeg is. */
document.addEventListener("click",function(e){
  const b=e.target.closest("[data-warranty]");
  if(!b)return;
  const f=b.closest("form").elements,d=new Date(f.purchase_date.value?f.purchase_date.value+"T12:00Z":Date.now());
  if(isNaN(d))return;
  const day=d.getUTCDate();
  d.setUTCFullYear(d.getUTCFullYear()+Number(b.dataset.warranty));
  /* 29 februari bestaat niet elk jaar. */
  if(d.getUTCDate()!==day)d.setUTCDate(0);
  f.warranty_until.value=d.toISOString().slice(0,10);
});
