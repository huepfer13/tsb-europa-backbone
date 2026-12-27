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

### 1.6 Interaction in the cost and NKI calculator

The calculator offers three checkboxes: **PV revenues**, **HVDC co-financing** and **dark-fibre lease**. For P1 (150 km, 5,760 served trucks/day of 10,850 requested, 26 ct/km slot, €300/t CO₂; OPEX incl. electricity €160.7m/yr):

| Scenario | Net CAPEX | Net CAPEX/km incl. nodes | Annual revenue (toll + multi-utility) | Payback | 60-yr TCO discounted | 60-yr NKI NPV |
|---|---|---|---|---|---|---|
| Base without multi-utility | €3,675.0m | €24.5m/km | €78.6m | not amortisable | €13,758.3m | −€8,782.7m |
| PV revenues only | €3,885.0m | €25.9m/km | €98.6m | not amortisable | €20,640.9m | −€9,161.3m |
| HVDC co-financing only | €3,375.0m | €22.5m/km | €78.6m | not amortisable | €20,094.9m | −€8,782.7m |
| Dark-fibre lease only | €3,680.0m | €24.5m/km | €84.6m | not amortisable | €20,107.9m | −€8,791.7m |
| **all three options** | **€3,590.0m** | **€23.9m/km** | **€104.6m** | **not amortisable** | **€20,653.9m** | **−€9,170.3m** |

**Reading note:** PV and dark-fibre revenues are private revenues and improve payback/TCO; they are not added to NKI. HVDC co-financing is a financing transfer and thus NKI/TCO-neutral (gross CAPEX remains the resource basis). With the 25 % risk buffer economic viability remains sensitive.

### 1.7 Uniform risk buffer, honest mode and discounted TCO (Wave B)

The 25 % risk buffer applies uniformly to total base CAPEX incl. nodes: P1 = (150 km × €22.5m/km + 2 × €150m) × 1.25 = **€4,593.75m**; OPEX €261.73m/yr (incl. electricity), discounted 60-yr TCO €15,567.3m, NKI **−€10,439.3m** (BCR 0.262). All three multi-utility options + buffer: gross CAPEX €4,808.75m, net €4,508.75m, OPEX €266.46m/yr, TCO €23,042.7m, NKI **−€10,827.0m** (BCR 0.255).

The calculator separates **NKI (€m)** and **BCR** and shows the honest mode (10 % rebound, stage-9 deduction 13.36 %, 3.5 yrs construction, optional 3-year ramp-up). Discounted TCO (1.8 %): TSB **€13,758.3m** vs rail **€14,799.8m** = **+€1,041.4m** (undiscounted +€625.1m); symmetric OPEX sensitivity 2.2 % vs 2.2 % p.a. = **+€2,537.0m** undiscounted (+€2,204.7m discounted). Passenger benefits of the Dresden–Prague NBS are excluded.

## 2. Geological-topological contour alignment (variant B): DEM finding

### 2.1 Technical difference from conventional rail

Conventional new rail lines require **curve radii of 1,500–4,000 m** and **gradients of mostly 1.25–4 %**. TSB technology cites **45 m minimum radius** and **up to 10 % gradient** (`src_01`) as reference values; for TSB Cargo these are **not physically validated** (H2: 45 m / 10 % / 150 km/h = `open_research_question`/`unvalidated`). EU-DEM 25 m profiles of the three variants B show maximum gradients of **27.247 % (P1-B, 162.955 km)**, **12.691 % (P2-B, 268.446 km)** and **15.037 % (P3-B, 165.577 km)**, contradicting the 10 % design assumption. Variants B are therefore **contradicted and require retracing**; tunnel demand remains open. DEM lengths feed CAPEX/OPEX/NKI (P1-B €4,883.1m; P2-B €8,000.0m; P3-B €4,956.9m base CAPEX).

### 2.2 Variant B of the core corridors

| Corridor | Variant B (DEM finding) | Radius used | Tunnel demand | Status |
|---|---|---|---|---|
| P1 Dresden–Prague | DEM 162.955 km (nominal 132 km), max 27.247 % gradient, CAPEX €4,883.1m | 45 m design target (not proven); profile radius 4,843.7 m | open after retracing | contradicted, retrace required |
| P2 Nuremberg–Pilsen–Prague | DEM 268.446 km (nominal 254 km), max 12.691 % gradient, CAPEX €8,000.0m | 45 m design target (not proven); profile radius 9,568.4 m | open after retracing | contradicted, retrace required |
| P3 Nuremberg–Stuttgart | DEM 165.577 km (nominal 184 km), max 15.037 % gradient, CAPEX €4,956.9m | 45 m design target (not proven); profile radius 5,335.5 m | open after retracing | contradicted, retrace required |

**Planning assessment:** Variant A (motorway bundling) remains the simplest route but requires detours and bundling compromises. Variant B is not a proven low-tunnel route: DEM profiles contradict the 10 % gradient; retracing, ground investigation, EIA/FFH and DE/CZ coordination are required before planning. Map popups show `min_radius_used_m` (= profile radius), `design_min_radius_target_m` (45 m) and DEM status.

**Limits:** DEM elevations are an elevation model, not a ground-investigated alignment; horizontal geometry remains a sketch (`gis_used = false`). 45 m radius and 10 % gradient are unvalidated reference values, no guarantee for any terrain.

## 3. Data model and sources

| File / field | Content | Sources |
|---|---|---|
| `data/route_variants.json` | 9 variants; B with DEM profile, `dem_profile_length_km`, `max_gradient_pct`, `h2_status`, `min_radius_used_m`, `design_min_radius_target_m` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | PV, HVDC, dark-fibre, heat, SHM and geology parameters incl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | Scenarios (PV, HVDC, fibre, all three, with risk buffer) | `src_17`, `src_18` |
| `paper.html` | Subchapter “Multi-utility infrastructure corridor” and calculator checkboxes | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | This document | – |

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**
