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

**Cargo boundary (H2):** 10 % gradient, 45 m radius, 3.3/4.2 kWh/km and 0.27/0.87 €/km are passenger-TSB/tram reference values; for TSB Cargo (150 km/h, 180 containers/h, documented up to ~50 km) transfer to 150-km corridors is an open technical validation need.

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
| NKI (€m) | +360.6 | −338.1 | −572.9 | −62.3 | −939.3 |
| BCR (benefit/cost) | 1.054 | 0.949 | 0.913 | 0.991 | 0.858 |

The honest mode is implemented deterministically in `js/economics.js` and covered by `tests/simulation.test.mjs`. TCO uses discounted present values (1.8 %): TSB **€6,627m** vs rail **€17,971m** = **+€11.3bn** (undiscounted +€16.6bn). Symmetric OPEX sensitivity (2.2 % vs 2.2 % p.a.) yields **+€7.25bn** (60-year comparison, undiscounted; discounted +€5.63bn). Passenger-rail benefits of the Dresden–Prague NBS are not valued in this freight calculator; the comparison is a freight infrastructure cost comparison, not a full rail appraisal. The risk buffer is uniformly **€4,593.75m** (25 % on €3,675m base CAPEX incl. nodes).

## 5.1 Cooperative distribution and financing layer on the Wave-2 cost ledger

The SCE layer (governance: `docs/03` Section 3.1; parameters: `data/cooperative_model.json`; engine: `js/cooperative_model.mjs`; tests: `tests/cooperative_model.test.mjs`) is explicitly a **distribution and financing layer** on the annual net revenue lines of the existing `cost_ledger` from `js/power_core.mjs` — not a second, parallel cost accounting. Every ledger line has exactly one disposition:

| Ledger line (`annual_mio_eur_per_year` or `pv_mio_eur`) | Disposition | Use in the cooperative |
|---|---|---|
| `transport_benefit` | `goods_pot_netting` | Once in the goods pot; with `transport_opex` forms the goods-pot net revenue |
| `transport_opex` | `goods_pot_netting` | Single netting item in the goods pot; no second OPEX deduction |
| `pv_energy_value` | `energy_pot` | Once in the energy pot; no second PV distribution |
| `tsb_capex` | `financing_reference_only` | Financing/collateral reference only (present value); not part of pots, pools or rebates |
| `grid_redispatch_cost` | `excluded_system_cost` | Welfare/system cost line; not distributed and not booked twice in rebates |
| `grid_eens_cost` | `excluded_system_cost` | Welfare/system cost line; not distributed |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Already captured as cost synergy in the Wave-2 ledger; no additional payout or double counting |

**Calculation (deterministic, no parallel costs):** `G_net = transport_benefit + transport_opex`; `E_net = pv_energy_value`; for segment `s`, `R_s = goods_ledger_share_s × G_net + energy_ledger_share_s × E_net` (segment shares per pot sum to 100 %). Two-stage pool: `Pool_s = pool_share × max(0, R_s)`, `Direct_net_s = R_s − Pool_s`; default 65 % direct / 35 % network pool, guardrails 60–70 % / 30–40 %. Direct payout: `A_i,s = (P_energy_i,s / Σ_j P_energy_j,s) × E_direct,s + (P_goods_i,s / Σ_j P_goods_j,s) × G_direct,s`; network-pool dividend: `Pool_total × P_total_i / Σ_global P_total`. Points: `P_energy = units × energy_factor(actor) × early_bonus(months) × m_tranche(tranche)` and `P_goods = units × goods_factor(actor) × early_bonus(months) × m_tranche(tranche)` (factors, ranges and bonus schedule in `data/cooperative_model.json`). Maintenance/reserve are already contained in the existing OPEX/ledger approach and are not deducted again.

**Tranche schedule and anti-financial-takeover safeguards (no pool leak):** In addition to the actor factor and early-construction bonus, the risk-adjusted tranche multiplier `m_tranche` applies: T0 initiators (planning & Package 0 before construction start) `1.50`, T1 early entrants (construction phase) `1.25`, T2 regular operation/refinancing `1.00`. Thus `P_eff = P_basis × f_actor × m_tranche`; distribution remains normalised over `Σ P_eff`, so 100 % pot and pool conservation is preserved exactly. Anti-takeover rules (`anti_takeover_rules`, `[model assumption]`): (1) transfer reset — the bonus is personal (minimum holding period T0 10 yrs, T1 7 yrs) and resets to `1.00` on resale to third parties; (2) SCE voting cap — one member, one vote or capped multiple voting rights under Art. 59 SCE Regulation (max. 5 votes), no T2 control over statutes, tolls or open access; (3) cashflow precedence — in the energy pot T0/T1 are served first, T2 is capped at the core cap of 10 % of the segment's direct energy pot and the excess is redistributed pro rata to T0/T1 in the same segment. Package 0 reference contributions are assigned T0/T1/T2 by entry phase (e.g. Max Bögl/Sengenthal plant T0, public sector T1, bank T2).

