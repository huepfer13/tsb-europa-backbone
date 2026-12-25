# TSB Europe Backbone – Network Topology and Build-out Stages

> **In brief:** 41 real freight hubs, 18 transit motorways, 10 unfilled macro diamonds, 11 pilot routes, 8 cross-braces/feeders and 10 build-out stages from 2026 to 2055 – complemented by TEN-T rail, 10 inland waterways/canals and 3 short-sea motorways as no-go baseline layers.

## 1. Topology in one sentence

The TSB Europe Backbone is a **European chainmail**: ten closed macro diamonds (Z1–Z10) form the mesh, pilot routes (P1–P10, incl. P4a/P4b) and cross-braces close and densify it. Every diamond allows a detour via its remaining edges if one edge fails (**N-1 redundancy**). Diamonds are rendered **unfilled** (`fillOpacity: 0`) to mark corridors rather than areas.

## 2. Northern architecture: no Fehmarn ring

The Fehmarnbelt tunnel remains **strictly TEN-T rail**; there is no TSB ring across the Belt and no competition with rail or Baltic ferries. The northern TSB architecture consists of:

- **TSB feeder Lübeck-Travemünde (Skandinavienkai) – Hamburg CTA** (cross-brace B1, 75 km, stage 5).
- **P7: Lübeck-Travemünde – GVZ Berlin Süd (Großbeeren) – Poznań – Warszawa-Praga** (780 km, stage 5), a continuous west–east axis along Berlin–Poznań–Warsaw.
- **P6: Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga** (340 km, stage 5), a direct Baltic port bridge from Gdańsk into the Polish hinterland.

Route P7 crosses the east–west axis at Poznań (approx. 52.40° N, 16.92° E) and thus geographically follows the Berlin–Poznań–Warsaw axis without inventing an additional hub there.

## 3. Macro diamonds (chainmail, unfilled)

| ID | Macro diamond | Stage | Perimeter | Nodes / course | Function |
|---|---|---|---|---|---|
| Z1 | Bohemian Diamond | 3 | 1,120 km | Nürnberg/Feucht – Dresden – Prague – Vienna – Linz – Nürnberg | Central European core cell; N-1 ring around the Ore Mountains |
| Z3 | Port–Hinterland | 4 | 1,450 km | Duisburg – Lehrte – Dresden – Frankfurt – Duisburg | Links North Sea/Rhine ports with the hinterland and eastern axes |
| Z10 | Danube–Adriatic | 4 | 1,240 km | Vienna – Budapest – Trieste – Linz – Vienna | Adriatic access and Danube corridor; alternative during low water |
| Z4 | North-East Diamond (Berlin) | 6 | 1,320 km | Berlin Süd – Warsaw – Prague – Dresden – Berlin Süd | Connects the north-east to the chainmail |
| Z9 | Poland Diamond | 6 | 1,180 km | Warsaw – Sławków – Brno – Prague – Łódź – Warsaw | Opens Poland and the easternmost broad-gauge/KV hub Sławków |
| Z2 | Rhine–Rhône | 7 | 1,380 km | Nürnberg – Frankfurt – Basel – Lyon – Stuttgart – Nürnberg | Rhine–Rhône axis with Swiss connection |
| Z5 | Western Alps | 7 | 980 km | Basel – Lyon – Turin – Milan – Basel | Western Alpine ring closure (Lyon–Turin) with Italian link |
| Z6 | France | 8 | 2,150 km | Paris – Lyon – Marseille-Fos – Bordeaux – Paris | French diamond with Atlantic and Mediterranean access |
| Z7 | Iberia | 8 | 1,650 km | Barcelona – Madrid – Algeciras – Valencia – Barcelona | Iberian Peninsula incl. Pyrenees gauge bridge (P5) |
| Z8 | Italy | 8 | 1,680 km | Milan – Verona – Trieste – Naples – Genoa – Milan | Italian diamond with Adriatic, Tyrrhenian and Ligurian coasts |

