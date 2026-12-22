/* Eerste keer inloggen: taal, uiterlijk en naam kiezen, daarna een korte uitleg. De uitleg staat ook bij Instellingen. */
let onboarding=false,welcomeStep=0,welcomeName="";
const TOUR=[
  ["Al je spullen bij elkaar","Voeg voorwerpen toe op naam, met een barcode of als boek. Per voorwerp bewaar je foto's, de aankoopbon, garantie, waarde en aan wie je het hebt uitgeleend.","M21 8l-9-5-9 5v8l9 5 9-5V8zM3 8l9 5 9-5M12 13v8"],
  ["Scannen in plaats van typen","Richt je camera op een barcode of ISBN. De app zoekt de gegevens op en vult ze in. Controleer ze altijd even.","M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2M4 12h16"],
  ["Locaties en dozen","Geef elke kamer of kast een locatie. Maak bij Locaties ook dozen aan, druk de QR-code af en plak die op de doos. Eén scan toont wat erin zit.","M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21zM9.5 9.5a2.5 2.5 0 105 0 2.5 2.5 0 10-5 0"],
  ["Samen met je familie","Nodig huisgenoten uit bij Familie. Jullie delen dan dezelfde inventaris en boodschappenlijst. Met de ronde knop rechtsonder open je de familiechat.","M21 12a8 8 0 01-8 8H4l1.8-3.2A8 8 0 1121 12z"],
  ["Bewaren, afdrukken en verdelen","Onderaan bij Spullen vind je herinneringen, een overzicht voor de verzekering, handleidingen, afdrukken en de prullenbak. Bij een erfenis of scheiding helpt Boedel verdelen om alles eerlijk te verdelen.","M7 9V4h10v5M7 17H4v-8h16v8h-3M7 14h10v6H7z"]
];
/* Een lijst met voltooide stappen is geen knop: alleen de tekst zegt waar je bent. */
const tourCard=function(n){
  const s=TOUR[n];
  return '<svg class="tour-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+s[2]+'"/></svg><h2 id="tour-title" tabindex="-1">'+s[0]+'</h2><p>'+s[1]+'</p>';
};
const stepText=function(n,total){return '<p class="step">Stap '+n+' van '+total+'</p>';};

V.welkom=function(){
  const total=TOUR.length+1;
  if(welcomeStep===0){
    const dark=document.documentElement.dataset.theme==="dark";
    return '<section class="start"><div class="top"><h1 id="tour-title" tabindex="-1">Welkom bij Thuisinventaris</h1><p>Stel de app in zoals jij wilt. Je kunt dit later aanpassen bij Instellingen.</p></div>'+
      '<form id="welcome" class="card family-start">'+stepText(1,total)+languageSelect()+
      '<label>Uiterlijk<select data-theme-select><option value="light"'+(dark?'':' selected')+'>Lichte modus</option><option value="dark"'+(dark?' selected':'')+'>Donkere modus</option></select></label>'+
      '<label>Voornaam (optioneel)<input name="first_name" maxlength="60" autocomplete="given-name" value="'+E(welcomeName)+'"></label><p class="hint">Je familie ziet deze naam in de chat.</p>'+
      '<button class="b1 full">Verder</button></form></section>';
  }
  return '<section class="start"><div class="card family-start tour">'+stepText(welcomeStep+1,total)+tourCard(welcomeStep-1)+
    '<div class="feature-actions"><button class="b2" data-a="welcomeback">Vorige</button><button class="b1" data-a="welcomenext">'+(welcomeStep===TOUR.length?'Aan de slag':'Volgende')+'</button></div></div>'+
    (welcomeStep<TOUR.length?'<p class="skip"><button class="tx" data-a="welcomeskip">Uitleg overslaan</button></p>':'')+'</section>';
};
const focusTour=function(){scrollTo(0,0);const h=$("#tour-title");if(h)h.focus({preventScroll:true});};
function welcomeTo(n){welcomeStep=n;render();focusTour();}
A.welcomeback=function(){welcomeTo(welcomeStep-1);};
A.welcomenext=function(){welcomeStep<TOUR.length?welcomeTo(welcomeStep+1):finishWelcome();};
A.welcomeskip=function(){finishWelcome();};
async function finishWelcome(){
  onboarding=false;welcomeStep=0;
  render();scrollTo(0,0);
  const name=welcomeName.trim();
  const [saved,profile]=await Promise.all([sb.auth.updateUser({data:{onboarded:true,language:lang}}),name?dbSaveFirstName(name):null]);
  if(saved.error)console.warn("Welkom niet bij account bewaard:",saved.error);
  if(profile)oops(profile,"Je naam kon niet worden opgeslagen. Vul hem in bij Mijn profiel.");
}
document.addEventListener("submit",function(e){
  if(e.target.id!=="welcome")return;
  e.preventDefault();
  welcomeName=e.target.elements.first_name.value;
  welcomeTo(1);
});
document.addEventListener("input",function(e){if(e.target.form&&e.target.form.id==="welcome"&&e.target.name==="first_name")welcomeName=e.target.value;});
document.addEventListener("change",function(e){
  if(!e.target.matches("[data-theme-select]"))return;
  applyTheme(e.target.value==="dark");
});

/* Dezelfde uitleg als venster, via het vraagteken bij Instellingen. */
let helpStep=0;
function drawHelp(){
  const last=helpStep===TOUR.length-1;
  $("#shw").innerHTML='<div class="card sheet tour">'+stepText(helpStep+1,TOUR.length)+tourCard(helpStep)+
    '<div class="feature-actions"><button class="b2" data-a="'+(helpStep?'helpback':'detail-close')+'">'+(helpStep?'Vorige':'Sluiten')+'</button><button class="b1" data-a="'+(last?'detail-close':'helpnext')+'">'+(last?'Klaar':'Volgende')+'</button></div></div>';
  $("#shw").classList.add("on");
  $("#shw #tour-title").focus();
}
A.help=function(){helpStep=0;drawHelp();};
A.helpnext=function(){helpStep+=1;drawHelp();};
A.helpback=function(){helpStep-=1;drawHelp();};
