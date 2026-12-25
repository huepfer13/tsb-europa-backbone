# TSB Europa-Backbone – Vědecká metodika, nejistota a falzifikovatelnost

> **Stav:** M1 (metodika, Monte Carlo nejistota, zdroje) a M2 (PTDF/LODF/EENS jádro v `js/power_core.mjs`, UMD vrstva `js/power_simulation.js`, sada fixture `tests/power_simulation.test.mjs`, CI audit `coupling-rent-audits`) jsou implementovány. Vlna 2 doplňuje jednoznačný znaménkový nákladový ledger s oddělenými fyzikálními základnami, rozkladem vazební renty (nákladová synergie vs. fyzikální síťová interakce) a double-counting guard včetně fault-injection důkazu. Vlna 3 generuje UMD adaptér deterministicky z ESM jádra a v CI kontroluje drift.

## 1. Taxonomie modelu: co je pozorováno, plánováno a předpokládáno

| Úroveň | Obsah v projektu | Spolehlivost |
|---|---|---|
| **Observed State** | Staveniště/výstrahy dálnic (`src_09`), snímek Energy-Charts (`src_20`, `cbet` vs. `cbpf`, výroba v MW, výměna v GW, záložní režim při 503), HDP/PPP Eurostat (`src_10`), zdroje `src_01`–`src_10` | pozorováno/měřeno; živá API s časovým razítkem, jednotkami a záložním režimem |
| **Engineering Design** | Topologie řetězového pletiva, spolukládání 525 kV, 380kV spojovací vedení, umístění měničů/baterií, FV na traťovém tělese, vrstevnicové trasování | návrhová rozhodnutí, nikoli prognózy |
| **Scenario Heuristics** | míry přesunu, tok kotvové hrany, efekt trychtýře, zpětný tlak, rebound, NUTS-2 pull, presety sítí, parametry nákladů/BCR | transparentní předpoklady (`[Modelový předpoklad]`); žádné tvrzení o rovnováze nebo fyzice sítě |

**Vyjasnění:** Dopravní model (`js/simulation.js`) je **deterministická scénářová a komunikační heuristika** – nikoli Wardropova uživatelská rovnováha, nikoli model front (M/D/c) a nikoli stochastický model poptávky. Model elektrické sítě (`js/power_simulation.js`) je v současném stavu heuristikou vytížení/sektorového propojení; výpočet sítě DC založený na PTDF, kontingenční analýza LODF a EENS/VoLL patří k M2. Diskont 1,8 % v kalkulačce je záměrně nízká reálná časová preference; benchmark EC/CINEA 3 % (ekonomicky), resp. 4 % (finančně) je vykázán jako pásmo citlivosti 1,8–3,0 % (`src_23`, `src_24`).

## 2. Monte Carlo analýza nejistoty (M1)

`scripts/run_uncertainty.py` (standardní knihovna Pythonu) čte `config/model_runs.json` a `data/cost_model.json`, provádí **N = 10 000** vzorků s pevným seedem `20261225` (Latin Hypercube + Gaussova kopula, Choleskyho korelované pořadí) a zapisuje `data/uncertainty_summary.json`.

**Rozdělení a korelace (výběr):** CAPEX/km trojúhelníkové (18; 22,5; 35) mil. €; míra přesunu Beta(14,8; 6,4) omezená na 20–85 % (střed ≈ 0,70, P05/P95 ≈ 52,7/84,7 %); cena CO₂ trojúhelníkové (150; 300; 400) €/t; diskontní sazba rovnoměrné 1,8–3,0 %; cena trasy trojúhelníkové (20; 26; 35) ct/km; sazba OPEX trojúhelníkové (1,6; 2,2; 3,0) %; faktory multi-utility pro spolufinancování HVDC (0,5–1,5), FV (0,8–1,2) a dark fiber (0,625–1,75). Korelace mimo jiné CAPEX↔OPEX (+0,35), CAPEX↔faktor HVDC (+0,25), přesun↔cena trasy (−0,35), cena CO₂↔cena trasy (+0,20).

