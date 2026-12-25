# TSB Europe Backbone – Consortium and Governance

> **Guiding principle:** An open network for many – infrastructure belongs to a neutral operating company, technology comes from Max Bögl, demand from shippers and forwarders, and the public sector safeguards the common good, financing and permits.

## 1. Why a consortium?

A European freight backbone is neither a pure infrastructure nor a pure technology project. It needs technology and standardised guideways, long-term demand commitments, connections to rail, water, ports and road, sufficient energy at competitive prices, permits, land and co-financing, and European embedding in TEN-T/CEF including Switzerland.

## 2. Consortium architecture

| Pillar | Partners | Core contribution | Role |
|---|---|---|---|
| Technology & guideway | **Max Bögl** (TSB) and system suppliers | Guideway, vehicles, automation, construction, **Open-Access licence** | Technology partner, not exclusive network operator |
| Demand & operations | **Large freight forwarders**, contract logistics, shippers, KV operators | Long-term volume, service and slot commitments; shuttle operation | Anchor customers and licensed operators |
| Rail | **DB InfraGO**, **DB Cargo** and other railway undertakings | TEN-T corridors, KV terminals, station and handling infrastructure, rail feeders | Existing-network partners |
| Road | **Autobahn GmbH des Bundes** and road authorities | Load, roadworks and corridor data; interfaces to service areas and GVZ; relief monitoring | Monitoring and coordination partner, no competing alignment |
| Energy | **Energy utilities**, transmission and distribution system operators, generators | Grid connections, substations, renewable PPAs, storage, charging at terminals | Energy supplier and grid partner |
| Public sector | **Federal, state and local governments**, Bayernhafen, regions | Planning law, land, permits, co-financing, site development, participation | Enabler and co-owner |
| EU & Switzerland | **European Union (TEN-T/CEF)**, **Swiss Confederation** | Co-financing, corridor governance, cross-border standards, NEAT and Swiss terminals | Strategic partners and co-funders |
| Standards & science | TÜV, Federal Railway Authority, universities, standards bodies | Safety cases, interoperability, life-cycle and emissions assessment | Review and advisory body |

### 2.1 Max Bögl and Open Access

Max Bögl contributes the **Transport System Bögl (TSB)** and makes the protected technology available on a non-discriminatory basis. The **Open-Access licence** covers use of guideway and vehicle interfaces by the operating company, admission of other vehicle manufacturers and operators under fair, transparent conditions, disclosure of operation, maintenance and connection interfaces, and separation of technology supply from network operation. Max Bögl may deliver construction and maintenance but does not decide on slot allocation.

### 2.2 Large freight forwarders and shippers

Forwarders, contract logistics and industrial shippers secure utilisation. They bring volumes from existing relations, define service levels (transit time, frequency, shipment size, transparency) and may operate their own shuttles on the open network. The sub-250 km e-truck rule remains consensus: short relations stay with electric trucks, TSB takes the long axes.

### 2.3 DB InfraGO, DB Cargo and other railway undertakings

Rail is not a competitor but **feeder and backbone** for block trains and bulk. DB InfraGO coordinates access to TEN-T corridors, stations and crossing points; DB Cargo and other RUs operate feeders and terminal traffic. Common standards ensure transfer at KV terminals. The Fehmarnbelt tunnel remains exclusively TEN-T rail.

### 2.4 Autobahn GmbH des Bundes

Autobahn GmbH is the central data and coordination partner: counting stations, roadworks data and corridor forecasts underpin relief monitoring. TSB alignments are not planned as replacements for motorways but as parallel elevated land bridges relieving selected relations.

### 2.5 Energy utilities

Operation is fully electric. Energy utilities secure grid connections for substations, supply renewable PPAs and align expansion with the build-out stages. Recuperation and load management raise efficiency; grid bottlenecks are fed early into alignment planning.

### 2.6 Federal, state and local governments

The federal level sets the legal framework, funding and TEN-T priorities. States and municipalities control land, building rights, site development and public participation. The **Super-hub Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht** is a joint project of the city and region of Nuremberg, the Free State of Bavaria, Bayernhafen and the consortium. Municipalities benefit from less transit truck traffic, new logistics land and value creation, and must be involved early.

### 2.7 EU TEN-T/CEF and Switzerland

