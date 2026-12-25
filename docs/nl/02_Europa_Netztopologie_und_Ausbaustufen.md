# TSB Europa-Backbone – Netwerktopologie en uitbouwfasen

> **Kort samengevat:** 41 reële goederenoverslagplaatsen, 18 transitsnelwegen, 10 ongevulde macroruiten, 11 pilottracés, 8 dwarsverbindingen/aanvoerlijnen en 10 uitbouwfasen van 2026 tot 2055 – aangevuld met TEN-T-spoor, 10 binnenwaterwegen/kanalen en 3 shortsea-autosnelwegen als taboe-bestand.

## 1. Topologie in één zin

De TSB Europa-Backbone is een **pan-Europees kettinghemel**: tien gesloten macroruiten (Z1–Z10) vormen de mazen, pilottracés (P1–P10, incl. P4a/P4b) en dwarsverbindingen sluiten de mazen en verdichten ze. Elke ruit is zo geconstrueerd dat bij uitval van één rand een omloop via de overige randen mogelijk blijft (**N-1-redundantie**). De ruiten zijn op de kaart **ongevuld** (`fillOpacity: 0`) en in kleur duidelijk te onderscheiden; ze markeren corridors, geen oppervlakten.

## 2. Noordarchitectuur: geen Fehmarn-ring

De Fehmarnbelttunnel blijft **strikt TEN-T-spoor** en wordt niet door een TSB-ring over de Belt geleid. Zo ontstaat geen concurrentie met het spoor en met de veerverbindingen op de Oostzee. De TSB-noordarchitectuur zet in plaats daarvan op drie elementen:

- **TSB-aanvoerlijn Lübeck-Travemünde (Skandinavienkai) – Hamburg CTA** (dwarsverbinding B1, 75 km, fase 5): korte, krachtige aanvoerlijn tussen Skandinavienkai en Hamburg.
- **P7: Lübeck-Travemünde – GVZ Berlin Süd (Großbeeren) – Poznań – Warszawa-Praga** (780 km, fase 5): doorgaande as van de Oostzee via Berlijn en Poznań naar Warschau.
- **P6: Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga** (340 km, fase 5): directe Oostzee-havenbrug van de diepwaterhaven Gdańsk naar het Poolse hinterland.

De route P7 kruist bij Poznań de oost-westas (ca. 52,40° N, 16,92° O) en ligt daarmee geografisch op de as Berlijn–Poznań–Warschau, zonder daar een extra overslagplaats te verzinnen.

## 3. Macroruiten (kettinghemel, ongevuld)

| ID | Macroruit | Fase | Omtrek | Knooppunten / verloop | Functie |
|---|---|---|---|---|---|
| Z1 | Boheemse ruit | 3 | 1.120 km | Neurenberg/Feucht – Dresde – Praag – Wenen – Linz – Neurenberg/Feucht | Kerncel Midden-Europa; N-1-ringsluiting rond het Ertsgebergte |
| Z3 | Haven-binnenland | 4 | 1.450 km | Duisburg Logport – Lehrte – Dresde – Frankfurt Ost – Duisburg Logport | Verbindt Noordzee-/Rijnhavens met het binnenland en de oostelijke assen |
| Z10 | Donau-Adrië | 4 | 1.240 km | Wenen – Boedapest – Triëst – Linz – Wenen | toegang tot de Adriatische Zee en Donau-corridor; alternatief bij laagwater |
| Z4 | Noordoost-ruit (Berlijn) | 6 | 1.320 km | GVZ Berlin Süd – Warschau – Praag – Dresde – GVZ Berlin Süd | Sluit het noordoosten aan op de kettinghemel |
| Z9 | Polen-ruit | 6 | 1.180 km | Warschau – Sławków – Brno – Praag – Łódź – Warschau | Ontsluit Polen en het meest oostelijke breedspoor-/KV-knooppunt Sławków |
| Z2 | Rijn-Rhône | 7 | 1.380 km | Neurenberg/Feucht – Frankfurt Ost – Bazel – Lyon – Stuttgart – Neurenberg/Feucht | As Rijn–Rhône met Zwitserse aansluiting |
| Z5 | Westalpen | 7 | 980 km | Bazel – Lyon – Turijn – Milaan – Bazel | Ringsluiting Westalpen (Lyon–Turijn) met aansluiting op Italië |
| Z6 | Frankrijk | 8 | 2.150 km | Parijs – Lyon – Marseille-Fos – Bordeaux – Parijs | Nationale Frankrijk-ruit met toegang tot Atlantische Oceaan en Middellandse Zee |
| Z7 | Iberië | 8 | 1.650 km | Barcelona – Madrid – Algeciras – Valencia – Barcelona | Iberisch schiereiland incl. Pyreneeën-spoorbreedtebrug (P5) |
| Z8 | Italië | 8 | 1.680 km | Milaan – Verona – Triëst – Napels – Genua – Milaan | Italië-ruit met Adriatische, Tyrreense en Ligurische kust |

