# TSB Europa-Backbone – Metodyka naukowa, niepewność i falsyfikowalność

> **Status:** M1 (metodyka, niepewność Monte Carlo, źródła) oraz M2 (rdzeń PTDF/LODF/EENS w `js/power_core.mjs`, warstwa UMD `js/power_simulation.js`, zestaw fixture `tests/power_simulation.test.mjs`, audyt CI `coupling-rent-audits`) są wdrożone. Fala 2 dodaje jednoznaczny znakowany ledger kosztowy z rozłącznymi podstawami fizycznymi, rozkładem renty sprzężenia (synergia kosztowa vs. fizyczna interakcja sieci) oraz strażnik anty-double-counting z dowodem fault-injection. Fala 3 generuje adapter UMD deterministycznie z rdzenia ESM i sprawdza dryf w CI.

## 1. Taksonomia modelu: co jest obserwowane, planowane i założone

| Poziom | Treść w projekcie | Wiarygodność |
|---|---|---|
| **Observed State** | Budowy/ostrzeżenia autostrad (`src_09`), migawka Energy-Charts (`src_20`, `cbet` vs. `cbpf`, generacja w MW, wymiana w GW, tryb awaryjny przy 503), PKB/PPS Eurostat (`src_10`), źródła `src_01`–`src_10` | obserwowane/zmierzone; API na żywo ze znacznikiem czasu, jednostkami i trybem awaryjnym |
| **Engineering Design** | Topologia kolczugi, wspólne układanie 525 kV, linie sprzęgające 380 kV, lokalizacje konwerterów/baterii, PV na torowisku, trasowanie konturowe | decyzje projektowe, nie prognozy |
| **Scenario Heuristics** | wskaźniki przeniesienia, przepływ krawędzi kotwicznej, efekt lejka, przeciwciśnienie, rebound, NUTS-2 pull, presety sieci, parametry kosztów/BCR | przejrzyste założenia (`[Założenie modelowe]`); brak twierdzeń o równowadze lub fizyce sieci |

**Wyjaśnienie:** Model transportowy (`js/simulation.js`) jest **deterministyczną heurystyką scenariuszową i komunikacyjną** – nie jest równowagą użytkownika Wardropa, modelem kolejek (M/D/c) ani stochastycznym modelem popytu. Model sieci elektroenergetycznej (`js/power_simulation.js`) jest w obecnym stanie heurystyką obciążenia/sprzężenia sektorowego; obliczenia sieci DC oparte na PTDF, analiza kontyngencji LODF oraz EENS/VoLL należą do M2. Dyskonto 1,8 % w kalkulatorze to celowo niska realna preferencja czasowa; benchmark EC/CINEA 3 % (ekonomicznie) względnie 4 % (finansowo) jest wykazywany jako pasmo wrażliwości 1,8–3,0 % (`src_23`, `src_24`).

