/* Familiechat: zwevende knop rechtsonder met een eigen venster. Nieuwe berichten komen direct binnen via
   Supabase Realtime; daarnaast wordt regelmatig bijgewerkt voor als die verbinding wegvalt. */
const CHAT_PAGE=100;
/* Op een telefoon vult de chat het hele scherm; dezelfde voorwaarde staat in style.css. */
const CHAT_FULL=matchMedia("(max-width: 767px), (pointer: coarse) and (max-height: 500px)");
let chatHome=null,chatReady=false,chatMessages=[],chatMembers={},chatMore=false,chatOpen=false,chatChannel=null,chatLive=false,chatChecked=0,chatLoading=null,chatDraft="",chatPageTop=0;

const chatReadKey=function(){return "thuisinventaris-chat-"+uid+"-"+chatHome;};
function chatLastRead(){try{return localStorage.getItem(chatReadKey())||"";}catch{return "";}}
function chatMarkRead(){
  const last=chatMessages[chatMessages.length-1];
  if(last)try{localStorage.setItem(chatReadKey(),last.created_at);}catch{}
}
const byTime=function(a,b){return a.created_at<b.created_at?-1:a.created_at>b.created_at?1:a.id<b.id?-1:1;};

/* Wordt bij elke render aangeroepen: start de chat bij binnenkomst in een familie en stopt hem bij vertrek. */
function syncChat(){
  const home=user&&hasFamily&&!busy&&!onboarding?hh:null;
  if(home===chatHome)return openLinkedChat();
  stopChat();
  chatHome=home;
  if(home)startChat(home);
}
function stopChat(){
  if(chatChannel)sb.removeChannel(chatChannel);
  chatChannel=null;chatLive=false;chatReady=false;chatMessages=[];chatMembers={};chatMore=false;chatLoading=null;
  if(chatOpen)closeChat();
  chatDraft="";
  drawChatButton();
}
async function startChat(home){
  await refreshChat();
  if(chatHome!==home||!chatReady)return;
  try{
    const s=await sb.auth.getSession();
    if(chatHome!==home)return;
    if(s.data&&s.data.session)sb.realtime.setAuth(s.data.session.access_token);
    chatChannel=sb.channel("chat-"+home)
      .on("postgres_changes",{event:"INSERT",schema:"public",table:"messages",filter:"household_id=eq."+home},function(p){
        if(chatHome===home&&p.new&&p.new.id)addMessages([p.new]);
      })
      .subscribe(function(status){
        if(chatHome!==home)return;
        chatLive=status==="SUBSCRIBED";
        if(chatLive)refreshChat();
      });
  }catch(error){console.warn("Directe chatverbinding niet beschikbaar:",error);}
}

