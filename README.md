# Handoff: Reolen — søgbar fælles bogsamling

## Overview
"Reolen" er en søgbar udgave af familien Bøtters fysiske bogsamling (to lokationer: Valby og sommerhus; fire beboere: Jacob, Marie, Alfred, Hugo). Brugeren søger fritekst, filtrerer på facetter, skifter mellem en visuel reol-visning, en tabelliste og statistik, og redigerer egne felter (status, rating, læst af, noter, udlån).

**Bøger tilføjes ikke gennem interfacet.** De kommer ind ved at give Claude et foto af en hylde; skillet i `.claude/skills/reolen/` beskriver processen og ejer værktøjerne til den. Interfacet læser kun `books.json`.

## Første version er ren visning
`index.html` starter med `const INTERAKTIV = false`. Så er reolen udelukkende til at se på og søge i, og alt der redigerer de familieejede felter er skjult:

| Skjult mens INTERAKTIV er false | Vises i stedet |
|---|---|
| Facetterne STATUS, LÆST AF og UDLÅN | Kun GENRE og SPROG |
| Kolonnerne STATUS og RATING i listen | Titel · genre · år · sprog · lokation |
| Statistikkortene LÆST VS. ULÆST og MEST LÆSTE FORFATTERE | FORLAG, FLEST BØGER PÅ HYLDEN og UDGIVELSESÅRTIER |
| Detaljepanelets status, rating, læst af, udlån og noter | Cover, beskrivelse og metadata |
| Bjælken der gemmer og eksporterer ændringer | — |

Grunden er, at de fem felter er tomme for hele samlingen: alle 621 bøger står som ulæst, ingen er markeret læst af nogen, og intet er udlånt. Facetter og statistik på tomme felter viser kun nuller. De tre erstatningskort bygger på data, der faktisk findes.

Sæt `INTERAKTIV = true` for at få det hele tilbage — koden er der stadig, og resten af dette dokument beskriver den fulde version.

## About the Design Files
Filerne her er **designreferencer bygget i HTML** (Design Components: én fil med template + logikklasse). De viser tilsigtet udseende og adfærd — de er IKKE produktionskode. Opgaven er at **genskabe designet i mål-kodebasens miljø** (React/Vue/Svelte e.l.) med dens egne mønstre. Findes der ingen kodebase endnu, vælg selv passende framework (fx React + Vite). `Reolen v2.dc.html` er den gældende version; læs template-markupen for præcise inline-styles.

## Fidelity
**High-fidelity.** Farver, typografi, afstande og interaktioner er endelige og skal genskabes pixel-tro.

## Screens / Views
Alt ligger på én side: header + søgeværktøjslinje + venstre facet-sidebar (204px) + hovedområde med tre visninger. Maks bredde 1280px, centreret, padding 30px.

