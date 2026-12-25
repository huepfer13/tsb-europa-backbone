# TSB Europe Backbone – Detailed Planning and Cost Model

> **Purpose:** Transparent detailed planning of the three core corridors P1, P2 and P3 with variant comparison (A: motorway bundling, B: geological-topological contour alignment, C: conventional reference) and a traceable CAPEX, OPEX, TCO and BCR estimate based on public reference data (as of 2026). Every value is linked via `data/sources.json` or explicitly marked **[Model assumption]**.

## 1. Empirical and public reference basis

| Reference | Value | Source IDs | Relevance |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | 150 km/h regular service, 181 km/h record (Chengdu 2024), 10 % gradient, 45 m minimum radius, 180 containers/h per direction in a 20 s headway, 3.3 vs. 4.2 kWh/km, maintenance 0.27 vs. 0.87 EUR/km | `src_01` | Technical feasibility of contour alignments without base tunnels; OPEX advantage |
| TSB Nuremberg (City of Nuremberg) | Bauernfeindstraße–Klinikum Süd: €71.1m event case or €63.8m regular operation vs. €68.1m tram, LOI 2024, **cancelled April 2026 due to low benefit** | `src_02` | Shows that urban TSB islands fail – core thesis: intermodal long-distance freight backbone |
| TSB Spandau (Berlin Senate, Feb/Oct 2026) | 592.1–888.1m EUR cost estimate in dense urban areas, no neutral feasibility study | `src_03` | Critical counterpoint: cost risk in dense areas, 46–68m EUR/km (€592.1–888.1m over ~13 km; €19m/km rejected) |
| New rail line Dresden–Prague (Federal Government report 12 May 2026; DIE GÜTERBAHNEN 21 May 2026) | 5.6bn EUR base, 8.0bn EUR risk maximum; about 30 km Ore Mountains base tunnel; construction from Dec 2032, tunnel operational Dec 2044 | `src_04`, `src_04b` | Rail reference for P1 C: high CAPEX, ~12 years construction |
| Franconian–Saxon magistrale (IHK Oberfranken, July 2025; March 2026) | BMDV re-assessment April 2025: BCR 1.06; budget reservation; no continuous planning mandate; Wendlingen–Ulm high-speed rail ~€67m/km (not verified by src_05; IHK URL without retrievable article) | `src_05` | Structural rail gap Nürnberg–Dresden–Prague |
| Autobahn GmbH FRP 2025–2029 (p. 13) | About **60 %** of total funding needs are pure maintenance; maintenance needs grow by **+69 %** compared with FRP 2021–2025 | `src_06` | Road maintenance backlog and OPEX pressure; +69 % is growth, not total share |
| German HGV toll 2026 (BFStrMG Annex 1, Toll Collect) | 34.8 ct/km (5 axles, Euro 6, CO₂ class 1): 15.5 infrastructure, 15.8 CO₂, 2.3 air, 1.2 noise; 34,800 EUR/year per 100,000 km; e-trucks exempt until 30 June 2031 | `src_07` | Willingness to pay and benchmark for TSB track prices |
| UBA climate cost | €300₂₀₂₄/t CO₂e (MK 3.2, used conservatively); MK 4.0 (11 Dec 2026): €345₂₀₂₅/t or €880/t at 0 % PRTP as sensitivity | `src_08` | BCR valuation of CO₂ savings; sensitivity 150–400 EUR/t |
| Autobahn Open Data API | `verkehr.autobahn.de` (roadworks/warnings, no key) | `src_09` | Live snapshot and capacity damping |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20M), GDP/PPS as % of EU-27 | `src_10` | Prosperity and pull model |

**Cargo boundary (H2):** 10 % gradient, 45 m radius, 3.3/4.2 kWh/km and 0.27/0.87 €/km are passenger-TSB/tram reference values; for TSB Cargo (150 km/h, 180 containers/h, documented up to ~50 km) transfer to 150-km corridors is an open technical validation need. – **Approval status (Nov 2025):** General operating licence under § 5 AMbG (EBA, 19 Nov 2025) exists; route-specific plan approval (EIA, § 9 FStrG) and transfer of cargo parameters to long-haul/double-hub corridors remain in the approval and review path. **Cargo parameters & governance:** In overland freight operation, elevation reduces conflicts with road traffic but replaces neither route-specific plan approval nor proof of heavy-load/cargo parameters (guideway line and point loads incl. payload centre of gravity and dynamic amplification at 150 km/h, air-gap and magnetic-force reserves for heavy containers, switch/node/braking-energy load cases, wind loads, incident consequences) in continuous operation; type/cargo extension is in the manufacturer's own interest but must not be mixed with cooperative governance under procurement and state-aid law.