**Waarom ongevuld?** De ruiten zijn ringcorridors. Een vlakke inkleuring zou snelwegen, waterwegen en TEN-T-sporen bedekken en ten onrechte ruimteclaims suggereren. De contour (met `fillOpacity: 0`) en een gecentreerd cellabel maken de cel eenduidig identificeerbaar.

## 4. Pilottracés P1–P10

De nummering volgt het referentieconcept: P4 wordt als **P4a** en **P4b** gevoerd; daardoor ontstaan 11 lijnsegmenten.

| ID | Fase | Lengte | Verloop | Doel |
|---|---|---|---|---|
| P1 | 1 | 150 km | Dresden-Friedrichstadt – Praha-Uhříněves | Eerste Ertsgebergte-havenbrug; ontlast A17/D8 |
| P4a | 1 | 150 km | Hamburg CTA – MegaHub Lehrte | Noordzee-havenbrug naar het binnenland |
| P4b | 1 | 205 km | Rotterdam Maasvlakte II – Duisburg Logport | Rijnmond–Ruhrgebied; ontlast A3/A12 |
| P2 | 2 | 280 km | GVZ Nürnberg/Feucht – Pilsen-Nýřany – Praha-Uhříněves | Aansluiting van het superknooppunt op Bohemen |
| P3 | 2 | 200 km | GVZ Nürnberg/Feucht – DUSS Kornwestheim (Stuttgart) | Zuid-Duitse oost-westverbinding |
| P9 | 4 | 245 km | WienCont – BILK Budapest | Donau-Adrië-aanvoerlijn |
| P6 | 5 | 340 km | Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga | Directe Oostzee-havenbrug Gdańsk–Warschau |
| P7 | 5 | 780 km | Skandinavienkai (Lübeck) – GVZ Berlin Süd – Poznań – Warszawa-Praga | Noordas zonder Fehmarn-ring |
| P8 | 7 | 290 km | Quadrante Europa (Verona) – Milano Melzo – SITO Orbassano (Turijn) | Verdichting Noord-Italië |
| P10 | 7 | 310 km | Lyon Vénissieux – SITO Orbassano (Westalpen) | Directe brug Lyon–Turijn |
| P5 | 8 | 420 km | Barcelona BEST – Marseille-Fos 2XL (Pyreneeën) | Pyreneeën-spoorbreedtebrug (normaalspoor in TSB-exploitatie) |

## 4.1 Bouwdeel 0 – Beierse kern: Neurenberg ↔ lus Feucht ↔ Sengenthal ↔ Regensburg (tweerichtingsuitbouw)

Bouwdeel 0 is een bouwlogistieke voorfase **vóór Fase 1** en laat de bestaande 10 fasen, 41 terminals en 11 proeftracés ongemoeid. Het maakt de Europa-Backbone fysiek startbaar en dient tegelijk als echt referentiesegment voor het SCE-puntensysteem (`docs/03` sectie 3.1, `docs/05` sectie 5.1, `data/cooperative_model.json#baulos0_reference`). Alle lengtes, coördinaten en parameters zijn **[Modelaanname]**; fysieke tracé en vergunningen blijven open.

