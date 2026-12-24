# Thuisinventaris met database: zo zet je het aan

1. **Project maken.** Ga naar supabase.com, maak een gratis project en kies als regio *Frankfurt (eu-central-1)*.
2. **Database opzetten.** Open *SQL Editor*, plak de inhoud van `schema.sql` en klik op *Run*.
3. **Inloggen instellen.** Ga naar *Authentication*:
   - *Providers → Email*: zet **Confirm email** aan en zet de minimale wachtwoordlengte op **10**.
   - *URL Configuration*: vul bij **Site URL** het adres van je GitHub-site in, bijvoorbeeld `https://joarnoh.github.io/thuisinventaris/`. Zet dezelfde URL bij **Redirect URLs**.
4. **Koppelen.** Ga naar *Project Settings → API* en kopieer de *Project URL* en de **anon / publishable** sleutel naar `config.js`.
   Gebruik nooit de `service_role` sleutel.
5. **Uploaden.** Zet alle bestanden, ook de map `supabase`, in je GitHub-repository.

**Bestaat je database al?** Voer dan niet `schema.sql` uit, maar alleen de nieuwe bestanden in `supabase/migrations`, op volgorde van datum.

**Boedelverdeling aanzetten.** Voer `supabase/migrations/20261224_estate_division.sql` één keer uit in de *SQL Editor*. Zonder dit bestand werkt de rest van de app gewoon; alleen de pagina *Boedel verdelen* is dan nog niet te gebruiken.

**Dozen en familiechat aanzetten.** Voer `supabase/migrations/20261225_boxes_and_chat.sql` één keer uit in de *SQL Editor*. Zonder dit bestand werkt de rest van de app gewoon, maar is er geen chatknop en kun je geen dozen maken.

