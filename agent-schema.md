# Metadata-kontrakt: books.json

Interfacet (`index.html`) læser kun `books.json`. AI-agenten skriver den. Ingen anden kobling.

## Pipeline (foto → data)
1. Modtag foto af reol + lokation ("Valby" / "Sommerhus").
2. Segmentér hver bogryg i billedet.
3. Pr. ryg: læs titel + forfatter, og **sampl den dominerende rygfarve som hex** (midttone, ignorér highlights/skygge) → `color`.
4. Slå bogen op online (ISBN-søgning, f.eks. Google Books / Open Library / bibliotek.dk) og udfyld resten.
5. Append til `books[]`, opdatér `updated` (ISO-dato). Duplikér aldrig et eksisterende `isbn`/`id`.

## Felter pr. bog
| Felt | Type | Kilde | Krav |
|---|---|---|---|
| id | "b" + løbenr/timestamp | agent | påkrævet, unik |
| title | string | foto → verificeret online | påkrævet |
| authors | string[] | foto/opslag | påkrævet (evt. tom) |
| year | int \| null | opslag | |
| language | "Dansk", "Engelsk", … | opslag | |
| genres | string[] (1–2 stk., dansk) | opslag | brug eksisterende genrenavne når muligt |
| pages | int | opslag | 0 hvis ukendt |
| isbn | string (978…) | opslag | nøglefelt til dedupe |
| publisher | string | opslag | |
| description | string, 1–2 sætninger på dansk | opslag/resumé | |
| color | hex, f.eks. "#c14b33" | **foto: dominerende rygfarve** | påkrævet |
| cover | URL \| null | opslag | vises automatisk i detaljepanelet |
| location | "Valby" \| "Sommerhus" | fra upload | påkrævet |
| status | "ulæst" (default) \| "læst" \| "læser" \| "kø" | bruger | |
| readBy | string[] ⊆ residents | bruger | default [] |
| rating | 0–5 | bruger | default 0 |
| notes | string | bruger | default "" |
| loan | {to, date} \| null | bruger | default null |
| added | ISO-dato | agent | |
| needsReview | bool | agent | default false — sæt true ved usikker identifikation |
| reviewNote | string | agent | kun ved needsReview: hvad er usikkert? |

Bruger-felterne (status, readBy, rating, notes, loan) må agenten aldrig overskrive ved re-scan.

Kan en bog ikke identificeres sikkert, oprettes den ALLIGEVEL med det kendte (farve, lokation, evt. læselig tekst) + `needsReview: true` — og flages i agentens svar til brugeren. Se AGENT_INSTRUKS.md.

## Mulige udvidelser (ikke i UI endnu)
- `reviews`: [{source, score, url}] — anmeldelser fra opslag
- `spineImage`: udsnit af reol-fotoet pr. bog
- `series`: serienavn + nummer

## Genretaksonomi (fast liste — brug KUN disse)
Aftalt 2026-08-19. 1–2 genrer pr. bog, altid fra denne liste. Skal en ny genre tilføjes, sker det her først — aldrig ad hoc i books.json.

`Roman` · `Krimi` · `Science fiction & fantasy` · `Poesi` · `Biografi` · `Erindringer` · `Historie` · `Politik & samfund` · `Ledelse` · `Erhverv & økonomi` · `Teknologi` · `Design` · `Psykologi` · `Filosofi` · `Naturvidenskab` · `Kunst` · `Musik` · `Fotografi` · `Arkitektur` · `Mad & vin` · `Rejse` · `Sport` · `Sundhed` · `Børn & unge` · `Tegneserie`

## Sporingsfelter (tilføjet 2026-08-19)
| Felt | Type | Kilde | Krav |
|---|---|---|---|
| sourcePhoto | string, fx "IMG_5178" | agent | påkrævet ved fotoscanning — hvilket foto bogen blev aflæst fra |
| shelfIndex | int | agent | bogens placering på hylden talt fra venstre, 1-indekseret |

Felterne bruges til at genfinde en fysisk bog ved review – og interfacet bruger dem til *Her står den*: hyldefotoet, bogens plads på det og nabobøgerne. Mangler de, viser siden kun lokationen. `sourcePhoto` skal være filnavnet uden endelse på et foto i `billeder/` (Valby) eller `sommerhus/`.

## Afgrænsning: hvad tælles med? (revideret 2026-08-19)
Alt med en læselig ryg medtages — også rejseguider, bykort, museumskataloger, udstillingsguides, opslagsværker og leksika. De får en genre der beskriver hvad de er (`Rejse`, `Kunst`, `Historie`, `Sundhed` …).

Kun disse springes over og rapporteres i stedet som en liste til Jacob: **tidsskrifter og magasiner** (fx Offscreen, Noble Rot), ringbind, kalendere og brætspil.