**Why unfilled?** The diamonds are ring corridors. Area shading would cover motorways, waterways and TEN-T rail and falsely suggest land claims. The outline (with `fillOpacity: 0`) and a centred cell label make each cell clearly identifiable.

## 4. Pilot routes P1–P10

| ID | Stage | Length | Route | Purpose |
|---|---|---|---|---|
| P1 | 1 | 150 km | Dresden-Friedrichstadt – Praha-Uhříněves | First Ore Mountains port bridge; relieves A17/D8 |
| P4a | 1 | 150 km | Hamburg CTA – MegaHub Lehrte | North Sea port bridge into the hinterland |
| P4b | 1 | 205 km | Rotterdam Maasvlakte II – Duisburg Logport | Rhine estuary–Ruhr area; relieves A3/A12 |
| P2 | 2 | 280 km | GVZ Nürnberg/Feucht – Pilsen-Nýřany – Praha-Uhříněves | Super-hub link to Bohemia |
| P3 | 2 | 200 km | GVZ Nürnberg/Feucht – DUSS Kornwestheim (Stuttgart) | Southern German east–west link |
| P9 | 4 | 245 km | WienCont – BILK Budapest | Danube–Adriatic feeder |
| P6 | 5 | 340 km | Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga | Direct Baltic port bridge Gdańsk–Warsaw |
| P7 | 5 | 780 km | Skandinavienkai (Lübeck) – GVZ Berlin Süd – Poznań – Warszawa-Praga | Northern axis without a Fehmarn ring |
| P8 | 7 | 290 km | Quadrante Europa (Verona) – Milano Melzo – SITO Orbassano (Turin) | Northern Italian densification |
| P10 | 7 | 310 km | Lyon Vénissieux – SITO Orbassano (Western Alps) | Direct Lyon–Turin bridge |
| P5 | 8 | 420 km | Barcelona BEST – Marseille-Fos 2XL (Pyrenees) | Pyrenees gauge bridge (standard gauge in TSB operation) |

*Numbering:* P4 is split into **P4a** and **P4b**, giving 11 line segments in total.

## 4.1 Package 0 – Bavarian nucleus: Nuremberg ↔ Feucht loop ↔ Sengenthal ↔ Regensburg (two-direction expansion)

Package 0 is a construction-logistics pre-stage **before Stage 1** and leaves the existing 10 stages, 41 terminals and 11 pilot routes unchanged. It makes the Europe Backbone physically startable and serves as the real reference segment for the SCE point system (`docs/03` Section 3.1, `docs/05` Section 5.1, `data/cooperative_model.json#baulos0_reference`). All lengths, coordinates and parameters are **[Model assumption]**; physical alignment and permits remain open.

**Package 0a (pilot nucleus, ~38 km axis + ~6.5 km loop):**
- **Start at the Max Bögl precast plant Sengenthal:** industrial series production for guideway beams/pillars, **860 m TSB test track (since 2012)** and **works rail siding from Neumarkt (Upper Palatinate, since 1992)**. Raw materials (aggregates, cement, prestressing steel, 525 kV cable drums) arrive by rail; pillars and beams travel to the erection front via **pre-head construction** along the extended test track or a growing construction shuttle — no heavy-truck avalanche.
- **Main axis / transit bypass:** Sengenthal plant – A6/Südwesttangente – **bayernhafen Nuremberg / GVZ & Feucht**; through transit remains at line speed.
- **Offline loop Feucht business park / A6:** turnout into a closed one-way loop, automatic visiting of stakeholder stations (container station/GVZ, business-park distribution hub, A6/A73 transfer), entry turnout with acceleration ramp and digital **slot merging** back into the transit stream. If stations are full, the unit does another loop or uses a buffer siding; the main corridor is never blocked.
- **Immediate benefit:** container pendulum traffic port ↔ container station ↔ business-park hubs relieves Südwesttangente, A6 and A73; bayernhafen Nuremberg becomes an **Extended Gate Rotterdam** (automated inland hub).
- **Two-direction expansion from the central Sengenthal build hub:** Pre-head construction grows north-west (0a: Sengenthal → Feucht loop → Bayernhafen Nuremberg/GVZ, ~38 km axis + ~6.5 km loop) and south-east (0b: Sengenthal → A3 axis → **bayernhafen Regensburg**, ~65–70 km, fixed target). 0b bypasses the low-water- and lock-sensitive **upper Danube including the Main-Danube Canal** weather-independently and couples Nuremberg + Regensburg into a highly redundant Bavarian **double hub**; not a replacement for the waterway, but a resilient land bridge.
- **Bulk goods from both ports and element delivery to construction sites:** Via the 0a/0b axis and works rail siding, **both Bavarian ports (Nuremberg/GVZ and Regensburg)** supply the Sengenthal plant with bulk goods and raw materials (aggregates, cement, prestressing steel, 525 kV cable drums); conversely the plant delivers guideway beams and pillars from series production to Backbone construction sites — e.g. for the **route to Prague (P2: GVZ Nuremberg/Feucht – Pilsen – Praha)**.

