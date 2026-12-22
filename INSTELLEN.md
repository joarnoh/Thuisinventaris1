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

Iedereen kan per dag 20 waarden laten zoeken (`DAY_LIMIT` in de functie). Zonder deze stappen werkt de rest van de app gewoon en gebruikt *Waarde zoeken* alleen Open Prices en Google Books.

**Privacyverklaring en gebruiksvoorwaarden.** Vul in `config.js` bij `contactName` en `contactEmail` in wie de app beheert en waar mensen terechtkunnen. De AVG vraagt dat. De gegevens zijn daarna openbaar. Wijzig je de voorwaarden, pas dan ook `TERMS_VERSION` in `juridisch.js` aan.

**Teksten en talen.** De app is in het Nederlands geschreven; de vertalingen staan in `vertalingen.js`. Een tekst zonder vertaling verschijnt gewoon in het Nederlands.

Daarna kun je op je site een account maken en bevestig je je e-mailadres via de link in je mail.
