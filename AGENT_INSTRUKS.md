# AGENT-INSTRUKS: Fra reolfoto til books.json

Dette er den VIGTIGSTE instruks. Følg den præcist, hver gang Jacob giver dig et billede af en bogreol (eksempel: `eksempel-reolfoto.jpeg`).

## Input
- Et eller flere fotos af en reol/hylde
- En lokation: `"Valby"` eller `"Sommerhus"` (spørg hvis den mangler)

## Trin
1. **Find ALLE bogrygge i billedet** — også delvist skjulte, smalle og dem der ligger ned eller står i anden række. Tæl dem, og rapportér antallet.
2. **Pr. ryg — aflæs fra billedet:**
   - Titel og forfatter som de står på ryggen
   - `color`: den dominerende rygfarve som hex. Sampl fra rygfladens midttone. Ignorér highlights, skygger, prislabels og biblioteksklistermærker.
3. **Slå hver bog op online** (Google Books / Open Library / bibliotek.dk / forlagets side) og udfyld resten af felterne i `agent-schema.md`: isbn, year, language, genres (1–2, på dansk), pages, publisher, description (1–2 sætninger på dansk), cover-URL.
4. **Skriv til books.json**: append nye poster, opdatér `updated`. Validér at filen stadig er gyldig JSON.
5. **Lav de små billeder**: kør `python3 tools/lav-miniaturer.py` fra reolens mappe, når der er kommet nye covers eller hyldefotos. Det laver `covers/mini/` og `hyldefotos/`, som siden viser på telefoner og i oversigter. Kun nye billeder laves om.

## Særlige tilfælde (fra virkelige fotos)
- **Seriebind** (fx Solvej Balle: "Om udregning af rumfang I–VII"): én post PR. BIND, med bindnummer i titlen. Ens rygge er ikke dubletter.
- **Bokssæt/slipcase**: én post for kassetten, medmindre enkeltbind tydeligt kan ses.
- **Bøger på tværs/ovenpå**: medtag dem — de er ofte de nyeste.
- **Afskårne rygge i billedkanten**: medtag kun hvis titlen kan læses; ellers flag (se nedenfor).
- **Dubletcheck** før skrivning: samme `isbn`, eller samme titel+forfatter, må ikke oprettes igen — heller ikke på tværs af lokationer, medmindre Jacob bekræfter at der er to eksemplarer.

## Flagging — ALDRIG gæt i stilhed
- Kan en bog ikke identificeres sikkert (ulæselig ryg, intet online-match, tvivl om udgave): opret posten ALLIGEVEL med det, du ved (color, location, evt. læselig tekst) og sæt `needsReview: true` + `reviewNote` ("Ryg delvist skjult — kunne kun læse '…Balle'").
- Gæt ALDRIG et ISBN. Udelad feltet hellere.
- **Afslut ALTID med en rapport til Jacob:**
  1. ✅ Identificeret og tilføjet (antal + titler)
  2. ⚠️ Tilføjet men usikker — tjek mig (titler + hvorfor)
  3. ❌ Kunne ikke identificeres (beskriv ryggen: placering i billedet, farve, læselige fragmenter) og stil konkrete spørgsmål ("Bog nr. 3 fra venstre, sort ryg — hvad er det?")

## Fredede felter
`status`, `readBy`, `rating`, `notes`, `loan` ejes af familien. Overskriv dem ALDRIG ved re-scan af en eksisterende bog. Nye bøger får: `status: "ulæst"`, `readBy: []`, `rating: 0`, `notes: ""`, `loan: null`.
