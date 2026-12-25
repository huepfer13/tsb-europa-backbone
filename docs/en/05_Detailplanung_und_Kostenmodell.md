# TSB Europe Backbone – Detailed Planning and Cost Model

> **Purpose:** Transparent detailed planning of the three core corridors P1, P2 and P3 with variant comparison (A: motorway bundling, B: geological-topological contour alignment, C: conventional reference) and a traceable CAPEX, OPEX, TCO and BCR estimate based on public reference data (as of 2026). Every value is linked via `data/sources.json` or explicitly marked **[Model assumption]**.

## 1. Empirical and public reference basis

| Reference | Value | Source IDs | Relevance |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | 150 km/h regular service, 181 km/h record (Chengdu 2024), 10 % gradient, 45 m minimum radius, 180 containers/h per direction in a 20 s headway, 3.3 vs. 4.2 kWh/km, maintenance 0.27 vs. 0.87 EUR/km | `src_01` | Technical feasibility of contour alignments without base tunnels; OPEX advantage |
| TSB Nuremberg (City of Nuremberg) | Bauernfeindstraße–Klinikum Süd: ~71.1m EUR vs. 68.1m EUR tram, LOI 2024, **cancelled April 2026 due to forced transfers** | `src_02` | Shows that urban TSB islands fail – core thesis: intermodal long-distance freight backbone |
| TSB Spandau (Berlin Senate, Feb/Oct 2026) | 592.1–888.1m EUR cost estimate in dense urban areas, no neutral feasibility study | `src_03` | Critical counterpoint: cost risk in dense areas, 20–30m EUR/km |
| New rail line Dresden–Prague (Federal Government report 12 May 2026; DIE GÜTERBAHNEN 21 May 2026) | 5.6bn EUR base, 8.0bn EUR risk maximum; 30.4 km Ore Mountains base tunnel; construction from Dec 2032, tunnel operational Dec 2044 | `src_04`, `src_04b` | Rail reference for P1 C: high CAPEX, ~12 years construction |
| Franconian–Saxon magistrale (IHK Oberfranken, July 2025; March 2026) | BMDV re-assessment April 2025: BCR 1.06; budget reservation; no continuous planning mandate; Wendlingen–Ulm high-speed rail ~67m EUR/km | `src_05` | Structural rail gap Nürnberg–Dresden–Prague |
| Autobahn GmbH FRP 2025–2029 (p. 13) | About **60 %** of total funding needs are pure maintenance; maintenance needs grow by **+69 %** compared with FRP 2021–2025 | `src_06` | Road maintenance backlog and OPEX pressure; +69 % is growth, not total share |
| German HGV toll 2026 (BFStrMG Annex 1, Toll Collect) | 34.8 ct/km (5 axles, Euro 6, CO₂ class 1): 15.5 infrastructure, 15.8 CO₂, 2.3 air, 1.2 noise; 34,800 EUR/year per 100,000 km; e-trucks exempt until 30 June 2031 | `src_07` | Willingness to pay and benchmark for TSB track prices |
| UBA climate cost | 300 EUR2024/t CO₂e (Methodology Convention 3.2); Convention 4.0 published 11 Dec 2026 | `src_08` | BCR valuation of CO₂ savings; sensitivity 150–400 EUR/t |
| Autobahn Open Data API | `verkehr.autobahn.de` (roadworks/warnings, no key) | `src_09` | Live snapshot and capacity damping |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20M), GDP/PPS as % of EU-27 | `src_10` | Prosperity and pull model |

## 2. Variant comparison P1, P2 and P3

All variants are stored in `data/route_variants.json` with coordinates, CAPEX range, construction time, planning status, geological fields (`geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`) and source IDs; they are shown on the map as layer “Route variants A/B/C”.

### P1: Dresden – Prague

| Variant | Length | Max. gradient | Radius | Tunnel | Base CAPEX (range) | Time | Planning assessment |
|---|---|---|---|---|---|---|---|
| **A · Motorway bundling A17/D8** | 150 km | 4.0 % | 250 m | 0 km | 3,675m EUR (3,240–4,110) | 3.5 yrs | Bundling, lowest intervention risk, DE/CZ coordination |
| **B · Ore Mountains contour alignment** | 132 km | 9.8 % | 45 m | 0 km | 4,013m EUR (3,540–4,485) | 4.5 yrs | Curved alignment along load-bearing contours; avoids 30.4 km base tunnel, flood/fault/landslide/protected areas |
| **C · New rail line with base tunnel** | 131 km | 2.5 % | 3,000 m | 30.4 km | 6,800m EUR (5,600–8,000) | 12 yrs | Rail reference, construction from 2032, 5.6–8.0bn EUR |

### P2: Nürnberg (Feucht/GVZ) – Pilsen – Prague

| Variant | Length | Max. gradient | Base CAPEX (range) | Time | Assessment |
|---|---|---|---|---|---|
| **A · A6/D5 bundling** | 282 km | 4.5 % | 6,795m EUR (6,000–7,590) | 5.0 yrs | Three nodes incl. Pilsen, robust bundling |
| **B · Upper Palatinate–Bohemian Forest contour alignment** | 254 km | 9.9 % | 7,594m EUR (6,710–8,478) | 5.5 yrs | ~28 km shorter, avoids 35 km rail tunnels; nature protection and +25 % CAPEX/km |
| **C · New/upgraded rail Nürnberg–Prague** | 295 km | 2.0 % | 11,000m EUR (9,500–12,500) | 12 yrs | Expensive and slow; planning status uncertain |

### P3: Nürnberg – Heilbronn – Stuttgart (Kornwestheim)