**Waarde zoeken in Google en eBay aanzetten.** De app zoekt via [SerpApi](https://serpapi.com), dat Google Shopping, Google en eBay doorzoekt. Het gratis pakket geeft 250 zoekopdrachten per maand; één waarde kost er 2 of 3. Dezelfde zoekvraag kost 30 dagen lang niets extra.

1. Voer `supabase/migrations/20261226_price_search.sql` één keer uit in de *SQL Editor*.
2. Maak een account op serpapi.com en kopieer daar je *API key*.
3. Ga in Supabase naar *Edge Functions → Secrets* en voeg `SERPAPI_KEY` toe met die sleutel. Zet de sleutel nooit in `config.js` of ergens anders in deze map: die bestanden zijn openbaar.
4. Kies *Edge Functions → Deploy a new function → Via Editor*. Noem de functie precies `price-search`, vervang de voorbeeldcode door de inhoud van `supabase/functions/price-search/index.ts` en klik op *Deploy*.
5. Zet bij de instellingen van de functie *Verify JWT with legacy secret* uit. De functie controleert zelf of iemand is ingelogd.

Iedereen kan per dag 20 waarden laten zoeken (`DAY_LIMIT` in de functie), een nieuw account 5 en alle accounts samen 30 (`TOTAL_LIMIT`). Zonder deze stappen werkt de rest van de app gewoon en gebruikt *Waarde zoeken* alleen Open Prices en Google Books.

**Beveiliging en limieten.** Voer `supabase/migrations/20270101_security.sql` één keer uit, na alle andere bestanden. Dit maakt *Lid verwijderen*, de waarschuwing bij uitnodigingen en de maximums per familie. Zet daarna de nieuwe versie van `price-search` neer.

**Foto's, bonnen, garantie, prullenbak, boodschappenlijst en herinneringen aanzetten.** Voer `supabase/migrations/20261228_photos_and_reminders.sql` één keer uit in de *SQL Editor*. Zonder dit bestand werkt de rest van de app gewoon door. Foto's worden verkleind opgeslagen, ongeveer 0,3 MB per stuk; het gratis pakket van Supabase heeft 1 GB opslag.

**Meldingen op telefoon en computer aanzetten.** Doe eerst de stap hierboven.

1. Kies in Supabase *Edge Functions → Deploy a new function → Via Editor*. Noem de functie precies `push`, vervang de voorbeeldcode door de inhoud van `supabase/functions/push/index.ts` en klik op *Deploy*.
2. Zet bij de instellingen van de functie *Verify JWT with legacy secret* uit. De functie controleert zelf of iemand is ingelogd.
3. Open de app, ga naar *Instellingen → Meldingen*, zet ze aan en kies *Testmelding sturen*. Elk familielid doet dit op zijn eigen apparaat.

Je hoeft geen sleutels in te vullen: de functie maakt ze bij het eerste gebruik en bewaart ze in een tabel die alleen de server kan lezen. Op een iPhone of iPad werken meldingen alleen als de app via *Deel → Zet op beginscherm* op het beginscherm staat (vanaf iOS 16.4). Herinneringen gaan elke dag om 8 uur UTC de deur uit; dat regelt `pg_cron` in de database. Gebruik je een ander Supabase-project, pas dan onderaan het SQL-bestand het adres aan en voer het blok *Dagelijkse herinnering* uit.

**E-mails in de stijl van de app.** De e-mails staan in `supabase/templates` en kiezen zelf de taal van de gebruiker.

1. Stel een eigen e-mailverzender in bij *Authentication → Emails → SMTP Settings*. Zonder eigen verzender stuurt Supabase alleen e-mails naar leden van je eigen Supabase-team en maximaal 2 per uur, dus dan kan je familie geen account bevestigen. Met Gmail: host `smtp.gmail.com`, poort `465`, je Gmail-adres als gebruikersnaam en afzender, en een [app-wachtwoord](https://myaccount.google.com/apppasswords) als wachtwoord (niet je gewone wachtwoord).
2. Ga naar *Authentication → Emails → Templates → Confirm signup*. Plak de inhoud van `supabase/templates/bevestig-account.html` bij *Body* en dit bij *Subject*:

   ```
   {{ $lang := printf "%v" .Data.language }}{{ if eq $lang "en" }}Confirm your email address{{ else if eq $lang "de" }}Bestätige deine E-Mail-Adresse{{ else if eq $lang "fr" }}Confirmez votre adresse e-mail{{ else if eq $lang "zh" }}确认您的电子邮箱{{ else }}Bevestig je e-mailadres{{ end }}
   ```
3. Doe hetzelfde bij *Reset password* met `supabase/templates/wachtwoord-herstellen.html` en dit onderwerp:

   ```
   {{ $lang := printf "%v" .Data.language }}{{ if eq $lang "en" }}Choose a new password{{ else if eq $lang "de" }}Wähle ein neues Passwort{{ else if eq $lang "fr" }}Choisissez un nouveau mot de passe{{ else if eq $lang "zh" }}设置新密码{{ else }}Kies een nieuw wachtwoord{{ end }}
   ```

**Voorbeeld bij gedeelde links en logo.** De afbeelding is `voorbeeld.png`, het logo `icon.svg`. Verhuist de site naar een ander adres, pas dan de adressen bij `og:` in `index.html` en in de e-mailsjablonen aan.

**Privacyverklaring en gebruiksvoorwaarden.** Vul in `config.js` bij `contactName` en `contactEmail` in wie de app beheert en waar mensen terechtkunnen. De AVG vraagt dat. De gegevens zijn daarna openbaar. Wijzig je de voorwaarden, pas dan ook `TERMS_VERSION` in `juridisch.js` aan.

**Teksten en talen.** De app is in het Nederlands geschreven; de vertalingen staan in `vertalingen.js`. Een tekst zonder vertaling verschijnt gewoon in het Nederlands.

Daarna kun je op je site een account maken en bevestig je je e-mailadres via de link in je mail.
