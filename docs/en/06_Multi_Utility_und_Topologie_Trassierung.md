# TSB Europe Backbone – Multi-Utility Corridor and Geological-Topological Contour Alignment

> **Public architecture note:** This document covers general public planning and engineering components only. Personal, employer-related, contractual or confidential information is not part of this repository.

## 1. From a transport route to a multi-utility platform

An elevated TSB guideway is more than a freight route: girder, piers and trench offer protected space for cables, energy and sensors. If planned from the start, freight transport, transmission system operators, telecoms and municipal utilities share civil works, permits and land acquisition. The corridor becomes a **refinanceable infrastructure platform**. All figures below are **planning assumptions [Model assumption]** (`src_18`) and can be varied in the paper calculator; they are not offers or commitments by third parties.

### 1.1 Photovoltaics on the guideway (750 V DC synergy)

The TSB guideway uses 750 V direct current; PV also produces DC. Bifacial modules on the guideway flanks or a light partial roof feed substations via local DC/DC converters and buffer batteries without expensive inverters. Assumption: **0.8–1.2 MWp/km** (`src_18`). For the 150 km P1 pilot at 1.0 MWp/km and 950 full-load hours this yields about **142.5 GWh/year** – enough to cover a large share of 24/7 cargo base-load power locally. The roof also protects the guideway from snow, ice and leaves. Higher wind loads must be included in pier and foundation design from the start; anti-glare glass is mandatory along motorways.

### 1.2 HVDC corridors (525 kV) – the largest co-financing lever

Co-laying a **525 kV HVDC link** solves two bottlenecks in one permitting procedure: freight transit and power transmission. Transmission system operators **50Hertz, TenneT, Amprion and TransnetBW** are potential co-financers.

| Option | Advantage | Challenge |
|---|---|---|
| **Shared pier trench (preferred)** | Underground cables in the secured maintenance strip; avoids cable weight, joint and thermal-expansion problems on the bridge; saves land and EIA scope | Strict separation of utility and TSB maintenance access |
| **Hollow box girder (elevated)** | Protected cable duct, maintenance/cooling/fault location without excavation | High cable weight, thermal movement at every girder joint, heavy joints every 1–2 km |

HVDC produces static magnetic fields (no 50 Hz alternating field), making interference with TSB control technology easier to manage than with three-phase AC. Assumption: **2.0m EUR/km** co-financing (range 1.0–3.0, `src_18`) → **300m EUR** for P1 (150 km, about 8.2 % of base CAPEX), reducing effective net CAPEX from 3,675 to 3,375m EUR (24.5 → 22.5m EUR/km incl. nodes).

### 1.3 High-speed fibre / dark fibre

TSB control already uses fibre in the guideway. Additional **empty duct bundles (speedpipes/dark fibre)** in the hollow box girder cost little at construction but create an excavator-safe, highly available ultra-low-latency backbone between economic regions. Telecoms and data-centre operators pay leases for such protected routes. Assumption: **40,000 EUR/km/year** (range 25,000–70,000, `src_18`) → **6.0m EUR/year** for P1.

### 1.4 Local heat networks / anergy networks (selective)

Classic district heating over 300 km of open land is uneconomic due to heat losses, pipe weight and thermal expansion. **Cold local heat / anergy networks** make sense only on **5–25 km** urban and business-park sections (industrial waste heat, waste-to-energy plants, data centres, geothermal energy), e.g. towards Nürnberg/Feucht. Light composite pipes can run in the pier trench or girder. Assumption: 0.8m EUR/km/year on suitable 5–25 km sections (`src_18`); not applied to the 150 km P1 long-distance corridor.

### 1.5 Structural Health Monitoring (SHM)

Integrated pier sensors (vibration, inclination, settlement) protect the assumed **60–80 year service life** predictively: foundation settlements, natural-frequency shifts, temperature stresses or air-gap deviations are detected before damage or disruption. SHM costs are included in the OPEX assumption (`src_18`); further sensor or cooperation concepts are not part of this public document.

### 1.6 Combined effect in the cost and BCR calculator

The calculator offers three checkboxes: **PV revenues**, **HVDC co-financing** and **dark-fibre lease**. For the P1 reference corridor (150 km, 15,500 trucks/day, 70 % shift, 26 ct/km track price, 300 EUR/t CO₂; `src_17`, `src_18`):

| Scenario | Net CAPEX | Net CAPEX/km incl. nodes | Revenue p.a. (toll + multi-utility) | Payback | 60-year TCO | BCR PV 60 yrs |
|---|---|---|---|---|---|---|
| Base without multi-utility | 3,675.0m EUR | 24.5m EUR/km | 148.1m EUR | 54.6 yrs | 8,526.0m EUR | +360.6m EUR |
| PV revenues only | 3,675.0m EUR | 24.5m EUR/km | 168.1m EUR | 42.1 yrs | 7,329.0m EUR | +360.6m EUR |
| HVDC co-financing only | 3,375.0m EUR | 22.5m EUR/km | 148.1m EUR | 45.7 yrs | 7,830.0m EUR | +901.6m EUR |
| Dark-fibre lease only | 3,675.0m EUR | 24.5m EUR/km | 154.1m EUR | 50.2 yrs | 8,166.0m EUR | +360.6m EUR |
| **All three options** | **3,375.0m EUR** | **22.5m EUR/km** | **174.1m EUR** | **33.8 yrs** | **6,273.0m EUR** | **+901.6m EUR** |

