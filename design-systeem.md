# Design-systeem Thuisinventaris

Richting: fris, licht en rustig, in de geest van Apple Notities en Things 3. De spullen van de gebruiker zijn de inhoud; de app zelf valt zo min mogelijk op.

Bekijk alle onderdelen in het echt in [`design-systeem.html`](design-systeem.html). De waarden staan in `tokens.css`, de vormgeving in `style.css`.

## Uitgangspunten

1. **Inhoud eerst.** Elke pagina begint met een titel, één regel uitleg en daarna de inhoud. Geen banners.
2. **Eén accentkleur.** Blauw betekent: hier kun je iets doen, of dit is nu gekozen. Nooit als versiering.
3. **Lijnen in plaats van kaarten.** Lijsten zijn rijen met een haarlijn. Een omlijnde groep is er alleen voor formulieren en instellingen.
4. **Eén hoofdactie per scherm** in blauw. Andere acties zijn grijs, tekst, of staan in het menu van de rij.
5. **Kleur is nooit het enige signaal.** Een label zegt ook in woorden wat er is.

## Kleur

| Token | Licht | Donker | Gebruik |
|---|---|---|---|
| `--bg` | `#ffffff` | `#1b1c1f` | Achtergrond |
| `--surface` | `#ffffff` | `#25272b` | Vensters, groepen |
| `--side` | `#f6f7f8` | `#212326` | Zijbalk, rij onder de muis |
| `--sunken` | `#f1f2f4` | `#2e3035` | Zoekveld, tweede knop, QR-label |
| `--text` | `#1c1e22` | `#f1f2f4` | Tekst |
| `--muted` | `#636872` | `#a7acb6` | Uitleg en details |
| `--line` | `#e7e9ec` | `#34373c` | Haarlijnen |
| `--line-strong` | `#8b909a` | `#7b818c` | Rand van invoervelden |
| `--accent` | `#1a68c7` | `#2f74cf` | Hoofdknop, gekozen filter |
| `--link` | `#1a68c7` | `#8dbbf7` | Tekstknoppen, huidige pagina |
| `--tint` | `#e8f0fb` | `#26374f` | Vlak achter de huidige pagina |

Betekeniskleuren hebben elk een tekstkleur en een lichte vlakkleur: `--loan` (uitgeleend), `--warning` (vervalt binnenkort), `--danger` (verwijderen, fout) en `--success` (actief, gelukt).

Tekst heeft minimaal 4,5:1 contrast met de achtergrond, randen van velden minimaal 3:1.

## Typografie

Het systeemlettertype: San Francisco op Apple, Segoe UI op Windows, Roboto op Android. Er wordt niets gedownload.

| Rol | Grootte | Gewicht |
|---|---|---|
| Paginatitel | 30 px (mobiel 28) | 700 |
| Venstertitel | 22 px | 700 |
| Sectietitel | 20 px | 700 |
| Tekst en rijen | 16 px | 400, naam van een voorwerp 500 |
| Knoppen | 15 px | 600 |
| Details en veldnamen | 14 px | 400 / 500 |

Invoervelden zijn altijd minstens 16 px, anders zoomt een iPhone in. Bedragen en aantallen gebruiken cijfers van gelijke breedte.

## Maten

- **Ruimte:** 4, 8, 12, 16, 24, 32, 48 px (`--s1` tot `--s7`).
- **Hoeken:** 6 px voor labels, 10 px voor knoppen en velden, 14 px voor groepen en vensters.
- **Schaduw:** alleen voor iets dat echt boven de pagina ligt: vensters en menu's.
- **Aanraken:** knoppen zijn minstens 44 px hoog. Filters zijn op mobiel 40 px, op desktop 36 px.

## Indeling

- **Vanaf 860 px:** vaste zijbalk van 236 px, inhoud maximaal 880 px breed.
- **Smaller:** navigatie onderin, instellingen rechtsboven, inhoud over de volle breedte.
- **Tot 640 px:** vensters schuiven van onderaf in en formulieren hebben één kolom.
- **Ondergrens:** 320 px breed, zonder horizontaal scrollen van de pagina.

## Onderdelen

| Onderdeel | Klasse | Regel |
|---|---|---|
| Hoofdknop | `.b1` | Eén per scherm of venster; met plusje (`.add`) voor iets nieuws |
| Tweede knop | `.b2` | Annuleren en alternatieven |
| Tekstknop | `.tx`, `.tx.red` | Kleine acties; rood voor verwijderen |
| Voorwerp | `.it` | Tikken opent de details; overige acties in `.menu` |
| Locatie | `.loc` | Tikken toont de spullen op die plek |
| Filter | `.streets button` | `aria-pressed` geeft de keuze aan |
| Groep | `.card` met `.row` | Instellingen, profiel, uitnodigingen |
| Label | `.tag`, `.it em` | Korte status in woorden |
| QR-nummer | `.plate` | Grijs, zodat de naam voorop staat |
| Leeg | `.empty` | Zegt wat er ontbreekt en wat je kunt doen |
| Laden | `.loading` | Tekst met grijze balken |
| Venster | `.sheet` | Escape en klikken ernaast sluiten het |

## Beweging

Alleen als antwoord op een handeling, 100 tot 250 ms: het vlak in de navigatie schuift mee, een menu of venster verschijnt. Wie in het systeem minder beweging heeft ingesteld, ziet geen animaties.

## Taal

Nederlands, je-vorm, korte zinnen. Een knop zegt wat er gebeurt: "Voorwerp toevoegen", niet "Opslaan" of "OK". Bedragen als € 12,50.
