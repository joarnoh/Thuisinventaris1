/* Prullenbak: verwijderde voorwerpen blijven 30 dagen bewaard, met foto's, bonnen en handleidingen. */
V.prullenbak=function(){
  if(!extras)return needsSetup("Prullenbak");
  const covers=photoCovers(),anyPhoto=trash.some(function(i){return covers.has(i.id);});
  const rows=trash.slice().sort(function(a,b){return a.deleted_at<b.deleted_at?1:-1;}).map(function(i){
    const left=Math.max(0,TRASH_DAYS-Math.floor((Date.now()-Date.parse(i.deleted_at))/864e5)),id='data-id="'+E(i.id)+'"';
    return '<div class="it trash-row"><div class="it-main'+(anyPhoto?' with-photo':'')+'">'+(anyPhoto?photoCover(covers.get(i.id)):'')+'<strong class="it-name" translate="no">'+E(i.name)+'</strong><p class="it-meta"><span translate="no">'+E(i.location)+'</span><span>'+(left===1?"Nog 1 dag":"Nog "+left+" dagen")+'</span></p></div>'+
      '<div class="trash-actions"><button class="tx" data-a="restore" '+id+'>Terugzetten</button><button class="tx red" data-a="purge" '+id+'>Definitief verwijderen</button></div></div>';
  }).join("");
  return '<p class="crumb"><a class="tx" href="#spullen">Terug naar spullen</a></p><div class="top"><h1>Prullenbak</h1><p>Na 30 dagen verdwijnen voorwerpen hier vanzelf, met hun foto\'s en bestanden.</p></div>'+
    (rows?'<div class="items">'+rows+'</div><p class="back"><button class="tx red" data-a="emptytrash">Prullenbak legen</button></p>':'<div class="empty"><strong>De prullenbak is leeg</strong>Verwijder je een voorwerp, dan kun je het hier terugzetten.</div>');
};
A.restore=function(id){
  dbRestoreItem(id).then(function(error){if(error){render();return oops(error,"Terugzetten lukt niet. Ververs de pagina en probeer het opnieuw.");}render();toast("Voorwerp teruggezet.");});
};
A.purge=function(id){
  const i=trash.find(function(x){return x.id===id;});
  if(!i)return;
  sheet("Definitief verwijderen?",E(i.name)+" en de bijbehorende bestanden zijn daarna niet meer terug te halen.",[],"Definitief verwijderen",function(){
    dbPurgeItem(id).then(function(error){if(error)return oops(error,dbMsg(error));render();toast("Voorwerp definitief verwijderd.");});
  });
};
A.emptytrash=function(){
  sheet("Prullenbak legen?","Alle voorwerpen in de prullenbak en hun bestanden zijn daarna niet meer terug te halen.",[],"Prullenbak legen",function(){
    (async function(){
      for(const i of trash.slice()){const error=await dbPurgeItem(i.id);if(error){render();return oops(error,dbMsg(error));}}
      render();toast("De prullenbak is leeg.");
    })().catch(function(error){oops(error);});
  });
};
