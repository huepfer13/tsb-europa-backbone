# TSB Europe Backbone – Concept and System Architecture

> **Guiding principle:** Freight-First – an elevated, automated and open-access transport system for long-distance European freight. Passenger transport is considered as an option but never determines the alignment.

## 1. Baseline and objectives

European road freight keeps growing while core transit motorways are already overloaded in 2026. TEN-T rail, inland waterways and short-sea shipping face their own capacity, maintenance and climate risks. The **TSB Europe Backbone** uses the **Transport System Bögl (TSB)** as carrier technology: slender elevated guideways made of precast concrete, automated transport units and compact interchange modules at existing rail-road terminals, seaports and inland ports. The network is designed as a **chainmail of ten rings (macro diamonds)** with **N-1 redundancy** rather than a radial star.

- Shift **90,202 truck trips per day** (TSB-served volume 103,680 of 515,887 total trucks/day, −17.5 %) onto the TSB backbone (stage 9 simulation value 2055, physical edge capacity 5,760 truck equiv./day per double track, incl. 10 % rebound; spill 222,385 trucks/day).

## 2. System architecture

| Layer | Component | Role |
|---|---|---|
| Guideway | Elevated TSB guideway on concrete piers and precast girders | Grade-separated, independent alignment; modular construction |
| Vehicles | Automated, electrically powered transport units | Carry ISO containers (20'/40') and BDF swap bodies (source: src_01) |
| Energy | Electrified guideway, substations, recuperation, PPAs with energy utilities | Climate-neutral operation, low energy cost |
| Nodes | TSB interchange modules at existing KV terminals, ports and GVZ | Standardised container/swap-body handling |
| Super-hub | **Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht** | Central hub for the Bohemian Diamond and several pilot routes |
| Control | TSB control centre, slot marketplace, open interfaces | Automated operation, transparent capacity allocation |
| Business model | Neutral infrastructure company, technology partner, shippers, public sector | Non-discriminatory access and staged financing |

### 2.1 Freight-First, passengers considered

Routes, cycle times and nodes are dimensioned solely by freight flows, handling times and supply-chain resilience. Passenger transport is an optional secondary use outside freight peak times or on upgraded sections; it never justifies detours, extra stops or dedicated tracks.

### 2.2 Super-hub Nürnberg-Feucht

Nürnberg/Feucht combines Bayernhafen Nürnberg (Main-Danube waterway), GVZ Nürnberg and Gewerbepark Feucht at the junction of the A3, A6 and A9 motorways. It bundles pilots P2 (Pilsen/Prague) and P3 (Stuttgart/Kornwestheim), connects TEN-T rail and the Main-Danube Canal and enables short electric-truck pre- and onward hauls.

## 3. Technical and economic guardrails

### 3.1 The `<250-km-E-LKW-Regel` (sub-250 km e-truck rule)

Battery-electric trucks are the most efficient solution for short and medium distances with depot or opportunity charging. Up to about **250 km**, the e-truck handles pre- and onward hauls, direct traffic and last-mile distribution. Above about 250 km, charging times, battery weight and infrastructure dependence make an automated TSB backbone more economical and robust. TSB and e-trucks are therefore **complementary**: no parallel TSB service is created where the e-truck is already economic.

### 3.2 ISO containers and BDF swap bodies

TSB carries standard ISO containers (20', 40') and BDF swap bodies – the loading units that dominate combined transport and road freight today. No special packaging or new loading standards are required; interchange modules at the nodes provide cranes, gripping points, twist-locks and customs interfaces.

### 3.3 10 % gradient

The TSB technology is designed for gradients of up to **10 %** and a minimum curve radius of **45 m** (src_01). This allows ramps into terminals, ports and river valleys without long tunnels, access to hillside inland ports and GVZ sites, and Alpine approaches with far less earthworks. Energy is recovered on descents.

### 3.4 No guideway wear

Unlike road and wheel-on-rail systems, TSB has **no classical rolling or asphalt wear**; the guideway is designed for a long service life of 60–80 years. Wear parts are concentrated in vehicles, power transfer and handling equipment, lowering maintenance cost and raising availability – provided construction quality and systematic maintenance are assured.

### 3.5 OPEX vs. CAPEX

| Cost block | TSB backbone | Conventional alternatives |
|---|---|---|
| Investment (CAPEX) | High: guideway, piers, nodes, vehicles, substations | Road: medium–high; rail: high |
| Operation (OPEX) | Low: automated, few staff, no guideway wear, recuperation | Road: drivers, fuel/toll, road wear; rail: track access and maintenance |
| Scalability | Modular in sections and build-out stages | Long planning and construction periods |
| Life cycle | Long service life, low follow-up costs, high initial burden | Lower initial investment, rising maintenance and staff costs |

The core challenge is financing the initial CAPEX. The project therefore relies on modular pilots, public seed funding (EU/TEN-T/CEF, federal and state governments), private co-financing by shippers and logistics firms, and staged expansion with cost and demand gates.

### 3.6 Energy and operation

The guideway is electrified; substations feed the vehicles and braking energy is recuperated. Energy utilities are involved early so that grid connections, substations and renewable PPAs keep pace with the build-out. A control centre manages automated operation, safety, cybersecurity and a non-discriminatory slot marketplace.

## 4. Network principle: chainmail instead of a star

The network consists of **10 macro diamonds** (Z1–Z10) laid across Europe like chainmail. Each diamond is a closed ring of real terminals; if one edge fails, traffic can reroute via the remaining edges (N-1). Cross-braces connect neighbouring diamonds and add redundancy. On the map the diamonds are deliberately **unfilled** (`fillOpacity: 0`): they mark corridors, not land claims, and keep existing networks visible.

## 5. Modal-split boundaries

| Mode / distance | Primary network | Role of TSB |
|---|---|---|
| Short haul up to ~250 km | E-truck (depot/terminal charging) | None – only terminal-side handling |
| Long-haul general cargo/containers > 250 km | TSB backbone + e-truck pre/onward haul | Core role: automated, reliable land bridge |
| Block trains and bulk | TEN-T rail (DB Cargo and other RUs) | No competition; feeders and relief |
| Inland waterways | Rhine, Danube, canals | No competition; land bridge during low water |
| Short sea / seaports | Short sea and ports | Port hinterland traffic, no competition with shipping |
| Passenger transport | Existing rail and road | Optional secondary use, never priority over freight |

## 6. Impact model and KPIs

The interactive model links 41 real hubs, 18 transit motorways and build-out stages 0–9 (2026–2055). For each motorway it compares load **without TSB** (2026 base plus annual growth, adjusted by live disruptions) and **with TSB** (shift, funnel effect, backpressure, rebound, N-1 routing). Live KPIs: **TSB km**, **trucks saved per day**, **connected terminals**, **average motorway load**. The model is a transparent planning and communication tool, not an official traffic forecast; formulas and limits are documented in document 02 and 04.

## 7. Development principles

1. Real nodes, not generic city names.
2. Use existing assets first: KV terminals, ports and industrial sites.
3. Redundancy before speed: a dense mesh with N-1 capability beats a single fast axis.
4. Open access: guideway and slot marketplace are open to all licensed operators.
5. Proof before scaling: every stage has measurable continuation gates (truck relief, availability, cost per container-km, safety, acceptance).
6. Technology openness: TSB is the carrier technology; interfaces to rail, water, road and the energy grid remain standardised and open.

> **M7 framing:** `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; for these inputs the model deterministically tests routing, bundling, physical edge capacity (5,760 truck equiv./day per double track), bottlenecks and backpressure.
