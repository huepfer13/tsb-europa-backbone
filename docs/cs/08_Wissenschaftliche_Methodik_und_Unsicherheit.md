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

## 2. Monte Carlo analýza nejistoty (M1)

`scripts/run_uncertainty.py` (standardní knihovna Pythonu) čte `config/model_runs.json` a `data/cost_model.json`, provádí **N = 10 000** vzorků s pevným seedem `20261225` (Latin Hypercube + Gaussova kopula, Choleskyho korelované pořadí) a zapisuje `data/uncertainty_summary.json`.

**Rozdělení a korelace (výběr):** CAPEX/km trojúhelníkové (18; 22,5; 35) mil. €; míra přesunu Beta(14,8; 6,4) omezená na 20–85 % (střed ≈ 0,70, P05/P95 ≈ 52,7/84,7 %); cena CO₂ trojúhelníkové (150; 300; 400) €/t; diskontní sazba rovnoměrné 1,8–3,0 %; cena trasy trojúhelníkové (20; 26; 35) ct/km; sazba OPEX trojúhelníkové (1,6; 2,2; 3,0) %; faktory multi-utility pro spolufinancování HVDC (0,5–1,5), FV (0,8–1,2) a dark fiber (0,625–1,75). Korelace mimo jiné CAPEX↔OPEX (+0,35), CAPEX↔faktor HVDC (+0,25), přesun↔cena trasy (−0,35), cena CO₂↔cena trasy (+0,20).

**Deterministická kontrola reprodukce (splněno):** základní CAPEX 3 675,0 mil. €, návratnost 54,6 let, TCO 8 526,0 mil. €, NKI +360,6 mil. € (BCR 1,054); všechny tři možnosti multi-utility: čistý CAPEX 3 375,0 mil. €, návratnost 33,8 let, TCO 6 273,0 mil. €, NKI +901,6 mil. €; všechny tři + 25 % rizikový buffer (jednotně na základní CAPEX vč. uzlů): čistý CAPEX **4 293,75 mil. €**, návratnost 53,9 let, TCO **8 404,5 mil. €**, NKI **−755,1 mil. €** (BCR 0,902); základ + buffer: CAPEX 4 593,75 mil. €, NKI −1 296,0 mil. €. Poctivý režim: rebound 10 % −338 mil. €, odpočty stupně 9 13,36 % −573 mil. €, výstavba 3,5 roku +240,4 mil. €, kombinovaně −644,4 mil. €. Diskontované TCO (1,8 %): TSB 6 627 vs železnice 17 971 mil. € = +11,3 mld. €; symetrická citlivost OPEX 2,2 % vs 2,2 % p.a. = +7,25 mld. € (osobní doprava NBS Drážďany–Praha není zahrnuta).

### Výsledky (současná hodnota BCR 60 let, mil. €; P10 / P50 / P90)

| Scénář | P10 | P50 | P90 | P(BCR > 0) | Návratnost P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Základ (bez multi-utility, bez bufferu) | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 66,6 let | 9 456,3 |
| pouze výnosy z FV | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 50,0 let | 8 257,6 |
| pouze spolufinancování HVDC | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 55,5 let | 8 740,3 |
| pouze pronájem dark fiber | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 60,0 let | 9 058,8 |
| všechny tři možnosti multi-utility | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 39,6 let | 7 142,0 |
| základ + 25 % rizikový buffer | −5 329,4 | −2 839,7 | −704,7 | 4,3 % | 132,7 let | 11 820,3 |
| **všechny tři možnosti + 25 % rizikový buffer** | **−4 763,2** | **−2 338,0** | **−201,9** | **7,4 %** | **66,3 let** | **9 505,1** |

*Poznámka:* Deterministický bodový vstup (70 % přesunu, 22,5 mil. €/km, 300 €/t, 1,8 %) leží na horním okraji rozdělení; proto jsou hodnoty P50 pesimističtější než bodová hodnota. To je záměr: bodové hodnoty nejsou očekávanou hodnotou.

