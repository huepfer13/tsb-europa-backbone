# TSB Europe Backbone – Concept and System Architecture

> **Guiding principle:** Freight-First – an elevated, automated and open-access transport system for long-distance European freight. Passenger transport is considered as an option but never determines the alignment.

## 1. Baseline and objectives

European road freight keeps growing while core transit motorways are already overloaded in many places in 2026. At the same time TEN-T rail, inland waterways and short-sea shipping face their own capacity, maintenance and climate risks (e.g. flooding, low water, roadworks, skilled-labour shortages). An additional **elevated and automated backbone** can take long-haul truck traffic off the motorways without competing with existing networks.

The **TSB Europe Backbone** uses the **Transport System Bögl (TSB)** as carrier technology: slender elevated guideways made of precast concrete, automated transport units and compact interchange modules at existing rail-road terminals, seaports and inland ports. The network is designed as a **chainmail of rings (macro diamonds)** with **N-1 redundancy** rather than a radial star: each cell allows a detour via neighbouring edges if one edge fails.

**Objectives up to 2055**

- Shift **90,202 truck trips per day** (TSB-served volume 103,680 of 515,887 total trucks/day, −17.5 %) onto the TSB backbone (stage 9 simulation value 2055, physical edge capacity 5,760 truck equiv./day per double track, incl. 10 % rebound; spill 222,385 trucks/day).
- Connect all **41 real freight hubs** in 16 countries.
- Build **10 unfilled macro diamonds**, **11 pilot routes** (P1–P10 incl. P4a/P4b) and **8 cross-braces/feeders** with about 21,800 km of aggregated route and diamond perimeter length.
- **No competition** with TEN-T rail, inland waterways and short-sea shipping: they form the no-go baseline and are used deliberately as feeders.
- **Open access** for all licensed operators and shippers.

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

Nürnberg/Feucht combines Bayernhafen Nürnberg (Main-Danube waterway), GVZ Nürnberg and Gewerbepark Feucht at the junction of the A3, A6 and A9 motorways. Located at the centre of the planned Bohemian Diamond (Nuremberg–Dresden–Prague–Vienna–Linz–Nuremberg), it is the natural prioritisation and buffer hub:

- bundling of pilots P2 (towards Pilsen/Prague) and P3 (towards Stuttgart/Kornwestheim),
- connection to TEN-T rail and the Main-Danube Canal,
- short pre- and onward hauls by e-truck into the Nuremberg metropolitan region and southern Germany,
- bundling of shipments from different shippers into fixed cycle times.

## 3. Technical and economic guardrails

### 3.1 The `<250-km-E-LKW-Regel` (sub-250 km e-truck rule)

Battery-electric trucks are already the most efficient solution for short and medium distances – provided the tour can be organised with depot or opportunity charging. As a planning guardrail:

- **Up to about 250 km daily range**, the e-truck handles pre- and onward hauls, direct traffic and last-mile distribution; it charges at the terminal, depot or during handling.
- **Above about 250 km**, charging times, additional vehicle weight and infrastructure dependence grow so strongly that an automated TSB backbone can be more economical and robust.
- TSB and e-trucks are therefore **complementary**: the e-truck serves the area and last mile, TSB the long axes between freight hubs; no parallel TSB service is created where the e-truck is already economic.

### 3.2 ISO containers and BDF swap bodies

TSB carries **standard ISO containers (20', 40')** and **BDF swap bodies** – exactly the loading units that dominate combined transport and road freight today. This avoids special containers, new packaging standards or shipper conversion. Prerequisite is a uniform interchange module at the nodes (crane/gantry concept, gripping points, twist-locks, weighing and customs interfaces). Compatibility with existing KV terminals, seaports and inland ports is a central part of the architecture.

### 3.3 10 % gradient

The TSB technology is designed for **gradients up to 10 %** (and a minimum curve radius of **45 m**, src_01). This allows:

- ramps and height adjustments at terminals, ports and river valleys without long tunnels or elaborate civil structures,
- connection of hillside inland ports and GVZ sites,
- Alpine approaches and crossings with significantly less earthworks than conventional rail or road alignments.

Energy is recovered on descents (recuperation) and fed into the grid or the vehicle battery.

### 3.4 No guideway wear

Unlike road and wheel-on-rail systems, TSB has **no classical rolling or asphalt wear**; the guideway is designed for a long service life of 60–80 years. Wear parts are concentrated in vehicles, power transfer and handling equipment, lowering maintenance cost and raising availability – provided construction quality and systematic maintenance are assured.