**Bouwdeel 0a (pilotkern, ~38 km as + ~6,5 km lus):**
- **Start bij de Max Bögl prefabfabriek Sengenthal:** industriële serieproductie van baanliggers/pilaren, **860 m TSB-testbaan (sinds 2012)** en **fabrieksspooraansluiting vanuit Neumarkt (Opper-Palts, sinds 1992)**. Grondstoffen (toeslagstoffen, cement, voorspanstaal, 525 kV-kabeltrommels) komen per trein; pilaren en liggers gaan via **voor-kop-bouw** over de verlengde testbaan of een meegroeiende bouwshuttle naar het montagefront — geen zware vrachtwagenlawine.
- **Hoofdas / transito-bypass:** fabriek Sengenthal – A6/Südwesttangente – **bayernhafen Neurenberg / GVZ & Feucht**; doorgaand verkeer blijft op lijnsnelheid.
- **Offline-lus bedrijvenpark Feucht / A6:** wissel naar een gesloten eenrichtingslus, automatisch aandoen van stakeholderstations (containerstation/GVZ, distributiehub park, A6/A73-overdracht), invoegwissel met versnellingsbaan en digitaal **slot merging** terug in de transito-stroom. Bij volle stations rijdt de eenheid nog een ronde of gebruikt een bufferspoor; de hoofdcorridor wordt nooit geblokkeerd.
- **Direct voordeel:** pendelcontainerverkeer haven ↔ containerstation ↔ parkhubs ontlast Südwesttangente, A6 en A73; bayernhafen Neurenberg wordt **Extended Gate Rotterdam** (geautomatiseerde binnenlandse hub).
- **Tweerichtingsuitbouw vanuit de centrale bouwhub Sengenthal:** de voor-kop-bouw groeit naar het noordwesten (0a: Sengenthal → lus Feucht → Bayernhafen Neurenberg/GVZ, ~38 km as + ~6,5 km lus) en naar het zuidoosten (0b: Sengenthal → A3-as → **bayernhafen Regensburg**, ~65–70 km, vast doel). 0b omzeilt weeronafhankelijk de **boven-Donau inclusief de Main-Donau-sluizen** die gevoelig zijn voor laagwater en koppelt Neurenberg + Regensburg tot een zeer redundante Beierse **dubbele hub**; geen vervanging van de waterweg, maar een veerkrachtige landbrug.
- **Bulkgoederen van beide havens en elementlevering aan bouwplaatsen:** Via de 0a/0b-as en de fabrieksspooraansluiting bevoorraden **beide Beierse havens (Neurenberg/GVZ en Regensburg)** de fabriek Sengenthal met bulkgoederen en grondstoffen (toeslagstoffen, cement, voorspanstaal, 525 kV-kabeltrommels); omgekeerd levert de fabriek liggers en pilaren uit serieproductie aan bouwplaatsen van de Backbone — bijv. voor de **route naar Praag (P2: GVZ Neurenberg/Feucht – Pilsen – Praha)**.

**Planologisch-juridisch kader – voorbelast bundelingscorridor met verlaagd geschillenrisico (geen vergunningsvrije corridor):** De ligging langs **A3** (richting Regensburg) en **A6 / A73 / Südwesttangente** (richting Feucht/Neurenberg) benut het wettelijke **bundelingsbeginsel** en voorbelaste zones; dit vermindert nieuwe landschapsversnippering en vergemakkelijkt de MER, die verplicht blijft. Vier concrete horden zijn in het model verankerd:
- **Bebouwingsverbodszone (§ 9 FStrG):** 40 m bebouwingsverbod / 100 m bouwbeperking vanaf de rijbaanrand; verplichte instemming van **Autobahn GmbH des Bundes** (botsbescherming voor pilaren, onderhoudstoegangen, openhouden van toekomstige rijstrookuitbreidingen).
- **Eigen sectoraal planrecht:** De magneetzweefbaan valt noch onder wegenrecht noch onder klassiek spoorwegrecht, maar onder de **Allgemeines Magnetschwebebahngesetz (AMbG)** en een aparte planprocedure met MER – ook direct naast een autosnelweg.
- **Vergunningsstatus (nov. 2025):** De algemene exploitatievergunning voor openbare magneetzweefbanen op grond van § 5 AMbG is verleend (EBA, 19.11.2025, TSB Betrieb GmbH) – **geen blanco tracévergunning**. Tracégebonden planprocedure (incl. MER, § 9 FStrG, wissels/knooppunten) en de overdracht van TSB Cargo-parameters (belastingen, continu bedrijf, wissels/overslag, interfaces) naar lange corridors blijven in het vergunnings- en toetsingstraject.
- **Cargo-parameters & governance:** De algemene AMbG-vergunning is een sterk startpunt; in bovengronds goederenbedrijf vermindert de verhoging conflicten met wegverkeer, maar vervangt zij noch de tracégebonden planprocedure noch het bewijs van zware/cargo-parameters (lijn- en puntlasten op draagweg/steunpunten, incl. zwaartepunt van de nuttige lading en dynamische verhogingen bij 150 km/h, luchtspleet- en magneetkrachtreserves voor zware containers, wissel-/knooppunt-/remenergie-lastgevallen, windbelasting, storingsgevolgen) in continu bedrijf. Type- en cargo-uitbreiding is in het eigen belang van de fabrikant, maar mag niet worden vermengd met coöperatieve governance uit oogpunt van aanbesteding en staatssteun.
- **Beschermde gebieden langs de corridor:** **Nürnberger Reichswald** (bannwald-/beschermd gebiedsstatus) tussen Sengenthal, Feucht en bayernhafen Neurenberg en kwetsbare dal- en bosvakken op de A3-as richting Regensburg; toetsing van beschermde gebieden, bannwald en compensatie blijft verplicht.
- **Knooppunten in plaats van vrije baan:** De vrije baan naast de autosnelweg is relatief eenvoudiger; het echte vergunningswerk zit in de autosnelwegknooppunten (**AK Neurenberg-Zuid / AK Altdorf**), de **lus bedrijvenpark Feucht** en de toegangen tot de **Beierse havens**.
**Autobahn GmbH des Bundes** is verankerd als infrastructuurpartner voor randstroken/bundelingsgebieden en § 9 FStrG-coördinatie tegen gecapte backbone-aandelen in de SCE-acteursmatrix (`docs/03` sectie 3.1, `data/cooperative_model.json`).

