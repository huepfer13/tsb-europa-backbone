# TSB Europe Backbone – Scientific Methodology, Uncertainty and Falsifiability

> **Status:** M1 (methodology, Monte Carlo uncertainty, sources) and M2 (PTDF/LODF/EENS core in `js/power_core.mjs`, UMD layer `js/power_simulation.js`, fixture suite `tests/power_simulation.test.mjs`, CI audit `coupling-rent-audits`) are implemented. Wave 2 adds an unambiguous signed cost ledger with disjoint physical bases, coupling-rent decomposition (cost synergy vs. physical network interaction) and an anti-double-counting guard with fault-injection evidence. Wave 3 generates the UMD adapter deterministically from the ESM core and checks drift in CI.

## 1. Model taxonomy

| Layer | Content | Epistemic status |
|---|---|---|
| **Observed state** | Autobahn roadworks/warnings (`src_09`), Energy-Charts snapshot (`src_20`; `cbet` vs. `cbpf`, generation in MW, exchange in GW, 503 fallback), Eurostat GDP/PPS (`src_10`) | observed/measured, timestamped, with fallback |
| **Engineering design** | Chainmail topology, 525 kV co-laying, 380 kV couplings, converter/battery sites, PV on guideway, contour alignment | design decisions, not forecasts |
| **Scenario heuristics** | Modal shift, anchor-edge flow, funnel effect, backpressure, rebound, NUTS-2 pull, power presets, cost/BCR parameters | transparent assumptions (`[Model assumption]`), no equilibrium or grid-physics claim |

The traffic engine (`js/simulation.js`) is a **deterministic scenario and communication heuristic** – not a Wardrop equilibrium, not an M/D/c queue and not a stochastic demand model. The power engine (`js/power_core.mjs` with UMD compatibility layer `js/power_simulation.js`) uses a PTDF-based DC grid formulation over `B_red`, LODF/rebuild N-1, EENS/VoLL safeguards and four counterfactuals since M2; it remains a deterministic planning model, not a TSO load-flow calculation. The 1.8 % discount rate in the calculator is a deliberately low real social time preference; the EC/CINEA benchmark of 3 % economic (4 % financial) is covered by the 1.8–3.0 % sensitivity band (`src_23`, `src_24`).