PV and dark-fibre revenues are private revenues improving payback and TCO; they are not booked as additional societal benefit in the BCR. HVDC co-financing reduces the net CAPEX to be borne and thus also improves the BCR present value.

### 1.7 Uniform risk buffer, honest mode and discounted TCO (Wave B)

The 25 % risk buffer is uniformly applied to **total base CAPEX incl. nodes**: P1 = (150 km × €22.5m/km + 2 × €150m) × 1.25 = **€4,593.75m** (net after €300m HVDC co-financing €4,293.75m; OPEX €94.46m/yr; payback 53.9 yrs; 60-year TCO €8,404.5m; NKI −€755.1m).

The calculator separates **NKI (€m)** and **BCR (benefit/cost ratio)** and shows the **honest mode** alongside the gross reference (10 % rebound, stage-9 deductions incl. rebound 13.36 %, 3.5 years construction, optional 3-year ramp-up). Discounted TCO comparison (1.8 %): TSB **€6,627m** vs rail **€17,971m** = **+€11.3bn** (undiscounted +€16.6bn); symmetric OPEX sensitivity 2.2 % vs 2.2 % p.a. = **+€7.25bn**. Passenger-rail benefits of the Dresden–Prague NBS are not included (comparison boundary).

## 2. Geological-topological contour alignment (variant B)

### 2.1 Technical difference from conventional rail

Conventional new rail lines require **curve radii of 1,500–4,000 m** and gradients of mostly **1.25–4 %**. When the near-straight alignment meets karst, aquifers, landslides, flood zones or expensive urban land, only billion-euro tunnels or long detours remain. TSB allows a **45 m minimum radius** and **up to 10 % gradient** (`src_01`). Variant B is therefore planned as a **geological-topological contour alignment**:

- it follows **load-bearing contours and terrain edges** and thus favourable ground and foundation conditions;
- it **locally avoids** flood zones (e.g. Elbe valley), karst and fault zones, landslides, settlements and protected areas instead of crossing them with tunnels or long bridges;
- it **avoids expensive tunnels** and drastically reduces geological cost risk compared with conventional rail;
- the price is longer curved routes, more complex alignment optimisation and +25 % specific CAPEX/km in mountainous terrain (`src_12`).

### 2.2 Variant B of the core corridors

Geometries in `data/route_variants.json` are curved, terrain-adapted approximations (`length_km` and CAPEX remain the corridor planning values; `geometry_length_km` documents the map line length). Each variant B carries `geology_advantage`, `tunnel_avoided_km` and `min_radius_used_m` (`src_19`).

| Corridor | Variant B | Radius used | Tunnel avoided vs. C | Geological advantage |
|---|---|---|---|---|
| P1 Dresden–Prague | Ore Mountains contour alignment, 132 km, up to 9.8 % gradient, CAPEX 4,013m EUR | 45 m | **about 30 km** (Ore Mountains base tunnel) | Contours/rock ridges instead of straight new rail; locally avoids Elbe flood zones, fault zones, landslides and protected areas |
| P2 Nürnberg–Pilsen–Prague | Upper Palatinate–Bohemian Forest contour alignment, 254 km, up to 9.9 % gradient, CAPEX 7,594m EUR | 45 m | **35.0 km** | Curved alignment along terrain edges and rock ridges; avoids Bohemian Forest fault zones, landslides and FFH sites |
| P3 Nürnberg–Stuttgart | Franconian Heights contour alignment, 184 km, up to 9.7 % gradient, CAPEX 5,475m EUR | 45 m | 0 km (reference C is an above-ground road/rail upgrade) | Follows terrain edges, avoids landslides and protected areas; no tunnels and no long motorway construction sites |

**Limits:** Alignments shown are planning approximations, not ground-investigated designs. Permitting requires geotechnical and hydrogeological surveys, EIA/FFH assessment and coordination with states, municipalities and neighbouring countries. The 45 m radius and 10 % gradient are technical limits, not a guarantee for every topography.

## 3. Data model and sources

| File / field | Content | Sources |
|---|---|---|
| `data/route_variants.json` | 9 variants; B with contour geometry, `geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`, `geometry_length_km` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | PV, HVDC, dark fibre, heat, SHM and geology parameters incl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | Scenarios (PV, HVDC, fibre, all three, with risk buffer) | `src_17`, `src_18` |
| `paper.html` | Subchapter “Multi-Utility Infrastructure Corridor” and calculator checkboxes | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | This document | – |

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**
