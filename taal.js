/* Meertaligheid. De app schrijft alles in het Nederlands; deze laag vertaalt vaste teksten vlak voordat
   ze zichtbaar worden. De vertalingen staan in vertalingen.js. Wat gebruikers zelf invullen (namen, berichten)
   staat in een element met translate="no" en blijft altijd zoals het is ingevoerd. */
const LANGS={nl:["Nederlands","nl-NL"],en:["English","en-GB"],de:["Deutsch","de-DE"],fr:["Français","fr-FR"],zh:["中文（简体）","zh-CN"]};
const LANG_ORDER=["en","de","fr","zh"];
let lang=(function(){
  let saved="";
  try{saved=localStorage.getItem("thuisinventaris-language")||"";}catch{}
  if(Object.hasOwn(LANGS,saved))return saved;
  const browser=String(navigator.language||"nl").slice(0,2).toLowerCase();
  return Object.hasOwn(LANGS,browser)?browser:"en";
})();
document.documentElement.lang=lang==="zh"?"zh-CN":lang;
const locale=function(){return LANGS[lang][1];};

/* Vertaalt één tekst; onbekende tekst komt onveranderd terug. */
function t(text){
  if(lang==="nl"||!text||typeof PATTERNS==="undefined")return text;
  const parts=/^(\s*)([\s\S]*?)(\s*)$/.exec(text),core=parts[2].replace(/\s+/g," "),n=LANG_ORDER.indexOf(lang);
  if(!core)return text;
  if(Object.hasOwn(TEXTS,core))return parts[1]+TEXTS[core][n]+parts[3];
  for(const [pattern,versions] of PATTERNS){
    const m=pattern.exec(core);
    if(!m)continue;
    /* {1|enkelvoud|meervoud} kiest op getal; $1 vult de gevonden tekst in. */
    return parts[1]+versions[n].replace(/\{(\d)\|([^|}]*)\|([^}]*)\}|\$(\d)/g,function(_,g,one,many,d){
      if(d)return m[d]===undefined?"":m[d];
      return m[g]==="1"||(lang==="fr"&&m[g]==="0")?one:many;
    })+parts[3];
  }
  return text;
}

const translated=new WeakMap(); /* knoop -> {src,out} per tekst of attribuut */
const LANG_ATTRS=["placeholder","aria-label","title"];
function translateValue(owner,key,now,write){
  let store=translated.get(owner);
  const rec=store&&store[key];
  const src=rec&&rec.out===now?rec.src:now;
  const out=t(src);
  if(out===src&&!rec)return;
  if(!store)translated.set(owner,store={});
  store[key]={src:src,out:out};
  if(out!==now)write(out);
}
const noTranslate=function(el){return !el||!!el.closest('[translate="no"],script,style,textarea');};
function translateText(node){
  if(!noTranslate(node.parentElement))translateValue(node,"text",node.data,function(v){node.data=v;});
}
function translateAttrs(el){
  if(noTranslate(el)&&el.tagName!=="TEXTAREA")return;
  LANG_ATTRS.forEach(function(a){if(el.hasAttribute(a))translateValue(el,a,el.getAttribute(a),function(v){el.setAttribute(a,v);});});
}
function translateTree(root){
  if(root.nodeType===3)return translateText(root);
  if(root.nodeType!==1)return;
  translateAttrs(root);
  const walk=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  while(walk.nextNode())walk.currentNode.nodeType===3?translateText(walk.currentNode):translateAttrs(walk.currentNode);
}
new MutationObserver(function(changes){
  if(lang==="nl")return;
  changes.forEach(function(c){
    if(c.type==="childList")c.addedNodes.forEach(translateTree);
    else if(c.type==="characterData")translateText(c.target);
    else translateAttrs(c.target);
  });
}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:LANG_ATTRS});
/* De vertalingen worden alleen opgehaald in een andere taal. Tot die er zijn, blijft de tekst even onzichtbaar (hooguit 3 seconden). */
let wordsAsked=false;
function needWords(){
  if(lang==="nl")return Promise.resolve();
  const root=document.documentElement,show=function(){root.classList.remove("words-loading");};
  if(!wordsAsked){wordsAsked=true;root.classList.add("words-loading");setTimeout(show,3000);}
  return loadScript("vertalingen.js").then(function(){translateTree(document.body);show();},function(error){wordsAsked=false;show();console.error(error);});
}
needWords();

function setLanguage(next){
  if(!Object.hasOwn(LANGS,next)||next===lang)return;
  lang=next;
  document.documentElement.lang=lang==="zh"?"zh-CN":lang;
  try{localStorage.setItem("thuisinventaris-language",lang);}catch{}
  translateTree(document.body);
  needWords();
}
/* Eigen keuze van de gebruiker: ook bij het account bewaren, zodat elk apparaat dezelfde taal toont. */
function chooseLanguage(next){
  setLanguage(next);
  if(user)sb.auth.updateUser({data:{language:lang}}).then(function(r){if(r.error)console.warn("Taal niet bij account bewaard:",r.error);});
}
const languageOptions=function(){
  return Object.keys(LANGS).map(function(k){
    return '<option value="'+k+'" translate="no" lang="'+k+'"'+(k===lang?' selected':'')+'>'+LANGS[k][0]+'</option>';
  }).join("");
};
const languageSelect=function(){
  return '<label class="lang-select"><span>Taal</span><select data-language>'+languageOptions()+'</select></label>';
};
document.addEventListener("change",function(e){
  if(!e.target.matches("[data-language]"))return;
  chooseLanguage(e.target.value);
  /* Op het inlogscherm niet opnieuw tekenen: dan blijft wat al is ingevuld staan. */
  if(user){render();const s=document.querySelector("[data-language]");if(s)s.focus();}
});