const chatQuery=function(home){return sb.from("messages").select("id,user_id,body,created_at").eq("household_id",home).order("created_at",{ascending:false}).order("id",{ascending:false}).limit(CHAT_PAGE);};
function refreshChat(){
  if(chatLoading)return chatLoading;
  const home=chatHome;
  chatChecked=Date.now();
  const job=(async function(){
    try{
      const first=!chatReady;
      const [r,m]=await Promise.all([chatQuery(home),first?sb.rpc("list_household_members"):null]);
      if(chatHome!==home)return;
      if(r.error||(m&&m.error)){
        const error=r.error||m.error;
        /* Tabel of functie bestaat nog niet: dan is er gewoon nog geen chatknop. */
        if(!["PGRST205","PGRST202","42P01"].includes(error.code))console.warn("Chat laden lukt niet:",error);
        return;
      }
      if(m)setMembers(m.data);
      const fresh=r.data.slice().reverse(),full=fresh.length===CHAT_PAGE;
      const seen=new Set(fresh.map(function(x){return x.id;}));
      /* Het nieuwste blok vervangen: zo verdwijnen ook berichten die iemand heeft verwijderd.
         Wat tijdens het laden live binnenkwam, is nieuwer en blijft staan. */
      const last=fresh.length?fresh[fresh.length-1].created_at:"";
      const older=full?chatMessages.filter(function(x){return x.created_at<fresh[0].created_at;}):[];
      const newer=chatMessages.filter(function(x){return x.live>=chatChecked&&x.created_at>=last&&!seen.has(x.id);});
      if(first||!older.length)chatMore=full;
      chatReady=true;
      await knowSenders(fresh);
      if(chatHome!==home)return;
      const before=chatMessages.map(function(x){return x.id;}).join();
      chatMessages=older.concat(fresh,newer).sort(byTime);
      if(first||before!==chatMessages.map(function(x){return x.id;}).join())chatChanged();
    }catch(error){console.warn("Chat laden lukt niet:",error);}
  })();
  chatLoading=job;
  job.then(function(){if(chatLoading===job)chatLoading=null;});
  return job;
}
function setMembers(rows){chatMembers=Object.fromEntries((rows||[]).map(function(x){return [x.user_id,x.name||""];}));}
async function knowSenders(list){
  if(list.every(function(x){return x.user_id in chatMembers;}))return;
  const r=await sb.rpc("list_household_members");
  if(!r.error)setMembers(r.data);
  /* Wie de familie heeft verlaten, staat niet meer in de lijst; niet telkens opnieuw opvragen. */
  list.forEach(function(x){if(!(x.user_id in chatMembers))chatMembers[x.user_id]=null;});
}
async function addMessages(list){
  const home=chatHome;
  list.forEach(function(x){x.live=Date.now();});
  await knowSenders(list);
  if(chatHome!==home)return;
  const known=new Set(chatMessages.map(function(x){return x.id;}));
  const added=list.filter(function(x){return !known.has(x.id);});
  if(!added.length)return;
  chatMessages=chatMessages.concat(added).sort(byTime);
  chatChanged();
}
/* Een tik op een melding opent de app op #chat. */
function openLinkedChat(){
  if(location.hash!=="#chat"||!chatReady)return;
  history.replaceState(null,"","#spullen");
  if(!chatOpen)openChat();
}
function chatChanged(){
  openLinkedChat();
  if(chatOpen){drawMessages();if(!document.hidden)chatMarkRead();}
  drawChatButton();
}

function drawChatButton(){
  const b=$("#chat-button"),show=!!chatHome&&chatReady&&!chatOpen;
  b.hidden=!show;
  document.body.classList.toggle("has-chat",!!chatHome&&chatReady);
  if(!show)return;
  const read=chatLastRead();
  const n=chatMessages.filter(function(x){return x.user_id!==uid&&x.created_at>read;}).length;
  const badge=b.querySelector("span");
  badge.hidden=!n;badge.textContent=n>99?"99+":String(n);
  b.setAttribute("aria-label",n?"Familiechat openen, "+n+(n===1?" nieuw bericht":" nieuwe berichten"):"Familiechat openen");
}