The EU anchors the project in TEN-T corridors and enables co-financing through the **Connecting Europe Facility (CEF)**, especially for cross-border sections, pilots and nodes. Switzerland is indispensable for the Rhine–Alpine corridor, the Basel node, NEAT approaches and the Western Alps link (Lyon–Turin). A dedicated **Switzerland chapter** covers technical standards, container compatibility (TSB runs independently of the Iberian broad gauge), permitting and integration of Swiss terminal and rail infrastructure.

## 3. Governance structure

```
Consortium / owners' assembly (shippers, operators, public sector, technology)
        │
        ├── Supervisory board (independent majority; public-interest, finance, safety)
        │
        ├── TSB Europe Backbone GmbH (neutral infrastructure and network company)
        │        ├── Track & slot marketplace (Open Access)
        │        ├── Network operations, control centre, maintenance, safety
        │        └── Terminal & node companies (per site)
        │
        ├── Technology & construction partners (Max Bögl, system suppliers)
        ├── Operators & shippers (access contracts, service levels)
        └── Advisory board: EU/TEN-T, governments, Switzerland, science, citizen forums
```

**Governance principles:** non-discriminatory access with published access and pricing rules; annual network report on demand, availability, relief, costs, safety and complaints; separate accounts for infrastructure, operations, energy and technology; independent dispute resolution; safety first with independent audits; early public participation and local dialogue.

### 3.1 European Cooperative Society (SCE), contributions in kind and two-stage participation

A **European Cooperative Society (SCE)** is proposed as the ownership and participation vehicle for corridor rights, contributions in kind and capital; the separation of network operation, technology and operations (Section 2.1) is preserved. The model is parameterised in `data/cooperative_model.json`, computed deterministically in `js/cooperative_model.mjs` and verified by `tests/cooperative_model.test.mjs`; the distribution and cost logic is documented in `docs/05` Section 5.1. All values are **[Model assumption]**, not legal or tax advice.

**Contribution and participation matrix (assets in kind instead of a cash mountain):**

| Actor group | Contribution (swap/contribution) | Consideration (cooperative shares) | Economic effect |
|---|---|---|---|
| Residents, farmers, municipalities | Easement / heritable building right for pillar sites and cable route (no full land loss) | Site shares in the respective corridor segment (pillar share) | Immediate acceptance; lasting participation instead of one-off expropriation compensation; fields under the guideway remain largely usable |
| Freight forwarders and shippers | Advance capacity commitment, capital or terminal land | Corridor/pillar shares plus usage-based rebate through the goods pot | Secures base utilisation from day one; lowers demand risk for banks; own and competitor traffic participate without discrimination |
| TSOs and energy utilities | Shared use of substations, grid connection points and HVDC technology | Multi-utility shares (energy pot, linked to transmission and redispatch-avoidance revenues) | Anchors the power-grid coupling rent directly in the ownership structure; separate accounting remains intact |
| Federal government, states, DB InfraGO | Existing corridor fringe strips (motorway/rail corridors), planning rights, guarantees | Backbone anchor shares (subordinated or capped) | Leverages private capital without pure subsidy logic; safeguards public interest and corridor control |
| EIB, KfW, commercial banks | Construction liquidity for steel, concrete, linear motor and 525 kV cables | Preferred shares / green infrastructure bonds without scarcity premium | Contributions in kind and corridor rights increase equity and collateral base; lower long-term interest terms |
| Autobahn GmbH des Bundes (road infrastructure partner) | Fringe strips/bundling areas along A3/A6/A73/Südwesttangente, § 9 FStrG prohibition-zone coordination, maintenance access | Backbone shares (capped) / corridor participation | Accelerated bundling corridor with reduced litigation risk; no new landscape fragmentation, not a permit-free corridor |

**Two-stage pool against cherry-picking:** Each segment keeps its own performance and cost account (`R_s = goods net revenue_s + energy net revenue_s`, fed from the existing `cost_ledger`). The **direct share** is 60–70 % (default 65 %) and flows in proportion to energy/goods points to the segment's pillars. The **network equalisation pool** is 30–40 % (default 35 %) and is distributed as a common backbone dividend to all shares according to total points; high-rent corridors carry expensive civil structures, bridges and Alpine crossings in solidarity without destroying local performance incentives. Total payouts are conserved exactly (`pool contribution = pool_share × max(0, R_s)`; `direct net = R_s − pool contribution`); a segment with revenue but no points is not silently left undistributed.

