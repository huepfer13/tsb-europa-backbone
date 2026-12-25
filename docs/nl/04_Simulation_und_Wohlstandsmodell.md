# TSB Europa-Backbone – Simulatie en welvaartsmodel

> **Leididee:** Een eerlijke planning toont niet alleen groene balken. Het model maakt naast ontlasting ook **trechtereffecten, terminaltegendruk, rebound en N-1-uitvallen** zichtbaar en vult deze aan met een gravitatiemodel van regionale welvaartseffecten op NUTS-2-niveau.

## 1. Van lineaire ontlasting naar stroomsimulatie

Het basismodel (document 02) rekent met statische ontlastingsaandelen per snelweg en uitbouwfase. De simulatie-engine `js/simulation.js` vervangt deze berekening door een deterministische graafsimulatie over de 41 terminals, 18 snelwegen en alle per fase actieve TSB-randen (pilottracés, dwarsverbindingen en afzonderlijke ruiteranden). Zij is volledig client-side, zonder build-stap en zonder externe runtime-afhankelijkheden.

**Invoer per run:** uitbouwfase `s` (0–9), scenario-instellingen, storingslijst (randen/terminals) en optioneel `data/live_snapshot.json`.

**Scenarioregelaars in de zijbalk:**

| Regelaar | Bereik | Standaard | Effect |
|---|---|---|---|
| Goederengroei | −20 % tot +60 % | 0 % | Multiplier op het vrachtwagenaanbod van alle corridors |
| TSB-verleggingsquote | 20 % tot 85 % | 60 % | schaalt de gekalibreerde ontlastingsregel (`baseRelief × Quote / 60`) |
| Terminal-overslagcapaciteit | 60 % tot 150 % | 100 % | schaalt `max_teu_day` van alle terminals (kranen, laadperrons, oppervlakten) |
| Reboundelasticiteit | 0 % tot 40 % | 10 % | aandeel van het verlegde verkeer dat als nieuw verkeer naar de weg terugkeert |
| Live storingen | Selectievakje | aan | betrekt dempingsfactoren uit `live_snapshot.json` |
| Storing testen (N-1) | Modus-schakelaar | uit | klik op TSB-rand of terminal schakelt uitval aan/uit |
| Reset | Knop | – | standaardwaarden en alle storingen terugzetten |

## 2. Vraag en live-demping

Voor elke snelweg `h` en fase `s` met jaar `Y(s)` geldt:

1. `G = (1 + annualGrowth_h)^(Y(s) − 2026) × (1 + goederengroei)`
2. `Vrachtwagens_zonder = round(baseLkw_h × G)`
3. `Belasting_zonder = round(baseLoad2026_h × G / liveFaktor_h)`
4. `Basisontlasting = min(0,75; Σ reliefRules_h met step ≤ s)`
5. `Verleggingsquote_h = min(0,85; Basisontlasting × TSB-Quote / 60)`
6. `Stroomvraag_h = round(Vrachtwagens_zonder × Verleggingsquote_h)`

De **live-factor** komt uit `live_snapshot.json` (module A): hij ligt tussen 0,70 en 1,00 en schaalt de beschikbare wegcapaciteit. Een factor van 0,88 betekent dat 12 % van de capaciteit door bouwplaatsen/waarschuwingsmeldingen is gebonden; de belasting zonder en met TSB stijgt dienovereenkomstig. Niet-Duitse corridors zonder live-feed blijven op 1,00. Als het selectievakje is uitgeschakeld, wordt voor alle corridors 1,00 gebruikt.

## 3. Graafopbouw en N-1-storingstest

