# TSB Europe Backbone – Power Grid, HVDC Layer and Coupled Sector-Coupling Simulation

> **Public planning note:** This document describes the deterministic power-grid and sector-coupling model of the map (`map.html`) and the paper (`paper.html`). All grid parameters, reactances, zone balances, converter ratings, batteries and sector-load assumptions are **model assumptions `[Model assumption]`** (`src_18`, `src_20`, `src_21`, `src_22`) and do not replicate the transmission system operators' grid models.

## 1. Purpose and Architecture

The platform extends the freight simulation with a toggleable **power-grid & HVDC layer** (“Power grid & HVDC (525 kV)”) and a **coupled sector-coupling simulation** between TSB freight flow and the electricity grid. The guiding idea remains **“better AND worse”**: alongside relief and self-supply, converter saturation, loop flows, overloaded 380 kV coupling lines and forced curtailment are shown openly.

The implementation stays fully static and build-free:

| Component | File | Purpose |
|---|---|---|
| Grid data | `data/power_grid.json` | Zones, converters, baseline HVDC, 380 kV couplings, TSB HVDC edges (stages 1–9), load scenarios, model parameters |
| Simulation engine | `js/power_simulation.js` | DC power flow (B-theta), sector coupling, saturation/curtailment, redispatch relief, N-1 redistribution |
| Live collector | `scripts/fetch_live_power.py` | Energy-Charts `public_power` and `cbet`, writes `power_snapshot` to `data/live_snapshot.json` |
| Map UI | `map.html`, `js/app.js`, `css/style.css` | Layer, 4 presets, 4 KPIs, popups, N-1 click, GeoJSON export, tab 07 |
| Paper | `paper.html`, `i18n/*/paper.json`, `js/paper.js` | Fig. 7 in subsection 5.1, 3 inline live KPIs from `power_snapshot` |
| Texts | `i18n/de/ui.json`, `i18n/en/ui.json`, `i18n/glossary.json` | All new UI, popup, legend and preset texts in both languages |

## 2. Data Model `data/power_grid.json`

### 2.1 Baseline HVDC (Existing & NEP/TYNDP Planning)

The baseline represents existing and planned HVDC links with rounded ratings and support points (`src_21`, `src_22`). Every edge terminates at dedicated converter nodes coupled to the respective grid zone via a converter interface.

| Edge | Rated capacity | Status | Role in the model |
|---|---:|---|---|
| SuedLink (Brunsbüttel – Bergrheinfeld/Grainau) | 4.0 GW | NEP planning | German north–south backbone |
| SuedOstLink (Wolmirstedt – Landshut/Isar) | 4.0 GW  | NEP planning | German east–south backbone |
| A-Nord / Ultranet (North Sea – Osterath – Philippsburg) | 2.0 GW | NEP planning | North Sea wind towards west/south |
| NordLink (Büsum – Tonstad, NO) | 1.4 GW | Existing | Norwegian balancing |
| NorNed (Eemshaven, NL – Fedafjord, NO) | 0.7 GW | Existing | North Sea interconnector |
| Baltic Cable (Lübeck – Arrie, SE) | 0.6 GW | Existing | Scandinavian coupling |
| ALEGrO (Oberzier – Lixhe, BE) | 1.0 GW | Existing | Western coupling |
| INELFE (Baixas, FR – Santa Llogaia, ES) | 2.0 GW | Existing | Pyrenean coupling |

### 2.2 380 kV AC Coupling Lines and Loop Flows

Central border couplings connect the grid zones and make loop flows visible:

- **DE–PL** (Eisenhüttenstadt – Plewiska, 1.6 GW), **DE–CZ** (Etzenricht – Hradec, 1.4 GW), **DE–AT** (Simbach – Pocking, 2.6 GW), **DE–NL** (Emmerich – Meeden, 3.6 GW), **DE–FR** (Kehl – Strasbourg, 3.0 GW).
- Additional border couplings (including DE–CH, CZ–PL, CZ–AT, AT–IT, AT–HU, CH–IT, CH–FR, FR–BE, BE–NL, BE–DE, DK–DE, DK–SE, SE–NO, ES–FR, HU–RO, HU–RS, RO–BG, RS–BG, BG–GR, RO–RS) plus domestic 380 kV backbone edges (DE North–East/West, DE West–South, DE East–South, PL North–Central, IT North–South) close the network for N-1 redistribution and loop-flow paths.
- All capacities are rounded **model assumptions** (`src_21`, `src_22`, `src_18`); reactances are synthetic planning values.