### 3.5 OPEX vs. CAPEX

| Cost block | TSB backbone | Conventional alternatives |
|---|---|---|
| Investment (CAPEX) | High: guideway, piers, nodes, vehicles, substations | Road: medium–high; rail: high |
| Operation (OPEX) | Low: automated, few staff, no guideway wear, recuperation | Road: drivers, fuel/toll, road wear; rail: track access and maintenance |
| Scalability | Modular in sections and build-out stages | Long planning and construction periods |
| Life cycle | Long service life, low follow-up costs, high initial burden | Lower initial investment, rising maintenance and staff costs |

The central challenge is therefore not operation but **financing the initial CAPEX**. The project relies on modular pilots, public seed funding (EU/TEN-T/CEF, federal and state governments), private co-financing by shippers and logistics firms, and staged expansion with robust cost and demand reviews (see document 03; bankability and the two/three-stage capital cascade are quantified in `js/economics.js` and `docs/05` section 5.1).

### 3.6 Energy and operation

The guideway is electrified; substations feed the vehicles and braking energy is recovered. Energy utilities are involved early in grid planning so that connection capacities, transformer stations and renewable-energy PPAs keep pace with the build-out. Operation is automated from a control centre; safety concept, cybersecurity and a non-discriminatory slot marketplace are part of the system architecture.

## 4. Network principle: chainmail instead of a star

The TSB network consists of **10 macro diamonds** (Z1–Z10) laid across Europe like chainmail. Each diamond is a closed ring of real terminals and intermediate points; if one edge fails, traffic can reroute via the remaining edges (N-1). **Cross-braces** connect neighbouring diamonds and further increase redundancy. On the map the diamonds are deliberately **unfilled** (`fillOpacity: 0`): they mark corridors, not land claims, and keep existing networks and motorway axes visible. The detailed topology with all diamonds, pilot routes, cross-braces and build-out stages is described in document 02.

## 5. Modal-split boundaries

| Mode / distance | Primary network | Role of TSB |
|---|---|---|
| Short haul up to ~250 km | E-truck (depot/terminal charging) | None – only terminal-side handling |
| Long-haul general cargo/containers > 250 km | TSB backbone + e-truck pre/onward haul | Core role: automated, reliable land bridge |
| Block trains and bulk | TEN-T rail (DB Cargo and other RUs) | No competition; feeders and relief |
| Heavy goods, bulk, dangerous goods (where rail-compatible) | Rail / waterway | No shift; possibly complementary terminal access |
| Inland waterways | Rhine, Danube, canals | No competition; land bridge during low water and disruptions |
| Short sea / seaports | Short sea and ports | Port hinterland traffic, no competition with shipping |
| Passenger transport | Existing rail and road | Optional secondary use, never priority over freight |

## 6. Impact model and KPIs

The interactive model links 41 real hubs, 18 transit motorways and TSB build-out stages 0–9 (2026–2055). For each motorway it compares **load without TSB** (2026 base plus annual growth) and **load with TSB** (minus the relief shares activated at the respective stage), including funnel effect, backpressure, rebound and N-1 routing. This yields the live KPIs of the map:

- **TSB km**: aggregated length of active pilot routes, diamond perimeters and cross-braces,
- **trucks saved per day**: difference between forecast without TSB and with TSB,
- **connected terminals**: hubs whose connection stage has been reached,
- **average motorway load**: arithmetic mean over all 18 corridors, each without and with TSB.

The model is a transparent planning and communication tool, not an official traffic forecast. Assumptions, formulas and limits are disclosed in document 02 and 04.

## 7. Development principles

1. Real nodes, not generic city names.
2. Use existing assets first: KV terminals, ports and industrial sites.
3. Redundancy before speed: a dense mesh with N-1 capability beats a single fast axis.
4. Open access: guideway and slot marketplace are open to all licensed operators.
5. Proof before scaling: every stage has measurable continuation gates (truck relief, availability, cost per container-km, safety, acceptance).
6. Technology openness: TSB is the carrier technology; interfaces to rail, water, road and the energy grid remain standardised and open.

> **M7 framing:** `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; for these inputs the model deterministically tests routing, bundling, physical edge capacity (5,760 truck equiv./day per double track), bottlenecks and backpressure.