**Deterministická kontrola reprodukce (splněno):** základní CAPEX 3 675,0 mil. €, návratnost 54,6 let, TCO 8 526,0 mil. €, BCR +360,6 mil. €; všechny tři možnosti multi-utility: čistý CAPEX 3 375,0 mil. €, návratnost 33,8 let, TCO 6 273,0 mil. €, BCR +901,6 mil. €; všechny tři možnosti + 25 % rizikový buffer: čistý CAPEX 4 218,75 mil. €, návratnost 51,9 let, TCO 8 230,5 mil. €, **BCR −619,8 mil. €**.

### Výsledky (současná hodnota BCR 60 let, mil. €; P10 / P50 / P90)

| Scénář | P10 | P50 | P90 | P(BCR > 0) | Návratnost P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Základ (bez multi-utility, bez bufferu) | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 66,6 let | 9 456,3 |
| pouze výnosy z FV | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 50,0 let | 8 409,3 |
| pouze spolufinancování HVDC | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 55,5 let | 8 760,3 |
| pouze pronájem dark fiber | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 60,0 let | 9 096,3 |
| všechny tři možnosti multi-utility | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 39,6 let | 7 142,0 |
| základ + 25 % rizikový buffer | −5 201,0 | −2 711,4 | −578,1 | 5,0 % | 125,0 let | 11 711,4 |
| **všechny tři možnosti + 25 % rizikový buffer** | **−4 626,3** | **−2 209,0** | **−76,9** | **8,9 %** | **63,7 let** | **9 327,4** |

*Poznámka:* Deterministický bodový vstup (70 % přesunu, 22,5 mil. €/km, 300 €/t, 1,8 %) leží na horním okraji rozdělení; proto jsou hodnoty P50 pesimističtější než bodová hodnota. To je záměr: bodové hodnoty nejsou očekávanou hodnotou.

### Break-even prahové hodnoty (ostatní parametry na základně)

| Prahová hodnota | Základ | všechny tři možnosti | všechny tři + 25 % buffer |
|---|---:|---:|---:|
| max. CAPEX/km pro BCR = 0 | 23,83 mil. € | 25,83 mil. € | 20,67 mil. € |
| min. míra přesunu pro BCR = 0 | 66,39 % | 60,97 % | 76,21 % |
| min. cena CO₂ pro BCR = 0 | 275,91 €/t | 239,78 €/t | 341,40 €/t |
| max. diskontní sazba pro BCR = 0 | 2,19 % | 2,81 % | 1,18 % |
| min. cena trasy pro návratnost ≤ 60 let | 24,95 ct/km | 18,35 ct/km | 24,08 ct/km |

**Hnací faktory (Spearmanova pořadová korelace s BCR, základ):** CAPEX/km −0,66; míra přesunu +0,52; cena CO₂ +0,45; sazba OPEX −0,41. Ve scénáři s bufferem dominují CAPEX/km (−0,73), přesun (+0,47) a OPEX (−0,44).

**Monte Carlo zařazení (M1, N = 10 000, seed 20261225):** Bodová hodnota +360,6 mil. € (BCR 1,054) leží na horním okraji vlastního rozdělení. Základ: NKI p10 −3 278, p50 −1 126, p90 +828 mil. €; P(NKI > 0) = 23,4 %; medián návratnosti 66,6 leta (> 60 let životnosti); medián CAPEX 24,69 mil. €/km. S 25 % rizikovým bufferem: P(NKI > 0) = 5,0 %; všechny multi-utility opce: 34,7 % (s bufferem 8,9 %). Jako izolovaný nákladní projekt je NKI ve většině modelových světů záporný; ekonomická životaschopnost zásadně závisí na sektorovém propojení (energetický fond/HVDC), sdružování a postupném pilotním startu (stavební úsek 0).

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
- **Riziko doby výstavby a povolení:** Kalkulačka nemodeluje zpoždění výstavby ani dodatečné financování; 25 % buffer je řádová velikost, nikoli důkaz.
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