**M7 framing:** `reliefRules` (`data/highways.json`) and `tsbShiftPct` are **exogenous modal-shift inputs (scenario inputs)**, not an endogenous demand, route-choice or elasticity model; for these inputs the model deterministically tests routing, bundling, physical edge capacity (5,760 truck equiv./day per double track), bottlenecks and backpressure. The scenario-envelope framing follows elasticity literature (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`).

**NUTS pull unit & no_data:** 279 NUTS-2 regions, 226 with GDP/PPS value; 53 without `gdp_pps` (UK 41, CH 7, PT 3, NL 2) are explicitly `no_data`/`unclassified`, not silently set to `g = 100` and excluded from classification statistics (base n = 226). Delta is reported exclusively in **PPS index points (level effect)**, not growth rates. The hard 250 km threshold is replaced by a continuous cosine ramp over 200–300 km; evidence in `tests/simulation.test.mjs`.

## 2. Monte Carlo uncertainty analysis (M1)

`scripts/run_uncertainty.py` reads `config/model_runs.json` and `data/cost_model.json`, draws **N = 10,000** samples with fixed seed `20261225` (Latin Hypercube + Gaussian copula) and writes `data/uncertainty_summary.json`.

**Distributions and correlations (excerpt):** CAPEX/km triangular (18; 22.5; 35) €m; modal shift Beta(14.8; 6.4) bounded 20–85 %; CO₂ price triangular (150; 300; 400) €/t; discount rate uniform 1.8–3.0 %; route price triangular (20; 26; 35) ct/km; OPEX rate triangular (1.6; 2.2; 3.0) %; multi-utility factors HVDC (0.5–1.5), PV (0.8–1.2), dark fibre (0.625–1.75).

**Deterministic reproduction check (passed):** base CAPEX €3,675.0m, OPEX €241.5m/yr (incl. electricity €160.7m), discounted TCO €13,758.3m, NKI **−€8,782.7m** (BCR 0.297); without external costs −€10,107.4m (BCR 0.191). All-on (PV + HVDC + fibre): gross CAPEX €3,890.0m, net €3,590.0m, TCO €14,181.7m, NKI **−€9,170.3m** (BCR 0.288). All-on + 25 % risk buffer: gross €4,808.75m, net €4,508.75m, OPEX €266.46m/yr, TCO €23,042.7m, NKI **−€10,827.0m** (BCR 0.255). Base + risk buffer: CAPEX €4,593.75m, NKI −€10,439.3m (BCR 0.262). Honest mode: 10 % rebound and stage-9 deduction 13.36 % remain at −€8,782.7m due to the capacity cap; construction 3.5 yrs −€8,426.4m (BCR 0.294; without external costs −€9,682.1m / 0.189); ramp-up −€8,296.9m. Discounted TCO (1.8 %): TSB €13,758.3m vs rail €14,799.8m = +€1,041.4m; symmetric OPEX sensitivity 2.2 % vs 2.2 % p.a. = +€2,537.0m undiscounted (passenger benefits excluded).

### Results (NKI present value 60 years, €m; P10 / P50 / P90)

| Scenario | P10 | P50 | P90 | P(NKI > 0) | Payback P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Base (no multi-utility, no buffer) | −16,541.4 | −11,381.5 | −8,190.7 | 0.0 % | > 60 yrs | 24,849.6 |
| PV revenues only | −16,915.2 | −11,744.0 | −8,541.7 | 0.0 % | > 60 yrs | 25,399.7 |
| HVDC co-financing only | −16,541.4 | −11,381.5 | −8,190.7 | 0.0 % | > 60 yrs | 24,849.6 |
| Dark-fibre lease only | −16,550.6 | −11,390.0 | −8,198.8 | 0.0 % | > 60 yrs | 24,863.2 |
| all three multi-utility options | −16,923.6 | −11,752.1 | −8,550.2 | 0.0 % | > 60 yrs | 25,413.5 |
| Base + 25 % risk buffer | −20,167.2 | −13,697.2 | −9,757.3 | 0.0 % | > 60 yrs | 28,427.0 |
| **all three options + 25 % risk buffer** | **−20,538.5** | **−14,060.5** | **−10,118.3** | **0.0 %** | **> 60 yrs** | **28,987.6** |

*Note:* The deterministic point input (70 % shift, €22.5m/km, €300/t, 1.8 %) sits at the upper edge; P50 values are deliberately more pessimistic and are not an expected value.

### Break-even thresholds (other parameters at baseline)

| Threshold | Base | all three options | all three + 25 % buffer |
|---|---:|---:|---:|
| max CAPEX/km for NKI = 0 | n/a (unreachable) | n/a | n/a |
| min shift for NKI = 0 | n/a (capacity cap) | n/a | n/a |
| min CO₂ price for NKI = 0 | n/a | n/a | n/a |
| max discount rate for NKI = 0 | n/a | n/a | n/a |
| min route price for payback ≤ 60 yrs | 100.12 ct/km | 92.64 ct/km | 104.38 ct/km |

**Drivers (Spearman rank correlation with NKI, base):** CAPEX/km −0.962; OPEX rate −0.462; HVDC factor −0.252; CO₂ price +0.115; external costs +0.080; others < 0.07. CAPEX/km and OPEX dominate in the buffer scenario.

**Monte Carlo interpretation (M1, N = 10,000, seed 20261225):** base p10/p50/p90 **−€16,541.4 / −€11,381.5 / −€8,190.7m**; P(NKI > 0) = **0.0 %**; median CAPEX €36.17m/km; distribution locked in **100 %**. `honest_all_on` P50 **−€11,160.7m** (BCR 0.200; without external costs −€12,223.5m / 0.123), P(NKI > 0) = 0.0 %, distribution locked in 100 %. Viability depends on grants/de-risking, sector coupling, bundling and pilot start (Package 0).

### 2.1 W3: Honest MC scenarios, FNPV/DSCR and symmetrically discounted TCO

`scripts/run_uncertainty.py` runs the honest scenarios `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer` and `honest_all_on_rampup`: stage-9 deduction 13.36 %, 4 discrete construction years, optional 3-year ramp-up and the same cashflow waterfall as `js/economics.js` (4 % real, fleet, re-CAPEX years 20/30/40, 30 % tax, 0.15 % decommissioning reserve, 40 % debt, 10 % grant). Each scenario reports FNPV at 4 %, min DSCR, funding gap and `P(DSCR >= 1.2)`; MC TCO uses the same discount rate drawn per path.

| Honest MC scenario (N = 10,000) | NKI P10 / P50 / P90 (€m) | P(NKI > 0) | FNPV @ 4 % P50 (€m) | P(DSCR ≥ 1.2) | Discounted TCO advantage P50 (€m) |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −15,700.6 / −10,800.2 / −7,769.1 | 0.0 % | −10,280.0 | 0.0 % | −1,409.0 |
| `honest_all_on` | −16,047.1 / −11,160.7 / −8,108.1 | 0.0 % | −9,791.1 | 0.0 % | −1,793.3 |
| `honest_all_on_risk_buffer` | −19,497.3 / −13,353.0 / −9,594.4 | 0.0 % | −11,852.2 | 0.0 % | −4,204.0 |
| `honest_all_on_rampup` | −19,212.2 / −13,151.8 / −9,452.3 | 0.0 % | −11,921.1 | 0.0 % | −3,919.5 |

Deterministic reference: P1 base honest (construction + 13.36 %) ENPV −€8,426.4m (BCR 0.294); All-on honest ENPV −€9,170.3m (BCR 0.288), FNPV(C) @ 4 % −€7,143.9m, min DSCR −1.574 (`breach`, locked), funding gap 100.0 % (€7,143.9m). `P(DSCR >= 1.2)` is 0.0 % in all honest scenarios.

**W5 bankability addendum:** break-even for `Min-DSCR >= 1.20`: P1 All-on grant 100 % (boundary, debt-free), HVDC lease €249.6515m/yr, Take-or-Pay unreachable (null); P1 base grant 100 %, lease €286.3253m/yr, Take-or-Pay null; Package 0 grant 100 %, lease €162.9256m/yr, Take-or-Pay null. W5 MC scenarios yield `P(DSCR >= 1.2) = 0.0 %` (`w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor`) and 100 % locked distribution. Details in docs/05 section 5.2a and `data/uncertainty_summary.json#w5_sensitivity`.

## 3. M2 implementation: PTDF DC grid, N-1, EENS/VoLL and coupling rent

### 3.1 PTDF core in `js/power_core.mjs` (UMD layer `js/power_simulation.js`)

- **Nodes/injections:** 23 grid zones; net injection `P_inj,i` from wind/PV, conventional generation/load, active HVDC transfer balances and TSB sector coupling (traction, cranes, MCS chargers minus guideway PV and batteries); one slack bus is eliminated.
- **AC grid:** susceptances `b_e = 1/x_e`; reduced Laplacian `B_red`, inverted by Gauss-Jordan/LU and cached; `PTDF ∈ R^{E×(N−1)}`, `f_AC = PTDF · P_inj,red`.
- **HVDC:** baseline HVDC (SuedLink 4 GW, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE) and TSB-coupled 525 kV links act as **controllable injection/transfer pairs** at converter nodes, limited by `converter_gw`/`hvdc_capacity_gw`; thermal overload curtails transfers iteratively and books curtailment/redispatch.
- **Units/sign convention:** internal MW (matching Energy-Charts `public_power`), UI KPIs in GW; `cbet`/`cbpf`: imports positive, exports negative.

### 3.2 N-1, LODF, EENS/VoLL

- **LODF:** post-contingency flows for an AC outage `k` via LODF or re-solving `B_red^{(-k)}`; islands/radial lines yield a clean island/EENS flag instead of `NaN`.
- **Contingency screening:** `max_e |f_e^{(c)}|/F_e^max` per outage; > 100 % triggers redispatch demand (MW).
- **EENS:** `EENS = Σ_{s,c} w_s · p_c · ΔP_unserved(s,c) · Δt`; monetised via VoLL (explicit model assumption with sensitivity band) plus avoided redispatch cost, following TYNDP 2024 practice: DC load flow, PTDF, N-1, EENS/VoLL and Monte Carlo climate/outage years (`src_25`).

### 3.3 Snapshot schema (`cbet`/`cbpf`) and fallback

`power_snapshot` separates `generated_at`, `source`, `api_version`, `status`, `units` (`generation: MW`, `exchange_cbet: GW`, `physical_flow_cbpf: GW`), `sign_convention` (`import_positive_export_negative`), `countries` (`wind_mw`, `solar_mw`, `cbet_net_gw`, `cbpf_net_gw`, `neighbors_cbpf_gw`) and `fallback_reason`. On HTTP 503, timeout, schema mismatch or unit swaps: `status: "fallback"`, `fallback_reason` set, **no live badge**; thermal limits are calibrated on `cbpf`, with `cbet` as market reference (`src_20`, `src_25`).

### 3.4 Four counterfactuals and coupling rent

| Run | Transport | Power grid | Purpose |
|---|---|---|---|
| baseline `W_0` | existing/reference | existing/NEP baseline | counterfactual reference |
| `W_TSB` | stage active | without new TSB HVDC links | isolated transport/sector effect |
| `W_HVDC` | without TSB shift | with HVDC corridor | isolated grid/redispatch/EENS effect |
| `W_joint` | stage active | coupled 525 kV HVDC + PV | joint system run |

`ΔW_TSB = W_TSB − W_0`, `ΔW_HVDC = W_HVDC − W_0`, `ΔW_joint = W_joint − W_0`, and **`ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`**. `ΔW_syn > 0` indicates genuine synergy (shared corridor, lower fixed costs, avoided duplicate interventions); `ΔW_syn < 0` indicates cannibalisation or bottleneck reinforcement. Horizon, discount rate (1.8 % vs. 3.0 %) and seed are identical across all four runs.

#### 3.4.1 Unambiguous cost ledger and anti-double-counting

Each of the four runs is recorded as a signed present-value ledger (`cost_ledger`, million EUR); the sum of the PV lines `transport_benefit`, `transport_opex`, `tsb_capex`, `grid_redispatch_cost`, `grid_eens_cost`, `pv_energy_value` and `shared_corridor_cost_synergy` equals the welfare present value `W` exactly (tolerance `< 1e-3`m EUR). The coupling rent is decomposed as `ΔW_syn = ΔW_cost_synergy + ΔW_physical_network_interaction + ΔW_transport_capex_residual`; the residual must be zero. Cost synergy from shared corridor (`shared_corridor_cost_synergy`) arises only in the `joint` run, while physical network interaction arises exclusively from interactions of redispatch/EENS costs and PV energy value between transport/sector coupling and grid (in the reference run without transport/sector effects the rent can therefore be entirely cost synergy).

Disjoint accounting bases prevent double counting: redispatch is priced only on `edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw`; island/balance deviations (`island_imbalance_mw`) are not additionally priced as redispatch, while EENS follows only from unserved energy (`eens_volume_mwh`). PV energy value is a separate line (`capacity_mwp × full-load hours × €/kWh`) and is not added to transport benefit; transport benefit (CO₂ + external costs), OPEX and CAPEX remain separate. A deterministic guard (`double_counting_guard`) checks all ledger/decomposition identities and basis rules; fault-injection tests (`options.ledgerFaultInjection`: `island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) verify that violated rules are detected.

### 3.5 Module interface and `node --test` fixture suite

Pure function `computePowerSimulation({ grid, costModel, trafficState, snapshot, preset, contingencies, options, regime, n1Mode })` without DOM access; deterministic and locale-independent (identical raw values under `de-DE`/`en-US`/`cs-CZ`/`pl-PL`). Fixtures:
1. **Mini diamond (4 nodes, parallel edge `AC_12A/B`):** KCL `|Δ| < 1e-6` GW; PTDF linearity `f(2P)=2f(P)` and superposition; LODF vs. exact re-solve `max|Δf| < 1e-4` GW; `isFinite()` for flows and EENS.
2. **Full grid (23 zones):** presets `wind_north`, `solar_south`, `dunkelflaute`, `fallback`; N-1 on `hvdc_suedlink` plus converter outage.
3. **Snapshot/fallback contract:** 503/timeout/missing fields/swapped units → `status: "fallback"`, `show_live_badge: false`, `reference_flow_type: "cbpf"`, simulation remains operational.
4. **Converter saturation:** inflow > `converter_gw`/`hvdc_capacity_gw` → curtailment > 0, exact energy balance.
5. **Counterfactuals:** coupling-rent identity `< 1e-3`m EUR; monotonicity for discount rate 1.8 % → 3.0 %.
6. **Cost ledger & fault injection:** ledger identities `< 1e-3`m EUR, `double_counting_guard.ok === true`, exact coupling-rent decomposition; fault injection (`island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) must trip the guard.

CI reproduction: `COUPLING_DISCOUNT_RATE=0.018|0.030 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-*.json node --test tests/power_simulation.test.mjs`; `artifacts/` is ignored by git and the audit JSON files are uploaded as workflow artifact `coupling-rent-audits`.

Single source of truth (Wave 3): `js/power_simulation.js` is deterministically generated from `js/power_core.mjs` (`node scripts/build_power_umd.mjs`); the CI step `node scripts/build_power_umd.mjs --check` fails on drift. `map.html` still loads the adapter synchronously as a classic `<script>`, without a bundler or site build step.

### 3.6 MAUP, snapshot and model boundaries (peer-review scope)

- **MAUP (Modifiable Areal Unit Problem):** The DC/PTDF/LODF model aggregates the European grid into **23 grid zones** (`data/power_grid.json`). Absolute line flows, congestion rankings and allocations depend on this zonal aggregation and node clustering and cannot be transferred to a fully resolved transmission grid. **Robust** are identities (KCL, ledger sum, coupling-rent identity `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, pool/pot conservation) and **relative regime differences** between the four counterfactuals, provided all runs use the same aggregation. Zonal boundaries are model assumptions; sub-zone/node sensitivity remains future research.
- **Snapshot vs. annual semantics:** `power_snapshot` (Energy-Charts `public_power`/`cbet`, `src_20`) is a **single time-point load-flow snapshot** (last valid timestamp per country), not an 8760-hour time series. Live PV output uses the snapshot solar value; EENS is extrapolated with explicit `eens_hours` (default 8760 h) and redispatch cost with `redispatchHoursPerYear` (default 1200 h). Chronology, ramps, storage dispatch, weather years and intraday markets are not represented; annual extrapolation is a scaled indicator, not a chronological simulation.
- **`cbet`/`cbpf` fallback contract:** `cbpf` (physical border flow) is the primary reference for thermal limits, `cbet` (commercial flow) serves as market reference. On HTTP 503, timeout, schema mismatch, missing fields or swapped units strictly: `status = "fallback"`, `fallback_reason` set, `show_live_badge = false`, `reference_flow_type = "cbpf"`, simulation operational on fallback values. Fallback values are `[Model assumption]`, **not observations**.
- **Non-claims of the grid model:** The model is a lossless **DC/PTDF/LODF planning calculation**, not an AC load flow or OPF. Explicitly **not** represented: reactive power, voltage/reactive limits, short-circuit power, protection systems, transient/angle stability, sub-second frequency and balancing dynamics, network tariffs/market equilibria, redispatch optimisation or a full TSO grid. EENS and VoLL are explicit planning assumptions with sensitivity bands; absolute `cost_ledger` values depend on these assumptions, while the tested identities and decompositions hold exactly independently of them.
- **Reproduction & provenance:** Exact commands, runtime environments, expected indicators and the separation of sources and assumptions are documented in `REPRODUCIBILITY.md`; `scripts/check_provenance.py` automatically checks sources, assumption markers, Package-0 `pilot_only` separation and geometries in CI.

## 4. Falsifiability and limitations

- **Monte Carlo paths are not frequentist forecasts:** probabilities are conditional scenario weights under assumptions; distribution shapes and correlations are explicit in `config/model_runs.json`.
- **Construction, rebound and permitting risk:** the calculator honest mode reports 10 % rebound, stage-9 deductions (13.36 %) and 3.5 years construction separately and combined (combined −8.426,4 Mio. €); dynamic cost overruns and permitting delays remain open review items, the 25 % risk buffer is not evidence.
- **Rail cannibalisation:** the rail reference is fixed; diversion, capacity interactions and transfer losses are not endogenous.
- **Rebound:** DfT evidence (capacity elasticity ~0.2; 10 % capacity → 1–4 % induced traffic; `src_26`) supports the 5–25 % band but does not replace a behavioural model.
- **Planning model, not a TSO load flow:** The M2 PTDF/LODF calculation uses rounded capacities and synthetic reactances (`[Model assumption]`); it does not replace operational load-flow or grid-security studies by transmission system operators.
- **Data quality:** Energy-Charts may return 503; cbet and cbpf can differ; monopoly/interface risks and governance are discussed qualitatively in document 03.

## 5. Methodology sources (added)

- `src_23`: CINEA Guide on economic appraisal for CEF-T transport projects
- `src_24`: EC CBA Guide / Economic Appraisal Vademecum 2021–2027
- `src_25`: ENTSO-E TYNDP 2024 CBA Implementation Guidelines & Scenarios Methodology
- `src_26`: DfT (2018), Latest Evidence on Induced Travel Demand

Reproduction: `python3 scripts/run_uncertainty.py` → `data/uncertainty_summary.json` (seed 20261225, N = 10,000, byte-identical on re-run).


## 6. State of research, scientific positioning & European TEN-T perspective

**State of research & scientific positioning:** the project sits at the intersection of automated freight system infrastructure, conventional large rail projects, standardised socio-economic cost-benefit analysis and open-source energy system modelling. The matrix positions our approach against four reference classes `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_04`, `src_08`.

| Dimension | TSB Europe Backbone | Cargo Sous Terrain (CST) | NBS Dresden–Prague | BVWP 2030 / UBA MK 4.0 | PyPSA-Eur |
|---|---|---|---|---|---|
| System type & focus | Elevated automated freight and HVDC corridor along motorways incl. Package 0 | Fully automated underground tunnel system for palletised/small freight | Conventional new rail line incl. Ore Mountains base tunnel | Normative CBA framework for federal transport routes (NKI, NKV/BCR) | Cross-sector optimisation model for the European energy system|
| Alignment & land | Elevated, bundled on A3/A6/TEN-T, pre-head construction, low soil sealing | Fully underground, high tunnel share, hubs only above ground | Long base tunnel, portal impacts, long planning/construction times | No own alignment; compares impacts, construction time and land use | Node-edge network model based on ENTSO-E/OSM|
| Freight vs passenger benefit | Freight only (containers/BDF), no passenger service | Freight only (pallets/boxes, no 40-ft sea containers) | Mixed traffic: passengers and freight (central TCO boundary) | Assesses passenger and freight through common modules | No physical transport or logistics routing|
| Sector coupling & energy | Explicitly integrated: HVDC, guideway PV, cost_ledger separates cost synergy vs grid interaction | Secondary (local energy/heat), no supra-regional HVDC backbone | No coupled HVDC function; regular railway traction power | Climate costs (CO₂), but no coupled grid congestion assessment | Core strength: sector coupling over 8760 h (power, heat, H₂, storage)|
| Economic method | NKI/BCR separated, 1.8 %/3.0 %, MC N=10,000, construction/rebound deductions, discounted TCO | Private business case (CAPEX/OPEX, tariff), no open CBA | Standardised BVWP CBA (NKV > 1.0), high construction/tunnel cost sensitivity | Gold standard of German infrastructure CBA (1.7 % discount rate, external costs) | System cost minimisation (CAPEX+OPEX, shadow prices), no transport CBA|
| Financing & governance | SCE: two-stage pool, tranches T0/T1/T2, executable anti-takeover guards | Private AG (UGüTG), conventional equity participation | Budget/EU CEF financing by federal government/DB/Czechia | No financing or ownership architecture | No financing, tranche or governance layer|
| Model class & reproducibility | 100 % open source, node:test, fault injection, REPRODUCIBILITY.md, 7 languages | Proprietary studies/feasibility reports, no open code | Public appraisals, but not reproducible as executable repo | Public methodology manuals, proprietary transport models | Open-science gold standard: open Python code and open data|
| Key limitation | Exogenous shift inputs (no demand model); DC-PTDF snapshot instead of 8760 h; TSB Cargo parameters partly unvalidated | High tunnel CAPEX, long lead time, no intermodal containers | Very long construction, cost risks (optimism bias), no energy-grid synergy | Does not model sector coupling or cooperative risk allocation | No freight backpressure, terminal capacity or permitting modelling|

**Research gap & positioning:****Flyvbjerg realism & partial screening calculation:** the paper is oriented towards BVWP/UBA frameworks but remains a partial screening calculation (not a full BVWP CBA) (NKI/BCR separation, construction time, rebound, uncertainty) and openly shows that the isolated freight corridor turns negative in the Monte Carlo median (Flyvbjerg optimism bias; standard CBA `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Elevated corridor & Package 0 pilot nucleus vs tunnel CAPEX:** compared with Cargo Sous Terrain, bundling along existing motorways avoids extreme tunnel CAPEX and enables container compatibility and a startable pilot nucleus without prior full build-out.**cost_ledger accounting identity vs 8760-h unit commitment:** compared with PyPSA-Eur, the DC-PTDF/PTDF core does not claim chronological 8760-h optimisation; its contribution is the exact, double-counting-free accounting identity separating cost synergy and physical grid interaction `src_pypsa_eur_hoersch_2018`.**Ostrom governance as executable code:** while polycentric governance literature describes participation mostly qualitatively, the model translates tranche schedule, transfer reset, Art. 59 SCE Regulation and 10 % core cap into deterministically testable invariants hardened against fault injection `src_ostrom_1990_commons`.

**Positioning in the European TEN-T infrastructure landscape (status 2026):** a European freight and HVDC backbone must not be planned against major projects already under construction, but must fit strictly **complementarily** into the revised TEN-T architecture (Regulation (EU) 2024/1679). The stocktake separates corridors where we only connect from structural bottlenecks where an elevated, gauge-independent TSB+HVDC system delivers a genuine system advantage `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

| Major project / corridor | Project status (end-2026) | Strategic positioning for TSB Europe Backbone |
|---|---|---|
| Canal Seine-Nord Europe (France) | Under active construction (locks Montmacq/Oisy-le-Verger, Somme canal bridge awarded); commissioning 2033–2034 | No parallel build, but interface: Western Europe strengthens waterway access Paris–North Sea ports; TSB complements as fast, drought-resilient cross-link in the Central European inland.|
| Rail Baltica (Baltic–Poland) | Over 40 % (~270 km) of phase-1 main line under construction/tender-ready; realistic operation target shifted in Sept. 2026 to EU budget frame 2028–2034 (formal EU deadline 2030) | Connection node & cost reference: demonstrates time and cost risks of conventional new lines (optimism bias per Flyvbjerg). TSB does not build in parallel but connects via Polish nodes (e.g. Warsaw/Kraków) to the standard-gauge network.|
| Lisbon–Madrid & Italian boot | Focus on national high-speed, mixed-traffic and gauge gaps | Limited added value for core stages: secondary for the Bavarian–Central European bottleneck axis; in Italy only the Alps crossing to northern Adriatic ports (Trieste/Koper) remains relevant.|
| Rhine–Danube & Baltic–Black Sea–Aegean (Romania, Moldova, Ukraine/Odesa) | Officially connected since TEN-T revision via Lviv–Odesa and Bucharest–Chișinău–Odesa; Moldova 98 % broad gauge (1520 mm) and non-electrified; JASPERS estimates 1435 mm backbone for Ukraine/Moldova at €11.5–15bn; Ungheni–Chișinău feasibility early 2028 | Largest strategic long-term lever (2035+ perspective): closes the structural breaks where conventional rail and inland shipping fail for decades (gauge break 1435/1520 mm + low Danube water).|

**Complementarity rule: close gaps instead of parallel builds:** **(1) Short-term nucleus (Package 0 Bavaria):** immediate relief of local bottlenecks (Feucht/A6, bayernhafen Nuremberg/GVZ) and weather-independent bridging of the low-water and lock-prone upper Danube to Regensburg. **(2) Central European cross (stages 1–5):** bundling along congested TEN-T motorways towards Prague, Vienna and Budapest, connecting to existing rail and waterway hubs – without redundant parallel build to Canal Seine-Nord Europe or Rail Baltica. **(3) Long-term south-east & Black Sea option (2035+):** towards the Black Sea the Danube takes a long detour via the Iron Gates, suffers climate-driven low water and ends in the ecologically sensitive Danube Delta. A later south-east branch via Regensburg → Vienna/Budapest → Romania (Constanța) or as direct Danube shortcut via Moldova to Odesa offers three structural advantages: **gauge independence** (no billion-euro 1435/1520 mm conversion bottleneck, as TSB does not use conventional wheel-rail), **weather and climate resilience** (year-round plannable container throughput independent of water levels and locks) and **synchronised energy sector coupling** (co-laid HVDC strengthens the Ukraine–Moldova grid synchronisation with ENTSO-E existing since 2022) `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

**Methodological boundary to the business case:** the south-east/Black Sea link (Romania, Moldova, Odesa) is **deliberately not part of the short-term Package 0 business case** and does not enter the deterministic NKI/BCR or Monte Carlo metrics of the pilot nucleus. It serves exclusively as a documented **strategic build-out option** within the European TEN-T and reconstruction perspective, for which Package 0 provides the technically and cooperatively proven toolkit.

### Quellen der Standardliteratur und Projektstände

`src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`. Reproduktion: `python3 scripts/run_uncertainty.py` und `node --test tests/simulation.test.mjs`.

### 7.5 Calibration overlay: 23 zones, 8760 h, explicitly not a full stack

`data/calibration_surrogate.json` records `power_grid_pypsa` as a **calibrated 23-zone/8760-h DC-Lopf overlay** (`pypsa_23zone_overlay`, `23_zone_8760h_dc_lopf_not_full_pypsa_eur`; `artifact_sha256 = 2a466595…`). The full PyPSA-Eur stack remains open under `power_8760h` with status `pending_offline_run`. The overlay metric `redispatch_relief_mio_a = 2,677.996` is a societal sensitivity (€120/MWh × 1/2·Σ|Δp|); `data/canonical_metrics.json` explicitly lists `avoided_redispatch_and_grid_relief` under `unmodeled_non_claims`. In the quarterly campaign it is therefore shown only as an information note (“not in balance”) and is not multiplied by a 60-year present-value factor into `balance_mrd` or `present_value_net_mio`.

