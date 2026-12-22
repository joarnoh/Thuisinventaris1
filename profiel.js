/* Pagina: profiel */
V.profiel=function(){
  const p=pf,nm=[p.first_name,p.prefix,p.last_name].filter(Boolean).join(" ")||p.username||user,d=p.birthdate?p.birthdate.split("-").reverse().join("-"):"";
  const R=(l,v)=>`<div class="row"><span>${l}</span><span>${E(v||"–")}</span></div>`;
  if(pe)return`<div class="top"><h1>Gegevens aanpassen</h1></div><form id="pf" class="card panel">${[["username","Gebruikersnaam","text",1],["first_name","Voornaam","text",1],["prefix","Tussenvoegsel","text"],["last_name","Achternaam","text",1],["phone","Telefoonnummer","tel"],["birthdate","Geboortedatum","date"]].map(([n,l,t,r])=>`<label>${l}<input name="${n}" type="${t}" value="${E(n==="username"?p.username||user:p[n])}" ${r?"required":""}></label>`).join("")}<label>Profielfoto wijzigen<input name="photo" type="file" accept="image/*"></label><div class="feature-actions"><button type="button" class="b2" data-a="pcancel">Annuleren</button><button class="b1">Wijzigingen opslaan</button></div></form>`;
  return`<div class="narrow"><div class="ph">${p.profile_picture?`<img class="av" src="${E(p.profile_picture)}" alt="Profielfoto">`:`<div class="av sign" aria-hidden="true">${E((p.first_name||p.username||user||"?")[0].toUpperCase())}</div>`}<div><h1>${E(nm)}</h1><p>${E(p.username||user)}</p></div><button class="b1" data-a="pedit">Bewerken</button></div>
<h2 class="s">Accountgegevens</h2><div class="card">${R("Gebruikersnaam",p.username||user)}</div>
<h2 class="s">Persoonlijke gegevens</h2><div class="card">${R("Voornaam",p.first_name)}${R("Tussenvoegsel",p.prefix)}${R("Achternaam",p.last_name)}${R("E-mailadres",user)}${R("Telefoonnummer",p.phone)}${R("Geboortedatum",d)}</div>
<p class="back"><a class="tx" href="#instellingen">Terug naar instellingen</a></p></div>`};
