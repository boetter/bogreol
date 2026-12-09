# Reolen

Reolen er familien Bøtters bogsamling på nettet: 729 bøger, 617 i Valby og 112 i sommerhuset, fotograferet hylde for hylde. Siden svarer på de to spørgsmål, man stiller derhjemme:

- **Har vi den?** Skriv i søgefeltet, og Reolen svarer *Ja*, *Måske* eller *Nej*. Står flere af bøgerne samlet, siger den hvor: »12 af dem står samlet i Valby på hyldefoto 19, nr. 10–21«.
- **Hvor står den?** Hver bog viser det rigtige hyldefoto, bogens plads og bøgerne ved siden af.

Bøger kommer ikke ind gennem siden. De kommer ind, når AI-agenten får et foto af en hylde og skriver dem i `books.json` (se `AGENT_INSTRUKS.md` og `agent-schema.md`). Siden læser kun.

## Sådan bruger man den

| Hvor | Hvad man kan |
|---|---|
| **Søgefeltet** (øverst på alle sider) | Titel, forfatter, genre, emne eller ISBN. Tilgiver stavefejl (»harri poter« → *Mente du Harry Potter?*), accenter (*nesbo* finder Nesbø), småord (*the hobbit* finder Hobbitten) og hverdagsord (*kogebog*, *krimier*, *digte*). Er svaret *Nej*, hjælper den videre: »Men vi har 14 bøger af Jo Nesbø« eller »Vi har nr. 4, 5, 9 og 10 af Hundemand« – med omslagene lige nedenunder. |
| **Forsiden** | Dagens bog (ny hver dag, ingen gentagelser i løbet af året) og en til børnene – fra kl. 18 bliver den til »Hvad skal vi læse i aften?« med tre korte børnebøger. *Overrask mig*, et »Vidste du det?«, »Hvad har vi af …?« med tolv emner, »Kan du huske farven på ryggen?«, to temahylder og en forfatter i fokus, der skifter hver dag, de forfattere, vi har flest bøger af, og et bånd med de bøger, der er kommet til siden sidste besøg. |
| **Bogen** | Omslag, beskrivelse og *Her står den*: hyldefotoet med bogen fremhævet, når placeringen er sikker nok, en tegnet stribe af hylden med nabobøgerne, serien den hører til (med »Næste, vi har«), og mere af samme forfatter. |
| **Alle bøger** | Filtre for sted, genre, sprog, længde og rygfarve. Sortering, også »Som på hylden«. Vises som omslag, rygge eller liste. |
| **Hylderne** | Alle 47 hyldefotos med en stribe af rygfarverne og en kort tekst som »Mest krimi« eller »Lidt af hvert«. Knapperne øverst springer til Valby eller sommerhuset. På de fleste fotos fra Valby kan man trykke direkte på en bog på fotoet for at åbne den. På telefonen kan et bredt hyldefoto skubbes til siden, og det åbner ved den bog, man leder efter. |
| **Forfatterne** | En side pr. forfatter: hvor bøgerne står, serier med de bind, I mangler, og medforfattere. |
| **Huskelisten** | Tryk *Husk den* på en bog. Fanen dukker op, så snart der er noget på listen. Listen sorteres efter, hvor bøgerne står, så man kan samle dem på én tur, og kan sendes som et link – fx »tag de her med fra Valby«. Den gemmes kun i den browser, man bruger. |
| **Reolen i tal** | Hele samlingen talt op (link fra forsiden og bunden af alle sider). |

Hver visning har sin egen adresse, så man kan sende et link til en bog, en søgning, en hylde eller en huskeliste. Tilbage-knappen gør det, man forventer – også når man åbner et link til en bog, som nogen har sendt: ✕ lukker bogen til forsiden. På telefonen kan man også trække bogen nedad for at lukke den.

**På telefonen:** Åbn siden i Safari, tryk *Del* → *Føj til hjemmeskærm*. Så åbner den som en app, og den virker også uden net (fx i sommerhuset): alle bøgerne og de små hyldefotos gemmes på telefonen ved første besøg (ca. 2 MB), omslagene efterhånden som man ser dem.

## Adresser

| Adresse | Side |
|---|---|
| `#/` | Forsiden |
| `#/alle?q=nesbø&sted=Valby&g=Krimi&sprog=Dansk&len=kort&farve=rod&sort=hylde&vis=ryg` | Alle bøger med søgning og filtre (alle led er valgfrie) |
| `#/bog/b012` | En bog (lægger sig oven på den side, man kom fra) |
| `#/hylder` · `#/hylde/IMG_5186?bog=b012,b013` | Alle hylder · ét hyldefoto, evt. med bøger fremhævet |
| `#/forfatter/Jo%20Nesbø` | En forfatter |
| `#/liste` · `#/liste?b=b012,b446` | Huskelisten · en huskeliste, nogen har sendt |
| `#/tal` | Reolen i tal |

## Data

`index.html` læser `books.json` og intet andet. Alt det, siden viser ud over felterne – rygfarvefamilier, serier, hvor bogen står på fotoet, dagens bog – regnes ud i browseren og skrives aldrig tilbage.

Felter, siden bruger: `title`, `authors`, `genres`, `language`, `year`, `pages`, `publisher`, `isbn`, `description`, `cover`, `color`, `location`, `added`, `sourcePhoto`, `shelfIndex`, `volumes`, `copies`, `needsReview`, `reviewNote`.

