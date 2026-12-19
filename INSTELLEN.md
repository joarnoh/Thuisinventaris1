# Thuisinventaris met database: zo zet je het aan

1. **Project maken.** Ga naar supabase.com, maak een gratis project en kies als regio *Frankfurt (eu-central-1)*.
2. **Database opzetten.** Open *SQL Editor*, plak de inhoud van `supabase/schema.sql` en klik op *Run*.
3. **Inloggen instellen.** Ga naar *Authentication*:
   - *Providers → Email*: zet **Confirm email** aan en zet de minimale wachtwoordlengte op **10**.
   - *URL Configuration*: vul bij **Site URL** het adres van je GitHub-site in, bijvoorbeeld `https://joarnoh.github.io/thuisinventaris/`. Zet dezelfde URL bij **Redirect URLs**.
4. **Koppelen.** Ga naar *Project Settings → API* en kopieer de *Project URL* en de **anon / publishable** sleutel naar `js/config.js`.
   Gebruik nooit de `service_role` sleutel.
5. **Uploaden.** Zet alle bestanden, ook de mappen `css`, `js` en `supabase`, in je GitHub-repository.

Daarna kun je op je site een account maken en bevestig je je e-mailadres via de link in je mail.