- **Knooppunten:** 41 terminals; afzonderlijke ruithoeken zonder terminal (bijv. het Atlantische tussenpunt van de Z7-/Z6-ruit) worden als synthetische knooppunten gevoerd.
- **Randen:** Elke actieve pilotlijn, dwarsverbinding en **elke afzonderlijke ruiterand** (tussen opeenvolgende coördinaten) is een logische rand. Liggen meerdere lagen op dezelfde fysieke verbinding (bijv. P1 en de Z1-rand Dresde–Praag), dan worden zij tot **één fysieke rand** met meerdere referenties samengevoegd.
- **Capaciteit:** `cap_h = 15.000 + 52 × Lengte_km` vrachtwageenheden/dag (modelaanname `src_15`). De capaciteit is daardoor voor korte aanvoerlijnen krap en voor lange ruiteranden ruimer.
- **Ankerrand:** Elke snelweg met stroomaanvraag wordt toegewezen aan de geometrisch meest gelijkende actieve TSB-rand (symmetrische gemiddelde afstand van de polylijnsteunpunten). De ankerkeuze is onafhankelijk van storingen, zodat een uitval ook echt dezelfde rand treft.
- **Stroomlegging:** De stroom wordt op de ankerrand gelegd. Is deze of een eindterminal uitgevallen, dan zoekt Dijkstra een alternatieve route tussen de anker-eindknooppunten (N-1-omleiding via de aangrenzende randen van de ruit). Bestaat er geen route, dan valt de stroom terug op de snelweg (`spilledLkw`).
- **Overloop:** Overschrijdt de som van de stromen de capaciteit van een rand, dan wordt deze iteratief evenredig naar de capaciteit getemperd; het niet-verlegbare deel wordt als `spilledLkw` weer aan de snelweg toegerekend. Overbelaste randen worden als `overloaded` gemarkeerd en in de popup/tooltip weergegeven.

**Bediening:** In de modus „Storing testen (N-1)" schakelt een klik op een pilotlijn of dwarsverbinding de fysieke rand uit. Een klik op een ruiterand (polygooncontour) selecteert de dichtstbijzijnde ringrand. Een klik op een terminal schakelt de uitval ervan om. Uitvallen worden rood gestreept weergegeven; een nieuwe klik of „Standaardwaarden & alle storingen opheffen" zet ze terug. In embed-URL's kan een uitval via `fail=e_dd_prg` (Dresde–Praag), `pilot:P2`, `cell:Z1:0`, `brace:B3` of `terminal:NUE` vooraf worden ingesteld.

**N-1-standaard (fase 5, `fail=e_dd_prg`):** bij `tsbShiftPct = 60` leiden DRS|NUE (85,7 %) en NUE|PRG (91,4 %) de stroom volledig om (`spill = 0`, `saved = 140.126` vrachtwagens/dag). Pas vanaf `tsbShiftPct = 70` bereikt NUE|PRG 100 % en ontstaat een spill van 1.952 vrachtwagens/dag.

## 4. Trechtereffect, tegendruk en rebound

### 4.1 Trechtereffect bij gedeeltelijke uitbouw

Een TSB-stroom die eindigt op een eindknooppunt met geringe netwerkaansluiting, moet daar over de oppervlakte worden verdeeld. De simulatie bestraft dat via **verdeelverkeer op de twee dichtstbijzijnde snelwegen** (60 % / 40 %, zonder de ankersnelweg, voor zover er een alternatief bestaat):

- eindknooppuntgraad ≤ 1 (leaf): **30 %** van de stroom,
- graad 2: **12 %** van de stroom,
- graad ≥ 3: 0 %.

Voorbeeld fase 1: P1 eindigt in Praag, dat op dat moment alleen via P1 is aangesloten. Het verdeelverkeer treft de A6/D5 (MW1) en de as Praag–Brno–Wenen (MW15). MW15 had in fase 1 nog geen eigen ontlasting en wordt daardoor **extra belast** – een reëel trechtereffect dat pas met de ringsluiting van de Boheemse ruit in fase 3 verdwijnt. De balans toont daarom naast „ontlaste snelwegen" ook „extra belaste snelwegen".

### 4.2 Terminalverzadiging (tegendruk)

Elke terminal heeft in `data/terminals.json` twee planningswaarden:

- `baseline_teu_day`: huidig dagvolume (afgeleid uit de jaarwaarden van de referentiekaart, waar beschikbaar, anders plausibele schatting),
- `max_teu_day`: nominale dagcapaciteit van de TSB-overslagmodule bij 100 % overslagcapaciteit (planningsaanname, **geen officiële terminalcapaciteiten**; `src_15`).

De effectieve capaciteit is `max_teu_day × Overslagcapaciteit / 100`. Elke verlegde stroom wordt voor 50 % bij het start- en voor 50 % bij het bestemmingsknooppunt als overslag in TEU geboekt (`1 vrachtwagenequivalent = 1,5 TEU`, `src_15`):

`Gesamt_TEU = baseline_teu_day + TSB_Zufluss_TEU`