**Planning-law framework – pre-loaded bundling corridor with reduced litigation risk (not a permit-free corridor):** The alignment along **A3** (towards Regensburg) and **A6 / A73 / Südwesttangente** (towards Feucht/Nuremberg) uses the statutory **bundling principle** and pre-loaded corridors; this reduces new landscape fragmentation and eases the EIA, but the EIA remains mandatory. Four concrete hurdles are anchored in the model:
- **Construction prohibition zone (§ 9 FStrG):** 40 m construction prohibition / 100 m building restriction from the carriageway edge; mandatory approval by **Autobahn GmbH des Bundes** (impact protection for pillars, maintenance access, preserving future lane widening options).
- **Dedicated sector planning law:** The maglev system falls under neither road law nor classic rail law, but under the **General Maglev Act (AMbG)** and a dedicated plan-approval procedure with EIA – even immediately adjacent to a motorway.
- **Approval status (as of Nov 2025):** The general operating licence for public maglev lines under § 5 AMbG has been granted (EBA, 19 Nov 2025, TSB Betrieb GmbH) – **not a blanket route approval**. Route-specific plan approval (incl. EIA, § 9 FStrG, switches/nodes) and the transfer of TSB Cargo parameters (loads, continuous operation, switches/handling, interfaces) to long-haul/double-hub corridors remain in the approval and review path.
- **Cargo parameters & governance:** The general AMbG licence is a strong starting point; in overland freight operation, elevation reduces conflicts with road traffic but replaces neither route-specific plan approval nor proof of heavy-load/cargo parameters (guideway line and point loads incl. payload centre of gravity and dynamic amplification at 150 km/h, air-gap and magnetic-force reserves for heavy containers, switch/node/braking-energy load cases, wind loads, incident consequences) in continuous operation. Type and cargo extension is in the manufacturer's own interest, but must not be mixed with cooperative governance under procurement and state-aid law.
- **Protected areas along the corridor:** **Nuremberg Reichswald** (bannwald/protected-area status) between Sengenthal, Feucht and bayernhafen Nuremberg, plus sensitive valley and forest sections along the A3 axis towards Regensburg; protected-area, bannwald and compensation review remains mandatory.
- **Nodes rather than open line:** The open line alongside the motorway is comparatively easier; the real permitting effort lies at motorway interchanges (**AK Nuremberg-South / AK Altdorf**), the **Feucht business-park loop** and the entrances to the **Bavarian ports**.
**Autobahn GmbH des Bundes** is anchored as infrastructure partner for fringe strips/bundling areas and § 9 FStrG coordination against capped backbone shares in the SCE actor matrix (`docs/03` Section 3.1, `data/cooperative_model.json`).

**Cost separation (pilot vs. regular network):** works rail siding, 860 m test track and pre-head construction are exclusively Package 0 construction logistics (`data/cost_model.json#baulos0_logistics`, `pilot_only: true`, `regular_network_capex_untouched: true`). Regular per-km costs (22.5 m EUR/km default) and the Europe Backbone costing remain unchanged; no generalisation of pilot benefits to P1/P2/P3, diamonds or the EU full build-out.