**Two-part point system (energy vs. goods pot):**
- **A. Energy pot (baseload):** HVDC transmission, redispatch avoidance and guideway PV; very stable, low wear, predictable base return; priority for landowners, municipalities, TSOs and public anchors.
- **B. Goods pot (performance):** TSB toll per container-km, express slots and utilisation-dependent revenues; higher upside, higher maintenance; focus for forwarders, shippers and infrastructure investors.

Per contribution: `P_energy = units × energy_factor(actor) × early_bonus(months) × m_tranche(tranche)` and `P_goods = units × goods_factor(actor) × early_bonus(months) × m_tranche(tranche)`. Default factors: landowners energy 2.5 (range 2.0–2.5), goods 1.0 (full participation); forwarders energy 0.5, goods 1.5 (range 1.3–1.5); TSOs energy 1.6, goods 0.5; public anchors 1.0/1.0 subordinated/capped; pure financial capital 1.0/1.0 without scarcity premium. **Early-construction bonus (anti-holdout):** +25 % up to 6 months, +10 % up to 12 months, then 0; the first enabler receives more than the last blocker. Land-point base return has priority in the energy pot (priority tier 1) ahead of pure financial investors (tier 4).

**Risk-adjusted tranche schedule & anti-financial-takeover safeguards:** Each contribution is additionally weighted multiplicatively by entry phase: **T0 (initiators / planning & Package 0 before construction start)** with `m_T0 = 1.50` (+50 %), **T1 (early entrants / construction phase)** with `m_T1 = 1.25` (+25 %) and **T2 (regular operation / refinancing)** with `m_T2 = 1.00` (base). Thus `P_eff = P_basis × f_actor × m_tranche`; distribution remains normalised over `Σ P_eff` and 100 % pool conservation is preserved exactly. Three hard safeguards prevent late financial capital from buying up pioneer privileges: (1) **transfer reset (anti-takeover):** the tranche bonus is personal and tied to a minimum holding period (T0: 10 years, T1: 7 years); on resale to third parties the share resets to `m_tranche = 1.00`. (2) **SCE voting cap:** one member, one vote or strictly capped multiple voting rights under Art. 59 SCE Regulation (max. 5 votes); even 30 % T2 capital gains no control over statutes, tolls, slot allocation or open access. (3) **cashflow precedence & core cap:** in the stable energy pot T0/T1 are served first; T2 is capped at a core cap of 10 % of the segment's direct energy pot and the excess is redistributed pro rata to T0/T1 in the same segment. All tranche and core-cap parameters are `[model assumption]` in `data/cooperative_model.json` (`tranches`, `anti_takeover_rules`) and covered by fault-injection tests.

**Own-pillar principle:** Every support pillar has a unique ID; landowners can assign "their" pillar directly and see live containers/day and MWh/day in the dashboard. Economically they receive the revenue share; technically and legally operation, maintenance, safety and insurance remain entirely with the SCE (no maintenance liability for the owner). Land use is limited to the small pillar footprint and overhead-line easement; agricultural use under the guideway remains largely possible.

**Forwarders, open access and competition:** Forwarders receive their return and rebate for own trips through goods points; competitor traffic pays the regular published non-discriminatory open-access toll, which flows into the segment's goods pot. There are no exclusive rights to pillars or corridors; rebates run exclusively through goods points (no parallel rebate expense). Non-discriminatory access, separate accounting and transparent toll rules are prerequisites for CEF/TEN-T eligibility.

**Legal and state-aid framework (subject to review):** Structure as an SCE under Regulation (EC) No 1435/2003 and national cooperative law; easement/heritable building right instead of land sale; state-aid review under Art. 107 TFEU, GBER/DAFI/de minimis for guarantees, land provision and subordinated anchor shares; market-conforming remuneration, separate accounting and open tenders. The model is a review concept and **not legal advice**; SCE statutes, contracts, tax and state-aid questions require external counsel and the state-aid unit (open issues in `data/cooperative_model.json`).