Overschrijdt `Gesamt_TEU` de effectieve capaciteit, dan geldt de terminal als **overbelast / tegendruk**: de marker schakelt naar waarschuwingsmagenta, de popup noemt belasting, toestroom, capaciteit en overschot. Het overschot `(Totaal_TEU − Capaciteit) / 1,5` wordt als extra vrachtwagenverdeelverkeer naar de twee dichtstbijzijnde snelwegen teruggeleid. Bij lage overslagcapaciteit (60 %) of hoge groei (+60 %) raken veel terminals in de tegendruk; bij 150 % overslagcapaciteit ontspannen ze. De standaardcapaciteiten zijn zo gekalibreerd dat in de volledige uitbouw (fase 9, standaardscenario) **twee terminals** (Dresde en Boedapest) licht overbelast zijn en de netbeheerders tot uitbreiding van de overslagtechniek dwingen.

### 4.3 Reboundeffect

Dalende transportkosten creëren nieuw verkeersvolume. De simulatie zet `Rebound = servedLkw × Rebound_elasticiteit` (standaard 10 %, regelaar 0–40 %) en telt deze nieuwe verkeersstromen op de oorspronkelijke snelweg op. Bij 40 % rebound daalt de netto-ontlasting aanzienlijk; bij 0 % komt de ontlasting overeen met het zuivere verleggingseffect.

### 4.4 Balans „beter ÉN slechter"

Voor elke snelweg geldt:

`Vrachtwagens_met = round(Vrachtwagens_zonder − servedLkw + Trechter + Backpressure_toeslag + Rebound)`

`Belasting_met = round(Belasting_zonder × Vrachtwagens_met / Vrachtwagens_zonder)`

- **ontlast:** `Belasting_met ≤ Belasting_zonder − 1`
- **extra belast:** `Belasting_met ≥ Belasting_zonder + 1`
- **onveranderd:** daartussen

De storykaart en het dashboard tonen deze drie getallen evenals het aantal overbelaste terminals, overbelaste TSB-randen en de som van de trechter-/rebound-/tegendrukvrachtwagens. De GeoJSON-export bevat alle simulatie waarden per feature (`sim_with_tsb_load_pct`, `sim_saved_lkw_per_day`, `backpressure`, `failed`, `load_lkw`, `utilization_pct` …).

**Kalibratie (standaardwaarden, live-snapshot actief):** Fase 1 toont 4 ontlaste en 3 extra belaste snelwegen (trechter); fase 9 toont 18 ontlaste, 0 extra belaste snelwegen, 2 terminals met tegendruk en circa 282.000 bespaarde vrachtwagens/dag (incl. 10 % rebound). Zonder rebound en tegendruk ligt de modelwaarde op circa 315.000 vrachtwagens/dag. Deze waarden zijn deterministisch reproduceerbaar uit de gegevens en instellingen.

## 5. Live-datacollector (module A)

`scripts/fetch_live_traffic.py` gebruikt uitsluitend de Python-standaardbibliotheek en vraagt de open snelweg-API (`src_09`) af voor 13 Duitse transitsnelwegen (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81; wegwerkzaamheden en waarschuwingen). Per snelweg:

`Demping = max(0,70; 1 − min(0,22; 0,018·√Bouwplaatsen) − min(0,08; 0,03·√Waarschuwingen))`

De corridorwaarde is het minimum van de toegewezen snelwegen; niet-Duitse corridors krijgen `status: "not_covered"` en factor 1,00. Bij time-outs of HTTP-fouten breekt de collector niet af, maar schrijft voor de getroffen weg `status: "fallback"` met factor 1,00 en documenteert de fout. De GitHub Actions-workflow `.github/workflows/live-data.yml` start elk uur (cron `17 * * * *`) en via `workflow_dispatch`, valideert de JSON en commit `data/live_snapshot.json` alleen bij wijziging. De commit activeert automatisch `pages.yml`; er ontstaat geen eindeloze lus, omdat `live-data.yml` niet op `push` reageert.

## 6. Regionaal welvaarts- en pullmodel (NUTS-2)

Databasis zijn 279 NUTS-2-regio's in continentaal Europa uit Eurostat GISCO (1:20 mln., 2021) met bbp per inwoner in KKS in % van het EU-27-gemiddelde (Eurostat `tgs00006`, jongste beschikbare waarde per regio, gegevensstand 2024; `src_10`). Regio's buiten de EU-27 (VK, CH, NO, Westelijke Balkan) hebben deels geen EU-27-vergelijkingswaarde; voor het gravitatiemodel wordt dan bij wijze van noodoplossing 100 % aangehouden. De laag wordt als subtiel choropleth (`fillOpacity` 0,26) **onder** de tracés en ruiten weergegeven.