**Ramowanie M7:** `reliefRules` (`data/highways.json`) i `tsbShiftPct` to **egzogeniczne założenia przeniesienia (wejścia scenariusza)**, a nie endogeniczny model popytu, wyboru trasy czy elastyczności; dla tych założeń model deterministycznie sprawdza routing, łączenie, fizyczną przepustowość krawędzi (5 760 ekw. ciężarówki/den na podwójny tor), wąskie gardła i przeciwciśnienie. Ramowanie scenariuszowe nawiązuje do literatury elastyczności (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`).

**Jednostka NUTS pull & no_data:** 279 regionów NUTS-2, z czego 226 z wartością PKB/PPS; 53 bez `gdp_pps` (UK 41, CH 7, PT 3, NL 2) są jawnie `no_data`/`unclassified`, nie są po cichu ustawiane na `g = 100` i są wyłączone ze statystyki klasyfikacji (baza n = 226). Delta jest podawana wyłącznie w **punktach indeksowych PPS (efekt poziomu)**, nie jako stopa wzrostu. Twardy próg 250 km zastąpiono gładką kosinusową rampą 200–300 km; dowody w `tests/simulation.test.mjs`.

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

## 3. Specyfikacja M2: sieć PTDF-DC, N-1, EENS/VoLL i renta sprzężenia

### 3.1 Rdzeń PTDF w `js/power_simulation.js`

- **Węzły/iniekcje:** 23 strefy sieci; iniekcja netto `P_inj,i` z wiatru/PV, generacji konwencjonalnej/obciążenia, aktywnego salda transferu HVDC i sprzężenia sektorowego TSB (trakcja, suwnice, ładowarki MCS minus PV torowiska i baterie). Węzeł odniesienia (slack) jest redukowany.
- **Sieć AC:** susceptancje `b_e = 1/x_e`; zredukowana macierz Laplace'a `B_red`; inwersja Gauss-Jordan/LU, z pamięcią podręczną; `PTDF ∈ R^{E×(N−1)}`, `f_AC = PTDF · P_inj,red`.
- **HVDC:** bazowe HVDC (SuedLink 4 GW, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE) oraz sprzężone z TSB arterie 525 kV działają jako **sterowalne pary iniekcji/transferu** w węzłach konwerterów, ograniczone `converter_gw`/`hvdc_capacity_gw`; przeciążenie termiczne iteracyjnie dławi transfer → curtailment/redysponowanie.
- **Jednostki/znaki:** wewnętrznie MW (zgodnie z Energy-Charts `public_power`), KPI UI w GW; `cbet`/`cbpf`: import dodatni, eksport ujemny.

### 3.2 N-1, LODF, EENS/VoLL

- **LODF:** przepływy post-contingency po awarii krawędzi AC `k` przez LODF lub ponowne rozwiązanie `B_red^{(-k)}`; wyspy/odnogi ślepe zwracają czystą flagę wyspy/EENS zamiast `NaN`.
- **Contingency screening:** `max_e |f_e^{(c)}|/F_e^max` na awarię; > 100 % → potrzeba redysponowania (MW).
- **EENS:** `EENS = Σ_{s,c} w_s · p_c · ΔP_unserved(s,c) · Δt`; wycena przez VoLL (wyraźne założenie modelowe z pasmem wrażliwości) plus uniknięte koszty redysponowania. Orientacja według TYNDP 2024: przepływ DC, PTDF, N-1, EENS/VoLL, scenariusze klimatyczne/awaryjne Monte Carlo (`src_25`).

### 3.3 Schemat migawki `cbet`/`cbpf` i tryb awaryjny

`power_snapshot` rozdziela `generated_at`, `source`, `api_version`, `status`, `units` (`generation: MW`, `exchange_cbet: GW`, `physical_flow_cbpf: GW`), `sign_convention` (`import_positive_export_negative`), `countries` (`wind_mw`, `solar_mw`, `cbet_net_gw`, `cbpf_net_gw`, `neighbors_cbpf_gw`) i `fallback_reason`. Przy HTTP 503, timeout, odchyleniu schematu lub zamienionych jednostkach: `status: "fallback"`, ustawione `fallback_reason`, **brak live badge**; limity termiczne kalibrowane są głównie na `cbpf`, `cbet` służy jako referencja handlowa (źródła `src_20`, `src_25`).

### 3.4 Cztery kontrfakty i renta sprzężenia

| Bieg | Transport | Sieć elektroenergetyczna | Cel |
|---|---|---|---|
| Baza `W_0` | istniejący/referencja | istniejący/baza NEP | kontrfaktyczny punkt odniesienia |
| `W_TSB` | etap rozbudowy aktywny | bez nowych arterii TSB-HVDC | izolowany efekt transportowy/sektorowy |
| `W_HVDC` | bez przeniesienia na TSB | z korytarzem HVDC | izolowany efekt sieci/redysponowania/EENS |
| `W_joint` | etap rozbudowy aktywny | sprzężone 525 kV HVDC + PV | wspólny bieg systemowy |

`ΔW_TSB = W_TSB − W_0`, `ΔW_HVDC = W_HVDC − W_0`, `ΔW_joint = W_joint − W_0` oraz **`ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`**. `ΔW_syn > 0`: rzeczywista synergia (wspólna trasa, niższe koszty stałe, uniknięte podwójne ingerencje); `ΔW_syn < 0`: kanibalizacja/wzmocnienie wąskiego gardła. Horyzont, stopa dyskontowa (1,8 % vs. 3,0 %) i seed są identyczne we wszystkich czterech biegach.

#### 3.4.1 Jednoznaczny ledger kosztowy i anty-double-counting

Każdy z czterech biegów jest prowadzony jako znakowany ledger wartości bieżącej (`cost_ledger`, mln €); suma wierszy PV `transport_benefit`, `transport_opex`, `tsb_capex`, `grid_redispatch_cost`, `grid_eens_cost`, `pv_energy_value` i `shared_corridor_cost_synergy` odpowiada dokładnie dobrobytowi `W` (tolerancja `< 1e-3` mln €). Renta sprzężenia jest rozkładana jako `ΔW_syn = ΔW_synergia_kosztowa + ΔW_fizyczna_interakcja_sieci + ΔW_transport_CAPEX_reszta`; reszta musi być zerowa. Synergia kosztowa ze wspólnej trasy/korytarza (`shared_corridor_cost_synergy`) powstaje wyłącznie w biegu `joint`, natomiast fizyczna interakcja sieci wynika wyłącznie z interakcji kosztów redysponowania/EENS i wartości energii PV między transportem/sprzężeniem sektorowym a siecią (w biegu referencyjnym bez efektów transportowych/sektorowych renta może być w całości synergią kosztową).

Rozłączne podstawy zapobiegają podwójnemu liczeniu: redysponowanie jest wyceniane tylko na `edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw`; odchylenia wyspowe/bilansowe (`island_imbalance_mw`) nie są dodatkowo wyceniane jako redysponowanie, a EENS wynika wyłącznie z energii nieobsłużonej (`eens_volume_mwh`). Wartość energii PV jest osobnym wierszem (`capacity_mwp × godziny pełnego obciążenia × €/kWh`) i nie jest dodawana do korzyści transportowej; korzyść transportowa (CO₂ + koszty zewnętrzne), OPEX i CAPEX pozostają rozdzielone. Deterministyczny guard (`double_counting_guard`) sprawdza wszystkie tożsamości ledgeru/rozkładu i reguły podstaw; testy fault-injection (`options.ledgerFaultInjection`: `island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) weryfikują wykrywanie naruszeń.