**Package 0 as reference segment:** The concrete two-direction nucleus Nuremberg ↔ Feucht loop ↔ Sengenthal ↔ Regensburg (central Sengenthal build hub with 0a to the north-west and fixed 0b south-east axis to bayernhafen Regensburg) (`docs/02` Section 4.1, `data/tsb_network.json#baulos0`) serves as the real reference segment of the SCE point/pillar model (`data/cooperative_model.json#baulos0_reference`). Max Bögl contributes plant, 860 m test track, works rail siding and pre-head construction logistics as industrial anchor; landowners, loop forwarders, TSO/energy, public authorities and banks are represented in the matrix. The 0b extension bypasses the upper Danube including Main-Danube Canal locks weather-independently and couples Nuremberg + Regensburg into a double hub. Both Bavarian ports (Nuremberg/GVZ and Regensburg) supply the plant with bulk goods via the 0a/0b axis; the plant delivers guideway beams and pillars to construction sites, e.g. for the route to Prague (P2). Autobahn GmbH des Bundes is anchored as infrastructure partner for fringe strips/bundling areas and § 9 FStrG coordination in the actor matrix; the corridor is a pre-loaded bundling corridor with reduced litigation risk (not a permit-free corridor) with hurdles § 9 FStrG, AMbG plan approval/EIA, Nuremberg Reichswald/A3 protected areas and nodes AK Nuremberg-South/Altdorf, Feucht loop, port entrances (`docs/02` Section 4.1). Construction-logistics advantages apply exclusively to Package 0 (0a/0b) and do not alter regular Europe Backbone costs (`docs/05` Section 5.1).


**Cargo parameters & manufacturer governance:** The general AMbG licence is a strong starting point; in overland freight operation, elevation reduces conflicts with road traffic but replaces neither route-specific plan approval nor proof of heavy-load/cargo parameters (guideway line and point loads incl. payload centre of gravity and dynamic amplification at 150 km/h, air-gap and magnetic-force reserves for heavy containers, switch/node/braking-energy load cases, wind loads, incident consequences) in continuous operation. Type and cargo extension (incl. heavy-duty switches/nodes) is in Max Bögl's own interest as manufacturer, but must not be mixed with cooperative governance under procurement and state-aid law; roles and responsibilities must be contractually separated.

### 3.2 Governance note (W7): conflict of interest, factor weighting & public burden

> **Subject:** Open risk and fairness boundaries of the cooperative (SCE) participation logic at status `v1.2.0` / `W7` (`[model assumption]`, legally *subject to counsel*; `data/cooperative_model.json#governance_note.w7_distribution_and_conflict_rules`).

**1. `T0` multiplier (`1.5×` / 10-year holding period) before plan approval:** the model rewards early subscribers (tranche 0) with a `1.5×` points multiplier. If municipalities or landowners are approached as `T0` subscribers *before* plan approval is concluded, a potential **conflict of interest** arises: precisely those actors who decide on route alignment, weighing or land availability receive an early economic advantage. A non-binding LOI does not create a subscription right. For a real procedure: **no `T0` advantage for bodies exercising sovereign weighing or approval discretion before final plan approval**; municipal participation options must be strictly separated from the planning and approval procedure (compliance-wise and subsequent in time).

**2. Factor weighting (`energy_factor = 2.5` vs. forwarders `0.5`):** land/energy areas (`2.5`) are weighted five times as high as freight-forwarder users (`0.5`) and higher than the public anchor (`1.0`). At the same time, goods-pot cash flows come mainly from container/slot traffic, while the energy pot (guideway PV) accounts for only about **12 %** of toll revenue in the P1 reference case (`19.95` vs. `148.1` €m/yr). The weighting reflects *land and participation readiness*, not the actual cash-flow contribution; without correction or explicit justification, distribution towards landowners appears asymmetric relative to paying forwarders. Moreover, the prioritisation remains **symbolic as long as the net distribution pool is locked in the reference case** (`DSCR < 1.0`).

**3. Public burden (`62–90 %` funding gap) vs. private return distribution:** in the honest model, the required public financing share (funding gap of PV CAPEX) lies between **62.1 %** (`P1 all-on honest`), **80.1 %** (`P1 base honest`) and **89.9 %** (`Package 0 honest`) – plus any guarantees or CEF pillars. If the general public carries 62–90 % of the capital base while the distribution mechanism channels future surpluses primarily to landowners and early tranches (`T0`/`T1`), a **regressivity risk** arises. Guardrail: any real implementation needs an explicit **clawback/public-return rule**: as long as public grants or guarantees are outstanding or `minDscr < 1.20`, private surplus distributions remain subordinated or locked (`distribution_locked`). The two-stage pool (`65 %` direct / `35 %` solidarity) protects only *within* the cooperative against cherry-picking – not the public purse against one-sided loss absorption.

## 4. Financing and business model

