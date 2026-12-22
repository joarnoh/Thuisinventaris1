/* Meldingen op dit apparaat. De serverfunctie push verstuurt ze, sw.js toont ze. */
const pushSupported="serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window;
const onIphone=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
/* push: {chat,reminders} als dit apparaat is aangemeld, anders null. pushKey: null = nog niet gevraagd, "" = niet ingeschakeld. */
let push=null,pushKey=null,pushBusy=false;
function resetPush(){push=null;pushKey=null;pushBusy=false;}

const pushCall=function(body){return sb.functions.invoke("push",{body:body}).catch(function(error){return {error:error};});};
async function currentSub(){
  const reg=pushSupported&&await navigator.serviceWorker.getRegistration();
  return reg?reg.pushManager.getSubscription():null;
}
const savePush=function(sub,chat,reminders){
  const k=sub.toJSON().keys;
  return sb.rpc("save_push_subscription",{p_endpoint:sub.endpoint,p_p256dh:k.p256dh.replace(/=+$/,""),p_auth:k.auth.replace(/=+$/,""),p_lang:lang,p_chat:chat,p_reminders:reminders});
};

/* Na het inloggen: hoort de aanmelding van dit apparaat bij deze gebruiker? */
async function syncPush(){
  if(!pushSupported||!extras||!uid)return;
  const me=uid;
  try{
    const sub=await currentSub();
    if(!sub||Notification.permission!=="granted")return;
    const r=await sb.from("push_subscriptions").select("chat,reminders,lang").eq("endpoint",sub.endpoint).maybeSingle();
    if(uid!==me||r.error||!r.data)return;
    push={chat:r.data.chat,reminders:r.data.reminders};
    if(r.data.lang!==lang)await savePush(sub,push.chat,push.reminders);
    drawPush();
  }catch(error){console.warn("Meldingen controleren lukt niet:",error);}
}
/* De sleutel alvast ophalen als de instellingen openen: op een iPhone moet het aanmelden direct op de tik volgen. */
async function loadPushKey(){
  if(pushKey||pushBusy)return;
  pushBusy=true;
  const me=uid,r=await pushCall({action:"key"});
  if(uid!==me)return;
  pushBusy=false;
  pushKey=r.data&&r.data.key||"";
  drawPush();
}

function pushRows(){
  const text=function(s){return '<div class="row"><p class="muted">'+s+'</p></div>';};
  if(onIphone&&!pushSupported)return text("Op een iPhone of iPad werken meldingen als de app op je beginscherm staat. Open deze site in Safari, tik op Delen, kies Zet op beginscherm en open de app daarna vanaf je beginscherm.");
  if(!pushSupported)return text("Deze browser ondersteunt geen meldingen.");
  if(Notification.permission==="denied")return text("Je hebt meldingen voor deze site geblokkeerd. Sta ze toe in de instellingen van je browser of telefoon en open de app opnieuw.");
  if(pushKey==="")return text("Meldingen zijn nog niet ingeschakeld. De uitleg voor de beheerder staat in INSTELLEN.md.");
  const toggle=function(kind,title,note,on){
    return '<label class="row"><span><strong>'+title+'</strong><small>'+note+'</small></span><input type="checkbox" role="switch" class="switch" data-push="'+kind+'"'+(on?' checked':'')+(pushKey===null||pushBusy?' disabled':'')+'></label>';
  };
  return toggle("on","Meldingen op dit apparaat","Ook als de app dicht is.",!!push)+
    (push?toggle("chat","Chatberichten","De afzender en het bericht staan in de melding.",push.chat)+
      toggle("reminders","Herinneringen","Bijna over de datum, einde van garantie en lang uitgeleend.",push.reminders)+
      '<div class="row"><button type="button" class="tx" data-a="testpush">Testmelding sturen</button></div>':'');
}
function pushSection(){
  if(!extras)return "";
  if(pushSupported&&Notification.permission!=="denied")loadPushKey();
  return '<h2 class="s">Meldingen</h2><div class="card" id="push-card">'+pushRows()+'</div>';
}
function drawPush(){
  const card=$("#push-card");
  if(!card)return;
  const kind=card.contains(document.activeElement)&&document.activeElement.dataset.push;
  card.innerHTML=pushRows();
  const again=kind&&card.querySelector('[data-push="'+kind+'"]');
  if(again)again.focus({preventScroll:true});
}

async function pushOn(){
  if(await Notification.requestPermission()!=="granted"){toast("Zonder toestemming kan de app geen meldingen sturen.");return;}
  await navigator.serviceWorker.register("sw.js");
  const reg=await navigator.serviceWorker.ready;
  const options={userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(pushKey.replace(/-/g,"+").replace(/_/g,"/")),function(c){return c.charCodeAt(0);})};
  let sub;
  try{sub=await reg.pushManager.subscribe(options);}
  catch(error){
    /* Een oude aanmelding met een andere sleutel staat in de weg. */
    const old=await reg.pushManager.getSubscription();
    if(!old)throw error;
    await old.unsubscribe();
    sub=await reg.pushManager.subscribe(options);
  }
  const r=await savePush(sub,true,true);
  if(r.error){await sub.unsubscribe();throw r.error;}
  push={chat:true,reminders:true};
  toast("Meldingen staan aan op dit apparaat.");
}
async function pushOff(){
  const sub=await currentSub();
  push=null;
  if(!sub)return;
  const r=await sb.from("push_subscriptions").delete().eq("endpoint",sub.endpoint);
  if(r.error)console.warn("Apparaat afmelden lukt niet:",r.error);
  await sub.unsubscribe();
}
document.addEventListener("change",async function(e){
  const kind=e.target.dataset&&e.target.dataset.push;
  if(!kind||pushBusy)return;
  const on=e.target.checked;
  pushBusy=true;
  try{
    if(kind==="on"){
      if(on)await pushOn();
      else{await pushOff();toast("Meldingen staan uit op dit apparaat.");}
    }else{
      const next=Object.assign({},push);next[kind]=on;
      const sub=await currentSub(),r=sub?await savePush(sub,next.chat,next.reminders):{error:new Error("Geen aanmelding")};
      if(r.error)throw r.error;
      push=next;
    }
  }catch(error){oops(error,"Meldingen aanpassen lukt niet. Probeer het opnieuw.");}
  pushBusy=false;
  drawPush();
});
A.testpush=async function(){
  const sub=await currentSub(),r=await pushCall({action:"test",endpoint:sub?sub.endpoint:""});
  toast(r.data&&r.data.sent?"Testmelding verstuurd.":"De testmelding kon niet worden verstuurd.");
};
/* Na een chatbericht: de rest van de familie een melding sturen. Mislukt dat, dan is het bericht zelf gewoon verstuurd. */
async function pushMessage(id){
  if(!extras)return;
  const r=await pushCall({action:"message",id:id});
  if(r.error)console.warn("Melding versturen lukt niet:",r.error);
}
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",function(e){
  const url=e.data&&e.data.url;
  if(!/^#[a-z]+$/.test(url||""))return;
  if(location.hash===url)render();else location.hash=url;
});