### 3.5 Interfejs modułu i zestaw fixture (`node --test`)

Czysta funkcja `computePowerSimulation({ grid, costModel, trafficState, snapshot, preset, contingencies, options, regime, n1Mode })` bez dostępu do DOM; deterministyczna, niezależna od locale (surowe wartości identyczne pod `de-DE`/`en-US`/`cs-CZ`/`pl-PL`). Fixtures:
1. **Mini-romb (4 węzły, równoległa krawędź `AC_12A/B`):** KCL `|Δ| < 1e-6` GW; liniowość PTDF `f(2P)=2f(P)` i superpozycja; LODF vs. ponowne rozwiązanie `max|Δf| < 1e-4` GW; `isFinite()` dla przepływów i EENS.
2. **Pełna sieć (23 strefy):** presety `wind_north`, `solar_south`, `dunkelflaute`, `fallback`; N-1 na `hvdc_suedlink` + awaria konwertera.
3. **Kontrakt migawki/trybu awaryjnego:** 503/timeout/brakujące pola/zamienione jednostki → `status: "fallback"`, `show_live_badge: false`, `reference_flow_type: "cbpf"`, działająca symulacja.
4. **Nasycenie konwertera:** dopływ > `converter_gw`/`hvdc_capacity_gw` → dławienie, curtailment > 0, bilans energii dokładny.
5. **Kontrfakty:** tożsamość renty sprzężenia `< 1e-3` mln €; monotoniczność przy stopie dyskontowej 1,8 % → 3,0 %.
6. **Ledger kosztowy & fault injection:** tożsamości ledgeru `< 1e-3` mln €, `double_counting_guard.ok === true`, dokładny rozkład renty sprzężenia; fault injection (`island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) musi uruchomić guard.

Jedno źródło prawdy (Fala 3): `js/power_simulation.js` jest deterministycznie generowany z `js/power_core.mjs` (`node scripts/build_power_umd.mjs`); krok CI `node scripts/build_power_umd.mjs --check` przerywa przy dryfie. `map.html` nadal ładuje adapter synchronicznie jako klasyczny `<script>`, bez bundlera ani kroku budowania strony.

### 3.6 MAUP, snapshot i granice modelu (zakres peer-review)

- **MAUP (Modifiable Areal Unit Problem):** Model DC/PTDF/LODF agreguje europejską sieć do **23 stref sieciowych** (`data/power_grid.json`). Bezwzględne przepływy krawędzi, rankingi wąskich gardeł i alokacje zależą od tej strefowej agregacji i klastrowania węzłów i nie przenoszą się na w pełni rozdzieloną sieć przesyłową. **Odpornymi** pozostają tożsamości (KCL, suma ledgeru, tożsamość renty sprzężenia `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, konserwacja poolu/funduszy) oraz **względne różnice reżimów** między czterema kontrfaktami, o ile wszystkie biegi używają tej samej agregacji. Granice stref są założeniami modelowymi; czułość na sub-strefy/węzły pozostaje otwartym kierunkiem badań.
- **Semantyka snapshotu vs. symulacji rocznej:** `power_snapshot` (Energy-Charts `public_power`/`cbet`, `src_20`) to **pojedynczy chwilowy snapshot przepływu obciążenia** (ostatni ważny znacznik czasu na kraj), a nie szereg czasowy 8760 h. Żywa moc PV korzysta z wartości solar snapshotu; EENS jest jawnie przeliczane z `eens_hours` (domyślnie 8760 h), a koszt redysponowania z `redispatchHoursPerYear` (domyślnie 1200 h). Chronologia, rampy, dispatch magazynów, lata pogodowe i rynki śróddzienne nie są odwzorowane; ekstrapolacja roczna jest skalowanym wskaźnikiem, a nie symulacją chronologiczną.
- **Kontrakt fallback `cbet`/`cbpf`:** `cbpf` (fizyczny przepływ graniczny) jest podstawową referencją limitów termicznych, `cbet` (przepływ handlowy) służy jako referencja rynkowa. Przy HTTP 503, timeout, odchyleniu schematu, brakujących polach lub zamienionych jednostkach obowiązuje ściśle: `status = "fallback"`, ustawione `fallback_reason`, `show_live_badge = false`, `reference_flow_type = "cbpf"`, działająca symulacja na wartościach fallback. Wartości fallback są `[Założenie modelowe]`, **nie obserwacją**.
- **Non-claims modelu sieciowego:** Model to bezstratne **obliczenie planistyczne DC/PTDF/LODF**, a nie AC rozpływ obciążeń ani OPF. Jawnie **nie** odwzorowano: mocy biernej, limitów napięcia/mocy biernej, mocy zwarcia, systemów zabezpieczeń, stabilności przejściowej/kątowej, subsekundowej dynamiki częstotliwości i bilansowania, taryf sieciowych/równowag rynkowych, optymalizacji redysponowania ani pełnej sieci TSO. EENS i VoLL to jawne założenia planistyczne z pasmem wrażliwości; bezwzględne wartości `cost_ledger` od nich zależą, natomiast testowane tożsamości i rozkłady obowiązują dokładnie niezależnie od nich.
- **Reprodukcja i provenance:** Dokładne polecenia, środowiska uruchomieniowe, oczekiwane wskaźniki oraz rozdział źródeł i założeń opisuje `REPRODUCIBILITY.md`; `scripts/check_provenance.py` automatycznie sprawdza w CI źródła, markery założeń, rozdział `pilot_only` odcinka 0 i geometrie.

