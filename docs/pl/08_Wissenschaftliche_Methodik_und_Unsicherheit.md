# TSB Europa-Backbone – Metodyka naukowa, niepewność i falsyfikowalność

> **Status:** M1 (metodyka, niepewność Monte Carlo, źródła) oraz M2 (rdzeń PTDF/LODF/EENS w `js/power_core.mjs`, warstwa UMD `js/power_simulation.js`, zestaw fixture `tests/power_simulation.test.mjs`, audyt CI `coupling-rent-audits`) są wdrożone. Fala 2 dodaje jednoznaczny znakowany ledger kosztowy z rozłącznymi podstawami fizycznymi, rozkładem renty sprzężenia (synergia kosztowa vs. fizyczna interakcja sieci) oraz strażnik anty-double-counting z dowodem fault-injection. Fala 3 generuje adapter UMD deterministycznie z rdzenia ESM i sprawdza dryf w CI.

## 1. Taksonomia modelu: co jest obserwowane, planowane i założone

| Poziom | Treść w projekcie | Wiarygodność |
|---|---|---|
| **Observed State** | Budowy/ostrzeżenia autostrad (`src_09`), migawka Energy-Charts (`src_20`, `cbet` vs. `cbpf`, generacja w MW, wymiana w GW, tryb awaryjny przy 503), PKB/PPS Eurostat (`src_10`), źródła `src_01`–`src_10` | obserwowane/zmierzone; API na żywo ze znacznikiem czasu, jednostkami i trybem awaryjnym |
| **Engineering Design** | Topologia kolczugi, wspólne układanie 525 kV, linie sprzęgające 380 kV, lokalizacje konwerterów/baterii, PV na torowisku, trasowanie konturowe | decyzje projektowe, nie prognozy |
| **Scenario Heuristics** | wskaźniki przeniesienia, przepływ krawędzi kotwicznej, efekt lejka, przeciwciśnienie, rebound, NUTS-2 pull, presety sieci, parametry kosztów/BCR | przejrzyste założenia (`[Założenie modelowe]`); brak twierdzeń o równowadze lub fizyce sieci |

**Wyjaśnienie:** Model transportowy (`js/simulation.js`) jest **deterministyczną heurystyką scenariuszową i komunikacyjną** – nie jest równowagą użytkownika Wardropa, modelem kolejek (M/D/c) ani stochastycznym modelem popytu. Model sieci elektroenergetycznej (`js/power_simulation.js`) jest w obecnym stanie heurystyką obciążenia/sprzężenia sektorowego; obliczenia sieci DC oparte na PTDF, analiza kontyngencji LODF oraz EENS/VoLL należą do M2. Dyskonto 1,8 % w kalkulatorze to celowo niska realna preferencja czasowa; benchmark EC/CINEA 3 % (ekonomicznie) względnie 4 % (finansowo) jest wykazywany jako pasmo wrażliwości 1,8–3,0 % (`src_23`, `src_24`).

## 2. Analiza niepewności Monte Carlo (M1)

