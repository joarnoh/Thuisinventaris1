/* Herinneringen: wat bijna over de datum is, waarvan de garantie afloopt en wat al lang is uitgeleend. */
const SETUP_FILE="20261228_photos_and_reminders.sql";
const needsSetup=function(title){
  return '<div class="top"><h1>'+title+'</h1><p>Dit onderdeel is nog niet ingeschakeld. De beheerder van deze app moet eerst het bestand '+SETUP_FILE+' uitvoeren in Supabase.</p></div><a class="tx" href="#spullen">Terug naar spullen</a>';
};
const EXPIRY_DAYS=30,WARRANTY_DAYS=60,LOAN_DAYS=30;
const inDays=function(n){return n===0?"vandaag":n===1?"morgen":"over "+n+" dagen";};

function reminders(){
  const pick=function(value,test,text){
    return items.filter(value).map(function(i){return {item:i,days:daysUntil(value(i))};}).filter(function(x){return test(x.days);})
      .sort(function(a,b){return a.days-b.days;}).map(function(x){return {item:x.item,text:text(x.days,x.item),late:x.days<0};});
  };
  return {
    expiry:pick(function(i){return i.expiry;},function(d){return d<=EXPIRY_DAYS;},function(d){return d<0?"Over de datum":"Vervalt "+inDays(d);}),
    /* Een garantie die net voorbij is, blijft nog een maand staan. */
    warranty:pick(function(i){return i.warranty_until;},function(d){return d<=WARRANTY_DAYS&&d>=-30;},function(d){return d<0?"Garantie is verlopen":"Garantie eindigt "+inDays(d);}),
    loan:pick(function(i){return i.loanedTo&&i.loan_date;},function(d){return d<=-LOAN_DAYS;},function(d,i){return "Al "+(-d)+" dagen bij "+i.loanedTo;})
  };
}
const reminderCount=function(){const r=reminders();return r.expiry.length+r.warranty.length+r.loan.length;};
const reminderNote=function(){
  const n=reminderCount();
  return n?'<a class="note reminder-note" href="#herinneringen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9a6 6 0 0112 0c0 6 2.500 7 2.500 7h-17S6 15 6 9zM10 20a2.200 2.200 0 004 0"/></svg><span>'+n+(n===1?" herinnering":" herinneringen")+'</span><b>Bekijken</b></a>':"";
};

V.herinneringen=function(){
  const r=reminders();
  const group=function(title,rows,none){
    return '<h2 class="s">'+title+'</h2>'+(rows.length?'<div class="items">'+rows.map(function(x){
      const id='data-id="'+E(x.item.id)+'"';
      return '<div class="it"><div class="it-main" data-a="detail" '+id+'><button class="it-name" data-a="detail" '+id+' translate="no">'+E(x.item.name)+'</button><p class="it-meta"><em'+(title==="Uitgeleend"?' class="loan"':x.late?' class="late"':'')+'>'+E(x.text)+'</em><span translate="no">'+E(x.item.location)+'</span></p></div>'+
        (title==="Uitgeleend"?'<button class="tx" data-a="loan" '+id+'>Retour</button>':'')+'</div>';
    }).join("")+'</div>':'<p class="muted">'+none+'</p>');
  };
  return '<p class="crumb"><a class="tx" href="#spullen">Terug naar spullen</a></p><div class="top"><h1>Herinneringen</h1><p>Wat binnenkort je aandacht vraagt.</p></div>'+
    group("Houdbaarheid",r.expiry,"Niets vervalt binnen 30 dagen.")+
    (extras?group("Garantie",r.warranty,"Geen garantie eindigt binnen 60 dagen."):"")+
    group("Uitgeleend",r.loan,"Niets is langer dan 30 dagen uitgeleend.")+
    '<p class="muted reminder-tip">Wil je een seintje op je telefoon? Zet meldingen aan bij <a href="#instellingen">Instellingen</a>.</p>';
};