### Break-even prahové hodnoty (ostatní parametry na základně)

| Prahová hodnota | Základ | všechny tři možnosti | všechny tři + 25 % buffer |
|---|---:|---:|---:|
| max. CAPEX/km pro BCR = 0 | 23,83 mil. € | 25,83 mil. € | 20,67 mil. € |
| min. míra přesunu pro BCR = 0 | 66,39 % | 60,97 % | 77,56 % |
| min. cena CO₂ pro BCR = 0 | 275,91 €/t | 239,78 €/t | 350,43 €/t |
| max. diskontní sazba pro BCR = 0 | 2,19 % | 2,81 % | 1,05 % |
| min. cena trasy pro návratnost ≤ 60 let | 24,95 ct/km | 18,35 ct/km | 24,59 ct/km |

**Hnací faktory (Spearmanova pořadová korelace s BCR, základ):** CAPEX/km −0,66; míra přesunu +0,52; cena CO₂ +0,45; sazba OPEX −0,41. Ve scénáři s bufferem dominují CAPEX/km (−0,73), přesun (+0,47) a OPEX (−0,44).

**Monte Carlo zařazení (M1, N = 10 000, seed 20261225):** Bodová hodnota +360,6 mil. € (BCR 1,054) leží na horním okraji vlastního rozdělení. Základ: NKI p10 −3 278, p50 −1 126, p90 +828 mil. €; P(NKI > 0) = 23,4 %; medián návratnosti 66,6 let; medián CAPEX 24,69 mil. €/km. S 25 % rizikovým bufferem: P(NKI > 0) = **4,3 %**; všechny multi-utility opce: 34,7 % (s bufferem **7,4 %**). Jako izolovaný nákladní projekt je NKI ve většině modelových světů záporné; životaschopnost závisí na sektorovém propojení (energetický fond/HVDC), sdružování a postupném pilotním startu (Baulos 0).

### 2.1 W3: Poctivé MC scénáře, FNPV/DSCR a symetricky diskontované TCO

`scripts/run_uncertainty.py` rozšiřuje M1 analýzu o poctivé scénáře `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer` a `honest_all_on_rampup`: odpočet stupně 9 13,36 % (rebound 10 % + trychtýř/backpressure 3,36 %), 4 diskrétní roky výstavby (S-křivka), volitelný 3letý ramp-up a stejný cashflow waterfall jako `js/economics.js` (4 % reálně, flotila, re-CAPEX v letech 20/30/40, 30% daň s přenosem ztráty, 0,15% rezerva na demontáž, 40 % dluh jako 30letá anuita, 10% dotace na `totalCapex`). Každý scénář navíc uvádí FNPV při 4 %, min DSCR, funding gap a `P(DSCR >= 1,2)`. MC-TCO porovnává TSB a železniční referenci se **stejnou** diskontní sazbou vzorkovanou pro každou cestu (symetricky); v poctivém režimu TSB-TCO sleduje křivku výstavby a odložený začátek OPEX.

| Poctivý MC scénář (N = 10 000) | NKI P10 / P50 / P90 (mil. €) | P(NKI > 0) | FNPV @ 4 % P50 (mil. €) | P(DSCR ≥ 1,2) | Diskontovaný TCO přínos P50 (mil. €) |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −3 832,3 / −1 904,9 / −222,4 | 7,0 % | −3 885,1 | 0,3 % | +9 898,4 |
| `honest_all_on` | −3 284,4 / −1 424,7 / +250,3 | 14,4 % | −2 928,4 | 10,4 % | +11 168,9 |
| `honest_all_on_risk_buffer` | −5 257,6 / −3 065,1 / −1 196,4 | 1,5 % | −4 440,7 | 0,3 % | +9 539,7 |
| `honest_all_on_rampup` | −5 265,4 / −3 110,9 / −1 278,7 | 1,2 % | −4 551,4 | 0,0 % | +9 612,3 |