**Data anchoring:** topology in `data/tsb_network.json#baulos0` and `data/route_variants.json#baulos0_route`; south-anchor flags on existing terminal `NUE` in `data/terminals.json` (terminal count remains 41) and fixed 0b anchor `REGENSBURG_HAFEN` in `data/tsb_network.json#baulos0.anchors` (not part of the 41-terminal list); construction-logistics parameters in `data/cost_model.json#baulos0_logistics`; SCE reference segment in `data/cooperative_model.json#baulos0_reference`; standalone business case in `data/cost_model.json#baulos0_business_case` (112.5 km, W4, strictly separated from P1); deterministic verification in `tests/cooperative_model.test.mjs` and `tests/simulation.test.mjs`.

## 5. Cross-braces and feeders

B1 (stage 5, 75 km) Lübeck–Hamburg; B2 (stage 4, 195 km) Antwerp–Duisburg; B3 (stage 9, 1,380 km) Budapest–Belgrade–Sofia–Piraeus; B4 (stage 9, 1,120 km) Budapest–Constanța–Sofia; B5 (stage 9, 430 km) Prague–Brno–Sławków; B6 (stage 9, 350 km) Frankfurt–Lehrte; B7 (stage 9, 170 km) Nürnberg–Munich; B8 (stage 9, 570 km) Paris–Frankfurt.

## 6. Existing infrastructure as no-go layers

Existing networks are kept as **no-go layers**: the TSB backbone does not compete but relieves, connects and secures resilience.

### 6.1 TEN-T rail (7 corridors)

1. **Rhine–Alpine / NEAT (Gotthard):** Rotterdam – Duisburg – Basel – Milan – Genoa.
2. **Scandinavia–Mediterranean (Brenner):** Hamburg – Hanover – Munich – Verona.
3. **Fehmarnbelt rail (existing / no-go):** Hamburg – Lübeck – Fehmarnbelt – Copenhagen – Malmö. **No TSB ring across the Belt.**
4. **Baltic–Adriatic rail:** Gdańsk – Sławków – Vienna – Trieste.
5. **North Sea–Baltic rail:** Rotterdam – Hanover – Berlin – Warsaw.
6. **Mediterranean corridor (rail):** Algeciras – Valencia – Barcelona – Lyon – Milan – Budapest.
7. **Orient / East-Med rail:** Vienna – Budapest – Belgrade – Piraeus.

### 6.2 Inland waterways and canals (10)

| No. | Waterway | Type | Note |
|---|---|---|---|
| W1 | Rhine | River | Most important inland waterway; capacity limits at low water |
| W2 | Danube (to Constanța) | River | **Low-water risk:** seasonally fluctuating levels; TSB as year-round land bridge |
| W3 | Main & Main-Danube Canal | Canal | Rhine–Danube link; connection Nuremberg/Feucht |
| W4 | Elbe | River | Feeder Hamburg–Dresden–Prague; low-water phases possible |
| W5 | Mittelland Canal / DEK | Canal | East–west axis connecting to Elbe-Havel Canal and Berlin |
| W6 | Moselle | River | Rhine feeder for Lorraine and Luxembourg |
| W7 | Rhône & Saône | River | Southern France axis to Marseille-Fos |
| W8 | Seine | River | Paris/Gennevilliers as inland-port hub |
| W9 | Po | River | Northern Italian waterway towards the Adriatic |
| W10 | Oder & Gliwice Canal | River/canal | Waterway towards Silesia; complements the Poland diamond |

### 6.3 Short-sea shipping (3 motorways of the sea)

- **North Sea–English Channel–Gibraltar–Mediterranean:** Rotterdam – Atlantic – Algeciras – Valencia – Barcelona – Marseille – Genoa.
- **Baltic Sea (Lübeck–Gdańsk–Scandinavia):** Skandinavienkai – Copenhagen – Gdańsk.
- **Adriatic–Aegean (Trieste–Piraeus):** Trieste – Adriatic – Piraeus.