| Instrument | Source | Purpose |
|---|---|---|
| Equity / consortium funds | Shippers, forwarders, operators, technology partners, states/municipalities | Base financing, pilots, planning |
| Public grants | EU (CEF/TEN-T), federal and state governments, Switzerland | Cross-border sections, nodes, first deployment |
| Loans / bonds | EIB, commercial banks, capital markets | Long-term infrastructure |
| User charges | Track, terminal and handling charges | Operations, maintenance, debt service |
| Additional revenues | Energy/recuperation marketing, optional secondary use, multi-utility co-financing (PV, HVDC, dark fibre, local heat), land development | Risk reduction, refinancing |

The high initial CAPEX is borne through public seed funding and private co-investment; operations are attractive due to low OPEX, automation and energy efficiency. Multi-utility co-financing (document 06) is a key lever: PV, 525 kV HVDC, dark fibre and local heat networks share trenching and permits. Each stage has a **stage gate** on finance, demand and technology.


**Two-phase refinancing cascade (T0/T1 construction → T2 green infrastructure bond):** Phase 1 (construction & ramp-up) carries planning, permitting and construction risk through CEF/federal/Länder grants (closing the funding gap), EIB/KfW construction loans with public guarantees, in-kind contributions (land, Sengenthal plant, motorway bundling) and subordinated public anchor shares. Phase 2 (operation/refinancing, `T2`) issues a **30-year green infrastructure bond ("pension bond")** after stable de-risking and replaces the more expensive construction loans. The natural T2 investor class is **pension funds, professional pension schemes and insurers** (e.g. Bayerische Versorgungskammer/BVK as the most obvious Bavarian anchor, PUBLICA/BVK Zürich/SBB-Pensionskasse in Switzerland, APG/PGGM/ATP/PensionDanmark in Benelux/Nordics); under its mandate NBIM (Norway) is only reachable via HVDC/grid infrastructure (up to 2 %) or listed green bonds (20–40 %). Hard supervisory boundary: investment grade and **DSCR sustainably ≥ 1.25–1.35** (buffer above the 1.20 covenant), predictable coupons and no operational control over slots/tolls (Art. 59 SCE Regulation, core cap). Structure in `data/cooperative_model.json#financing_layer.refinancing_cascade`; not legal or investment advice.


**Stage 0 – technology & approval (R&D, €15–40m):** Before Phase 1, a consortium of **Max Bögl** (advance contribution, Sengenthal plant, 860 m test track, pre-head construction), **SPRIND** (breakthrough innovation/R&D for the TSB Cargo approval and validation hurdle H2: 150 km/h, gradient, radius, container handling, heavy-duty switches, automation, EBA/TAB preparation) and the **Free State of Bavaria** funds technical validation. Mandate limit: SPRIND funds R&D in the low double-digit €m range, not billion-euro concrete infrastructure. Clean role separation: **Stage 0 = R&D/approval (SPRIND/Max Bögl/Bavaria)**, **Phase 1 = construction & de-risking (T0/T1: CEF/federal/Länder grants closing the funding gap, KfW/EIB construction loan with guarantee, in-kind contributions/take-or-pay from Max Bögl, bayernhafen, Autobahn GmbH, DB InfraGO, landowners and forwarders)**, **Phase 2 = T2 refinancing (pension funds/professional schemes/insurers via green infrastructure bond at DSCR ≥ 1.25)**. RMD, as a majority-private hydropower/waterway operator, is only an interface partner, not a large equity provider; DB Cargo remains a combined-transport user while DB InfraGO is the infrastructure anchor. Structure in `data/cooperative_model.json#financing_layer.refinancing_cascade` (Stage 0 + Phase 1 + Phase 2); not legal, procurement or investment advice. **Approval status:** The general operating licence under § 5 AMbG has existed since 19 Nov 2025 (EBA, TSB Betrieb GmbH); route-specific plan approval and cargo transfer to long corridors remain in the review path.

## 5. Legal framework and standards

- **New transport mode:** TSB is neither conventional rail nor road vehicle. A clear legal classification, safety framework and approval authority are needed at federal and EU level.
- **Planning and environmental assessment:** spatial planning, EIA, nature protection, noise and climate balance for every alignment; elevated construction reduces land take but does not replace assessment.
- **TEN-T/CEF conformity:** alignment with TEN-T corridors and CEF criteria; cross-border sections prioritised.
- **Interoperability:** common interfaces for ISO containers and BDF swap bodies; standardised data exchange with terminals, rail, ports and customs.
- **State aid and competition:** transparent financing, separate accounts, open access and fair tenders ensure compatibility with EU state aid law.
- **Switzerland:** bilateral coordination on technology, safety, financing and operations.

