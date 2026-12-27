# TSB Europa-Backbone – Vědecká metodika, nejistota a falzifikovatelnost

> **Stav:** M1 (metodika, Monte Carlo nejistota, zdroje) a M2 (PTDF/LODF/EENS jádro v `js/power_core.mjs`, UMD vrstva `js/power_simulation.js`, sada fixture `tests/power_simulation.test.mjs`, CI audit `coupling-rent-audits`) jsou implementovány. Vlna 2 doplňuje jednoznačný znaménkový nákladový ledger s oddělenými fyzikálními základnami, rozkladem vazební renty (nákladová synergie vs. fyzikální síťová interakce) a double-counting guard včetně fault-injection důkazu. Vlna 3 generuje UMD adaptér deterministicky z ESM jádra a v CI kontroluje drift.

## 1. Taxonomie modelu: co je pozorováno, plánováno a předpokládáno

| Úroveň | Obsah v projektu | Spolehlivost |
|---|---|---|
| **Observed State** | Staveniště/výstrahy dálnic (`src_09`), snímek Energy-Charts (`src_20`, `cbet` vs. `cbpf`, výroba v MW, výměna v GW, záložní režim při 503), HDP/PPP Eurostat (`src_10`), zdroje `src_01`–`src_10` | pozorováno/měřeno; živá API s časovým razítkem, jednotkami a záložním režimem |
| **Engineering Design** | Topologie řetězového pletiva, spolukládání 525 kV, 380kV spojovací vedení, umístění měničů/baterií, FV na traťovém tělese, vrstevnicové trasování | návrhová rozhodnutí, nikoli prognózy |
| **Scenario Heuristics** | míry přesunu, tok kotvové hrany, efekt trychtýře, zpětný tlak, rebound, NUTS-2 pull, presety sítí, parametry nákladů/BCR | transparentní předpoklady (`[Modelový předpoklad]`); žádné tvrzení o rovnováze nebo fyzice sítě |

**Vyjasnění:** Dopravní model (`js/simulation.js`) je **deterministická scénářová a komunikační heuristika** – nikoli Wardropova uživatelská rovnováha, nikoli model front (M/D/c) a nikoli stochastický model poptávky. Model elektrické sítě (`js/power_simulation.js`) je v současném stavu heuristikou vytížení/sektorového propojení; výpočet sítě DC založený na PTDF, kontingenční analýza LODF a EENS/VoLL patří k M2. Diskont 1,8 % v kalkulačce je záměrně nízká reálná časová preference; benchmark EC/CINEA 3 % (ekonomicky), resp. 4 % (finančně) je vykázán jako pásmo citlivosti 1,8–3,0 % (`src_23`, `src_24`).