## 2. Variant comparison P1, P2 and P3

All variants are stored in `data/route_variants.json` with coordinates, CAPEX range, construction time, planning status, geological fields (`geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`) and source IDs; they are shown on the map as layer “Route variants A/B/C”.

### P1: Dresden – Prague

| Variant | Length | Max. gradient | Radius | Tunnel | Base CAPEX (range) | Time | Planning assessment |
|---|---|---|---|---|---|---|---|
| **A · Motorway bundling A17/D8** | 150 km | 4.0 % | 250 m | 0 km | 3,675m EUR (3,240–4,110) | 3.5 yrs | Bundling, lowest intervention risk, DE/CZ coordination |
| **B · Ore Mountains contour alignment** | 132 km | 9.8 % | 45 m | 0 km | 4,013m EUR (3,540–4,485) | 4.5 yrs | Curved alignment along load-bearing contours; avoids about 30 km base tunnel, flood/fault/landslide/protected areas |
| **C · New rail line with base tunnel** | 131 km | 2.5 % | 3,000 m | about 30 km | 6,800m EUR (5,600–8,000) | 12 yrs | Rail reference, construction from 2032, 5.6–8.0bn EUR |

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

`CAPEX = length × cost/km × terrain factor + nodes × node cost`. TSB cost: 22.5m EUR/km base (range 20–25; `src_12`, [Model assumption]; critical counterpoint 46–68m EUR/km (€592.1–888.1m over ~13 km; €19m/km rejected) in dense areas `src_03`). Terrain factor 1.0 for bundling, 1.25 in mountainous terrain. Node cost 150m EUR (range 120–180; `src_11`, [Model assumption]). Risk buffer 25 % (`src_13`, [Model assumption]). Guideway service life 60–80 years; capital service about 24 % lower than conventional systems (`src_01`, `src_12`).

| Corridor | Length | Nodes | Base CAPEX | Range | incl. 25 % risk buffer | OPEX p.a. (2.2 %) | TCO 60 yrs |
|---|---|---|---|---|---|---|---|
| P1 Dresden–Prague (A) | 150 km | 2 | 3,675.0m EUR | 3,240–4,110 | 4,593.75m EUR | 80.8m EUR | 8,526.0m EUR |
| P2 Nürnberg–Pilsen–Prague (A) | 282 km | 3 | 6,795.0m EUR | 6,000–7,590 | 8,493.8m EUR | 149.5m EUR | 15,764.4m EUR |
| P3 Nürnberg–Stuttgart (A) | 205 km | 2 | 4,912.5m EUR | 4,340–5,485 | 6,140.6m EUR | 108.1m EUR | 11,397.0m EUR |
| Bohemian Diamond Z1 | 1,120 km | 5 | 29,730.0m EUR | 26,360–33,100 | 37,162.5m EUR | 654.1m EUR | 68,973.6m EUR |
| EU full build-out (upper bound) | 21,810 km | 41 | 570,483.8m EUR | 506,550–634,418 | 713,104.7m EUR | 12,550.6m EUR | 1,323,522.3m EUR |

*Note:* The EU full build-out sums all pilot routes, diamond perimeters and cross-braces (network KPI 21,810 km) and is therefore an **upper bound**, not a deduplicated unique route length.

## 4. OPEX, 60-year TCO and sensitivity