function messageHtml(m,previous){
  const mine=m.user_id===uid,when=new Date(m.created_at),day=when.toDateString();
  const newDay=!previous||new Date(previous.created_at).toDateString()!==day;
  const name=chatMembers[m.user_id];
  const head=!mine&&(newDay||!previous||previous.user_id!==m.user_id)?(name?'<strong translate="no">'+E(name)+'</strong>':'<strong>'+(name===null?"Oud-lid":"Familielid")+'</strong>'):'';
  const today=day===new Date().toDateString();
  return (newDay?'<p class="chat-day">'+(today?"Vandaag":'<span translate="no">'+E(when.toLocaleDateString(locale(),{weekday:"long",day:"numeric",month:"long",year:"numeric"}))+'</span>')+'</p>':'')+
    '<div class="msg'+(mine?' mine':'')+'">'+head+'<p translate="no" dir="auto">'+E(m.body)+'</p><div class="msg-foot">'+(mine?'<button type="button" data-chat-delete="'+E(m.id)+'">Verwijderen</button>':'')+
    '<time datetime="'+E(m.created_at)+'" translate="no">'+E(when.toLocaleTimeString(locale(),{hour:"2-digit",minute:"2-digit"}))+'</time></div></div>';
}
function atBottom(){const b=$("#chat-messages");return !!b&&b.scrollHeight-b.scrollTop-b.clientHeight<80;}
function toBottom(){const b=$("#chat-messages");if(b)b.scrollTop=b.scrollHeight;}
function drawMessages(scroll){
  const box=$("#chat-messages");
  if(!box)return;
  const bottom=scroll||atBottom(),fromEnd=box.scrollHeight-box.scrollTop;
  const alone=Object.values(chatMembers).filter(function(n){return n!==null;}).length<2;
  box.innerHTML=(chatMore?'<button type="button" class="tx" data-chat-older>Eerdere berichten laden</button>':'')+
    (chatMessages.length?chatMessages.map(function(m,n){return messageHtml(m,chatMessages[n-1]);}).join(""):
      '<div class="empty"><strong>Nog geen berichten</strong>'+(alone?'Je bent nog het enige lid. Nodig eerst iemand uit via Familie.':'Stuur het eerste bericht aan je familie.')+'</div>');
  box.scrollTop=bottom?box.scrollHeight:box.scrollHeight-fromEnd;
}
function openChat(){
  if(!chatReady)return;
  chatOpen=true;
  const c=$("#chat"),full=CHAT_FULL.matches;
  chatPageTop=full?scrollY:null;
  /* Schermvullend sluit de terugknop van de telefoon de chat. Dit moet voordat de pagina verdwijnt,
     anders onthoudt de browser de verkeerde scrollplek. */
  if(full&&!(history.state&&history.state.chat))history.pushState({chat:true},"");
  c.innerHTML='<header><div><h2 id="chat-title">Familiechat</h2><p>Zichtbaar voor alle leden van je familie.</p></div><button type="button" class="icon" data-chat-close aria-label="Chat sluiten"><svg class="cross" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><svg class="back-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>'+
    '<span class="chat-avatar" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 4.7a3.5 3.5 0 010 6.6M18 14.2a6.5 6.5 0 013.5 5.8"/></svg></span></header>'+
    '<div id="chat-messages" role="log" aria-live="polite" tabindex="0" aria-label="Berichten"></div>'+
    '<form id="chat-form"><textarea name="body" rows="1" maxlength="2000" aria-label="Bericht" placeholder="Typ een bericht"></textarea><button class="icon send" aria-label="Bericht versturen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>';
  c.hidden=false;
  document.body.classList.add("chat-open");
  const field=c.querySelector("textarea");
  field.value=chatDraft;growField(field);
  fitChat();drawMessages(true);chatMarkRead();drawChatButton();
  /* Schermvullend blijft het toetsenbord dicht tot je gaat typen. */
  (full?c.querySelector("[data-chat-close]"):field).focus({preventScroll:true});
  refreshChat();
}
function closeChat(){
  chatOpen=false;
  const c=$("#chat"),field=c.querySelector("textarea");
  if(field)chatDraft=field.value;
  c.hidden=true;c.innerHTML="";c.classList.remove("typing");
  document.body.classList.remove("chat-open");
  if(chatPageTop!==null)scrollTo(0,chatPageTop);
  drawChatButton();
  const b=$("#chat-button");
  if(!b.hidden)b.focus({preventScroll:true});
}
/* Sluiten met de knop of Escape: haal ook de stap uit de geschiedenis die openChat heeft toegevoegd. */
function leaveChat(){
  closeChat();
  if(history.state&&history.state.chat)history.back();
}
addEventListener("popstate",function(e){
  const wanted=!!(e.state&&e.state.chat);
  if(wanted&&!chatOpen&&CHAT_FULL.matches)openChat();
  else if(!wanted&&chatOpen&&location.hash!=="#chat"&&CHAT_FULL.matches)closeChat();
});
/* Op een telefoon verkleint het toetsenbord alleen het zichtbare deel; laat het venster daarin passen
   en houd het nieuwste bericht in beeld. */