**Rámec M7:** `reliefRules` (`data/highways.json`) a `tsbShiftPct` jsou **exogenní přesunové vstupy (scénářové vstupy)**, nikoli endogenní model poptávky, volby trasy či elasticity; pro tyto vstupy model deterministicky ověřuje routing, sdružování, fyzikální kapacitu hran (5 760 ekv. kamionu/den na dvojstopu), úzká místa a zpětný tlak. Rámec scénáře navazuje na literaturu elasticit (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`).

**Jednotka NUTS pull & no_data:** 279 regionů NUTS-2, z toho 226 s hodnotou HDP/PPS; 53 bez `gdp_pps` (UK 41, CH 7, PT 3, NL 2) je výslovně `no_data`/`unclassified`, nejsou tiše nastaveny na `g = 100` a jsou vyloučeny z klasifikační statistiky (základ n = 226). Delta se uvádí výhradně v **indexových bodech PPS (úrovňový efekt)**, nikoli jako růstová míra. Tvrdá hranice 250 km je nahrazena spojitou kosinusovou rampou 200–300 km; důkazy v `tests/simulation.test.mjs`.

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

**W5 bankability addendum:** break-even for `Min-DSCR >= 1.20`: P1 All-on grant 100 % (boundary, debt-free), HVDC lease €249.6515m/yr, Take-or-Pay unreachable (null); P1 base grant 100 %, lease €286.3253m/yr, Take-or-Pay null; Package 0 grant 100 %, lease €198.5426m/yr, Take-or-Pay null. W5 MC scenarios yield `P(DSCR >= 1.2) = 0.0 %` (`w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor`) and 100 % locked distribution. Details in docs/05 section 5.2a and `data/uncertainty_summary.json#w5_sensitivity`.

## 3. Specifikace M2: síť PTDF-DC, N-1, EENS/VoLL a vazební renta

### 3.1 Jádro PTDF v `js/power_simulation.js`

- **Uzly/injektce:** 23 síťových zón; čistá injektce `P_inj,i` z větru/FV, konvenční výroby/zátěže, aktivního salda přenosu HVDC a sektorového propojení TSB (trakce, jeřáby, MCS nabíječky minus FV traťového tělesa a baterie). Referenční uzel (slack) je redukován.
- **Síť AC:** susceptance `b_e = 1/x_e`; redukovaná Laplaceova matice `B_red`; invertování Gauss-Jordan/LU, cachované; `PTDF ∈ R^{E×(N−1)}`, `f_AC = PTDF · P_inj,red`.
- **HVDC:** základní HVDC (SuedLink 4 GW, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE) a s TSB propojené 525kV tepny působí jako **řiditelné injekční/přenosové páry** v uzlech měničů, omezené `converter_gw`/`hvdc_capacity_gw`; tepelné přetížení iterativně tlumí přenos → curtailment/redispečink.
- **Jednotky/znaménka:** interně MW (v souladu s Energy-Charts `public_power`), UI KPI v GW; `cbet`/`cbpf`: import kladný, export záporný.

### 3.2 N-1, LODF, EENS/VoLL

- **LODF:** Post-contingency toky při výpadku hrany AC `k` přes LODF nebo nové řešení `B_red^{(-k)}`; ostrovy/slepé přípojky vracejí čistý příznak ostrova/EENS místo `NaN`.
- **Contingency screening:** `max_e |f_e^{(c)}|/F_e^max` na výpadek; > 100 % → potřeba redispečinku (MW).
- **EENS:** `EENS = Σ_{s,c} w_s · p_c · ΔP_unserved(s,c) · Δt`; monetizace přes VoLL (výslovný modelový předpoklad s pásmem citlivosti) plus ušetřené náklady na redispečink. Orientace podle TYNDP 2024: DC tok, PTDF, N-1, EENS/VoLL, Monte Carlo klimatické/poruchové scénáře (`src_25`).

### 3.3 Schéma snímku `cbet`/`cbpf` a záložní režim

`power_snapshot` odděluje `generated_at`, `source`, `api_version`, `status`, `units` (`generation: MW`, `exchange_cbet: GW`, `physical_flow_cbpf: GW`), `sign_convention` (`import_positive_export_negative`), `countries` (`wind_mw`, `solar_mw`, `cbet_net_gw`, `cbpf_net_gw`, `neighbors_cbpf_gw`) a `fallback_reason`. Při HTTP 503, timeoutu, odchylce schématu nebo zaměněných jednotkách: `status: "fallback"`, nastaveno `fallback_reason`, **žádný live badge**; tepelné limity se kalibrují primárně na `cbpf`, `cbet` slouží jako obchodní reference (zdroje `src_20`, `src_25`).

### 3.4 Čtyři kontrafaktuály a vazební renta

| Běh | Doprava | Elektrická síť | Účel |
|---|---|---|---|
| Základ `W_0` | stávající/reference | stávající/základ NEP | kontrafaktuální srovnávací bod |
| `W_TSB` | etapa výstavby aktivní | bez nových TSB-HVDC tepen | izolovaný dopravní/sektorový efekt |
| `W_HVDC` | bez přesunu na TSB | s HVDC koridorem | izolovaný efekt sítě/redispečinku/EENS |
| `W_joint` | etapa výstavby aktivní | propojené 525kV HVDC + FV | společný systémový běh |

`ΔW_TSB = W_TSB − W_0`, `ΔW_HVDC = W_HVDC − W_0`, `ΔW_joint = W_joint − W_0` a **`ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`**. `ΔW_syn > 0`: skutečná synergie (sdílená trasa, nižší fixní náklady, vyhnuté dvojí zásahy); `ΔW_syn < 0`: kanibalizace/zesílení úzkého místa. Horizont, diskontní sazba (1,8 % vs. 3,0 %) a seed jsou ve všech čtyřech bězích shodné.

#### 3.4.1 Jednoznačný nákladový ledger a anti-double-counting

Každý ze čtyř běhů je veden jako znaménkově orientovaný ledger současné hodnoty (`cost_ledger`, mil. €); součet PV řádků `transport_benefit`, `transport_opex`, `tsb_capex`, `grid_redispatch_cost`, `grid_eens_cost`, `pv_energy_value` a `shared_corridor_cost_synergy` přesně odpovídá blahobytu `W` (tolerance `< 1e-3` mil. €). Vazební renta se rozkládá jako `ΔW_syn = ΔW_Kostensynergie + ΔW_fyzická_síťová_interakce + ΔW_transport_CAPEX_reziduum`; reziduum musí být nulové. Nákladová synergie ze sdílené trasy/koridoru (`shared_corridor_cost_synergy`) vzniká pouze v běhu `joint`, kdežto fyzická síťová interakce vzniká výhradně z interakcí nákladů na redispečink/EENS a hodnoty FV energie mezi dopravou/sektorovým propojením a sítí (v referenčním běhu bez dopravních/sektorových efektů může být renta zcela nákladovou synergií).

Disjunktní základny zamezují dvojímu započtení: redispečink se oceňuje pouze na `edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw`; ostrovní/bilanční odchylky (`island_imbalance_mw`) se navíc neoceňují jako redispečink, zatímco EENS vychází pouze z neobsloužené energie (`eens_volume_mwh`). Hodnota FV energie je samostatná řádka (`capacity_mwp × plné hodiny × €/kWh`) a nepřičítá se k dopravnímu užitku; dopravní užitek (CO₂ + externí náklady), OPEX a CAPEX zůstávají oddělené. Deterministický guard (`double_counting_guard`) kontroluje všechny identity ledgeru/rozkladu a pravidla základen; fault-injection testy (`options.ledgerFaultInjection`: `island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) ověřují, že porušená pravidla jsou detekována.

### 3.5 Rozhraní modulu a sada fixture (`node --test`)

Čistá funkce `computePowerSimulation({ grid, costModel, trafficState, snapshot, preset, contingencies, options, regime, n1Mode })` bez přístupu k DOM; deterministická, nezávislá na locale (surové hodnoty shodné pod `de-DE`/`en-US`/`cs-CZ`/`pl-PL`). Fixtures:
1. **Mini-kosočtverec (4 uzly, paralelní hrana `AC_12A/B`):** KCL `|Δ| < 1e-6` GW; linearita PTDF `f(2P)=2f(P)` a superpozice; LODF vs. nové řešení `max|Δf| < 1e-4` GW; `isFinite()` pro toky a EENS.
2. **Plná síť (23 zón):** presety `wind_north`, `solar_south`, `dunkelflaute`, `fallback`; N-1 na `hvdc_suedlink` + porucha měniče.
3. **Smlouva snímku/záložního režimu:** 503/timeout/chybějící pole/zaměněné jednotky → `status: "fallback"`, `show_live_badge: false`, `reference_flow_type: "cbpf"`, funkční simulace.
4. **Saturace měniče:** příliv > `converter_gw`/`hvdc_capacity_gw` → tlumení, curtailment > 0, energetická bilance přesně.
5. **Kontrafaktuály:** identita vazební renty `< 1e-3` mil. €; monotonie při diskontní sazbě 1,8 % → 3,0 %.
6. **Nákladový ledger & fault injection:** identity ledgeru `< 1e-3` mil. €, `double_counting_guard.ok === true`, přesný rozklad vazební renty; fault injection (`island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) musí spustit guard.

Jediný zdroj pravdy (Vlna 3): `js/power_simulation.js` je deterministicky generován z `js/power_core.mjs` (`node scripts/build_power_umd.mjs`); CI krok `node scripts/build_power_umd.mjs --check` selže při driftu. `map.html` stále načítá adaptér synchronně jako klasický `<script>`, bez bundleru nebo build kroku webu.

### 3.6 MAUP, snapshot a hranice modelu (rozsah pro peer-review)

- **MAUP (Modifiable Areal Unit Problem):** Model DC/PTDF/LODF agreguje evropskou síť na **23 síťových zón** (`data/power_grid.json`). Absolutní toky linek, pořadí úzkých míst a alokace závisí na této zonální agregaci a shlukování uzlů a nelze je přenést na plně rozlišenou přenosovou síť. **Robustní** zůstávají identity (KCL, součet ledgeru, identita vazební renty `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, konzervace poolu/fondů) a **relativní rozdíly režimů** mezi čtyřmi kontrafaktuály, pokud všechny běhy používají stejnou agregaci. Zonální hranice jsou modelové předpoklady; citlivost na sub-zóny/uzly zůstává otevřeným výzkumem.
- **Sémantika snapshotu vs. roční simulace:** `power_snapshot` (Energy-Charts `public_power`/`cbet`, `src_20`) je **jeden časový snapshot toku zátěže** (poslední platný časový údaj na zemi), nikoli 8760hodinová časová řada. Živý FV výkon používá solar snapshotu; EENS se explicitně přepočítává s `eens_hours` (výchozí 8760 h) a náklady na redispečink s `redispatchHoursPerYear` (výchozí 1200 h). Chronologie, rampy, dispatch úložišť, klimatické roky a vnitrodenní trhy nejsou zobrazeny; roční extrapolace je škálovaný ukazatel, nikoli chronologická simulace.
- **`cbet`/`cbpf` fallback smlouva:** `cbpf` (fyzický hraniční tok) je primární referencí pro tepelné limity, `cbet` (obchodní tok) slouží jako tržní reference. Při HTTP 503, timeoutu, odchylce schématu, chybějících polích nebo zaměněných jednotkách platí striktně: `status = "fallback"`, nastaveno `fallback_reason`, `show_live_badge = false`, `reference_flow_type = "cbpf"`, simulace běží na fallback hodnotách. Fallback hodnoty jsou `[Modelový předpoklad]`, **nikoli pozorování**.
- **Non-claims síťového modelu:** Model je bezztátový **DC/PTDF/LODF plánovací výpočet**, nikoli AC tok zátěže ani OPF. Výslovně **nejsou** zobrazeny: jalový výkon, napěťové/jalové limity, zkratový výkon, ochranné systémy, přechodová/úhlová stabilita, subsekundová dynamika frekvence a vyrovnávání, síťové tarify/tržní rovnováhy, optimalizace redispečinku ani plná síť TSO. EENS a VoLL jsou explicitní plánovací předpoklady s pásmem citlivosti; absolutní hodnoty `cost_ledger` na nich závisí, zatímco testované identity a rozklady platí přesně nezávisle na nich.
- **Reprodukce & provenance:** Přesné příkazy, runtime prostředí, očekávané ukazatele a oddělení zdrojů od předpokladů jsou v `REPRODUCIBILITY.md`; `scripts/check_provenance.py` automaticky v CI kontroluje zdroje, markery předpokladů, oddělení `pilot_only` stavebního úseku 0 a geometrie.

## 4. Falzifikovatelnost a omezení

- **Monte Carlo cesty nejsou frequentistická prognóza:** pravděpodobnosti jsou podmíněné scénářové váhy za předpokladů; tvary rozdělení a korelace jsou nastavitelné a zveřejněné v `config/model_runs.json`.
- **Riziko výstavby, rebound a povolení:** poctivý režim kalkulačky vykazuje rebound (10 %), odpočty stupně 9 (13,36 %) a 3,5 roku výstavby odděleně i kombinovaně (kombinovaně −8.426,4 mil. €); dynamické navýšení nákladů a zpoždění povolení zůstávají otevřeným úkolem, 25 % buffer není důkaz.
- **Kanibalizace železnice:** Železniční reference zůstává fixní; vytěsňovací efekty, kapacitní interakce a ztráty přestupem nejsou endogenizovány.
- **Rebound:** Důkazy DfT (kapacitní elasticita ~0,2; 10 % kapacity → 1–4 % indukované dopravy; `src_26`) podporují pásmo 5–25 %, ale nenahrazují behaviorální model.
- **Plánovací model místo toku zátěže provozovatele sítě:** Výpočet M2 PTDF/LODF používá zaokrouhlené kapacity a syntetické reaktance (`[Modelový předpoklad]`); nenahrazuje operativní výpočet toku zátěže ani bezpečnostní výpočet přenosových soustav.
- **Kvalita dat:** Energy-Charts může vrátit 503; cbet/cbpf se mohou lišit; rizika monopolu/rozhraní a otázky správy jsou kvalitativně řešeny v dokumentu 03.

## 5. Zdroje metodiky (doplnění)

- `src_23`: CINEA Guide on economic appraisal for CEF-T transport projects (inkrementální analýza, kontrafaktuál, ENPV/ERR)
- `src_24`: EC CBA Guide / Economic Appraisal Vademecum 2021–2027 (3 % ekonomická, 4 % finanční referenční sazba)
- `src_25`: ENTSO-E TYNDP 2024 CBA Implementation Guidelines & Scenarios Methodology (PTDF, N-1, EENS/VoLL, Monte Carlo)
- `src_26`: DfT (2018), Latest Evidence on Induced Travel Demand (kapacitní elasticita ~0,2)

Reprodukce: `python3 scripts/run_uncertainty.py` → `data/uncertainty_summary.json` (seed 20261225, N = 10 000, deterministicky shodné při opakování).


## 6. Stav výzkumu, vědecké vymezení & evropská perspektiva TEN-T

**Stav výzkumu a vědecké vymezení:** projekt leží na průsečíku automatizované nákladní infrastruktury, klasických velkých železničních projektů, standardizované analýzy nákladů a přínosů a open-source modelování energetických systémů. Matice řadí náš přístup vůči čtyřem referenčním třídám `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_04`, `src_08`.

| Dimenze | TSB Europa-Backbone | Cargo Sous Terrain (CST) | NBS Drážďany–Praha | BVWP 2030 / UBA MK 4.0 | PyPSA-Eur |
|---|---|---|---|---|---|
| Typ systému a zaměření | Nadzemní automatizovaný nákladní a HGÜ koridor podél dálnic vč. Baulos 0 | Plně automatizovaný podzemní tunelový systém pro paletizované drobné zboží | Konvenční nová železniční trať vč. Krušnohorského tunelu | Normativní rámec NKA pro spolkové dopravní cesty (NKI, NKV/BCR) | Mezisektorový optimalizační model evropské energetiky|
| Trasování a plocha | Nadzemní, sdružování na A3/A6/TEN-T, výstavba před čelbou, malá plocha | Plně podzemní, vysoký podíl tunelů, nad zemí jen huby | Dlouhý základový tunel, zásahy u portálů, dlouhá příprava/výstavba | Vlastní trasu nemá; porovnává zásahy, dobu výstavby a zábor | Uzel-hrana síťový model na bázi ENTSO-E/OSM|
| Přínos náklad vs. osob | Pouze nákladní doprava (kontejnery/BDF), žádná osobní | Pouze nákladní (palety/boxy, žádné 40ft námořní kontejnery) | Smíšený provoz: osobní i nákladní (klíčová hranice TCO) | Hodnotí osobní i nákladní dopravu společnými moduly | Žádné fyzické dopravní ani logistické trasování|
| Sektorové propojení a energie | Explicitně integrováno: HGÜ, FV na trati, cost_ledger odděluje synergii a interakci sítí | Sekundární (lokální energie/teplo), bez nadregionální HGÜ páteře | Bez propojené HGÜ funkce; běžné napájení železnice | Klimatické náklady (CO₂), bez propojeného hodnocení přetížení sítě | Hlavní síla: sektorové propojení 8760 h (elektřina, teplo, H₂, úložiště)|
| Ekonomická metodika | NKI/BCR odděleně, 1,8 %/3,0 %, MC N=10 000, odpočty výstavby/rebound, diskontované TCO | Soukromý business case (CAPEX/OPEX, tarif), žádná otevřená NKA | Standardní BVWP-NKA (NKV > 1,0), vysoká citlivost na výstavbu/tunely | Zlatý standard německé NKA (diskont 1,7 %, externí náklady) | Minimalizace systémových nákladů (CAPEX+OPEX, stínové ceny), žádná dopravní NKA|
| Financování a správa | SCE: dvoustupňový pool, tranše T0/T1/T2, spustitelné anti-převzetí guards | Soukromá AG (UGüTG), klasická kapitálová účast | Rozpočtové/EU CEF financování stát/DB/Česko | Žádná finanční ani vlastnická architektura | Žádná finanční, tranšová ani governance vrstva|
| Třída modelu a reprodukovatelnost | 100 % open source, node:test, fault injection, REPRODUCIBILITY.md, 7 jazyků | Proprietární studie/proveditelnosti, žádný otevřený kód | Veřejná hodnocení, ale ne reprodukovatelná jako spustitelné repo | Veřejné metodické příručky, proprietární dopravní modely | Open-science standard: otevřený Python kód a data|
| Hlavní omezení | Exogenní vstupy přesunu (žádný model poptávky); DC-PTDF snapshot místo 8760 h; parametry TSB Cargo částečně neověřené | Vysoké tunelové CAPEX, dlouhá příprava, žádné intermodální kontejnery | Velmi dlouhá výstavba, nákladová rizika (optimism bias), bez energetické synergie | Nezahrnuje sektorové propojení ani družstevní alokaci rizika | Žádné modelování backpressure, kapacit terminálů ani povolování|

**Výzkumná mezera a pozice:****Flyvbjergův realismus a přísnost standardní NKA:** práce přebírá metodickou přísnost rámců BVWP/UBA (oddělení NKI/BCR, výstavba, rebound, nejistota) a otevřeně ukazuje, že izolovaný nákladní koridor klesá v mediánu Monte Carlo do záporu (Flyvbjerg optimism bias; standardní NKA `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Nadzemní koridor a pilotní jádro Baulos 0 vs. tunelové CAPEX:** ve srovnání s Cargo Sous Terrain sdružování podél dálnic eliminuje extrémní tunelové CAPEX, umožňuje kompatibilitu kontejnerů a spustitelné pilotní jádro bez předchozí plné výstavby.**Účetní identita cost_ledger vs. 8760-h unit commitment:** oproti PyPSA-Eur si DC-PTDF/PTDF jádro nenárokuje chronologickou 8760-h optimalizaci; přínosem je přesná identita bez dvojího započtení oddělující nákladovou synergii a fyzikální interakci sítě `src_pypsa_eur_hoersch_2018`.**Ostrom governance jako spustitelný kód:** zatímco literatura polycentrické správy popisuje účast převážně kvalitativně, model překládá tranšovou stupnici, transfer reset, čl. 59 SCE-VO a 10% core-cap do deterministicky testovatelných invariantů odolných proti fault injection `src_ostrom_1990_commons`.

**Zařazení do evropské infrastruktury TEN-T (stav 2026):** evropská nákladní a HGÜ páteř nesmí být plánována proti již rozestavěným velkým projektům, ale musí se striktně **komplementárně** začlenit do revidované architektury TEN-T (nařízení (EU) 2024/1679). Inventura odděluje koridory, na které se pouze napojujeme, od strukturálních úzkých míst, kde nadzemní, na rozchodu nezávislý systém TSB+HGÜ přináší skutečnou systémovou výhodu `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

| Velký projekt / koridor | Stav projektu (konec 2026) | Strategické zařazení pro TSB Europa-Backbone |
|---|---|---|
| Canal Seine-Nord Europe (Francie) | Aktivní výstavba (zdymadla Montmacq/Oisy-le-Verger, most přes Sommu zadán); uvedení 2033–2034 | Žádná paralelní výstavba, ale rozhraní: západní Evropa posiluje vodní cestu Paříž–přístavy Severního moře; TSB doplňuje ve středoevropském vnitrozemí jako rychlé spojení odolné proti suchu.|
| Rail Baltica (Balt–Polsko) | Přes 40 % (~270 km) hlavní trasy fáze 1 ve výstavbě/připraveno k tendru; realistický cíl provozu v září 2026 posunut do rozpočtového rámce EU 2028–2034 (formální termín EU 2030) | Připojovací uzel a nákladová reference: dokládá časová a nákladová rizika klasických nových tratí (optimism bias dle Flyvbjerga). TSB nestaví paralelně, ale napojuje se přes polské uzly (např. Varšava/Krakov) na normálněrozchodnou síť.|
| Lisabon–Madrid a italská bota | Fokus na národní vysokorychlostní, smíšené a rozchodové mezery | Malý přínos pro jádrové etapy: pro bavorsko-středoevropskou úzkou osu podružné; v Itálii zůstává relevantní jen alpské překročení k severním Jaderským přístavům (Terst/Koper).|
| Rýn–Dunaj a Baltské–Černé–Egejské moře (Rumunsko, Moldavsko, Ukrajina/Oděsa) | Od revize TEN-T oficiálně napojeno přes Lvov–Oděsa a Bukurešť–Kišiněv–Oděsa; Moldavsko 98 % široký rozchod (1520 mm) a neelektrifikováno; JASPERS odhaduje 1435-mm páteř pro Ukrajinu/Moldavsko na 11,5–15 mld. €; studie Ungheni–Kišiněv až začátek 2028 | Největší strategická dlouhodobá páka (perspektiva 2035+): řeší strukturální zlomy, na kterých konvenční železnice a vnitrozemská plavba desetiletí selhávají (rozchod 1435/1520 mm + nízká voda Dunaje).|

**Pravidlo komplementarity: zaplňovat mezery místo paralelní výstavby:** **(1) Krátkodobé jádro (Baulos 0 Bavorsko):** okamžité odlehčení místních úzkých míst (Feucht/A6, bayernhafen Norimberk/GVZ) a na počasí nezávislé přemostění nízkou vodou a zdymadly ohroženého horního Dunaje do Řezna. **(2) Středoevropský kříž (etapy 1–5):** sdružování podél přetížených dálnic TEN-T směrem na Prahu, Vídeň a Budapešť s napojením na stávající železniční a vodní huby – bez redundantní paralelní výstavby k Canal Seine-Nord Europe či Rail Baltica. **(3) Dlouhodobá jihovýchodní a černomořská opce (2035+):** Dunaj směrem k Černému moři opisuje dlouhou okliku přes Železná vrata, trpí klimatickou nízkou vodou a končí v ekologicky citlivé deltě. Pozdější jihovýchodní větev přes Regensburg → Vídeň/Budapešť → Rumunsko (Constanța) nebo jako přímá dunajská zkratka přes Moldavsko do Oděsy nabízí tři strukturální výhody: **nezávislost na rozchodu** (žádné miliardové úzké místo přestavby 1435/1520 mm, protože TSB nepoužívá konvenční kolo-kolejnici), **odolnost počasí a klimatu** (celoročně plánovaná propustnost kontejnerů nezávislá na vodních stavech a zdymadlech) a **synchronizované energetické propojení** (spoluložená HGÜ posiluje od roku 2022 existující synchronizaci ukrajinsko-moldavské sítě s ENTSO-E) `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

**Metodické vymezení vůči business case:** Jihovýchodní/černomořské napojení (Rumunsko, Moldavsko, Oděsa) **záměrně není součástí krátkodobého business case Baulos 0** a nevstupuje do deterministických NKI/BCR ani Monte-Carlo ukazatelů pilotního jádra. Slouží výhradně jako dokumentovaná **strategická opce výstavby** v rámci evropské perspektivy TEN-T a obnovy, pro niž Baulos 0 dodává technicky a družstevně ověřenou sadu nástrojů.

### Quellen der Standardliteratur und Projektstände

`src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`. Reproduktion: `python3 scripts/run_uncertainty.py` und `node --test tests/simulation.test.mjs`.