**Model (deterministisch, `src_16`):** Voor elke regio `r` met bbp/KKS-index `g_r` en zwaartepunt `c_r` worden de haversine-afstanden tot alle actieve, niet-uitgevallen TSB-hubs `h` (aangesloten terminals) berekend.

- `d1, d2`: afstand tot de dichtstbijzijnde resp. op één na dichtstbijzijnde hub.
- Bereikbare economische massa: `M_r = Σ (w_h · clamp(g_h/100; 0,4; 1,8) · e^(−d_h/600)) / Σ w_h`, met hubgewicht `w_h = (Superknooppunt ? 1,75 : 1) · (0,6 + 0,4 · pressure/5)` en `g_h` = bbp/KKS van de dichtstbijzijnde NUTS-2-regio van de hub.
- Massa-amplitude: `massAmp = 0,45 + 0,55 · min(1; 1,9 · M_r)`.
- Inhaalfactor: `catchup = clamp((130 − g_r)/50; 0,35; 1,6)` – structureel zwakkere regio's profiteren sterker.
- Netwerkrijpheid: `maturity = aktive Hubs / 41`; `stageScale = 0,40 + 0,60 · maturity`.

**Binnen de 250-km-radius** (`d1 ≤ 250 km`, `<250-km-E-LKW-Regel`):

`Zugang = 1 − 0,5 · d1/250` (1,0 bij de hub → 0,5 bij 250 km), `LocalBonus = 1,0` tot 75 km, anders 0,85.

`Pull = 22 · Zugang · LocalBonus · catchup · massAmp · stageScale`

Voor regio's **tussen twee hubs zonder eigen nabije hub** (`d1 > 90 km` en `d2 ≤ 250 km`) wordt een transit-aftrek `4,5 · maturity · (1 − (d2 − d1)/250)` afgetrokken (strohalmeffect in de tussenruimte).

**Buiten 250 km:**

`Sog = 20 · min(1; (d1 − 250)/500) · maturity · (0,65 + 0,35 · min(1,5; g_r/110)) · (0,55 + 0,45 · massAmp)`

`Delta = clamp(positiver Impuls − Abschlag − Sog; −25; +25)`, afgerond op 0,1.

**Classificatie:** `Delta ≥ +4` → inhaalsprong (groen/turkoois), `Delta ≤ −3` → leegloopdruk/strohalmeffect (rood/oranje), daartussen neutraal. In fase 0 zijn er geen actieve hubs, alle regio's zijn neutraal (delta 0). Met elke uitbouwfase groeit het aantal regio's in de inhaalradius; perifere gebieden zonder TSB-aansluiting (bijv. Scandinavië, Britse eilanden, delen van Zuidoost-Europa) vallen steeds meer onder de zuigkracht. De modus kan in de zijbalk worden omgeschakeld tussen **„Huidige welvaart (bbp/KKS)"** (choropleth volgens `g_r`) en **„TSB-pulleffect (delta)"**; de regio-popup toont naam, land, bbp/KKS, jaar, afstand tot de dichtstbijzijnde hub, pull-delta, classificatie en bereikbare economische massa.

**Grenzen:** Het gravitatiemodel is een heuristisch scenario- en communicatiehulpmiddel. Het beeldt noch algemene evenwichts-, noch verleggings- of grondprijseffecten af; de centroïden zijn vlakzwaartepunten, geen bevolkingsgewogen centra; de coëfficiënten zijn instelbare modelaannames (`src_16`), geen econometrisch geschatte elasticiteiten.

## 7. Gegevens- en bronbinding

| Bestand | Inhoud | Bron |
|---|---|---|
| `data/live_snapshot.json` | Live-bouwplaatsen/waarschuwingen, dempingsfactoren | `src_09` |
| `data/nuts2_prosperity.geojson` | 279 NUTS-2-regio's, bbp/KKS, centroïden | `src_10` |
| `data/terminals.json` | 41 terminals incl. `baseline_teu_day`, `max_teu_day` | Referentiekaart + `src_15` (modelaanname) |
| `data/sources.json` | Centrale bronnen- en referentielijst | alle |
| `js/simulation.js` | Graaf-, tegendruk-, rebound- en gravitatie-engine | – |

Alle empirische waarden in het paper en in de popups worden via `data/sources.json` gerefereerd; modelparameters zijn daar als `type: "model_assumption"` gemarkeerd en in de sensitiviteitsrekenmachine variabel.
