# TSB Europe Backbone – Simulation and Prosperity Model

> **Guiding idea:** Honest planning shows more than green bars. The model reveals **funnel effects, terminal backpressure, rebound and N-1 failures** alongside relief, and adds a gravity model of regional prosperity effects at NUTS-2 level.

## 1. From linear relief to flow simulation

The base model (document 02) uses static relief shares per motorway and stage. The simulation engine `js/simulation.js` replaces this with a deterministic graph simulation over 41 terminals, 18 motorways and all active TSB edges (pilots, cross-braces and individual diamond edges). It runs entirely client-side without build step or runtime dependencies.

**Inputs per run:** stage `s` (0–9), scenario settings, failure list (edges/terminals) and optionally `data/live_snapshot.json`.

| Sidebar control | Range | Default | Effect |
|---|---|---|---|
| Freight growth | −20 % to +60 % | 0 % | multiplies truck demand on all corridors |
| TSB modal shift | 20 % to 85 % | 60 % | scales calibrated relief (`baseRelief × share / 60`) |
| Terminal throughput | 60 % to 150 % | 100 % | scales `max_teu_day` at all terminals |
| Rebound elasticity | 0 % to 40 % | 10 % | share of shifted traffic returning as induced road traffic |
| Live disruptions | checkbox | on | uses capacity damping from `live_snapshot.json` |
| Test disruption (N-1) | toggle | off | click a TSB edge or terminal to toggle failure |
| Reset | button | – | restores defaults and clears failures |

## 2. Demand and live damping

For each motorway `h` and stage `s` in year `Y(s)`:

1. `G = (1 + annualGrowth_h)^(Y(s) − 2026) × (1 + freightGrowth)`
2. `LKW_without = round(baseLkw_h × G)`
3. `Load_without = round(baseLoad2026_h × G / liveFactor_h)`
4. `baseRelief = min(0.75; Σ reliefRules_h with step ≤ s)`
5. `shiftShare_h = min(0.85; baseRelief × TSB_share / 60)`
6. `request_h = round(LKW_without × shiftShare_h)`

The **live factor** comes from `live_snapshot.json`: between 0.70 and 1.00, scaling available road capacity. A factor of 0.88 means 12 % of capacity is tied up by roadworks/warnings and loads without and with TSB rise accordingly. Non-German corridors without live feed stay at 1.00. If the checkbox is off, 1.00 is used for all corridors.

## 3. Graph construction and N-1 disruption test

- **Nodes:** 41 terminals; diamond corners without a terminal become synthetic nodes.
- **Edges:** each active pilot line, cross-brace and **individual diamond edge** is a logical edge. Multiple layers on the same physical link (e.g. P1 and Z1 edge Dresden–Prague) are merged into **one physical edge** with several references.
- **Capacity:** `cap_h = 15,000 + 52 × length_km` truck equivalents/day (`src_15`).
- **Anchor edge:** each motorway with flow demand is mapped to the geometrically most similar active TSB edge (symmetric mean polyline distance); anchor choice is independent of failures so an outage really hits that edge.
- **Flow routing:** flow is placed on the anchor edge. If it or an endpoint terminal has failed, Dijkstra searches an alternative route between anchor end nodes (N-1 detour via neighbouring diamond edges). If no route exists, flow spills back to the motorway (`spilledLkw`).
- **Overflow:** if total flow exceeds edge capacity, it is scaled down iteratively to capacity; the non-shiftable share returns to the road (`spilledLkw`). Overloaded edges are flagged and shown in tooltips/popups.

**Operation:** in “Test disruption (N-1)” mode, clicking a pilot line or cross-brace toggles the physical edge; clicking a diamond edge (polygon outline) selects the nearest ring edge; clicking a terminal toggles its failure. Outages are drawn as red dashed lines; clicking again or resetting clears them. Embed URLs can pre-set outages via `fail=e_dd_prg` (Dresden–Prague), `pilot:P2`, `cell:Z1:0`, `brace:B3` or `terminal:NUE`.

**N-1 default (stage 5, `fail=e_dd_prg`):** At `tsbShiftPct = 60`, DRS|NUE (85.7 %) and NUE|PRG (91.4 %) reroute the flow completely (`spill = 0`, `saved = 140,126` trucks/day). Only from `tsbShiftPct = 70` does NUE|PRG reach 100 % and a spill of 1,952 trucks/day occurs.

## 4. Funnel effect, backpressure and rebound

### 4.1 Funnel effect in partial build-out

Flow ending at a node with low network connectivity must be distributed onward by road. The simulation charges **distribution traffic to the two nearest motorways** (60 % / 40 %, excluding the anchor motorway if an alternative exists): degree ≤ 1 (leaf) **30 %**, degree 2 **12 %**, degree ≥ 3 **0 %**. Example stage 1: P1 ends in Prague, connected only via P1; distribution traffic hits A6/D5 (MW1) and the Prague–Brno–Vienna axis (MW15), which had no relief of its own in stage 1 and is therefore **additionally burdened**. This funnel effect disappears with the Bohemian Diamond closure in stage 3.

### 4.2 Terminal saturation (backpressure)