**Kostenscheiding (pilot vs. regulier net):** fabrieksspooraansluiting, 860 m testbaan en voor-kop-bouw zijn uitsluitend bouwlogistiek van bouwdeel 0 (`data/cost_model.json#baulos0_logistics`, `pilot_only: true`, `regular_network_capex_untouched: true`). Reguliere kilometerkosten (22,5 mln €/km standaard) en de Europa-Backbone-berekening blijven ongewijzigd; geen generalisatie van pilotvoordelen naar P1/P2/P3, ruiten of volledige EU-uitbouw.

**Dataverankering:** topologie in `data/tsb_network.json#baulos0` en `data/route_variants.json#baulos0_route`; zuid-ankervlaggen op bestaande terminal `NUE` in `data/terminals.json` (terminalaantal blijft 41) en vaste 0b-anker `REGENSBURG_HAFEN` in `data/tsb_network.json#baulos0.anchors` (buiten de 41-terminallijst); bouwlogistieke parameters in `data/cost_model.json#baulos0_logistics`; SCE-referentiesegment in `data/cooperative_model.json#baulos0_reference`; deterministische verificatie in `tests/cooperative_model.test.mjs`.

## 5. Dwarsverbindingen en aanvoerlijnen

| ID | Fase | Lengte | Verloop | Opmerking |
|---|---|---|---|---|
| B1 | 5 | 75 km | Lübeck-Travemünde (Skandinavienkai) – Hamburg CTA | TSB-aanvoerlijn **in plaats van** Fehmarn-ring |
| B2 | 4 | 195 km | Antwerpen Deurganckdok – Duisburg Logport | Aftakking naar de ruit Haven-binnenland |
| B3 | 9 | 1.380 km | Boedapest – Belgrado – Sofia – Piraeus PCT | Balkan-Egeïsche Zee-as |
| B4 | 9 | 1.120 km | Boedapest – Constanța CSCT – Sofia-West | Ringsluiting Zwarte Zee |
| B5 | 9 | 430 km | Praha-Uhříněves – Brno Heršpice – Sławków | Dwarsverbinding Bohemen–Moravië–Polen |
| B6 | 9 | 350 km | Frankfurt Ost – MegaHub Lehrte | Verdichting Rijn-Main–Nedersaksen |
| B7 | 9 | 170 km | GVZ Nürnberg/Feucht – München-Riem | Brenner-aanvoer en verdichting zuiden |
| B8 | 9 | 570 km | Gennevilliers (Parijs) – Frankfurt Ost | Verbinding Frankrijk–Midden-Europa |