**Anti-double-counting guard and evidence:** The `guard` checks unique dispositions, single use of every ledger line, exclusion of system/CAPEX/synergy lines from distribution, pot and pool conservation, pool bounds, non-negative points, open access, pillar principle and financing separation. Mutation tests in `tests/cooperative_model.test.mjs` prove: changes to `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` and `tsb_capex` do not change any payout; `pv_energy_value` acts exactly once only in the energy pot; `transport_opex` acts exactly once in the goods pot; CAPEX remains a pure financing reference. Fault injection (`ledger_double_count`, `pool_leak`, `open_access_exclusive`) trips the guard. In the reference fixture (P1 with 150 km guideway PV, 1.8 %) the results are `G_net = 110.544`, `E_net = 19.950`, total `1about 3094`m EUR; network pool `45.673`m EUR; direct shares P1 `56.430` and Alpine crossing `28.391`m EUR; solidarity transfer P1 `−2.032` / Alps `+2.032`m EUR with conserved totals.

**Financing layer:** CAPEX (`tsb_capex` in the reference run −3,675m EUR present value) is solely a collateral and financing reference and is not distributed. Indicative instruments (`[Model assumption]`): SCE shares/contributions in kind (target 35 %), preferred shares/green infrastructure bonds without voting control (40 %), subordinated/capped public anchor shares and guarantees (15 %), CEF/TEN-T grants (10 %). Contributed easements, heritable building rights and corridor rights strengthen the equity and collateral base for EIB/KfW/project bonds but do not replace construction liquidity. Legal and state-aid review points (SCE Regulation, Art. 107 TFEU/GBER/DAFI, CEF/TEN-T open access, valuation of contributions in kind) are documented in `docs/03` Section 3.1 and `data/cooperative_model.json`; this is a structural concept, not legal advice.

**Package 0 reference calculation:** The reference segment `baulos0_reference` in `data/cooperative_model.json` splits the Wave-2 ledger distribution stream into `B0_AXIS` (0a north-west axis Sengenthal–A6/Südwesttangente–Bayernhafen/GVZ, 50 % goods / 45 % energy), `B0_FEUCHT_LOOP` (offline loop Feucht business park/A6, 20 % goods / 20 % energy) and `B0B_REGENSBURG` (0b south-east axis Sengenthal–A3–bayernhafen Regensburg, 30 % goods / 35 % energy). In the deterministic fixture (`tests/cooperative_model.test.mjs`) total payouts remain exactly `G_net + E_net = 1about 3094`m EUR (network pool `45.673`m EUR); Max Bögl is captured as `industrial_anchor` with the 860 m test-track/works rail-siding reference path, the 0b axis strengthens the Nuremberg + Regensburg double hub against Danube low water, and mutations to `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` and `tsb_capex` do not change any Package 0 payout. The logistics roles cover bulk supply to the plant from both ports (Nuremberg/GVZ and Regensburg) and element delivery to construction sites, e.g. P2 to Prague. Autobahn GmbH des Bundes is represented as `highway_partner` (fringe strips/bundling areas, § 9 FStrG coordination) with two contributions in the Package 0 reference segment; the corridor remains a pre-loaded bundling corridor with reduced litigation risk (not a permit-free corridor). The construction-logistics parameters (`data/cost_model.json#baulos0_logistics`) are `pilot_only` (0a/0b) and do not affect regular CAPEX.

## 6. Limits

All CAPEX values are planning assumptions; tenders and site-specific ground/nature assessments may differ. The BCR calculator is a simplified transparent estimate, not a full BVWP appraisal. Rebound, construction time and deductions are shown separately in the honest mode and simulation. The EU full build-out is an upper bound, not a single fundable programme. Urban cost criticism (`src_03`) and the Nuremberg cancellation (`src_02`) are documented deliberately; they support focusing on intermodal long-distance corridors.

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**