- **TSB OPEX:** 2.2 % of CAPEX p.a. (maintenance 0.8 %, energy/operations 0.9 %, insurance/overhead 0.5 %; `src_14`, [Model assumption]); conventional reference 4.5 % p.a. ([Model assumption]).
- **TCO 60 years (discounted at 1.8 %):** `CAPEX + OPEX × PV factor 36.51`; P1 A: 3,675 + 80.85 × 36.51 = **€6,627m** vs rail 6,800 + 306 × 36.51 = **€17,971m** → discounted TCO advantage **+€11.3bn** (undiscounted 8,526 vs 25,160m = +€16.6bn). Symmetric OPEX sensitivity (2.2 % vs 2.2 % p.a., 60-year comparison): **+€7.25bn** (discounted +€5.63bn).
- **Sensitivity (P1 reference, calculator):** construction cost 18–35m EUR/km → payback 36.5 to 213.4 years; modal shift 20–85 % → NKI from −€4,630m to +€1,858m; CO₂ price 150–400 EUR/t → NKI from −€1,885m to +€1,858m; toll/track price 15–50 ct/km → payback 800 to 18 years.
- **Multi-utility (document 06):** PV, HVDC co-financing, dark fibre and local heat improve the business case; all three options together reduce effective net CAPEX from 24.5 to 22.5m EUR/km, payback from 54.6 to 33.8 years and raise the NKI present value to +€901.6m (BCR 1.148). With 25 % risk buffer and all options, the NKI is still −€755.1m (BCR 0.902) – the project remains sensitive to CAPEX, demand and CO₂ price.

## 5. Socio-economic assessment (NKI/BCR)

The calculator values the P1 corridor over 60 years at a 1.8 % discount rate (`src_17`, [Model assumption]): 15,500 trucks/day × 350 days × 70 % shift = 3,797,500 trips/year; CO₂ savings 0.72 kg per truck-km × 150 km × trips = **410,130 t CO₂/year**, valued at 300 EUR/t (`src_08`) = 123.0m EUR/year; external costs excluding CO₂ 0.12 EUR/truck-km ([Model assumption]) = 68.4m EUR/year; annual benefit 191.4m EUR; present value factor 36.51 → PV benefit 6,986m EUR. PV costs: CAPEX 3,675 + OPEX 80.85 × 36.51 = 6,626m EUR. **NKI present value: +€360.6m (BCR 1.054)** in the base case; with 25 % risk buffer it turns negative (−1,296.0m EUR). FRP context: about 60 % of Autobahn GmbH's 2025–2029 funding goes to maintenance, with +69 % growth in maintenance needs (`src_06`).

**Monte Carlo interpretation (M1, N = 10,000, seed 20261225):** The point value +€360.6m (BCR 1.054) sits at the upper edge of the own distribution. Base: NKI p10 −€3,278m, p50 −€1,126m, p90 +€828m; P(NKI > 0) = 23.4 %; median payback 66.6 years; median CAPEX €24.69m/km. With 25 % risk buffer: P(NKI > 0) = 4.3 %; all multi-utility options: 34.7 % (with buffer 7.4 %). As an isolated freight project NKI is negative in most model worlds; viability hinges centrally on sector coupling (energy pot/HVDC), bundling and the staged pilot start (Package 0). Note: €0.12/truck-km external costs are an own assumption without external source and carry about 36 % of annual NKI benefit. Discounted TCO (1.8 %): TSB €6,627m vs rail €17,971m = +€11.3bn; symmetric OPEX sensitivity 2.2 % vs 2.2 % p.a. = +€7.25bn. Passenger-rail benefits of the Dresden–Prague NBS are not included (comparison boundary).

### 5.2 NKI/BCR separation, honest mode and risk buffer (Wave B)

| Metric (P1, base) | Gross reference | Rebound 10 % | Stage-9 deductions 13.36 % | Construction 3.5 yrs | Combined (deduction + construction) |
|---|---:|---:|---:|---:|---:|
| NKI (€m) | +360.6 | −338.1 | −572.9 | +240.4 | −644.4 |
| BCR (benefit/cost) | 1.054 | 0.949 | 0.914 | 1.038 | 0.899 |

The honest mode is implemented deterministically in `js/economics.js` and covered by `tests/simulation.test.mjs`. TCO uses discounted present values (1.8 %): TSB **€6,627m** vs rail **€17,971m** = **+€11.3bn** (undiscounted +€16.6bn). Symmetric OPEX sensitivity (2.2 % vs 2.2 % p.a.) yields **+€7.25bn** (60-year comparison, undiscounted; discounted +€5.63bn). Passenger-rail benefits of the Dresden–Prague NBS are not valued in this freight calculator; the comparison is a freight infrastructure cost comparison, not a full rail appraisal. The risk buffer is uniformly **€4,593.75m** (25 % on €3,675m base CAPEX incl. nodes).

## 5.1 Business-financial bankability (W1) & SCE cashflow bridge (W2)