## Kildekrav ved opslag (aftalt 2026-08-19)
Krydstjek så mange kilder som muligt pr. bog, mindst to der er enige om ISBN og sidetal:
Open Library API · bibliotek.dk · bog.nu · Bog & idé · William Dam · Gucca · Plusbog · forlagets egen side.
Ved uenighed mellem kilder: bibliotek.dk er opmand på danske udgivelser. Gæt aldrig et ISBN — udelad feltet.
bog.nu leverer ISBN, forlag, sidetal, resumé og en anmelder-metascore — hentes som side, ikke som API.
Virker ikke: Saxo (blokeret), Google Books API (kvote), isbnsearch.org (CAPTCHA efter ca. 15 opslag).

## Covers hentes ned lokalt (aftalt 2026-08-19)
Covers ligger som filer i `covers/<id>.jpg`, og `cover`-feltet peger på den relative sti — ikke på en fremmed URL. Så virker reolen offline, og billederne forsvinder ikke når en boghandler lægger sit katalog om.

Kilder med forudsigelig URL pr. ISBN, prøv i denne rækkefølge:
1. `https://covers.openlibrary.org/b/isbn/<isbn>-L.jpg?default=false` — god på engelske udgivelser, næsten tom på danske
2. `https://imusic.b-cdn.net/images/item/original/<isbn's sidste 3 cifre>/<isbn>.jpg` — **den bedste kilde til danske bøger**, ofte i høj opløsning
3. `https://images-na.ssl-images-amazon.com/images/P/<isbn10>.01.LZZZZZZZ.jpg` — bemærk at et manglende cover returnerer en 43-byte pladsholder, ikke en 404
4. `https://image.bokus.com/images/<isbn>_200x_` — lav opløsning, sidste udvej

Afvis altid svar under 4 KB eller mindre end 120×160 px — det er pladsholdere. Har bogen intet ISBN, må coveret findes manuelt på forlagets eller boghandlerens produktside.

## Flerbindsværker og feltet `volumes` (revideret 2026-08-19)
| Felt | Type | Kilde | Krav |
|---|---|---|---|
| volumes | int, default 1 | agent | antal fysiske bind ét og samme værk fylder |

**Ét værk = én post, uanset hvor mange bind det fylder.** Sæt `volumes: N`, læg bindenes hyldepladser i `reviewNote` (se *Hvor står de ekstra bind og eksemplarer?* nedenfor), og sum sidetallet.

Afgørelsen er, om bindet er en bog i sig selv:

| Situation | Resultat |
|---|---|
| Bindene har ingen egen titel — bare "bind 1, 2, 3" (*Tusind og en nat*, Shirers *Det tredje Riges storhed og fald*) | Én post, `volumes: N` |
| Kassettesæt med ét fælles ISBN på alle bind (*Sigurd fortæller Danmarkshistorie*) | Én post, `volumes: N` |
| Hvert bind har sin egen titel og sit eget ISBN og blev udgivet for sig (Yoko Tsuno, Taynikma, Solvej Balles *Om udregning af rumfang I-VII*) | Én post **pr. bind** |
| Årlige udgaver af samme titel (*Guinness World Records 2019/2021/2023*) | Én post pr. årgang |

Grænsetilfælde: Churchills *Den anden verdenskrig* er ét værk, men hvert bind har sin egen titel (*Deres stolteste stund*, *Den store alliance*). Står som selvstændige poster efter tabellen ovenfor — spørg Jacob, hvis det skal om.

`volumes` er ikke det samme som `copies`: `volumes: 4` er ét værk i fire bind, `copies: 2` er to eksemplarer af den samme bog.

## Feltet `copies` (tilføjet 2026-08-19)
| Felt | Type | Kilde | Krav |
|---|---|---|---|
| copies | int, default 1 | agent | antal fysiske eksemplarer af samme titel i reolen |

Står der to eksemplarer af samme titel, oprettes ÉN post med `copies: 2`, og det ekstra eksemplars placering (og evt. afvigende udgave) beskrives i `reviewNote`.

### Hvor står de ekstra bind og eksemplarer?
Interfacet læser pladserne ud af `reviewNote` for bøger med `volumes` eller `copies` over 1, så de ekstra rygge vises som "Et bind mere af …" / "Ekstra eksemplar af …" på hyldefotoet i stedet for som tomme pladser. Skriv pladserne sådan her:

- På samme foto: `hylde nr. 30-33`, `hylde nr. 4 og 5` eller `hylde nr. 17` (samme nummerering som `shelfIndex`).
- På et andet foto: `IMG_5235 nr. 1-8` – fotoets navn lige før `nr.`.

Kun pladser, som ingen anden bog har, bliver brugt, og der gættes ikke: står pladsen ikke i noten, viser siden den bare som "ikke registreret".