`scripts/run_uncertainty.py` (standardowa biblioteka Pythona) czyta `config/model_runs.json` i `data/cost_model.json`, losuje **N = 10 000** próbek ze stałym seedem `20261225` (Latin Hypercube + kopuła Gaussa, rangi skorelowane Cholesky'ego) i zapisuje `data/uncertainty_summary.json`.

**Rozkłady i korelacje (wybór):** CAPEX/km trójkątny (18; 22,5; 35) mln €; wskaźnik przeniesienia Beta(14,8; 6,4) ograniczony do 20–85 % (średnia ≈ 0,70, P05/P95 ≈ 52,7/84,7 %); cena CO₂ trójkątna (150; 300; 400) €/t; stopa dyskontowa jednostajna 1,8–3,0 %; cena trasy trójkątna (20; 26; 35) ct/km; stopa OPEX trójkątna (1,6; 2,2; 3,0) %; czynniki multi-utility dla współfinansowania HVDC (0,5–1,5), PV (0,8–1,2) i dark fiber (0,625–1,75). Korelacje m.in. CAPEX↔OPEX (+0,35), CAPEX↔czynnik HVDC (+0,25), przeniesienie↔cena trasy (−0,35), cena CO₂↔cena trasy (+0,20).

**Deterministyczna kontrola odtwarzalności (zaliczona):** bazowy CAPEX 3 675,0 mln €, zwrot 54,6 lat, TCO 8 526,0 mln €, BCR +360,6 mln €; wszystkie trzy opcje multi-utility: CAPEX netto 3 375,0 mln €, zwrot 33,8 lat, TCO 6 273,0 mln €, BCR +901,6 mln €; wszystkie trzy opcje + 25 % bufor ryzyka: CAPEX netto 4 218,75 mln €, zwrot 51,9 lat, TCO 8 230,5 mln €, **BCR −619,8 mln €**.

### Wyniki (wartość bieżąca BCR 60 lat, mln €; P10 / P50 / P90)

| Scenariusz | P10 | P50 | P90 | P(BCR > 0) | Zwrot P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Baza (bez multi-utility, bez bufora) | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 66,6 lat | 9 456,3 |
| tylko przychody z PV | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 50,0 lat | 8 409,3 |
| tylko współfinansowanie HVDC | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 55,5 lat | 8 760,3 |
| tylko dzierżawa dark fiber | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 60,0 lat | 9 096,3 |
| wszystkie trzy opcje multi-utility | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 39,6 lat | 7 142,0 |
| baza + 25 % bufor ryzyka | −5 201,0 | −2 711,4 | −578,1 | 5,0 % | 125,0 lat | 11 711,4 |
| **wszystkie trzy opcje + 25 % bufor ryzyka** | **−4 626,3** | **−2 209,0** | **−76,9** | **8,9 %** | **63,7 lat** | **9 327,4** |

*Uwaga:* Deterministyczne wejście punktowe (70 % przeniesienia, 22,5 mln €/km, 300 €/t, 1,8 %) leży na górnej krawędzi rozkładu; dlatego wartości P50 są bardziej pesymistyczne niż wartość punktowa. Jest to zamierzone: wartości punktowe nie są wartością oczekiwaną.

### Progi break-even (pozostałe parametry na bazie)

| Próg | Baza | wszystkie trzy opcje | wszystkie trzy + 25 % bufor |
|---|---:|---:|---:|
| maks. CAPEX/km dla BCR = 0 | 23,83 mln € | 25,83 mln € | 20,67 mln € |
| min. wskaźnik przeniesienia dla BCR = 0 | 66,39 % | 60,97 % | 76,21 % |
| min. cena CO₂ dla BCR = 0 | 275,91 €/t | 239,78 €/t | 341,40 €/t |
| maks. stopa dyskontowa dla BCR = 0 | 2,19 % | 2,81 % | 1,18 % |
| min. cena trasy dla zwrotu ≤ 60 lat | 24,95 ct/km | 18,35 ct/km | 24,08 ct/km |

**Czynniki napędzające (korelacja rang Spearmana z BCR, baza):** CAPEX/km −0,66; wskaźnik przeniesienia +0,52; cena CO₂ +0,45; stopa OPEX −0,41. W scenariuszu z buforem dominują CAPEX/km (−0,73), przeniesienie (+0,47) i OPEX (−0,44).

**Klasyfikacja Monte Carlo (M1, N = 10 000, seed 20261225):** Wartość punktowa +360,6 mln € (BCR 1,054) leży na górnej krawędzi własnego rozkładu. Baza: NKI p10 −3 278, p50 −1 126, p90 +828 mln €; P(NKI > 0) = 23,4 %; mediana zwrotu 66,6 lat (> 60 lat żywotności); mediana CAPEX 24,69 mln €/km. Z 25 % buforem ryzyka: P(NKI > 0) = 5,0 %; wszystkie opcje multi-utility: 34,7 % (z buforem 8,9 %). Jako izolowany projekt towarowy NKI jest ujemny w większości światów modelowych; rentowność zależy centralnie od sprzężenia sektorowego (fundusz energii/HVDC), wiązania i etapowego startu pilotażu (odcinek 0).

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
- **Ryzyko czasu budowy i pozwoleń:** Kalkulator nie modeluje opóźnień budowy ani dodatkowego finansowania; 25 % bufor to rząd wielkości, a nie dowód.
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