## 4. Falsyfikowalność i ograniczenia

- **Ścieżki Monte Carlo nie są prognozą frequentystyczną:** prawdopodobieństwa są warunkowymi wagami scenariuszowymi przy założeniach; kształty rozkładów i korelacje są ustawialne i ujawnione w `config/model_runs.json`.
- **Ryzyko budowy, rebound i pozwoleń:** tryb uczciwy kalkulatora wykazuje rebound (10 %), odliczenia etapu 9 (13,36 %) i 3,5 roku budowy osobno i łącznie (łącznie −8.426,4 mln €); dynamiczne przekroczenia kosztów i opóźnienia pozwoleń pozostają otwarte, bufor 25 % nie jest dowodem.
- **Kanibalizacja kolei:** Referencja kolejowa pozostaje stała; efekty wypierania, interakcje przepustowości i straty przesiadkowe nie są endogenizowane.
- **Rebound:** Dowody DfT (elastyczność przepustowości ~0,2; 10 % przepustowości → 1–4 % ruchu indukowanego; `src_26`) wspierają pasmo 5–25 %, ale nie zastępują modelu behawioralnego.
- **Model planistyczny zamiast rozpływu obciążeń operatora sieci:** Obliczenie M2 PTDF/LODF używa zaokrąglonych przepustowości i syntetycznych reaktancji (`[Założenie modelowe]`); nie zastępuje operacyjnego obliczenia rozpływu obciążeń ani analizy bezpieczeństwa sieci przesyłowej.
- **Jakość danych:** Energy-Charts może zwrócić 503; cbet/cbpf mogą się różnić; ryzyka monopolu/interfejsów i kwestie governance są jakościowo omówione w dokumencie 03.