**Strict separation of socio-economic and business-financial views:** the socio-economic view appraises ENPV/NKI and BCR at 1.8 % / 3.0 % with shadow prices (CO₂ + external costs); the business-financial view runs the real cashflow waterfall at **4.0 % real** (EC CBA Guide) including taxes, re-CAPEX, debt service, DSCR and funding gap. Capital basis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 units × €0.60m = €300.0m). `debtAmount = totalCapex × debt_share_pct/100` (default 40 %, 30-year annuity at 4.0 %), `grantAmount = totalCapex × grant_share_pct/100` (default 10 %) and `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. The 4 construction years follow `construction_curve = [0.20, 0.35, 0.30, 0.15]` (t = 0..3); OPEX, revenue, taxes, reserves and debt service start only in operating year 1 (t = 4); in the honest socio-economic mode OPEX PV is also discounted only from operating start. Re-CAPEX: fleet + control/power electronics (10 % of `grossInfraCapex`) in operating years 20 and 40, stator components (8 %) in year 30; tax 30 % with loss carryforward (straight-line depreciation infrastructure 60 yrs, fleet 20 yrs); decommissioning reserve 0.15 % of `grossInfraCapex` p.a. **DSCR zones:** < 1.00 `breach` (cash trap `distribution_locked = true`, FCFE = 0, `debtServiceShortfallMioEur > 0`); 1.00–1.19 `watch_below_covenant` (neither bankable nor locked); ≥ 1.20 `bankable`. `fundingGapPct` is always a percentage 0–100: `max(0, PV(CAPEX+ReCAPEX) − PV(EBITDA−tax−decommissioning)) / PV(CAPEX) × 100`.

| P1 metric (honest unless noted) | Base (no MU) | All-on (PV + HVDC co-financing + fibre) |
|---|---:|---:|
| `totalCapex` (€m) / of which fleet | 3,975.0 / 300.0 | 3,675.0 / 300.0 |
| `debtAmount` (40 % `totalCapex`, €m) | 1,590.0 | 1,470.0 |
| `grantAmount` (10 % `totalCapex`, €m) | 397.5 | 367.5 |
| `equityAndAnchorAmount` (remainder, €m) | 1,987.5 | 1,837.5 |
| Annuity 30 yrs / 4 % (€m/yr) | 91.95 | 85.01 |
| EBITDA operating year 1 (€m) | 47.466 | 80.016 |
| Min DSCR (status) | 0.516 (`breach`, locked) | 0.941 (`breach`, locked) |
| FNPV(C) @ 4 % (€m) | −3,396.566 | −2,457.738 |
| FIRR (%) | −3.395 | −0.754 |
| Funding gap (€m / %) | 3,396.566 / 80.101 % | 2,457.738 / 62.124 % |
| FCFE operating year 1 (€m) | 0 | 0 |

*Note:* Base gross (without 13.36 % deduction): min DSCR 0.731 (`breach`), FNPV −€2,998.616m, funding gap 70.716 %, FCFE Y1 = 0. All-on gross: min DSCR 1.174 (`watch_below_covenant`), FNPV −€2,084.861m, funding gap 52.699 %, FCFE Y1 = €9.280m. All values `[Model assumption]`, reproduced in `tests/simulation.test.mjs`.

### 5.1.1 SCE cashflow bridge (W2) and distribution rules

The SCE layer (governance: `docs/03` section 3.1; parameters: `data/cooperative_model.json`; engine: `js/cooperative_model.mjs`; tests: `tests/cooperative_model.test.mjs`) distributes **real cashflows only**, taken from `cashflowLedger` (`js/economics.js#buildCashflowLedger`). The Wave-2 `cost_ledger` (`js/power_core.mjs`) remains the welfare, PV/CAPEX reference and anti-double-counting audit; `transport_benefit` (CO₂/external shadow prices) is locked for any payout. Without `cashflowLedger` the function fails deterministically (no legacy welfare payout mode).

| Cashflow line (`cashflowLedger`) | Disposition | Use |
|---|---|---|
| `toll_revenue`, `dark_fiber_revenue`, `transport_opex` | `goods_pot_cash` | Goods pot (real net cashflow) |
| `pv_energy_value`, `hvdc_lease_revenue` | `energy_pot_cash` | Energy pot |
| `senior_debt_service`, `reserves_and_decomm` | `senior_waterfall_deduction` | Senior deduction before any payout |
| `transport_benefit` | `excluded_welfare_shadow` | Shadow price – locked for payouts |
| `grid_redispatch_cost`, `grid_eens_cost` | `excluded_system_cost` | Welfare/system cost, not distributed |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Cost synergy, not distributed |
| `tsb_capex` | `financing_reference_only` | Financing/collateral reference only |