function fitChat(){
  const v=window.visualViewport,c=$("#chat");
  if(!v||!chatOpen)return;
  const bottom=atBottom();
  document.body.style.setProperty("--chat-height",v.height+"px");document.body.style.setProperty("--chat-top",Math.max(0,v.offsetTop)+"px");
  c.classList.toggle("typing",document.documentElement.clientHeight-v.height>150);
  if(bottom)toBottom();
}
if(window.visualViewport){visualViewport.addEventListener("resize",fitChat);visualViewport.addEventListener("scroll",fitChat);}

document.addEventListener("click",async function(e){
  if(e.target.closest("#chat-button"))return openChat();
  if(e.target.closest("[data-chat-close]"))return leaveChat();
  const older=e.target.closest("[data-chat-older]");
  if(older&&chatMessages.length){
    older.disabled=true;
    const home=chatHome,r=await chatQuery(home).lt("created_at",chatMessages[0].created_at);
    if(chatHome!==home)return;
    if(r.error){older.disabled=false;return oops(r.error,"Berichten laden lukt niet.");}
    await knowSenders(r.data);
    chatMore=r.data.length===CHAT_PAGE;
    chatMessages=r.data.slice().reverse().concat(chatMessages);
    return drawMessages();
  }
  const del=e.target.closest("[data-chat-delete]");
  if(del){
    if(!confirm(t("Dit bericht voor iedereen verwijderen?")))return;
    const id=del.dataset.chatDelete,r=await sb.from("messages").delete().eq("id",id);
    if(r.error)return oops(r.error,"Bericht verwijderen lukt niet.");
    chatMessages=chatMessages.filter(function(m){return m.id!==id;});
    drawMessages();
  }
});
document.addEventListener("submit",async function(e){
  if(e.target.id!=="chat-form")return;
  e.preventDefault();
  const form=e.target,field=form.elements.body,body=field.value.trim(),button=form.querySelector("button");
  if(!body||button.disabled)return;
  const home=chatHome;
  button.disabled=true;
  let r;
  try{r=await sb.from("messages").insert({household_id:home,body:body}).select("id,user_id,body,created_at").single();}
  catch(error){r={error:error};}
  button.disabled=false;
  if(r.error)return oops(r.error,"Bericht versturen lukt niet. Je tekst is bewaard.");
  if(chatHome!==home)return;
  if(field.value.trim()===body){field.value="";growField(field);}
  pushMessage(r.data.id);
  await addMessages([r.data]);
  drawMessages(true);
});
function growField(f){
  const bottom=atBottom();
  f.style.height="auto";f.style.height=Math.min(f.scrollHeight+2,140)+"px";
  if(bottom)toBottom();
}
/* Een tik op versturen haalt de cursor niet uit het veld, zodat het toetsenbord open blijft. */
document.addEventListener("mousedown",function(e){if(e.target.closest("#chat-form .send"))e.preventDefault();});
document.addEventListener("input",function(e){if(e.target.matches("#chat-form textarea"))growField(e.target);});
document.addEventListener("keydown",function(e){
  if(!chatOpen)return;
  if(e.key==="Escape"&&!$("#shw").classList.contains("on"))return leaveChat();
  /* Met een toetsenbord verstuurt Enter; op een telefoon geeft Enter een nieuwe regel. */
  if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.target.matches("#chat-form textarea")&&matchMedia("(pointer: fine)").matches){
    e.preventDefault();e.target.form.requestSubmit();
  }
},true);
setInterval(function(){
  if(!chatHome||!chatReady||document.hidden)return;
  const every=chatLive?60000:chatOpen?5000:30000;
  if(Date.now()-chatChecked>=every)refreshChat();
},5000);
document.addEventListener("visibilitychange",function(){
  if(document.hidden||!chatHome||!chatReady)return;
  if(chatOpen)chatMarkRead();
  refreshChat();
});