## 5. Źródła metodyki (uzupełnienie)

- `src_23`: CINEA Guide on economic appraisal for CEF-T transport projects (analiza inkrementalna, kontrfakty, ENPV/ERR)
- `src_24`: EC CBA Guide / Economic Appraisal Vademecum 2021–2027 (3 % stopa ekonomiczna, 4 % stopa finansowa)
- `src_25`: ENTSO-E TYNDP 2024 CBA Implementation Guidelines & Scenarios Methodology (PTDF, N-1, EENS/VoLL, Monte Carlo)
- `src_26`: DfT (2018), Latest Evidence on Induced Travel Demand (elastyczność przepustowości ~0,2)

Reprodukcja: `python3 scripts/run_uncertainty.py` → `data/uncertainty_summary.json` (seed 20261225, N = 10 000, deterministycznie identyczne przy powtórzeniu).


## 6. Stan badań, pozycjonowanie naukowe & europejska perspektywa TEN-T

**Stan badań i pozycjonowanie naukowe:** projekt leży na styku zautomatyzowanej infrastruktury towarowej, klasycznych dużych projektów kolejowych, standaryzowanej analizy kosztów i korzyści oraz modelowania systemów energetycznych open source. Macierz sytuuje nasze podejście wobec czterech klas odniesienia `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_04`, `src_08`.

| Wymiar | TSB Europa-Backbone | Cargo Sous Terrain (CST) | NBS Drezno–Praga | BVWP 2030 / UBA MK 4.0 | PyPSA-Eur |
|---|---|---|---|---|---|
| Typ systemu i fokus | Nadziemny zautomatyzowany korytarz towarowy i HGÜ wzdłuż autostrad z Baulos 0 | W pełni zautomatyzowany podziemny system tunelowy dla drobnicy paletowej | Konwencjonalna nowa linia kolejowa z tunelem pod Rudawami | Normatywne ramy NKA dla dróg federalnych (NKI, NKV/BCR) | Międzysektorowy model optymalizacji europejskiej energetyki|
| Trasowanie i powierzchnia | Nadziemne, łączenie na A3/A6/TEN-T, budowa przed czołem, mała powierzchnia | W pełni podziemne, wysoki udział tuneli, nad ziemią tylko huby | Długi tunel bazowy, ingerencje przy portalach, długie planowanie/budowa | Brak własnej trasy; porównuje ingerencje, czas budowy i zajętość terenu | Model sieci węzły-krawędzie na bazie ENTSO-E/OSM|
| Korzyści towarowe vs pasażerskie | Wyłącznie towarowe (kontenery/BDF), brak ruchu pasażerskiego | Wyłącznie towarowe (palety/skrzynie, bez kontenerów morskich 40 stóp) | Ruch mieszany: pasażerski i towarowy (kluczowa granica TCO) | Ocenia pasażerski i towarowy wspólnymi modułami | Brak fizycznego routingu transportowego i logistycznego|
| Sprzężenie sektorowe i energia | Wyraźnie zintegrowane: HGÜ, PV na torowisku, cost_ledger rozdziela synergię i interakcję sieci | Drugorzędne (lokalna energia/ciepło), brak ponadregionalnego HGÜ | Brak sprzężonej funkcji HGÜ; standardowe zasilanie kolei | Koszty klimatyczne (CO₂), brak sprzężonej oceny przeciążeń sieci | Główna siła: sprzężenie sektorowe 8760 h (prąd, ciepło, H₂, magazyny)|
| Metodyka ekonomiczna | NKI/BCR oddzielnie, 1,8 %/3,0 %, MC N=10 000, odliczenia budowy/rebound, zdyskontowane TCO | Prywatny business case (CAPEX/OPEX, taryfa), brak otwartej NKA | Standardowa BVWP-NKA (NKV > 1,0), wysoka wrażliwość na budowę/tunele | Złoty standard niemieckiej NKA (dyskonto 1,7 %, koszty zewnętrzne) | Minimalizacja kosztów systemowych (CAPEX+OPEX, ceny cienia), brak NKA transportowej|
| Finansowanie i governance | SCE: dwustopniowy pool, transze T0/T1/T2, wykonywalne guards anty-przejęcie | Prywatna AG (UGüTG), klasyczny udział kapitałowy | Finansowanie budżetowe/UE CEF przez państwo/DB/Czechy | Brak architektury finansowej i własnościowej | Brak warstwy finansowej, transzowej i governance|
| Klasa modelu i powtarzalność | 100 % open source, node:test, fault injection, REPRODUCIBILITY.md, 7 języków | Proprietarne ekspertyzy/studia wykonalności, brak otwartego kodu | Publiczne oceny, ale nie do odtworzenia jako wykonywalne repo | Publiczne podręczniki metodyczne, proprietarne modele transportowe | Standard open science: otwarty kod Python i dane|
| Główne ograniczenie | Egzogeniczne założenia przeniesienia (brak modelu popytu); snapshot DC-PTDF zamiast 8760 h; parametry TSB Cargo częściowo niezweryfikowane | Wysokie CAPEX tuneli, długi czas przygotowania, brak kontenerów intermodalnych | Bardzo długa budowa, ryzyka kosztów (optimism bias), brak synergii energetycznej | Nie obejmuje sprzężenia sektorowego ani spółdzielczej alokacji ryzyka | Brak modelowania przeciwciśnienia, terminali i pozwoleń|