### 2.3 TSB-Coupled 525 kV HVDC Edges (Stages 1–9)

Along the TSB build-out stages, 33 coupled 525 kV edges are created. Every edge carries:

- `hvdc_capacity_gw`: **2.0 GW** `[Model assumption]`
- `pv_mwp_per_km`: **1.0 MWp/km** `[Model assumption]` (750 V DC guideway PV, `src_18`)
- `stage`: 1–9 (activated with the respective TSB build-out stage)
- `network_ref`: reference to pilot/diamond/cross-brace corridors (e.g. P1, P2, P4b, Z1, Z3, P7, P9, B3)

Examples: stage 1 P1 Dresden–Prague (150 km) and P4b Rotterdam–Duisburg (205 km); stage 2 P2 Nuremberg–Pilsen–Prague (282 km) and P3 Nuremberg–Stuttgart (200 km); stage 3 Bohemian Diamond (Nuremberg–Dresden–Prague–Vienna–Nuremberg, Linz–Munich); stage 4 Z3 port–hinterland and Z10 Danube–Adriatic; stage 5 P7 Hamburg–Berlin–Warsaw and P6 Gdańsk–Warsaw; stage 6 Z4/Z9 Berlin–Brno–Katowice–Prague; stage 7 Z2/Z5/P10 Frankfurt–Basel–Lyon–Turin, Basel–Milan, Verona–Vienna; stage 8 P5 Barcelona–Marseille, Paris–Frankfurt, Milan–Naples; stage 9 Balkan/Black Sea axes and cross-braces (Budapest–Belgrade–Sofia–Piraeus, Budapest–Constanța–Sofia, Brno–Katowice, Frankfurt–Lehrte, Paris–Duisburg).

### 2.4 Multi-Terminal Converter Nodes

Converter nodes are linked to real TSB terminals (including Nuremberg-Feucht, Dresden, Prague, Hamburg, Rotterdam, Gdańsk, Vienna, Lyon, Milan as well as Lehrte, Duisburg, Stuttgart, Frankfurt, Berlin, Warsaw, Katowice, Brno, Linz, Munich, Budapest, Basel, Turin, Trieste, Verona, Paris, Marseille, Barcelona, Naples, Belgrade, Sofia, Piraeus, Constanța). Each node carries:

- `converter_gw`: converter rating (2.0–3.2 GW per TSB site; 0.6–4.0 GW at baseline endpoints)
- `battery_mwh`: terminal battery buffer (200–600 MWh at TSB sites, 0 MWh at baseline endpoints)
- `zone`: assigned grid zone (e.g. `DE_S`, `CZ`, `AT`, `NL`, `PL_N`, `PL_C`, `FR`, `IT_N`)

### 2.5 Model Parameters (`[Model assumption]`)

| Parameter | Value | Source / note |
|---|---:|---|
| TSB HVDC capacity per edge | 2.0 GW | `src_18`, `src_21` |
| Guideway PV | 1.0 MWp/km | `src_18` |
| TSB traction | 3.3 kWh/km | `src_01` |
| Gantry cranes | 1.8 kWh/TEU | `src_18` (model assumption) |
| MCS chargers | 12% of shifted trucks × 180 kWh | `src_18` (model assumption) |
| Battery buffer | 85% usable over a 4 h window | `src_18` (model assumption) |
| Redispatch cost basis | €120/MWh × 1,200 h/year | `src_18` (model assumption) |
| Converter interface reactance | 0.02 p.u. | `src_21` (model assumption) |

## 3. Simulation `js/power_simulation.js`

