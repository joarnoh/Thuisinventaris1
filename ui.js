/* Venster (sheet), melding en de lijst met spullen */
function sheet(title,text,fields,ok,fn,extraHTML=""){
  const dangerAction = ["Uitloggen", "Definitief verwijderen", "Verwijderen", "Familie verlaten", "Intrekken"].includes(ok);
  $("#shw").innerHTML=`<form class="card sheet"><h3>${title}</h3><p>${text}</p>${fields.map(f=>`<label>${f.l}${f.o?`<select name="${f.n}">${f.o.map(o=>`<option ${o===f.v?"selected":""}>${E(o)}</option>`).join("")}</select>`:`<input name="${f.n}" type="${f.t||"text"}" value="${E(f.v||"")}" ${f.r?"required":""} ${f.t==="number"?'min="1"':""}>`}</label>`).join("")}${extraHTML}<div class="bt"><button type="button" class="b2" id="x">Annuleren</button><button class="b1${dangerAction ? " danger-action" : ""}">${ok}</button></div></form>`;
  $("#shw").classList.add("on");
  const f=$("#shw form");f.querySelector("input,select,.b1").focus();
  $("#x").onclick=closeSheet;
  f.onsubmit=e=>{e.preventDefault();if(fn(Object.fromEntries(new FormData(f)))!==false)closeSheet()};
}
function closeSheet(){$("#shw").classList.remove("on");if(!user&&!busy&&typeof render==="function")render()}
$("#shw").onclick=e=>{if(e.target.id==="shw")closeSheet()};
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeSheet()});

function expiry(i){if(!i.expiry)return"";const d=Math.ceil((new Date(i.expiry)-new Date())/864e5);return d>90?"":`<em>${d<0?"Verlopen":"Vervalt over "+d+" dagen"}</em>`}
function list(){
  const t=q.toLowerCase(),r=items.filter(i=>(i.name+" "+i.location).toLowerCase().includes(t)).reverse();
  if(!r.length)return`<div class="card empty"><strong>${items.length?"Niets gevonden":"Nog niets opgeslagen"}</strong>${items.length?"Probeer een andere zoekterm.":"Voeg je eerste voorwerp toe om het hier te zien."}</div>`;
  return`<div class="card">${r.map(i=>`<div class="it"><div><strong>${E(i.name)}</strong><small>${E(i.location)} · ${i.quantity} stuks · ${E(i.qr)}</small>${i.loanedTo?`<em>Uitgeleend aan ${E(i.loanedTo)}</em>`:""}${expiry(i)}</div><div class="acts"><button class="tx" data-a="loan" data-id="${i.id}">${i.loanedTo?"Retour":"Uitlenen"}</button><button class="tx red" data-a="del" data-id="${i.id}">Verwijderen</button></div></div>`).join("")}</div>`}


const V={};