**Luka badawcza i pozycja:****Realizm Flyvbjerga i rygor standardowej NKA:** praca przejmuje rygor ram BVWP/UBA (rozdział NKI/BCR, czas budowy, rebound, niepewność) i otwarcie pokazuje, że izolowany korytarz towarowy w medianie Monte Carlo jest ujemny (Flyvbjerg optimism bias; standardowa NKA `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Nadziemny korytarz i pilot Baulos 0 vs CAPEX tuneli:** w porównaniu z Cargo Sous Terrain łączenie wzdłuż autostrad eliminuje ekstremalne CAPEX tunelowe, umożliwia kompatybilność kontenerów i startowalny pilot bez wcześniejszej pełnej budowy.**Tożsamość księgowa cost_ledger vs 8760-h unit commitment:** wobec PyPSA-Eur rdzeń DC-PTDF/PTDF nie rości sobie pretensji do chronologicznej optymalizacji 8760 h; wkładem jest dokładna tożsamość bez podwójnego liczenia oddzielająca synergię kosztową od fizycznej interakcji sieci `src_pypsa_eur_hoersch_2018`.**Governance Ostrom jako wykonywalny kod:** literatura governance policentrycznego opisuje udział głównie jakościowo, a model przekłada drabinę transz, transfer reset, art. 59 SCE-VO i 10 % core-cap na deterministycznie testowalne niezmienniki odporne na fault injection `src_ostrom_1990_commons`.

**Pozycjonowanie w europejskim krajobrazie infrastrukturalnym TEN-T (stan 2026):** europejski szkielet towarowy i HGÜ nie może być planowany przeciwko już realizowanym dużym projektom, lecz musi ściśle **komplementarnie** wpisywać się w zrewidowaną architekturę TEN-T (rozporządzenie (UE) 2024/1679). Przegląd oddziela korytarze, do których się jedynie podłączamy, od luk strukturalnych, w których nadziemny, niezależny od szerokości toru system TSB+HGÜ daje realną przewagę systemową `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

| Duży projekt / korytarz | Stan projektu (koniec 2026) | Znaczenie strategiczne dla TSB Europa-Backbone |
|---|---|---|
| Canal Seine-Nord Europe (Francja) | Aktywna budowa (śluzowania Montmacq/Oisy-le-Verger, most nad Sommą zlecony); uruchomienie 2033–2034 | Brak równoległej budowy, lecz interfejs: Europa Zachodnia wzmacnia drogę wodną Paryż–porty Morza Północnego; TSB uzupełnia wewnątrz Europy Środkowej jako szybkie, odporne na suszę połączenie poprzeczne.|
| Rail Baltica (Bałtyk–Polska) | Ponad 40 % (~270 km) głównej trasy etapu 1 w budowie/przygotowaniu do przetargu; realistyczny cel eksploatacji we wrześniu 2026 przesunięty do ram budżetowych UE 2028–2034 (formalny termin UE 2030) | Węzeł przyłączeniowy i referencja kosztowa: dowodzi ryzyka czasu i kosztów klasycznych nowych linii (optimism bias wg Flyvbjerga). TSB nie buduje równolegle, lecz podłącza się przez polskie węzły (np. Warszawa/Kraków) do sieci normalnotorowej.|
| Lizbona–Madryt i włoski but | Fokus na krajowe luki szybkiej kolei, ruchu mieszanego i szerokości toru | Mały dodatkowy zysk dla etapów rdzeniowych: drugorzędny dla bawarsko-środkowoeuropejskiej osi wąskiego gardła; we Włoszech istotne pozostaje głównie przekroczenie Alp do portów północnego Adriatyku (Triest/Koper).|
| Ren–Dunaj i Morze Bałtyckie–Czarne–Egejskie (Rumunia, Mołdawia, Ukraina/Odessa) | Od rewizji TEN-T oficjalnie podłączone przez Lwów–Odessa i Bukareszt–Kiszyniów–Odessa; Mołdawia 98 % szeroki tor (1520 mm) i niezelektryfikowana; JASPERS szacuje szkielet 1435 mm dla Ukrainy/Mołdawii na 11,5–15 mld. €; studium Ungheni–Kiszyniów dopiero na początku 2028 | Największa strategiczna dźwignia długoterminowa (perspektywa 2035+): zamyka strukturalne przełomy, na których konwencjonalna kolej i żegluga śródlądowa zawodzą przez dekady (zmiana szerokości toru 1435/1520 mm + niska woda na Dunaju).|

**Reguła komplementarności: wypełniać luki zamiast budować równolegle:** **(1) Krótkoterminowy rdzeń (Baulos 0 Bawaria):** natychmiastowe odciążenie lokalnych wąskich gardeł (Feucht/A6, bayernhafen Norymberga/GVZ) i niezależne od pogody mostowanie górnego Dunaju narażonego na niską wodę i śluzy do Ratyzbony. **(2) Środkowoeuropejski krzyż (etapy 1–5):** łączenie wzdłuż przeciążonych autostrad TEN-T w kierunku Pragi, Wiednia i Budapesztu z podłączeniem do istniejących hubów kolejowych i wodnych – bez redundantnej równoległej budowy do Canal Seine-Nord Europe czy Rail Baltica. **(3) Długoterminowa opcja południowo-wschodnia i czarnomorska (2035+):** Dunaj w kierunku Morza Czarnego opisuje długie obejście przez Żelazne Wrota, cierpi na klimatyczną niską wodę i kończy się w ekologicznie wrażliwej delcie. Późniejsza gałąź południowo-wschodnia przez Ratyzbonę → Wiedeń/Budapeszt → Rumunię (Constanța) albo bezpośredni skrót dunajski przez Mołdawię do Odessy oferuje trzy przewagi strukturalne: **niezależność od szerokości toru** (brak miliardowego wąskiego gardła przestawienia 1435/1520 mm, bo TSB nie używa konwencjonalnego koła i szyny), **odporność pogodową i klimatyczną** (całoroczna planowana przepustowość kontenerów niezależna od poziomów wody i śluz) oraz **zsynchronizowane sprzężenie energetyczne** (współłożone HGÜ wzmacnia istniejącą od 2022 synchronizację sieci Ukrainy i Mołdawii z ENTSO-E) `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

**Metodyczne oddzielenie od business case:** Połączenie południowo-wschodnie/czarnomorskie (Rumunia, Mołdawia, Odessa) **świadomie nie jest częścią krótkoterminowego business case Baulos 0** i nie wchodzi do deterministycznych wskaźników NKI/BCR ani Monte Carlo rdzenia pilotażowego. Służy wyłącznie jako udokumentowana **strategiczna opcja rozbudowy** w ramach europejskiej perspektywy TEN-T i odbudowy, dla której Baulos 0 dostarcza sprawdzony technicznie i spółdzielczo zestaw narzędzi.

### Quellen der Standardliteratur und Projektstände

`src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`. Reproduktion: `python3 scripts/run_uncertainty.py` und `node --test tests/simulation.test.mjs`.