## 6. Bestaande infrastructuur als taboelaag

De bestaande netwerken worden als **taboelaag** gevoerd: de TSB-backbone bouwt geen concurrentie op, maar ontlast, verbindt en waarborgt veerkracht.

### 6.1 TEN-T-spoor (7 corridors)

1. **Rijn-Alpen / NEAT (Gotthard):** Rotterdam – Duisburg – Bazel – Milaan – Genua.
2. **Scandinavië-Middellandse Zee (Brenner):** Hamburg – Hannover – München – Verona.
3. **Fehmarnbelttunnel-spoor (bestaand / taboe):** Hamburg – Lübeck – Fehmarnbelt – Kopenhagen – Malmö. **Geen TSB-ring over de Belt.**
4. **Oostzee-Adriatische Zee-spoor:** Gdańsk – Sławków – Wenen – Triëst.
5. **Noordzee-Oostzee-spoor:** Rotterdam – Hannover – Berlijn – Warschau.
6. **Middellandse Zee-corridor (spoor):** Algeciras – Valencia – Barcelona – Lyon – Milaan – Boedapest.
7. **Orient / Oost-Middellandse Zee-spoor:** Wenen – Boedapest – Belgrado – Piraeus.

### 6.2 Binnenwaterwegen en kanalen (10)

| Nr. | Waterweg | Type | Opmerking |
|---|---|---|---|
| W1 | Rijn | Rivier | Belangrijkste binnenwaterweg; capaciteitsgrenzen bij laagwater |
| W2 | Donau (tot Constanța) | Rivier | **Laagwaterrisico:** seizoensgebonden schommelende peilen; TSB als jaarrond landbrug |
| W3 | Main & Main-Donaukanaal | Kanaal | Verbinding Rijn–Donau; aansluiting Neurenberg/Feucht |
| W4 | Elbe | Rivier | Aanvoer Hamburg–Dresde–Praag; laagwaterperiodes mogelijk |
| W5 | Mittellandkanal / DEK | Kanaal | Oost-westas met aansluiting op Elbe-Havelkanaal en Berlijn |
| W6 | Moezel | Rivier | Rijn-aanvoer voor Lotharingen en Luxemburg |
| W7 | Rhône & Saône | Rivier | As Zuid-Frankrijk tot Marseille-Fos |
| W8 | Seine | Rivier | Parijs/Gennevilliers als binnenhavenknooppunt |
| W9 | Po | Rivier | Noord-Italiaanse waterweg richting Adriatische Zee |
| W10 | Oder & Gliwice-kanaal | Rivier/kanaal | Waterweg richting Silezië; vult de Polen-ruit aan |

### 6.3 Short sea shipping (3 maritieme autosnelwegen)

- **Noordzee–Het Kanaal–Gibraltar–Middellandse Zee:** Rotterdam – Atlantische Oceaan – Algeciras – Valencia – Barcelona – Marseille – Genua.
- **Oostzee (Lübeck–Gdańsk–Scandinavië):** Skandinavienkai – Kopenhagen – Gdańsk.
- **Adriatische Zee–Egeïsche Zee (Triëst–Piraeus):** Triëst – Adriatische Zee – Piraeus.

## 7. De 10 uitbouwfasen 2026–2055

De tijdlijnfasen 0 tot 9 zijn de tien uitbouwfasen. De KPI-waarden komen uit het kaartmodel (afgerond; gemiddelde snelwegbeblasting = rekenkundig gemiddelde over 18 corridors).