**Waterfall:** `G_cash = toll_revenue + dark_fiber_revenue + transport_opex`, `E_cash = pv_energy_value + hvdc_lease_revenue`, `SD = senior_debt_service + reserves_and_decomm`, `DSCR = (G_cash + E_cash − tax) / senior_debt_service`. If `DSCR < 1.0` or `G_cash + E_cash <= SD`, `distribution_locked = true` and **all** participant payouts are exactly 0. Otherwise `fcfe_distributable = max(0, cfads − SD)` and the senior deduction is served `goods_first` from the goods pot by default (remainder incl. negative goods cash from the energy pot); alternatively `pro_rata` in proportion to positive pot shares (`debt_service_allocation`). Always `G_dist + E_dist = fcfe_distributable`. Two-stage pool (65 % direct / 35 % network pool), tranche schedule (`T0 1.50 / T1 1.25 / T2 1.00`), transfer reset, SCE voting cap and core cap (10 % T2 in direct energy pot) operate unchanged on `G_dist`/`E_dist`; 100 % FCFE/pool conservation holds. New invariants: `no_welfare_shadow_payout`, `senior_debt_precedence`, `fcfe_conservation`; fault injections `welfare_in_goods_pot` and `payout_under_dscr_breach` must yield `guard.ok = false`.

**Deterministic evidence (P1 operating-year fixture, bankable):** `G_cash = 126.000`, `E_cash = 29.950`, `SD = 90.000`, DSCR `1.949` (`bankable`), `goods_first`: `G_dist = 36.000`, `E_dist = 29.950`, `fcfe_distributable = €65.950m`; network pool `€23.0825m`; P1 total `44.140104` / ALPS `21.809896` €m, solidarity transfer P1 `−1.722396` / ALPS `+1.722396` €m; 5 % core cap binds in ALPS (excess `0.188667`), 10 %/15 % do not. Counter-check honest all-on cashflow: DSCR 0.941 < 1.0 → `distribution_locked = true`, all payouts 0; gross all-on (watch zone 1.174): `fcfe = €9.279754m` entirely from the energy pot. Mutating `transport_benefit` changes no payout; `pv_energy_value` and `transport_opex` act exactly once in their pot.

## 5.2 Standalone Package 0 business case (W4, strictly separated from P1)

`data/cost_model.json#baulos0_business_case` is a standalone business case for the Bavarian nucleus (**112.5 km** = 38.0 km 0a north-west + 6.5 km Feucht loop + 68.0 km 0b Regensburg) and does not enter P1 metrics or `computed_results`. Own traffic basis: 8,500 trucks/day (3,200 / 1,300 / 4,000 per section), 350 days, 60 % shift; pilot construction-logistics range `[-2.0; -0.5]` €m/km (mean −1.25 → €21.25m/km), 3 nodes at €150m, fleet 120 × €0.60m = €72.0m; multi-utility: HVDC co-financing €2.0m/km and lease €0.10m/km/yr, PV 1 MWp/km, dark fibre €40,000/km/yr. Deterministic values (`computed`): gross ENPV −€2,253.1m (BCR 0.522), honest (13.36 % + construction) −€2,519.8m (BCR 0.445); honest `totalCapex` €2,687.625m (fleet €72.0m), `debtAmount` €1,075.05m, annuity €62.17m/yr, EBITDA Y1 €18.405m, min DSCR 0.296 (`breach`, locked), FNPV(C) @ 4 % −€2,534.089m, FIRR −5.967 %, funding gap €2,534.089m / 89.908 %; construction-logistics range (€20.5–22.0m/km): honest ENPV −€2,373.3m to −€2,666.4m. **Package 0 is therefore not bankable without grants/de-risking** – exactly what the two-phase refinancing cascade (`data/cooperative_model.json#financing_layer.refinancing_cascade`, `docs/03` section 4) is designed for.

### 5.2a W5 bankability scenarios (DSCR path & T2 readiness)