### 3.1 DC Power-Flow Approximation (B-theta)

The grid is modelled as a graph of 23 grid zones and active converter nodes. Every edge has a capacity and a relative reactance; susceptance is capacity-weighted (`b = capacity / reactance`) so that higher rated lines carry larger shares. For every connected component the reduced Laplacian equation `B·θ = P` is solved with Gaussian elimination and column pivoting; a slack node fixes the angle reference. Edge flow and utilisation are:

- `f_ij = b_ij · (θ_i − θ_j)` in GW
- `load_pct = |f_ij| / capacity_gw · 100`

Nodal injections are positive for surplus and negative for load. The sector net effect from guideway PV and TSB load is distributed across active TSB converters (proportional to `converter_gw`), coupling the freight and power simulations. Islands or non-balanceable subnetworks are detected and reported as curtailment/load shedding.

### 3.2 Sector Coupling: TSB Load ↔ Guideway PV

From the freight simulation (`js/simulation.js`), the following values are taken per build-out stage and control setting:

- **Freight flow:** sum of `loadLkw × km` over all active TSB edges → vehicle-km/day; from this `traction [MW] = vehicle-km/day × 3.3 kWh/km / 1,000 / 24`.
- **Gantry cranes:** `TEU/day` of all connected, non-failed terminals × 1.8 kWh/TEU / 1,000 / 24.
- **Regional e-truck MCS chargers:** `servedLkw/day × 12% × 180 kWh / 1,000 / 24`.
- **Guideway PV:** `TSB km × 1.0 MWp/km × capacity factor` (750 V DC, bifacial modules).
- **Terminal batteries:** sum of `battery_mwh` of active TSB converters × 0.85 / 4 h as buffer power.

The **self-supply degree** is:

`self-supply [%] = (min(load, PV) + min(load − min(load, PV), battery power)) / load × 100`

The PV capacity factor is 0.10 in `wind_north`, 0.72 in `solar_south` and 0.03 in `dunkelflaute`; in the live preset it is derived from German solar generation in the `power_snapshot` (`0.10 + solar_GW / 45`, clamped to 5–75%). The difference `PV − load` is fed to the TSB converters as net injection or additional load.

### 3.3 Converter Saturation, Curtailment and Redispatch Relief

- If a converter exceeds its `converter_gw` or an edge exceeds its rated capacity (`load_pct > 100`), the visual state switches to **warning magenta** (`#ff2d95`). The excess is reported in MW as **curtailment**. To avoid double counting, the excess of an HVDC/TSB edge attached to an already saturated converter is counted only once.
- **Redispatch relief** is computed via a counterfactual without TSB-coupled 525 kV edges: `relief [GW] = bottleneck volume without TSB − bottleneck volume with TSB`. Monetisation uses `€120/MWh × 1,200 h/year` (`[Model assumption]`, `src_18`). Negative values are honestly reported as additional stress.

### 3.4 Load Scenarios (Presets)

| Preset | Description | Typical effect |
|---|---|---|
| `live` | Live load case from `power_snapshot` (Energy-Charts), fallback values if API fails | Moderate utilisation, live KPIs in the panel |
| `wind_north` | Strong wind north with north–south stress and loop flows via PL/CZ in stages 0–3 | High HVDC/converter utilisation, curtailment, positive redispatch relief as TSB expands |
| `solar_south` | Solar noon south with high guideway PV | High self-supply degree (up to 100%), few grid bottlenecks |
| `dunkelflaute` | European dunkelflaute balanced via interconnectors | Low self-supply, high import load on NordLink/NorNed/Baltic Cable, bottlenecks shown honestly |

### 3.5 N-1 Outage Test (Click-to-Fail)

In the existing disruption mode, HVDC/380 kV edges and converters can additionally be switched off by click. Failed edges are shown as red dashed lines, failed converters in red; the B-theta solution redistributes flow live across neighbouring HVDC and 380 kV paths. Outages are reproducible via URL parameters: `fail=power:hvdc_suedlink` or `fail=converter:cv_nue`.