| Fase | Periode | Zwaartepunt | Nieuw in deze fase | Terminals | TSB-km | Bespaarde vrachtwagens/dag | Gem. belasting zonder → met TSB |
|---|---|---|---|---|---|---|---|
| 0 | 2026 | Huidige situatie zonder TSB | – | 0 / 41 | 0 | 0 | 116 % → 116 % |
| 1 | 2028–2030 | Eerste pilots | P1, P4a, P4b | 6 / 41 | 505 | 38.468 | 119 % → 107 % |
| 2 | 2030–2033 | Superknooppunt Neurenberg/Feucht | P2, P3 | 9 / 41 | 985 | 61.947 | 121 % → 103 % |
| 3 | 2033–2036 | Boheemse ruit | Z1 | 13 / 41 | 2.105 | 97.064 | 125 % → 96 % |
| 4 | 2036–2039 | Haven-binnenland & Donau-Adrië | Z3, Z10, P9, B2 | 17 / 41 | 5.235 | 139.462 | 129 % → 87 % |
| 5 | 2039–2042 | Noordelijke aanvoerlijn & Oostzee-havenbrug | P6, P7, B1 | 22 / 41 | 6.430 | 168.301 | 134 % → 83 % |
| 6 | 2042–2045 | Noordoost- en Polen-ruit | Z4, Z9 | 24 / 41 | 8.930 | 193.312 | 138 % → 80 % |
| 7 | 2045–2048 | Rijn-Rhône & Westalpen | Z2, Z5, P8, P10 | 30 / 41 | 11.890 | 243.049 | 144 % → 70 % |
| 8 | 2048–2052 | Frankrijk, Iberië & Italië | Z6, Z7, Z8, P5 | 37 / 41 | 17.790 | 293.338 | 150 % → 61 % |
| 9 | 2052–2055 | Volledige uitbouw kettinghemel | B3–B8 (Balkan-Egeïsche Zee, Zwarte Zee, dwarsverbindingen) | 41 / 41 | 21.810 | 90.202 (TSB: 103.680 / 515.887; spill 222.385) | 171 % → 140 % |

*Opmerking fase 9:* simulatiewaarde met live demping en fysieke randcapaciteit (5.760 vrachtwagenequiv./dag per dubbelspoor): door TSB bediend volume **103.680 vrachtwagens/dag** van 515.887 totaal; bespaard **90.202 vrachtwagens/dag (−17,5 %)**, gemiddelde belasting 171 % → 140 %, 18 overbelaste randen, spill **222.385 vrachtwagens/dag**; incl. 10 % rebound en 3.110 vrachtwagens/dag trechter. De eerdere lineaire lengteformule zonder fysieke capaciteit is vervangen; `reliefRules` en `tsbShiftPct` zijn exogene scenario-inputs (M7).

**Leeswijzer:** De fasen 4 en 9 bevatten extra dwarsverbindingen (B2 resp. B3–B8) die niet altijd in de korte titel worden genoemd. Fase 5 bevat met P7 en B1 de noordarchitectuur zonder Fehmarn-ring. In fase 9 zijn 17 van de 18 snelwegcorridors groen (< 70 %); MW7 (Rotterdam–Duisburg) ligt met 70 % in het gele bereik.

## 8. Effectmodel van de 18 transitsnelwegen

Alle 18 corridors stijgen zonder TSB tot 2055 naar een belasting van 139–178 % (alle > 115 %, dus in het instortingsbereik). Met TSB daalt de belasting afhankelijk van de vrijgeschakelde ontlastingsregels en de gemaximeerde maximale ontlasting van 75 %.

**Formules per snelweg `h` en fase `s` met jaar `Y(s)`:**

1. Groeifactor: `G = (1 + annualGrowth_h)^(Y(s) − 2026)`
2. Zonder TSB: `Vrachtwagens_zonder = round(baseLkw_h × G)` en `Belasting_zonder = round(baseLoad2026_h × G)`
3. Ontlasting: `r = min(0,75; Σ pct voor alle regels met step ≤ s)`
4. Met TSB: `Vrachtwagens_met = round(Vrachtwagens_zonder × (1 − r))` en `Belasting_met = round(Belasting_zonder × (1 − r))`
5. Bespaard: `Vrachtwagens_bespaard = Vrachtwagens_zonder − Vrachtwagens_met`

**Kleur- en statuslogica van de belasting (met TSB):**

| Belasting | Kleur | Status |
|---|---|---|
| > 115 % | Magenta `#ff0055` | Instorting |
| 100–115 % | Rood `#ef4444` | Overbelast |
| 85–99 % | Oranje `#f59e0b` | Zwaar belast |
| 70–84 % | Geel `#eab308` | Genormaliseerd |
| < 70 % | Groen `#10b981` | Vlot / ontlast |