- `sourcePhoto` og `shelfIndex` er det, der gør *Her står den* muligt. Mangler de, viser siden kun stedet.
- `color` bruges til rygstriben, farvesøgningen og til at finde bogen på fotoet.
- `added` bruges til »Senest sat på Reolen« og til mærket *Ny*. »Nyt siden sidst« husker i stedet, hvilke bog-id'er browseren har set, så bøger med en ældre dato også tæller med. Båndet åbner en liste med netop de nye bøger (`#/alle?nye=1`).
- `volumes` og `copies` fylder flere pladser på hyldefotoet. Står pladserne i `reviewNote` (fx »hylde nr. 30-33« eller »IMG_5235 nr. 1-8«), viser siden de ekstra rygge som »Et bind mere af …« og »Ekstra eksemplar af …«. Andre tomme pladser hedder »ikke registreret« – det er typisk blade, ringbind eller noget, der ikke kunne læses.

### Første version er ren visning
`index.html` starter med `const INTERAKTIV = false`. Så kan de fem familieejede felter (`status`, `readBy`, `rating`, `notes`, `loan`) ikke redigeres, og alt, der bygger på dem, er skjult – de er tomme for hele samlingen. Sæt `INTERAKTIV = true` for at få redigeringen tilbage: ændringer gemmes i browseren og kan eksporteres som JSON, som agenten skriver ind i `books.json`. Huskelisten har intet med disse felter at gøre og virker altid.

## Billeder

| Mappe | Indhold |
|---|---|
| `covers/<id>.jpg` | Omslagene i fuld størrelse – `cover`-feltet peger hertil |
| `covers/mini/<id>.jpg` | Små omslag til oversigterne (højst 300×480) |
| `billeder/`, `sommerhus/` | Råfotos af hylderne i Valby og sommerhuset |
| `hyldefotos/<IMG>.jpg`, `hyldefotos/mini/<IMG>.jpg` | Hyldefotos til siden (højst 1600 og 640 px) |

De små billeder laves med

```bash
python3 tools/lav-miniaturer.py
```

Kør det, hver gang der er kommet nye omslag eller hyldefotos. Kun nye og ændrede billeder laves om. Mangler en miniature, henter siden det store billede i stedet, så intet går i stykker, hvis man glemmer det.

## Sådan kører den

Siden er én statisk fil uden byggetrin og uden afhængigheder.

- **Netlify:** siden ligger på https://bogreol.netlify.app. Netlify udgiver `main`, så en ændring er live, så snart den er merget. Hver pull request får sit eget preview-link, som Netlify skriver i pull requesten.
- **Lokalt:** kør `python3 -m http.server` i mappen og gå til `http://localhost:8000`.
- **Direkte fra Finder:** browseren må ikke hente `books.json` fra en fil, så siden beder én vælge filen. Så virker den med det samme.

`sw.js` er en lille service worker, der gemmer siden, `books.json`, de små hyldefotos og de omslag, man har set. Siden og data hentes fra nettet først, så nye bøger slår igennem med det samme. Den gemte kopi bruges, når nettet er væk, svarer med en fejl eller er mere end 3 sekunder om at svare (dårlig dækning) – så opdateres kopien i baggrunden. En `books.json`, der ikke kan læses, gemmes aldrig; så bliver den sidste gode kopi. Originalfotos i fuld størrelse gemmes ikke. Er et stort hyldefoto eller omslag ikke gemt, når nettet er væk, viser siden den lille udgave i stedet. Skal alt det gemte smides væk, så ret `VERSION` øverst i `sw.js`.

## Design

- Papir `#f2e8d5`, ivory `#fbf6ea`, blæk `#2a231a`, sekundær tekst `#5d5340`, dæmpet `#8d8168`, accent `#3a67ad`, guld `#d9a13d`, træ `#b9885a`/`#8c5f33`.
- Rygpalette: `#c14b33 #dda13d #537d51 #3f6c8e #875a80 #ad3b36 #d3803f #75884a #3d5876 #a05747 #7d6b9e #3e7d78`.
- Domine til overskrifter, titler og tal. Instrument Sans til alt andet.
- Hårde skygger (`3px 3px 0` blæk på knapper, `5px` på kort), afrundede kort (16 px), en farvestribe under toppen.
- Telefon først: fanebjælke i bunden på telefonen, faner i toppen på større skærme. Respekterer »reducér bevægelse«.

## Filer

- `index.html` – hjemmesiden.
- `sw.js` – service worker til brug uden net.
- `manifest.webmanifest`, `ikoner/` – navn og ikoner, når siden lægges på hjemmeskærmen.
- `books.json` – samlingen. `books.json.backup-*` er ældre kopier.
- `agent-schema.md` – feltkontrakten for `books.json`, genretaksonomien og kildekravene.
- `AGENT_INSTRUKS.md` – agentens instruks fra foto til `books.json`.
- `tools/lav-miniaturer.py` – laver de små omslag og hyldefotos.
- `gennemgang.html` – side til at kontrollere agentens arbejde og sende rettelser retur.
- `Reolen v2.dc.html` – det oprindelige designreference-dokument, som første version blev bygget efter.