## 4. Live Energy Data `scripts/fetch_live_power.py`

The collector uses only the Python standard library (`urllib.request`, `json`, `datetime`) and fetches without an API key:

- `https://api.energy-charts.info/public_power?country=<cc>` for `de`, `cz`, `pl`, `fr`, `nl`, `at`, `ch` (wind and solar generation in GW, sum of wind series incl. offshore)
- `https://api.energy-charts.info/cbet?country=de` for cross-border flows (net export per neighbouring country)

The result is written as object `power_snapshot` into `data/live_snapshot.json`, **without** overwriting the existing motorway data. It contains `generated_at`, `status` (`"ok"` or `"fallback"`), `wind_gw`, `solar_gw`, `net_export_gw` per country (both under `countries.<cc>` and as country maps) plus error notes. On timeout, HTTP error or `--offline`, plausible fallback values (`[Model assumption]`) are written with `status: "fallback"`. The existing workflow `.github/workflows/live-data.yml` calls the collector in addition to the traffic collector; the `gh workflow run pages.yml --ref main` trigger remains unchanged.

## 5. Integration in Map, Paper and Export

- **Layer:** checkbox “Power grid & HVDC (525 kV)” (off by default) or URL `?layers=tsb,power,terminals&power_preset=wind_north`.
- **Panel:** 4 preset buttons and 4 KPIs: average HVDC utilisation, guideway PV self-supply, curtailment (MW), overloaded converters/coupling lines; below that load breakdown and redispatch relief (GW / €m) plus snapshot status.
- **Popups:** clicking an HVDC edge, 380 kV coupling line or converter shows type, flow/rated capacity, utilisation, length, guideway PV where applicable, curtailment contribution, battery and sources. All texts go through `tr()` and `Intl.NumberFormat`.
- **Paper:** subsection 5.1 adds **Fig. 7** (`map.html?embed=1&stage=5&focus=europe&layers=tsb,power,terminals&power_preset=wind_north`) and three inline live KPIs from `power_snapshot` (DE wind, DE solar, DE net export) via `i18n/*/paper.json`.
- **GeoJSON export:** active power-grid features (`power_edge`, `power_converter`) with flow, utilisation, saturation, curtailment and sources as well as `power_kpis`/`power_sector` at top level.
- **Documentation:** tab 07 in the concept modal loads `docs/<lang>/07_Stromverbund_und_HGUE_Simulation.md`.

## 6. Exemplary Model Findings

With the current fallback snapshot and default controls (stage 5, strong wind north), the model shows around 49% average HVDC utilisation, about 26% self-supply and roughly 2,300 MW curtailment at overloaded converters; in `solar_south` self-supply rises to 100% in stages 7–9, while `dunkelflaute` exposes import dependence via NordLink, NorNed and Baltic Cable with bottlenecks. An N-1 outage of SuedLink visibly increases curtailment and loads the remaining north–south paths – the HVDC diamond is therefore not automatically redundant. These figures are deterministic model results, not forecasts.

## 7. Limits and Sources

The model is a **DC power-flow approximation** with rounded capacities and synthetic reactances; it replaces neither load-flow calculation nor grid security analysis by transmission system operators. Batteries are modelled as a 4 h buffer, not as time-resolved storage dispatch. The Energy-Charts API may be temporarily unavailable; in that case the documented fallback applies.

| File / field | Content | Sources |
|---|---|---|
| `data/power_grid.json` | Zones, 48 converters, 8 baseline HVDC, 31 AC edges, 33 TSB HVDC edges, 3 presets + live model | `src_18`, `src_20`, `src_21`, `src_22` |
| `scripts/fetch_live_power.py` | `power_snapshot` in `data/live_snapshot.json` incl. fallback | `src_20` |
| `js/power_simulation.js` | B-theta flow, sector coupling, curtailment, redispatch, N-1 | `src_01`, `src_18`, `src_20`, `src_21`, `src_22` |
| `docs/07_Stromverbund_und_HGUE_Simulation.md` | This document | – |

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