Deterministický referenční bod: P1 poctivý základ (výstavba + 13,36 %) ENPV −644,4 mil. € (BCR 0,899); all-on poctivě ENPV −123,4 mil. € (BCR 0,979), FNPV(C) @ 4 % −2 457,7 mil. €, min DSCR 0,941 (breach, distribuce uzamčena), funding gap 62,124 % (2 457,7 mil. €). Procenta funding gap jsou omezena na 0–100; `P(DSCR >= 1,2)` je ve všech poctivých scénářích malá (< 11 %).

**W5 bankability addendum:** P1 All-on honest break-even thresholds for `Min-DSCR >= 1.20` are 21.56 % grant in the separate `debt_reducing_grant` mode, 33.78 Mio. €/a HGÜ lease and 17.14 % Take-or-Pay uplift; the W1 `contract_base` grant share alone leaves DSCR unchanged at 0.941. Baulos 0 needs 75.33 % grant (`debt_reducing_grant`), 78.17 Mio. €/a lease or 147.94 % Take-or-Pay uplift for the 1.20 threshold, so it remains a grant/pilot corridor without a T2 bond case. MC W5 scenarios yield `P(DSCR >= 1.2)` of 70.3 % (`w5_grant_reduces_debt`), 44.8 % (`w5_hvdc_lease_path`, 40 Mio. €/a) and 32.0 % (`w5_take_or_pay_floor`, +20 %). Details in docs/05 section 5.2a and `data/uncertainty_summary.json#w5_sensitivity`.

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
- **Riziko výstavby, rebound a povolení:** poctivý režim kalkulačky vykazuje rebound (10 %), odpočty stupně 9 (13,36 %) a 3,5 roku výstavby odděleně i kombinovaně (kombinovaně −644,4 mil. €); dynamické navýšení nákladů a zpoždění povolení zůstávají otevřeným úkolem, 25 % buffer není důkaz.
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
| Hlavní omezení | Exogenní vstupy přesunu (žádný model poptávky); DC-OPF snapshot místo 8760 h; parametry TSB Cargo částečně neověřené | Vysoké tunelové CAPEX, dlouhá příprava, žádné intermodální kontejnery | Velmi dlouhá výstavba, nákladová rizika (optimism bias), bez energetické synergie | Nezahrnuje sektorové propojení ani družstevní alokaci rizika | Žádné modelování backpressure, kapacit terminálů ani povolování|

**Výzkumná mezera a pozice:****Flyvbjergův realismus a přísnost standardní NKA:** práce přebírá metodickou přísnost rámců BVWP/UBA (oddělení NKI/BCR, výstavba, rebound, nejistota) a otevřeně ukazuje, že izolovaný nákladní koridor klesá v mediánu Monte Carlo do záporu (Flyvbjerg optimism bias; standardní NKA `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Nadzemní koridor a pilotní jádro Baulos 0 vs. tunelové CAPEX:** ve srovnání s Cargo Sous Terrain sdružování podél dálnic eliminuje extrémní tunelové CAPEX, umožňuje kompatibilitu kontejnerů a spustitelné pilotní jádro bez předchozí plné výstavby.**Účetní identita cost_ledger vs. 8760-h unit commitment:** oproti PyPSA-Eur si DC-OPF/PTDF jádro nenárokuje chronologickou 8760-h optimalizaci; přínosem je přesná identita bez dvojího započtení oddělující nákladovou synergii a fyzikální interakci sítě `src_pypsa_eur_hoersch_2018`.**Ostrom governance jako spustitelný kód:** zatímco literatura polycentrické správy popisuje účast převážně kvalitativně, model překládá tranšovou stupnici, transfer reset, čl. 59 SCE-VO a 10% core-cap do deterministicky testovatelných invariantů odolných proti fault injection `src_ostrom_1990_commons`.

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