Each terminal has `baseline_teu_day` (derived from annual figures in the reference map where available, otherwise plausible estimates) and `max_teu_day` (nominal TSB handling capacity at 100 % throughput; planning assumption `src_15`, not official terminal statistics). Effective capacity is `max_teu_day × throughput / 100`. Each shifted flow is booked 50 % at origin and 50 % at destination (`1 truck equivalent = 1.5 TEU`, `src_15`). If `baseline + TSB inflow` exceeds effective capacity, the terminal is **overloaded / backpressure**: marker switches to warning magenta, popup shows utilisation, inflow, capacity and excess, and excess `(total − capacity)/1.5` is returned as extra truck distribution traffic to the two nearest motorways. Default capacities are calibrated so that in full build-out (stage 9, default scenario) two terminals (Dresden and Budapest) are slightly overloaded, forcing investment in handling capacity.

### 4.3 Rebound effect

Cheaper transport induces new traffic. The simulation adds `rebound = servedLkw × rebound elasticity` (default 10 %, slider 0–40 %) back to the original motorway. At 40 %, net relief drops sharply; at 0 %, relief equals pure modal shift.

### 4.4 “Better and worse” balance

For each motorway: `LKW_with = round(LKW_without − servedLkw + funnel + backpressure + rebound)` and `Load_with = round(Load_without × LKW_with / LKW_without)`.
- **relieved:** `Load_with ≤ Load_without − 1`
- **additionally burdened:** `Load_with ≥ Load_without + 1`
- **unchanged:** in between.

Story card and dashboard report these counts as well as overloaded terminals, overloaded TSB edges and total funnel/rebound/backpressure trucks. GeoJSON export includes all simulation values per feature. Standard calibration (live snapshot active): stage 1 has 4 relieved and 3 additionally burdened motorways (funnel); stage 9 has 18 relieved, 0 additionally burdened, 2 terminals in backpressure and about 282,000 trucks/day saved (incl. 10 % rebound). Without rebound and backpressure the model yields about 315,000 trucks/day.

## 5. Live data collector

`scripts/fetch_live_traffic.py` uses only the Python standard library and queries the open Autobahn API (`src_09`) for 13 German transit motorways (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81; roadworks and warnings). Per motorway: `damping = max(0.70; 1 − min(0.22; 0.018·√roadworks) − min(0.08; 0.03·√warnings))`. Corridor value is the minimum of assigned motorways; non-German corridors get `status: "not_covered"` and factor 1.00. On timeouts or HTTP errors the collector does not abort but writes `status: "fallback"` and factor 1.00 with documented error. `.github/workflows/live-data.yml` runs hourly (`17 * * * *`) and via `workflow_dispatch`, validates the JSON, commits `data/live_snapshot.json` only on change and explicitly triggers `pages.yml` via `gh workflow run pages.yml`.

## 6. Regional prosperity and pull model (NUTS-2)

Data basis: 279 continental European NUTS-2 regions from Eurostat GISCO (1:20M, 2021) with GDP per inhabitant in PPS as % of the EU-27 average (Eurostat `tgs00006`, latest available value, 2024; `src_10`). Non-EU regions partly lack EU-27 values and use 100 %. Rendered as subtle choropleth (`fillOpacity` 0.26) **below** routes and diamonds.

**Model (`src_16`):** for each region `r` with GDP index `g_r` and centroid, compute Haversine distances to all active, non-failed TSB hubs `h`. `d1, d2` nearest/second hub; reachable economic mass `M_r = Σ(w_h · clamp(g_h/100; 0.4; 1.8) · e^(−d_h/600)) / Σ w_h` with hub weight `w_h = (super-hub ? 1.75 : 1) · (0.6 + 0.4 · pressure/5)`; `massAmp = 0.45 + 0.55 · min(1; 1.9 · M_r)`; catch-up factor `catchup = clamp((130 − g_r)/50; 0.35; 1.6)`; maturity `= active hubs / 41`, `stageScale = 0.40 + 0.60 · maturity`.

**Within 250 km** (`d1 ≤ 250 km`, sub-250 km e-truck rule): `access = 1 − 0.5 · d1/250`, `localBonus = 1.0` up to 75 km, else 0.85; `pull = 22 · access · localBonus · catchup · massAmp · stageScale`. Regions **between two hubs without a nearby hub** (`d1 > 90 km`, `d2 ≤ 250 km`) lose a transit deduction `4.5 · maturity · (1 − (d2 − d1)/250)`. **Outside 250 km:** `sog = 20 · min(1; (d1 − 250)/500) · maturity · (0.65 + 0.35 · min(1.5; g_r/110)) · (0.55 + 0.45 · massAmp)`. `Delta = clamp(positive − deduction − sog; −25; +25)`, rounded to 0.1. `≥ +4` catch-up impulse (green/teal), `≤ −3` relative decline/straw effect (red/orange), else neutral.

**Limits:** heuristic scenario and communication tool, not a general equilibrium or econometric model; centroids are area centroids; coefficients are settable assumptions (`src_16`).

## 7. Data and source binding

`live_snapshot.json` (`src_09`), `nuts2_prosperity.geojson` (`src_10`), `terminals.json` (reference map + `src_15`), `sources.json`. All empirical values link to a `source_id`; model parameters are marked `type: "model_assumption"` and can be varied in the calculator.