| Variant | Length | Max. gradient | Base CAPEX (range) | Time | Assessment |
|---|---|---|---|---|---|
| **A · A6/A81 bundling** | 205 km | 4.5 % | 4,913m EUR (4,340–5,485) | 4.0 yrs | Simplest planning, synergy with motorway |
| **B · Franconian Heights contour alignment** | 184 km | 9.7 % | 5,475m EUR (4,840–6,110) | 4.5 yrs | ~21 km shorter, curved terrain-adapted alignment, no tunnel, no long motorway works |
| **C · Six-lane motorway expansion + rail upgrade** | 205 km | 4.5 % | 3,000m EUR (2,400–3,600) | 9 yrs | Lower CAPEX, but long construction sites, rebound and high maintenance |

**Planning assessment:** Variant A is easiest to permit thanks to bundling but longer. Variant B uses the 10 % gradient and 45 m radius for direct, geologically adapted alignments without base tunnels, at the price of EIA and nature-protection procedures and +25 % CAPEX/km in mountainous terrain. Variant C is the conventional benchmark.

## 3. CAPEX estimate

`CAPEX = length × cost/km × terrain factor + nodes × node cost`. TSB cost: 22.5m EUR/km base (range 20–25; `src_12`, [Model assumption]; critical counterpoint 20–30m EUR/km in dense areas `src_03`). Terrain factor 1.0 for bundling, 1.25 in mountainous terrain. Node cost 150m EUR (range 120–180; `src_11`, [Model assumption]). Risk buffer 25 % (`src_13`, [Model assumption]). Guideway service life 60–80 years; capital service about 24 % lower than conventional systems (`src_01`, `src_12`).

| Corridor | Length | Nodes | Base CAPEX | Range | incl. 25 % risk buffer | OPEX p.a. (2.2 %) | TCO 60 yrs |
|---|---|---|---|---|---|---|---|
| P1 Dresden–Prague (A) | 150 km | 2 | 3,675.0m EUR | 3,240–4,110 | 4,593.8m EUR | 80.8m EUR | 8,526.0m EUR |
| P2 Nürnberg–Pilsen–Prague (A) | 282 km | 3 | 6,795.0m EUR | 6,000–7,590 | 8,493.8m EUR | 149.5m EUR | 15,764.4m EUR |
| P3 Nürnberg–Stuttgart (A) | 205 km | 2 | 4,912.5m EUR | 4,340–5,485 | 6,140.6m EUR | 108.1m EUR | 11,397.0m EUR |
| Bohemian Diamond Z1 | 1,120 km | 5 | 29,730.0m EUR | 26,360–33,100 | 37,162.5m EUR | 654.1m EUR | 68,973.6m EUR |
| EU full build-out (upper bound) | 21,810 km | 41 | 570,483.8m EUR | 506,550–634,418 | 713,104.7m EUR | 12,550.6m EUR | 1,323,522.3m EUR |

*Note:* The EU full build-out sums all pilot routes, diamond perimeters and cross-braces (network KPI 21,810 km) and is therefore an **upper bound**, not a deduplicated unique route length.

## 4. OPEX, 60-year TCO and sensitivity

- **TSB OPEX:** 2.2 % of CAPEX p.a. (maintenance 0.8 %, energy/operations 0.9 %, insurance/overhead 0.5 %; `src_14`, [Model assumption]); conventional reference 4.5 % p.a. ([Model assumption]).
- **TCO 60 years:** `CAPEX + 60 × annual OPEX`. P1 A: 3,675 + 60 × 80.85 = **8,526m EUR**. Rail reference P1 C: 6,800 + 60 × 306 = **25,160m EUR** – TCO advantage of about **16.6bn EUR** for TSB with much shorter construction.
- **Sensitivity (P1 reference, calculator):** construction cost 18–35m EUR/km → payback 36.5 to 213.4 years; modal shift 20–85 % → BCR from −4,630m to +1,858m EUR; CO₂ price 150–400 EUR/t → BCR from −1,885m to +1,858m EUR; toll/track price 15–50 ct/km → payback 800 to 18 years.
- **Multi-utility (document 06):** PV, HVDC co-financing, dark fibre and local heat improve the business case; all three options together reduce effective net CAPEX from 24.5 to 22.5m EUR/km, payback from 54.6 to 33.8 years and raise the BCR present value to +901.6m EUR. With 25 % risk buffer and all options, the BCR is still −619.8m EUR – the project remains sensitive to CAPEX, demand and CO₂ price.

## 5. Socio-economic assessment (BCR)

The calculator values the P1 corridor over 60 years at a 1.8 % discount rate (`src_17`, [Model assumption]): 15,500 trucks/day × 350 days × 70 % shift = 3,797,500 trips/year; CO₂ savings 0.72 kg per truck-km × 150 km × trips = **410,130 t CO₂/year**, valued at 300 EUR/t (`src_08`) = 123.0m EUR/year; external costs excluding CO₂ 0.12 EUR/truck-km ([Model assumption]) = 68.4m EUR/year; annual benefit 191.4m EUR; present value factor 36.51 → PV benefit 6,986m EUR. PV costs: CAPEX 3,675 + OPEX 80.85 × 36.51 = 6,626m EUR. **BCR present value: +360.6m EUR** in the base case; with 25 % risk buffer it turns negative (−1,160.8m EUR). FRP context: about 60 % of Autobahn GmbH's 2025–2029 funding goes to maintenance, with +69 % growth in maintenance needs (`src_06`).

## 6. Limits

All CAPEX values are planning assumptions; tenders and site-specific ground/nature assessments may differ. The BCR calculator is a simplified transparent estimate, not a full BVWP appraisal. Rebound is shown separately in the simulation. The EU full build-out is an upper bound, not a single fundable programme. Urban cost criticism (`src_03`) and the Nuremberg cancellation (`src_02`) are documented deliberately; they support focusing on intermodal long-distance corridors.
