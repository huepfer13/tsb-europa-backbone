# TSB Europe Backbone – Scientific Methodology, Uncertainty and Falsifiability

> **Status:** M1 (methodology, Monte Carlo uncertainty, sources) and M2 (PTDF/LODF/EENS core in `js/power_core.mjs`, UMD layer `js/power_simulation.js`, fixture suite `tests/power_simulation.test.mjs`, CI audit `coupling-rent-audits`) are implemented. Wave 2 adds an unambiguous signed cost ledger with disjoint physical bases, coupling-rent decomposition (cost synergy vs. physical network interaction) and an anti-double-counting guard with fault-injection evidence. Wave 3 generates the UMD adapter deterministically from the ESM core and checks drift in CI.

## 1. Model taxonomy

| Layer | Content | Epistemic status |
|---|---|---|
| **Observed state** | Autobahn roadworks/warnings (`src_09`), Energy-Charts snapshot (`src_20`; `cbet` vs. `cbpf`, generation in MW, exchange in GW, 503 fallback), Eurostat GDP/PPS (`src_10`) | observed/measured, timestamped, with fallback |
| **Engineering design** | Chainmail topology, 525 kV co-laying, 380 kV couplings, converter/battery sites, PV on guideway, contour alignment | design decisions, not forecasts |
| **Scenario heuristics** | Modal shift, anchor-edge flow, funnel effect, backpressure, rebound, NUTS-2 pull, power presets, cost/BCR parameters | transparent assumptions (`[Model assumption]`), no equilibrium or grid-physics claim |

The traffic engine (`js/simulation.js`) is a **deterministic scenario and communication heuristic** – not a Wardrop equilibrium, not an M/D/c queue and not a stochastic demand model. The power engine (`js/power_core.mjs` with UMD compatibility layer `js/power_simulation.js`) uses a PTDF-based DC grid formulation over `B_red`, LODF/rebuild N-1, EENS/VoLL safeguards and four counterfactuals since M2; it remains a deterministic planning model, not a TSO load-flow calculation. The 1.8 % discount rate in the calculator is a deliberately low real social time preference; the EC/CINEA benchmark of 3 % economic (4 % financial) is covered by the 1.8–3.0 % sensitivity band (`src_23`, `src_24`).

## 2. Monte Carlo uncertainty analysis (M1)

`scripts/run_uncertainty.py` (Python standard library) reads `config/model_runs.json` and `data/cost_model.json`, draws **N = 10,000** samples with fixed seed `20261225` (Latin hypercube + Gaussian copula with Cholesky-correlated ranks) and writes `data/uncertainty_summary.json`.

**Distributions and correlations (extract):** CAPEX/km triangular (18; 22.5; 35) million EUR; modal shift Beta(14.8; 6.4) clipped to 20–85 % (mean ≈ 0.70, P05/P95 ≈ 52.7/84.7 %); CO₂ price triangular (150; 300; 400) EUR/t; discount rate uniform 1.8–3.0 %; track price triangular (20; 26; 35) ct/km; OPEX rate triangular (1.6; 2.2; 3.0) %; multi-utility factors for HVDC co-financing (0.5–1.5), PV (0.8–1.2) and dark fibre (0.625–1.75). Correlations include CAPEX↔OPEX (+0.35), CAPEX↔HVDC factor (+0.25), modal shift↔track price (−0.35), CO₂ price↔track price (+0.20).

**Deterministic reproduction check (passed):** base CAPEX 3,675.0m EUR, payback 54.6 yrs, TCO 8,526.0m EUR, BCR +360.6m EUR; all three multi-utility options: net CAPEX 3,375.0m EUR, payback 33.8 yrs, TCO 6,273.0m EUR, BCR +901.6m EUR; all three options + 25 % risk buffer: net CAPEX 4,218.75m EUR, payback 51.9 yrs, TCO 8,230.5m EUR, **BCR −619.8m EUR**.

### Results (60-year BCR present value, million EUR; P10 / P50 / P90)

| Scenario | P10 | P50 | P90 | P(BCR > 0) | Payback P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Base (no multi-utility, no buffer) | −3,278.2 | −1,125.9 | +828.3 | 23.4 % | 66.6 yrs | 9,456.3 |
| PV revenues only | −3,278.2 | −1,125.9 | +828.3 | 23.4 % | 50.0 yrs | 8,409.3 |
| HVDC co-financing only | −2,714.9 | −617.0 | +1,318.0 | 34.7 % | 55.5 yrs | 8,760.3 |
| Dark-fibre lease only | −3,278.2 | −1,125.9 | +828.3 | 23.4 % | 60.0 yrs | 9,096.3 |
| all three multi-utility options | −2,714.9 | −617.0 | +1,318.0 | 34.7 % | 39.6 yrs | 7,142.0 |
| base + 25 % risk buffer | −5,201.0 | −2,711.4 | −578.1 | 5.0 % | 125.0 yrs | 11,711.4 |
| **all three options + 25 % risk buffer** | **−4,626.3** | **−2,209.0** | **−76.9** | **8.9 %** | **63.7 yrs** | **9,327.4** |

The deterministic point input (70 % shift, 22.5m EUR/km, 300 EUR/t, 1.8 %) sits at the optimistic edge of the distribution; P50 is therefore more pessimistic than the point value. Point values are not expectations.

### Break-even thresholds (other parameters at baseline)

| Threshold | Base | all three options | all three + 25 % buffer |
|---|---:|---:|---:|
| max. CAPEX/km for BCR = 0 | 23.83m EUR | 25.83m EUR | 20.67m EUR |
| min. modal shift for BCR = 0 | 66.39 % | 60.97 % | 76.21 % |
| min. CO₂ price for BCR = 0 | 275.91 EUR/t | 239.78 EUR/t | 341.40 EUR/t |
| max. discount rate for BCR = 0 | 2.19 % | 2.81 % | 1.18 % |
| min. track price for payback ≤ 60 yrs | 24.95 ct/km | 18.35 ct/km | 24.08 ct/km |

**Drivers (Spearman rank correlation with BCR, base):** CAPEX/km −0.66; modal shift +0.52; CO₂ price +0.45; OPEX rate −0.41. With the risk buffer, CAPEX/km dominates (−0.73), followed by modal shift (+0.47) and OPEX (−0.44).

**Monte Carlo interpretation (M1, N = 10,000, seed 20261225):** The point value +€360.6m (BCR 1.054) sits at the upper edge of the own distribution. Base: NKI p10 −€3,278m, p50 −€1,126m, p90 +€828m; P(NKI > 0) = 23.4 %; median payback 66.6 years (> 60-year service life); median CAPEX €24.69m/km. With 25 % risk buffer: P(NKI > 0) = 5.0 %; all multi-utility options: 34.7 % (with buffer 8.9 %). As an isolated freight project the NKI is negative in the majority of model worlds; economic viability hinges centrally on sector coupling (energy pot/HVDC), bundling and the staged pilot start (Package 0).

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
- **Construction and permitting risk:** delays and cost overruns are not modelled dynamically; the 25 % buffer is an order of magnitude, not evidence.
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