## 7. The 10 build-out stages 2026–2055

Timeline stages 0 to 9 are the ten build-out stages. KPI values come from the map model (rounded; average motorway load = arithmetic mean over 18 corridors).

| Stage | Period | Focus | New elements | Terminals | TSB km | Trucks/day saved | Avg. load without → with TSB (base) |
|---|---|---|---|---|---|---|---|
| 0 | 2026 | Status quo without TSB | – | 0/41 | 0 | 0 | 116 % → 116 % |
| 1 | 2028–2030 | First pilots | P1, P4a, P4b | 6/41 | 505 | 38,468 | 119 % → 107 % |
| 2 | 2030–2033 | Super-hub Nürnberg/Feucht | P2, P3 | 9/41 | 985 | 61,947 | 121 % → 103 % |
| 3 | 2033–2036 | Bohemian Diamond | Z1 | 13/41 | 2,105 | 97,064 | 125 % → 96 % |
| 4 | 2036–2039 | Port–Hinterland & Danube–Adriatic | Z3, Z10, P9, B2 | 17/41 | 5,235 | 139,462 | 129 % → 87 % |
| 5 | 2039–2042 | Northern feeders & Baltic port bridge | P6, P7, B1 | 22/41 | 6,430 | 168,301 | 134 % → 83 % |
| 6 | 2042–2045 | North-East and Poland diamonds | Z4, Z9 | 24/41 | 8,930 | 193,312 | 138 % → 80 % |
| 7 | 2045–2048 | Rhine–Rhône & Western Alps | Z2, Z5, P8, P10 | 30/41 | 11,890 | 243,049 | 144 % → 70 % |
| 8 | 2048–2052 | France, Iberia & Italy | Z6, Z7, Z8, P5 | 37/41 | 17,790 | 293,338 | 150 % → 61 % |
| 9 | 2052–2055 | Full chainmail | B3–B8 (Balkan–Aegean, Black Sea, cross-braces) | 41/41 | 21,810 | 90,202 (TSB: 103,680 / 515,887; spill 222,385) | 171 % → 140 % |

*Note stage 9:* simulation value with live damping and physical edge capacity (5,760 truck equiv./day per double track): TSB-served volume **103,680 trucks/day** out of 515,887 total trucks/day; saved **90,202 trucks/day (−17.5 %)**, average load 171 % → 140 %, 18 overloaded edges, spill **222,385 trucks/day**; 10 % rebound and 3,110 trucks/day funnel are included. The previous linear length formula without physical capacity binding is replaced; `reliefRules` and `tsbShiftPct` are exogenous scenario inputs (M7).

**Reading guide:** stages 4 and 9 include additional cross-braces (B2 and B3–B8) not always named in the short title. Stage 5 includes the northern architecture with P7 and B1 without a Fehmarn ring. In stage 9, 17 of 18 motorway corridors are green (< 70 %); MW7 (Rotterdam–Duisburg) is yellow at 70 %.

## 8. Motorway impact model and limits

All 18 corridors rise to 139–178 % load without TSB by 2055 (all > 115 %, i.e. collapse range). With TSB, load falls depending on activated relief rules and the capped maximum relief of 75 %.

**Formulas per motorway `h` and stage `s` with year `Y(s)`:**

1. Growth factor: `G = (1 + annualGrowth_h)^(Y(s) − 2026)`
2. Without TSB: `LKW_without = round(baseLkw_h × G)` and `Load_without = round(baseLoad2026_h × G)`
3. Relief: `r = min(0.75; Σ pct for all rules with step ≤ s)`
4. With TSB: `LKW_with = round(LKW_without × (1 − r))` and `Load_with = round(Load_without × (1 − r))` (the interactive simulation additionally applies funnel effect, backpressure, rebound and N-1 routing)
5. Saved: `LKW_saved = LKW_without − LKW_with`

