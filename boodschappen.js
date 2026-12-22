/* Boodschappenlijst, gedeeld met de familie. */
const shoppingRows=function(){
  const rows=shopping.slice().sort(function(a,b){return a.done-b.done;});
  return (rows.length?'<div class="shop">'+rows.map(function(s){
    return '<div class="shop-row'+(s.done?' done':'')+'"><label class="check"><input type="checkbox" data-shop="'+E(s.id)+'"'+(s.done?' checked':'')+'><span translate="no">'+E(s.name)+'</span></label>'+
      '<button type="button" class="icon" data-a="delshop" data-id="'+E(s.id)+'" aria-label="'+E(s.name)+' van de lijst halen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>';
  }).join("")+'</div>':'<div class="empty"><strong>De lijst is leeg</strong>Typ hierboven wat je nodig hebt. Bij Spullen zet je een voorwerp op de lijst via het menu met de drie puntjes.</div>')+
  (rows.some(function(s){return s.done;})?'<button class="tx" data-a="clearshop">Afgevinkte wissen</button>':'');
};
V.boodschappen=function(){
  if(!extras)return backLink("#spullen","Terug naar spullen")+needsSetup("Boodschappen");
  return '<div class="narrow"><div class="top"><h1>Boodschappen</h1><p>Eén lijst voor je hele familie.</p></div>'+
    '<form id="shop-form"><input name="name" maxlength="120" autocomplete="off" enterkeyhint="done" aria-label="Wat heb je nodig?" placeholder="Wat heb je nodig?"><button class="b1">Toevoegen</button></form>'+
    '<div id="shop-list">'+shoppingRows()+'</div></div>';
};
function drawShopping(){
  const box=$("#shop-list");
  if(!box)return;
  const id=box.contains(document.activeElement)&&document.activeElement.dataset.shop,html=shoppingRows();
  box.innerHTML=html;
  const again=id&&box.querySelector('[data-shop="'+id+'"]');
  if(again)again.focus({preventScroll:true});
}
/* Staat het al op de lijst, dan niet nog een keer; een afgevinkte regel komt terug. */
async function addShopping(name){
  const same=shopping.find(function(s){return s.name.toLowerCase()===name.toLowerCase();});
  if(same&&!same.done){toast("Dit staat al op de boodschappenlijst.");return true;}
  const error=same?await dbCheckShopping(same.id,false):await dbAddShopping(name);
  if(error)return oops(error);
  toast("Op de boodschappenlijst gezet.");
  drawShopping();
  return true;
}
A.toshopping=function(id){const i=items.find(function(x){return x.id===id;});if(i)addShopping(i.name);};
A.delshop=function(id){dbDelShopping([id]).then(function(error){if(error)oops(error);drawShopping();});};
A.clearshop=function(){
  dbDelShopping(shopping.filter(function(s){return s.done;}).map(function(s){return s.id;})).then(function(error){if(error)oops(error);drawShopping();});
};
document.addEventListener("submit",async function(e){
  const form=e.target;
  if(form.id!=="shop-form")return;
  e.preventDefault();
  const name=form.elements.name.value.trim(),button=form.querySelector("button");
  if(!name||button.disabled)return;
  button.disabled=true;
  const saved=await addShopping(name);
  button.disabled=false;
  if(saved&&form.elements.name.value.trim()===name)form.elements.name.value="";
  form.elements.name.focus();
});
document.addEventListener("change",async function(e){
  const id=e.target.dataset&&e.target.dataset.shop;
  if(!id)return;
  const error=await dbCheckShopping(id,e.target.checked);
  if(error)oops(error);
  drawShopping();
});
/* Een familielid kan de lijst tegelijk aanpassen: ververs hem zolang hij in beeld is. */
async function refreshShopping(){
  if(location.hash!=="#boodschappen"||!hh||!extras||document.hidden||busy)return;
  const before=JSON.stringify(shopping);
  if(!await loadShopping()&&before!==JSON.stringify(shopping))drawShopping();
}
addEventListener("hashchange",refreshShopping);
document.addEventListener("visibilitychange",refreshShopping);
setInterval(refreshShopping,10000);