**Aannames en grenzen:** De basiswaarden 2026 (104–128 % belasting, 12.000–29.500 vrachtwagens/dag) en de jaarlijkse groeivoeten (1,0–1,3 %) zijn planningsaannames uit het referentieconcept. Het model beeldt geen bouwplaatsen, dagverloop, verleggingseffecten tussen corridors, inductie of capaciteitsgrenzen van afzonderlijke terminals af. Het is een transparante, deterministische heuristiek voor communicatie en scenariovergelijking – geen officieel deskundigenrapport. De ontlastingsregels zijn zo gekalibreerd dat ze de uitbouw van de betreffende TSB-tracés en dwarsverbindingen aannemelijk maken.

## 9. Terminalcategorieën en drukschaal

| Categorie | Aantal | Voorbeelden | Symbool |
|---|---|---|---|
| Zeehaven-terminal | 14 | Rotterdam Maasvlakte II, Antwerpen Deurganckdok, Hamburg CTA, Gdańsk Baltic Hub, Triëst, Genua, Marseille-Fos, Piraeus | Anker |
| KV-station / GVZ | 21 | Praha-Uhříněves, MegaHub Lehrte, Kornwestheim, Warszawa-Praga, Quadrante Europa (Verona), Madrid Vicálvaro | Container + spoor |
| Binnenhaven-terminal | 5 | Duisburg Logport, WienCont, Lyon Vénissieux, Gennevilliers, Linz-Stadthafen | Schip + golven |
| Superknooppunt GVZ / snelweg-hub | 1 | Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht | Hub-ster |

**Goederendruk (`pressure` 1–5):** De pulsring schaalt met de druk van 14 px (fase 1) via 24 px, 36 px en 52 px tot 72 px (fase 5). Niet-aangesloten terminals pulseren in waarschuwingsrood/oranje (druk 4–5 rood, 3 oranje, 1–2 amber). Zodra een terminal in de huidige fase is aangesloten, schakelt de puls naar smaragdgroen/cyaan en krimpt hij tot 65 % van de oorspronkelijke diameter (–35 %).

## 10. Kaart- en datamodel

| Bestand | Inhoud |
|---|---|
| `data/terminals.json` | 41 reële goederenoverslagplaatsen met type, druk, aansluitfase, korte tekst, land en coördinaten |
| `data/highways.json` | 18 transitsnelwegen met basis-vrachtwagens/dag, basisbelasting 2026, groei, ontlastingsregels, coördinaten |
| `data/baseline_infra.json` | TEN-T-spoor (7), binnenwaterwegen/kanalen (10), short sea (3) en taboeregel |
| `data/tsb_network.json` | Pilottracés (11), macroruiten (10, ongevuld), dwarsverbindingen (8), uitbouwfasen (10) |

De **GeoJSON-export** (`tsb_europa_backbone.geojson`) bevat alle in de zijbalk actieve lagen voor de huidige fase – inclusief ontlastingsmetrieken per snelweg, aansluitstatus per terminal en `fill-opacity: 0` voor macroruiten. Niet-actieve lagen of uitgeschakelde niveaus worden niet geëxporteerd.

**Basemaps:** Uitsluitend Esri ArcGIS MapServer-tiles zonder API-key: Dark Gray Canvas (standaard, met referentielabels), Light Gray Canvas, World Topo Map en World Street Map. Geen Carto, geen OSM-tileserver.

## 11. Open punten van de netwerkontwikkeling

- **Capaciteitsbewijs op knooppunten:** Overslagcapaciteit, bufferruimte en aanvoer (E-vrachtwagen, spoor, binnenwaterweg) moeten per terminal locatiespecifiek worden getoetst.
- **Detailplanning van tracés:** De kaartlijnen zijn corridors tussen reële knooppunten; de fysieke tracering (pijlerlocaties, natuurbescherming, nabijheid van bebouwing, kruisingen) volgt in latere planningsfasen.
- **Grensoverschrijdende vergunningen:** Met name Alpenovergangen, de Pyreneeën-spoorbreedtebrug en de Balkan-Egeïsche Zee vereisen bilaterale of multilaterale procedures en normen.
- **Veerkracht bij laagwater:** De Donau blijft ondanks TSB een dragende pijler; TSB creëert een extra, weeronafhankelijkere optie, maar vervangt de waterweg niet.
- **Monitoring:** Elke uitbouwfase wordt begeleid door een voor- en nameting (vrachtwagentellingen, verleggingsaandelen, CO₂, beschikbaarheid, kosten); de kaart wordt met reële meetwaarden bijgewerkt.