### 1. Header
- Logo: 4 små tiltede "bogrygge" (rektangler 10–13px brede, rotate ±7–8°, farver #c14b33/#dda13d/#3f6c8e/#537d51) + wordmark "Reolen" (Domine 700, 58px, line-height .9) + tagline (11px, 700, letter-spacing .18em, #8d8168).
- Lokationsvælger: segmented "Alle/Valby/Sommerhus" med antal; container #fbf6ea, border 2px #2a231a, radius 14, hard shadow `3px 3px 0 #2a231a`; aktiv knap = accent-bg, ivory tekst.
- Under header: 7px farvestribe (repeating-linear-gradient, 34px segmenter i de 6 første paletfarver), radius 99.

### 2. Søgeværktøjslinje
- Stort søgefelt (flex 1, padding 17/22, 17px, radius 16, border 2px ink, hard shadow 4px; focus: accent border+shadow). Placeholder: "Find en bog … titel, forfatter, genre, ISBN, hvad som helst".
- Sortering (select): Titel A–Å / Forfatter / Nyeste / Ældste / Bedst bedømt / Senest tilføjet.
- Visningsskifter: segmented "Reol/Liste/Statistik"; aktiv = ink-bg, ivory tekst.

### 3. Facet-sidebar (skjules i Statistik)
Sektioner STATUS, GENRE, SPROG, LÆST AF, UDLÅN — hver med 11px caps-etiket (letter-spacing .14em) og en lille tiltet farvet firkant/cirkel som ikon. Chips: pill (radius 999), border 1.5px #c8b891, tekst #5d5340, antal i #a89e8a; aktiv: accent-bg, ivory, ink-border; hover: rotate(-1.5°). Multi-select. "Nulstil filtre ✕"-link når filtre er aktive. Nederst datafodnote: "Data: books.json · opdateret …".

### 4. Reol-visning (default)
- Grupperet pr. lokation: overskrift (Domine 700, 26px) + antal-badge (ink-bg pill, rotate -2°).
- Hylden: flex-wrap, gap 14px/8px; træbrædder tegnet med repeating-linear-gradient (transparent 0–230px, #b9885a 230–241, #8c5f33 241–243, skygge 243–246; periode 247px = rækkehøjde 216 + row-gap... følg markup), padding 16/22/34.
- Bogryg pr. bog: wrapper 216px høj, bredde 28–60px (23+pages/13, clamped); ryghøjde 176–212px (hash-varieret); baggrund = bogens `color` + glans-gradient (hvid 32% venstre kant, sort 32% højre); radius 3-4px øverst.
- Titel lodret (writing-mode: vertical-rl), ivory #f8f2e3; ca. hver 3. bog i sans (9.5px, 700, uppercase, letter-spacing .14em), resten Domine 600 (11.5–12.5px).
- Dekorationer (hash-styret): ~hver 5. har to ivory tværbånd; ~hver 5. en lille ivory cirkel nederst.
- ~Hver 7. bog læner sig (rotate -6°, origin bottom-left). Status "læser" = trukket 10px op. Udlånt = lille roteret "UDLÅNT"-mærkat over ryggen (ivory, ink-border).
- Hover: ryggen løftes (translateY -11px, rot 0) + blød skygge. Klik → detaljepanel.

### 5. Liste-visning
Tabelkort (#fbf6ea, border 2px ink, radius 16, hard shadow 5px, overflow-x auto, min-width 880px). Grid-kolonner: farvebar 14px / titel+forfatter / genre / år / sprog / status-badge / lokation / rating. Header-række caps 10.5px. Rækker: padding var(13px)/18px, skillestreg #e8dcc0; hover: bg #f6eeda + translateX(4px). Farvebar: 8×32px, bogens farve, rotate -4°. Status-badge: pill, statusfarvens tekst, 11% tint-bg, 1.5px border. Rating: ★-tegn i #d9a13d + "→ navn" ved udlån.

### 6. Statistik
Grid auto-fill minmax(295px,1fr), gap 20. Kort: #fbf6ea, border 2px ink, radius 16, hard shadow 5px, padding 22. Første kort inverteret (ink-bg, ivory). Indhold: SAMLINGEN (stort tal Domine 56px, sider i alt, Valby/Sommerhus-fordelingsbar accent vs #dda13d) · LÆST VS. ULÆST (stacked bar 4 statusfarver + legend + "X sider læst ≈ Y timers læsning", 1 min/side) · GENRER (top 8, vandrette barer 10px, paletfarver) · SPROG (barer) · MEST LÆSTE FORFATTERE (top 6 med nummererede ink-cirkler, tælles på status="læst").

### 7. Detaljepanel (drawer, klik på bog)
Backdrop rgba(42,35,26,.4). Panel højre, min(412px, 94vw), #fbf6ea, border-left 2px ink, slide-in 0.22s. Header-bånd i bogens farve (mørk gradient-overlay): hvis `cover`-URL findes vises den (138×194, 3px ivory-border, hard shadow), ellers stiliseret cover (bogfarve, titel i Domine, rotate -2°). Body: titel (Domine 700, 23px), forfattere, metalinje "år · sprog · sider". Redigérbart: STATUS-chips (4), VORES RATING (5 klikbare stjerner 25px, #d9a13d/tomme #cfc0a0, klik på samme = nulstil), LÆST AF (chips pr. beboer), UDLÅN-boks (dashed border #c8b891: enten "Udlånt til X · dato" + "Afleveret ✓", eller inputfelt + "Udlån"-knap; dato = dags dato), NOTER (textarea). Derefter BESKRIVELSE og meta-grid (Genre/Forlag/ISBN/Lokation/Tilføjet).

### Tom tilstand
Dashed kort med tre grå tiltede rygge, "Hylden er tom her" (Domine 22px) + "nulstil filtrene"-link.

## Interactions & Behavior
- Søgning: live, case-insensitiv, whitespace-tokeniseret AND-match på titel, forfattere, beskrivelse, genrer, forlag, ISBN, noter, sprog, lokation, udlånt-til.
- Facetter er OR inden for en sektion, AND på tværs. Antal beregnes på lokation+søgning (før egne facetter).
- Lokationsvælgeren styrer alt undtagen statistik (statistik = hele samlingen).
- (Kun når `INTERAKTIV = true`.) Alle redigeringer i drawer opdaterer øjeblikkeligt (optimistisk) og gemmes i browserens localStorage. En bjælke i bunden viser antal ændringer og kan eksportere dem som JSON, så agenten kan skrive dem ind i books.json. Kun de fem familieejede felter kan redigeres.
- Animationer: drawer slide-in 0.22s ease; fades 0.2s; spine-hover 0.16s ease; knap-hover translate + skyggevækst 0.1s.

## State Management
`books[]`, `query`, `view` (reol/liste/stats), `loc` (Alle/Valby/Sommerhus), `fGenres[]`, `fLangs[]`, `fStatus[]`, `fReadBy[]`, `loanedOnly`, `sort`, `selectedId`, `showAdd`, `loanName`, `form{...}`. Data hentes fra `books.json` ved load (fejl → fejlkort). Afledt: filtreret+sorteret liste, facet-antal, statistik.

## Design Tokens
- Baggrund #f2e8d5 (varmt papir) · paneler/ivory #fbf6ea · ink #2a231a · sekundær tekst #5d5340 · muted #8d8168 · svag border #c8b891 / #d5c6a4 (dashed) · række-skille #e8dcc0 · bar-track #eee1c4 · træ #b9885a + kant #8c5f33
- Accent (tweakbar prop, default) #3a67ad; alternativer #a34832 / #4e7a4c / #7c5a8f
- Status: læst #537d51 · læser = accent · vil læse #c67a35 · ulæst #8b8577 · stjerner #d9a13d
- Rygpalette (12): #c14b33 #dda13d #537d51 #3f6c8e #875a80 #ad3b36 #d3803f #75884a #3d5876 #a05747 #7d6b9e #3e7d78
- Typografi: Domine (400–700) til wordmark/overskrifter/titler/tal; Instrument Sans (400–700) til UI. Basis 14.5px. Caps-etiketter 10.5–11px, ls .12–.18em.
- Hard shadows: `3px 3px 0 #2a231a` (kontroller), `4–5px … 0 #2a231a` (søgefelt/kort), `9px 9px 0` (modal). Radius: pills 999, kort 16, inputs 9, felter 14–16.
- Tweakbare props: `accent` (hex), `spineTitles` (bool — skjul titler på rygge), `density` (luftig/kompakt listepadding).

## Assets
Ingen billed-assets. Fonte fra Google Fonts (Domine, Instrument Sans). Bogcovers kommer senere som URL'er i data (`cover`). `eksempel-reolfoto.jpeg` er et EKSEMPEL på agentens input — ikke et UI-asset.

## Files
- `index.html` — **hjemmesiden**. Selvstændig side uden byggetrin: åbn den, eller servér mappen. Læser `books.json` og `covers/`.
- `books.json` — samlingen. 621 bøger fra 35 fotos af Valby-reolen.
- `covers/` — coverbilleder, ét pr. bog som `<id>.jpg`. `cover`-feltet peger på den relative sti.
- `billeder/` — råfotos af hylderne, som data er aflæst fra.
- `agent-schema.md` — feltkontrakten for books.json, genretaksonomien og kildekravene.
- `AGENT_INSTRUKS.md` — den oprindelige instruks. Den gældende proces ligger nu i skillet.
- `.claude/skills/reolen/` — **skillet**: SKILL.md beskriver foto → books.json, og `scripts/` rummer segmentering, farvemåling, cover-høst og validering.
- `gennemgang.html` — redigerbar gennemgangsside til at kontrollere agentens arbejde og sende rettelser retur.
- `Reolen v2.dc.html` — det oprindelige designreference-dokument.

## Hvorfor ingen byggeproces
Designnoten foreslår React + Vite, hvis der ikke findes en kodebase. Jeg valgte en enkelt statisk side uden afhængigheder: data er en statisk JSON-fil, billederne ligger lokalt, og der er ingen server. En byggeproces ville tilføje et toolchain uden at give noget her — siden virker offline, kan hostes hvor som helst, og kan åbnes direkte fra Finder.