**Colour and status logic of load (with TSB):**

| Load | Colour | Status |
|---|---|---|
| > 115 % | Magenta `#ff0055` | Collapse |
| 100–115 % | Red `#ef4444` | Overloaded |
| 85–99 % | Orange `#f59e0b` | Highly loaded |
| 70–84 % | Yellow `#eab308` | Normalised |
| < 70 % | Green `#10b981` | Smooth / relieved |

**Assumptions and limits:** 2026 base values (104–128 % load, 12,000–29,500 trucks/day) and annual growth rates (1.0–1.3 %) are planning assumptions from the reference concept. The model does not represent roadworks, daily profiles, corridor-to-corridor diversion, induced demand or terminal capacity limits. It is a transparent deterministic heuristic for communication and scenario comparison – not an official appraisal. Relief rules are calibrated to plausibilise the build-out of the respective TSB routes and cross-braces.

## 9. Terminals and pressure scale

| Category | Count | Examples | Symbol |
|---|---|---|---|
| Seaport terminal | 14 | Rotterdam Maasvlakte II, Antwerp Deurganckdok, Hamburg CTA, Gdańsk Baltic Hub, Trieste, Genoa, Marseille-Fos, Piraeus | Anchor |
| Rail-road terminal / GVZ | 21 | Praha-Uhříněves, MegaHub Lehrte, Kornwestheim, Warszawa-Praga, Quadrante Europa (Verona), Madrid Vicálvaro | Container + track |
| Inland port terminal | 5 | Duisburg Logport, WienCont, Lyon Vénissieux, Gennevilliers, Linz-Stadthafen | Barge + waves |
| Super-hub GVZ / motorway hub | 1 | Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht | Hub star |

**Freight pressure (`pressure` 1–5):** pulse ring diameter scales from 14 px (pressure 1) via 24 px, 36 px and 52 px to 72 px (pressure 5). Disconnected terminals pulse in warning red/orange (pressure 4–5 red, 3 orange, 1–2 amber). Once connected at the current stage, the pulse turns emerald/cyan and shrinks to 65 % (−35 %). Backpressure changes the pulse to warning magenta.

## 10. Data model and limits

| File | Content |
|---|---|
| `data/terminals.json` | 41 real freight hubs with type, pressure, connection stage, short text, country and coordinates |
| `data/highways.json` | 18 transit motorways with base trucks/day, 2026 base load, growth, relief rules, coordinates |
| `data/baseline_infra.json` | TEN-T rail (7), inland waterways/canals (10), short sea (3) and no-go rule |
| `data/tsb_network.json` | Pilot routes (11), macro diamonds (10, unfilled), cross-braces (8), build-out stages (10) |

The **GeoJSON export** (`tsb_europa_backbone.geojson`) contains all sidebar-active layers for the current stage – including relief metrics per motorway, connection status per terminal and `fill-opacity: 0` for macro diamonds. Inactive or deselected layers are not exported.

**Basemaps:** exclusively Esri ArcGIS MapServer tiles without API key: Dark Gray Canvas (default, with reference labels), Light Gray Canvas, World Topo Map and World Street Map. No Carto, no OSM tile server.

## 11. Open points of network development

- **Capacity proof at nodes:** handling capacity, buffer areas and access (e-trucks, rail, inland waterway) must be verified site-specifically for each terminal.
- **Detailed alignment:** map lines are corridors between real nodes; physical alignment (pier locations, nature conservation, settlement proximity, crossings) follows in later planning stages.
- **Cross-border approvals:** Alpine crossings, the Pyrenees gauge bridge and Balkan–Aegean links in particular require bilateral/multilateral procedures and standards.
- **Low-water resilience:** the Danube remains a supporting pillar despite TSB; TSB adds a weather-independent option but does not replace the waterway.
- **Monitoring:** every build-out stage is accompanied by before/after monitoring (truck counts, modal shift, CO₂, availability, cost); the map is updated with real measurements.

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**