W5 adds an explicit sensitivity layer on top of W1–W4. The **W1 reference formula remains unchanged** (`debtAmount = 40 % × totalCapex`; grant share alone changes neither DSCR nor FNPV). For the grant sensitivity, the separate mode `financing_mode = "debt_reducing_grant"` reduces the debt base first (`debtBase = max(0, totalCapex − grantAmount)`, `debtAmount = 40 % × debtBase`); the grant does not change the pre-financing project FNPV/funding gap. **T2 refinancing readiness** is flagged only when `minDscr >= 1.20` and `distribution_locked === false`; the pension-fund target band is `minDscr >= 1.25`.

| W5 scenario (P1 All-on honest unless noted) | Min-DSCR (Year 1) | DSCR status | T2 ready | FNPV @ 4 % (Mio. €) | Funding Gap (%) |
|---|---:|---|---:|---:|---:|
| Reference (grant 10 %, HFÜ lease 0, Take-or-Pay 0 %) | 0,941 (0,941) | `breach`, locked | no | −2.457,7 | 62,1 % |
| `grant_share` 10–85 % in W1 mode `contract_base` | 0,941 (unchanged) | `breach`, locked | no | −2.457,7 | 62,1 % |
| `debt_reducing_grant` 30 % / 50 % / 70 % | 1,345 / 1,883 / 3,138 | `bankable` | yes | −2.457,7 | 62,1 % |
| HGÜ lease 30 Mio. €/a | 1,169 (1,294) | `watch_below_covenant` | no | −1.916,5 | 48,3 % |
| HGÜ lease 60 Mio. €/a | 1,416 (1,612) | `bankable` | yes | −1.475,5 | 37,3 % |
| Take-or-Pay uplift 15 % / 20 % | 1,168 / 1,243 | `watch` / `bankable` | no / yes | −2.094,0 / −1.986,8 | 53,0 % / 50,2 % |
| Combined: HGÜ lease 30 + Take-or-Pay 15 % | 1,327 | `bankable` | yes | −1.626,9 | 41,1 % |
| Combined: `debt_reducing_grant` 50 % + lease 30 + Take-or-Pay 15 % | 2,643 | `bankable` | yes | −1.722,1 | 43,5 % |

**Break-even thresholds for `Min-DSCR >= 1.20` (bisection):** P1 All-on: grant 21,5624 % (`debt_reducing_grant`), HGÜ lease 33,7789 Mio. €/a, Take-or-Pay uplift 17,1423 %. P1 Basis: grant 56,9820 %, lease 75,9681 Mio. €/a, Take-or-Pay 59,2040 %. **Baulos 0 (112,5 km, honest):** reference Min-DSCR 0,296; `contract_base` grants 10–85 % remain 0,296; `debt_reducing_grant` 70 % = 0,987 (not ready), 85 % = 1,974 (ready), break-even grant 75,3305 %; default HGÜ lease 11,25 Mio. €/a; break-even lease 78,1724 Mio. €/a; break-even Take-or-Pay 147,941 % (not realistic alone); combined `debt_reducing_grant` 70 % + lease 30 + Take-or-Pay 15 % reaches Min-DSCR 2,356 (T2 ready).

**MC results (N = 10.000, P1 All-on honest basis variables):** `w5_grant_reduces_debt` (50 %) `P(DSCR >= 1.2) = 70,3 %`, FNPV-P50 −2.929,2 Mio. €; `w5_hvdc_lease_path` (40 Mio. €/a) `P(DSCR >= 1.2) = 44,8 %`, FNPV-P50 −2.174,3 Mio. €; `w5_take_or_pay_floor` (+20 %) `P(DSCR >= 1.2) = 32,0 %`, FNPV-P50 −2.422,1 Mio. €. **Consequence:** Baulos 0 remains a grant/pilot corridor without a T2 bond case; P1 All-on becomes a T2 refinancing candidate only in scenarios with verified `Min-DSCR >= 1.20`, no distribution lock and ideally in the pension-fund target band ≥ 1.25. Data: `data/cost_model.json#bankability_sensitivity`, `data/uncertainty_summary.json#w5_sensitivity`, `scripts/run_uncertainty.py`, tests in `tests/simulation.test.mjs`.

### 5.2b Three-part container tariff for freight forwarders (W6)