## 6. Trade-offs and conflict lines

| Tension | Risk | Mitigation |
|---|---|---|
| Rail vs. TSB | Distortion of competition, cannibalisation | TSB only for long-haul general cargo/containers; rail keeps block trains and bulk; joint nodes; DB InfraGO/Cargo in governance |
| Road vs. TSB | Political conflict, construction sites, land competition | No competing alignment; relief monitoring with Autobahn GmbH; bundled construction corridors |
| Waterways vs. TSB | Displacement of inland shipping | TSB as land bridge during low water; no shift of bulk; ports as partners |
| Baltic/Fehmarnbelt | Competition with ferries and rail | No TSB ring across the Belt; feeders Lübeck–Hamburg and Gdańsk–Warsaw |
| Municipalities vs. alignment | Noise, landscape, land take | Early participation, elevated narrow guideway, compensation, local value creation |
| Technology vs. openness | Lock-in, monopoly | Open-Access licence, separation of network and technology, multi-supplier strategy |
| Shippers vs. operator | Prices, capacity, favouritism | Published track prices, auction/booking rules, complaints body |

## 7. Roadmap and decision gates

| Phase | Period | Milestone | Decision basis |
|---|---|---|---|
| 0 | 2026 | Consortium MoU, governance charter, Open-Access code | Letters of intent, finance framework, data room |
| 1 | 2027–2030 | Pilots P1, P4a, P4b; super-hub Nürnberg/Feucht (P2/P3) | Technical acceptance, safety case, truck relief measurement, cost per container-km |
| 2 | 2030–2036 | Bohemian Diamond Z1, Port–Hinterland Z3, Danube–Adriatic Z10 | Operational stability, demand, CEF evaluation, financial close |
| 3 | 2036–2048 | Northern axis (P6/P7/B1), Poland/North-East diamonds, Rhine–Rhône, Western Alps | Scaling experience, cross-border permits, network effects |
| 4 | 2048–2055 | France, Iberia, Italy, Balkan–Aegean, Black Sea, cross-braces | Full build-out, modal-split target, long-term finance |

**Stop/go criteria per stage gate:** missing relief targets by more than 25 %, repeated safety deficiencies, cost overruns above defined thresholds, missing demand commitments or missing permits lead to adjustment, delay or stop of that stage – not automatically to cancellation of the whole programme.

## 8. Key risks and mitigation

| Risk | Impact | Mitigation |
|---|---|---|
| CAPEX overrun | Funding gap, loss of trust | Modular precast elements, design-to-cost, independent cost review, stage gates, buffers |
| Slow permitting | Delay of ring closure | Standardised procedures, early authority and public involvement, TEN-T priority, pilot sites |
| Technology readiness / disruptions | Lower availability | Pilot operation with KPIs, control-centre redundancy, maintenance concept, guarantees |
| Demand below expectations | Utilisation and finance risk | Minimum volumes from forwarders, open access for more operators, flexible frequency |
| Grid connection delayed | Operational delay | Energy utilities as consortium partners, early grid checks, storage bridging |
| Local acceptance conflicts | Planning stops | Transparent information, citizen forums, noise protection, compensation, local value |
| Legal uncertainty | Liability, distortion of competition | Clear legal classification, separate accounts, open access, state aid review |
| Geopolitical / trade shocks | Volatile freight flows | Diversified corridors (chainmail), mixed customer base, resilient buffers |

## 9. Next steps

1. Sign the consortium MoU with technology, shipper, infrastructure and public partners.
2. Establish an interim steering committee for technology, finance, law and communication.
3. Publish the Open-Access code and slot-marketplace specification.
4. Prepare pilot financing for P1, P4a, P4b and the Nürnberg/Feucht super-hub; review CEF and national funding.
5. Set up data and monitoring with Autobahn GmbH, DB InfraGO, ports and states.
6. Institutionalise the Swiss dialogue and cross-border standards with the EU/TEN-T.

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**

> **Governance/legal artefacts (not legal advice): `GOVERNANCE_SCE_ECKPOINTS.md`, `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md`.**