`data/cost_model.json#calculator.shipper_tariff` explicitly separates the shipper tariff into three components: **infrastructure slot/toll** (default 26 ct/km, range 20–35 ct/km, goods pot), **traction & control** (default 18 ct/km, range 14–28 ct/km, excluding driver labour) and **terminal handling** (default €35/container, range €25–55, allocated over corridor length). The calculator value `routePriceCtPerKm = 26` is therefore explicitly only the slot, not the all-in price. Take-or-pay tiers: `spot` 0 %, `anchor_commit` from 30 % base commitment 5 % slot discount, `multi_year_take_or_pay` from 60 % 10 % slot discount; rebates run exclusively via goods points without a parallel expense.

| Metric | P1 (150 km) | Package 0 (112.5 km) |
|---|---:|---:|
| Slot / traction / handling share (ct/km) | 26.0 / 18.0 / 23.3 | 26.0 / 18.0 / 31.1 |
| All-in spot (ct/container-km) | 67.33 | 75.11 |
| All-in anchor 30 % (−5 % slot) | 66.03 | 73.81 |
| All-in take-or-pay 60 % (−10 % slot) | 64.73 | 72.51 |
| Total spot cost per container (€) | 101.00 | 84.50 |
| Break-even distance vs diesel truck (spot range; distance-independent) | 36.5–38.5 km | 36.5–38.5 km |
| Break-even distance vs toll-exempt e-truck until 2031 (spot) | 57.2–62.3 km | 57.2–62.3 km |

**E-truck counter-check (toll exemption until 30 June 2031):** in a pure toll comparison the TSB slot at 26 ct/km is 8.8 ct/km below diesel toll class 1 (34.8 ct/km) and 0.9 ct/km below class 4 (26.9 ct/km), but 26 ct/km above the toll-exempt e-truck (0 ct/km). Assuming the toll exemption passes 1:1 into total truck costs (`[model assumption]`), the break-even distance rises from about 37 km to about 60 km; on the 150-km reference the TSB all-in tariff at ~67 ct/km remains well below the diesel truck (~€1.38/km) and below the derived toll-exempt e-truck all-in (~€1.03/km). Across handling, traction and road ranges (all tiers) the break-even envelope spans about 24–68 km (diesel) and 37–119 km (toll-exempt e-truck) – tariff assumptions must therefore remain transparent in outreach and the sensitivity curve. Reproduced by `computeShipperTariff()` in `js/economics.js`, fixture in `tests/simulation.test.mjs`.

**Time slice instead of a permanent discount (bank/investor review):** the toll exemption until 30 June 2031 is modelled exclusively as a temporary ramp-up sensitivity in years 1–5 (`horizon_treatment`, `affects_fcfe = false`, `affects_dscr = false`, no blanket deduction from `route_price_ct_per_km`). After 30 June 2031 the post-window rate is deliberately open (`e_truck_toll_after_window_ct_per_km = null`): `deltaVsETruckTollCtPerKm` and the e-truck break-even then stay `null` (`postWindowTollPending = true`) instead of silently computing against `0.0`; sensitivities are e.g. 26.9 ct/km (CO₂ class 4) or the full toll anchor of 34.8 ct/km. For the T2 pension-fund case, the exemption is a short-term ramp-up risk mitigated by take-or-pay contracts, HVDC lease and grants, while the 30–60-year return depends on structural drivers: throughput, OPEX, HVDC lease and debt service.

## 5.1a Cooperative distribution and financing layer (short reference)

The former Wave-2 netting table (`goods_pot_netting`/`energy_pot`) is replaced by the cashflow bridge in section 5.1.1. The financing layer (`financing_layer.instruments`) remains indicative: SCE shares/in-kind contributions 35 %, preferred shares/green infrastructure bonds without voting control 40 %, subordinated/capped public anchor shares 15 %, CEF/TEN-T grants 10 %; CAPEX remains a pure collateral and financing reference. Legal and state-aid checkpoints (SCE Regulation, Art. 107 TFEU/GBER/DAFI, CEF/TEN-T open access, valuation of in-kind contributions) are documented in `docs/03` section 3.1 and `data/cooperative_model.json`; this is a structural concept, not legal advice.

## 6. Limits

All CAPEX values are planning assumptions; tenders and site-specific ground/nature assessments may differ. The BCR calculator is a simplified transparent estimate, not a full BVWP appraisal. Rebound, construction time and deductions are shown separately in the honest mode and simulation. The EU full build-out is an upper bound, not a single fundable programme. Urban cost criticism (`src_03`) and the Nuremberg cancellation (`src_02`) are documented deliberately; they support focusing on intermodal long-distance corridors.

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
