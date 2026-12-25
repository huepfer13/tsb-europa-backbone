# TSB Europa-Backbone – Szczegółowe planowanie i model kosztów

> **Cel:** Przejrzyste szczegółowe planowanie trzech korytarzy kluczowych P1, P2 i P3 z porównaniem wariantów (A: wiązanie z autostradą, B: hybrydowe skrócenie przez góry średnie, C: referencja konwencjonalna) oraz odtwarzalny szacunek CAPEX, OPEX, TCO i BCR na podstawie publicznych danych referencyjnych (stan 2026). Każda liczba jest powiązana przez `data/sources.json` ze źródłem lub wyraźnie oznaczona jako **[Założenie modelowe]**.

## 1. Empiryczna i publiczna baza referencyjna

| Referencja | Wartość | Source-ID | Znaczenie dla projektu |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | 150 km/h w ruchu regularnym, rekord 181 km/h (Chengdu 2024), nachylenie 10 %, minimalny promień 45 m, 180 kontenerów/h i kierunek w takcie 20 s, 3,3 vs. 4,2 kWh/km, utrzymanie 0,27 vs. 0,87 €/km | `src_01` | Wykonalność techniczna wariantów hybrydowych B bez tunelu bazowego; przewaga OPEX |
| TSB Norymberga (miasto Norymberga) | Bauernfeindstraße–Klinikum Süd: 71,1 mln € wariant wydarzenia lub 63,8 mln € regularna eksploatacja vs. 68,1 mln € tramwaj, LOI 2024, **odrzucone w kwietniu 2026 z powodu niskiej korzyści** | `src_02` | Dowodzi: TSB jako miejski system wyspowy ponosi porażkę – teza główna „intermodalny dalekobieżny szkielet towarowy” |
| TSB Spandau (senacka administracja Berlina, wgląd w akta luty/październik 2026) | 592,1–888,1 mln € szacunek kosztów w gęstej zabudowie, brak neutralnego studium wykonalności | `src_03` | Krytyczny biegun: ryzyko kosztów w gęstej zabudowie, 46–68 mln €/km (592,1–888,1 mln € na ~13 km; 19 mln €/km odrzucone) |
| KDP Drezno–Praga (raport rządu federalnego 12.05.2026; DIE GÜTERBAHNEN 21.05.2026) | 5,6 mld € baza, 8,0 mld € ryzykowna prognoza maksymalna; około 30 km tunel bazowy w Rudawach; początek budowy grudzień 2032, uruchomienie tunelu grudzień 2044 | `src_04`, `src_04b` | Referencja kolejowa dla P1 C: wysoki CAPEX, ~12 lat budowy |
| Magistrala Frankonia–Saksonia (IHK Oberfranken Bayreuth 07/2025; stan marzec 2026) | Ponowna ocena BMDV kwiecień 2025: wskaźnik korzyści do kosztów 1,06; realizacja z zastrzeżeniem budżetowym; brak spójnego zlecenia planistycznego; KDP Wendlingen–Ulm ~67 mln €/km (nieudokumentowane przez src_05; URL IHK bez dostępnej treści artykułu) | `src_05` | Strukturalna luka kolejowa Norymberga–Drezno–Praga |
| Autobahn GmbH FRP 2025–2029 (s. 13) | Około **60 %** całkowitego zapotrzebowania przypada na samo utrzymanie; potrzeby utrzymaniowe rosną wobec FRP 2021–2025 o **+69 %** | `src_06` | Zaległości remontowe i presja OPEX dróg; +69 % to wzrost, a nie całkowity udział |
| Myto ciężarowe Niemcy 2026 (BFStrMG załącznik 1, Toll Collect) | 34,8 ct/km (5 osi, Euro 6, klasa CO₂ 1): 15,5 infrastruktura, 15,8 CO₂, 2,3 powietrze, 1,2 hałas; 34 800 €/rok przy 100 000 km; e-ciężarówki zwolnione do 30.06.2031 | `src_07` | Gotowość do zapłaty i miara konkurencyjności dla ceny trasy TSB |
| Koszty klimatyczne UBA | 300 €₂₀₂₄/t ekw. CO₂ (MK 3.2, konserwatywnie); MK 4.0 (11.12.2026): 345 €₂₀₂₅/t lub 880 €/t przy 0 % PRTP jako wrażliwość | `src_08` | Ocena BCR oszczędności CO₂; wrażliwość 150–400 €/t |
| Autobahn Open Data API | `verkehr.autobahn.de` (Roadworks/Warnings, bez klucza) | `src_09` | Migawka na żywo i tłumienie przepustowości |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20 mln), PKB/PPS w % UE-27 | `src_10` | Model dobrobytu i pull |

**Granica Cargo (H2):** 10 % nachylenia, promień 45 m, 3,3/4,2 kWh/km i 0,27/0,87 €/km to wartości referencyjne TSB pasażerskiego/tramwaju; dla TSB Cargo (150 km/h, 180 kontenerów/h, udokumentowane do ~50 km) przeniesienie na korytarze 150 km jest otwartym zadaniem walidacji technicznej. – **Status zatwierdzenia (listopad 2025):** Ogólne zezwolenie na eksploatację wg § 5 AMbG (EBA, 19.11.2025) istnieje; zatwierdzenie konkretnej trasy (EIA, § 9 FStrG) i przeniesienie parametrów cargo na długie korytarze pozostają w ścieżce zatwierdzeń. **Parametry cargo i governance:** Wyniesienie w naziemnej eksploatacji towarowej zmniejsza konflikty z ruchem drogowym, ale nie zastępuje zatwierdzenia trasy ani dowodu parametrów ciężkich/cargo w pracy ciągłej; rozszerzenie typu/cargo leży w interesie producenta, ale nie może być mieszane z governance spółdzielni.

## 2. Porównanie wariantów P1, P2 i P3

Wszystkie warianty są zapisane w `data/route_variants.json` ze współrzędnymi, zakresem CAPEX, czasem budowy, stanem planowania i ID źródeł oraz można je włączyć na mapie jako warstwę „Warianty tras A/B/C”.

### P1: Drezno – Praga

| Wariant | Długość | maks. nachylenie | Promień | Tunel | CAPEX bazowy (zakres) | Czas budowy | Ocena prawno-planistyczna |
|---|---|---|---|---|---|---|---|
| **A · Wiązanie z autostradą A17/D8** | 150 km | 4,0 % | 250 m | 0 km | 3 675 mln € (3 240–4 110) | 3,5 roku | Wiązanie, najniższe ryzyko ingerencji, koordynacja DE/CZ |
| **B · Bezpośrednie przekroczenie Rudaw** | 132 km | 9,8 % | 45 m | 0 km | 4 013 mln € (3 540–4 485) | 4,5 roku | Nowa trasa, EIA/ochrona przyrody, wykorzystuje nachylenie 10 % |
| **C · KDP tunel bazowy w Rudawach** | 131 km | 2,5 % | 3 000 m | około 30 km | 6 800 mln € (5 600–8 000) | 12 lat | Referencja kolejowa, start budowy od 2032, stan planowania otwarty |

Warianty TSB A/B kosztują wraz z dwoma dużymi węzłami (baza 150 mln €/węzeł, `src_11`, `[Założenie modelowe]`) i 22,5 mln €/km (`src_12`, `[Założenie modelowe]`, zakres 20–25 mln €/km) około 3,7–4,0 mld € – wyraźnie mniej niż referencja kolejowa C (5,6–8,0 mld €), ale z innymi profilami ryzyka. Z 25 % buforem ryzyka (`src_13`, `[Założenie modelowe]`) P1 A wynosi 4 593,75 mln €.

### P2: Norymberga (Feucht/GVZ) – Plzeň – Praga

| Wariant | Długość | maks. nachylenie | CAPEX bazowy (zakres) | Czas budowy | Ocena |
|---|---|---|---|---|---|
| **A · Wiązanie A6/D5** | 282 km | 4,5 % | 6 795 mln € (6 000–7 590) | 5,0 lat | Trzy węzły w tym Plzeň, solidne wiązanie |
| **B · Skrót Górny Palatynat–Las Czeski** | 254 km | 9,9 % | 7 594 mln € (6 710–8 478) | 5,5 lat | ~28 km krótszy, ale ryzyko FFH/ochrony przyrody i +25 % CAPEX/km |
| **C · KDP/modernizacja linii Norymberga–Praga (kolej)** | 295 km | 2,0 % | 11 000 mln € (9 500–12 500) | 12 lat | Droga i powolna; stan planowania niepewny (`src_05`, `src_04`) |

### P3: Norymberga – Heilbronn – Stuttgart (Kornwestheim)

| Wariant | Długość | maks. nachylenie | CAPEX bazowy (zakres) | Czas budowy | Ocena |
|---|---|---|---|---|---|
| **A · Wiązanie A6/A81** | 205 km | 4,5 % | 4 913 mln € (4 340–5 485) | 4,0 lata | Najprostsze planowanie, synergia z autostradą |
| **B · Trasa bezpośrednia Wyżyna Frankońska** | 184 km | 9,7 % | 5 475 mln € (4 840–6 110) | 4,5 roku | ~21 km krótszy, nowa trasa w wrażliwym krajobrazie |
| **C · Sześciopasmowa rozbudowa autostrady + modernizacja kolei** | 205 km | 4,5 % | 3 000 mln € (2 400–3 600) | 9 lat | Tańszy w CAPEX, ale stałe budowy, rebound i wysokie koszty utrzymania |

**Ujęcie planistyczne:** Wariant A jest dzięki wiązaniu najszybszy i najmniej konfliktowy pod względem prawa planistycznego, ale przez objazdy kosztuje długość. Wariant B wykorzystuje specyficzne dla TSB nachylenie 10 % i promień 45 m dla bezpośredniego prowadzenia bez tunelu bazowego, musi jednak przejść procedury EIA i ochrony przyrody w wrażliwych górach średnich. Wariant C jest referencją konwencjonalną i służy jako benchmark – nie jako alternatywa TSB.

## 3. Szacunek CAPEX

**Wzór:** `CAPEX = długość × koszt budowy/km × współczynnik terenu + węzły × koszt węzła`.

- Koszty budowy TSB: 22,5 mln €/km baza, zakres 20–25 mln €/km (`src_12`, `[Założenie modelowe]`; podejście producenta/studium, krytyczny biegun 46–68 mln €/km (592,1–888,1 mln € na ~13 km; 19 mln €/km odrzucone) w gęstej zabudowie według `src_03`).
- Współczynnik terenu: 1,0 przy wiązaniu z autostradą, 1,25 w górach średnich (`src_12`, `[Założenie modelowe]`).
- Węzły: 150 mln € na w pełni zautomatyzowany duży terminal/węzeł zwrotnicowy, zakres 120–180 mln € (`src_11`, `[Założenie modelowe]`).
- Bufor ryzyka: 25 % na bazowy CAPEX (`src_13`, `[Założenie modelowe]`).
- Żywotność torowiska: 60–80 lat, obsługa kapitału około 24 % niższa niż w systemach konwencjonalnych (`src_01`, `src_12`).

| Korytarz | Długość | Węzły | CAPEX bazowy | Zakres | w tym 25 % bufor ryzyka | OPEX rocznie (2,2 %) | TCO 60 lat |
|---|---|---|---|---|---|---|---|
| P1 Drezno–Praga (A) | 150 km | 2 | 3 675,0 mln € | 3 240–4 110 | 4 593,75 mln € | 80,8 mln € | 8 526,0 mln € |
| P2 Norymberga–Plzeň–Praga (A) | 282 km | 3 | 6 795,0 mln € | 6 000–7 590 | 8 493,8 mln € | 149,5 mln € | 15 764,4 mln € |
| P3 Norymberga–Stuttgart (A) | 205 km | 2 | 4 912,5 mln € | 4 340–5 485 | 6 140,6 mln € | 108,1 mln € | 11 397,0 mln € |
| Czeski romb Z1 | 1 120 km | 5 | 29 730,0 mln € | 26 360–33 100 | 37 162,5 mln € | 654,1 mln € | 68 973,6 mln € |
| Pełna rozbudowa UE (górna granica) | 21 810 km | 41 | 570 483,8 mln € | 506 550–634 418 | 713 104,7 mln € | 12 550,6 mln € | 1 323 522,3 mln € |

*Uwaga:* Pełna rozbudowa UE sumuje wszystkie trasy pilotażowe, obwody rombów i poprzeczki (wskaźnik sieciowy 21 810 km) i jest zatem **górną granicą**, a nie oczyszczoną długością unikalnych tras. Czeski romb zawiera nakładki z P1/P2/P3. Wszystkie wartości w `data/cost_model.json` (`source_ids` przy pozycji).

## 4. OPEX, TCO (60 lat) i wrażliwość

- **OPEX TSB:** 2,2 % CAPEX rocznie (utrzymanie 0,8 %, energia/eksploatacja 0,9 %, ubezpieczenie/ogólne koszty 0,5 %; `src_14`, `[Założenie modelowe]`). Dzięki bezkontaktowej jeździe, automatyzacji i długiej żywotności bieżące nakłady są wyraźnie niższe niż w referencjach drogowych/kolejowych (referencja 4,5 % rocznie, `[Założenie modelowe]`).
- **TCO 60 lat (zdyskontowane 1,8 %):** `CAPEX + OPEX × współczynnik PV 36,51`; P1 A: 3 675 + 80,85 × 36,51 = **6 627 mln €** vs kolej 6 800 + 306 × 36,51 = **17 971 mln €** → zdyskontowana przewaga TCO **+11,3 mld €** (bez dyskonta 8 526 vs 25 160 mln € = +16,6 mld €). Symetryczna wrażliwość OPEX (2,2 % vs 2,2 % p.a., 60 lat): **+7,25 mld €** (zdyskontowane +5,63 mld €).
- **Obsługa kapitału:** Długa żywotność (60–80 lat) obniża roczną obsługę kapitału; berlińska ocena kosztów (`src_03`) i niepowodzenie w Norymberdze (`src_02`) pokazują jednak, że korzyści te można osiągnąć tylko przy odpowiednim wyborze tras (korytarze dalekobieżne zamiast miejskich linii wyspowych) i wiarygodnym sterowaniu kosztami.

**Wrażliwość (referencja P1, kalkulator w dokumencie):**

| Wielkość regulacyjna | Zakres | Efekt (przykłady) |
|---|---|---|
| Koszty budowy TSB | 18–35 mln €/km | Zwrot 36,5 roku (18 €/km) do 213,4 lat (35 €/km) przy cenie trasy 26 ct/km |
| Wskaźnik przeniesienia | 20–85 % | Wartość bieżąca BCR −4 630 mln € (20 %) do +1 858 mln € (85 %) |
| Cena CO₂ | 150–400 €/t | Wartość bieżąca BCR −1 885 mln € (150 €/t) do +1 858 mln € (400 €/t) |
| Myto/cena trasy | 15–50 ct/km | Zwrot 800 lat (15 ct/km) do 18 lat (50 ct/km) |

## 5. Ocena społeczno-gospodarcza – wskaźnik korzyści do kosztów (BCR) / wskaźnik kosztów i korzyści (BCR)

Kalkulator w dokumencie ocenia korytarz referencyjny P1 przez 60 lat ze stopą dyskontową 1,8 % (`src_17`, `[Założenie modelowe]`):

- **Przejazdy/rok:** 15 500 ciężarówek/dzień × 350 dni × 70 % przeniesienia = 3 797 500 przejazdów.
- **Oszczędność CO₂:** 0,72 kg CO₂ na ciężarówko-km × 150 km × 3 797 500 = **410 130 t CO₂/rok**; przy 300 €/t (`src_08`) odpowiada to 123,0 mln €/rok.
- **Koszty zewnętrzne (bez CO₂):** 0,12 €/ciężarówko-km za wypadki, kongestię, hałas i zużycie (`src_17`, `[Założenie modelowe]`) → 68,4 mln €/rok.
- **Roczna korzyść BCR:** 191,4 mln €; wartość bieżąca za 60 lat (współczynnik 36,51): 6 986 mln €.
- **Wartość bieżąca kosztów:** CAPEX 3 675 + OPEX 80,85 × 36,51 = 6 626 mln €.
- **Wartość bieżąca NKI (oddzielnie od BCR):** **+360,6 mln €** w bazie; bezwymiarowe **BCR** wynosi **1,054** (korzyści/koszty). Z 25 % buforem ryzyka (jednolicie na bazowy CAPEX z węzłami = 4 593,75 mln €) NKI jest ujemne (−1 296,0 mln €, BCR 0,844). **Tryb uczciwy:** rebound 10 % → −338 mln €; odliczenia etapu 9 z rebound (13,36 %) → −573 mln €; budowa 3,5 roku → +240,4 mln €; łącznie → −644,4 mln €.
- **Ujęcie FRP:** Autobahn GmbH planuje w latach 2025–2029 około 60 % całkowitego zapotrzebowania na samo utrzymanie; potrzeby utrzymaniowe rosną o +69 % wobec 2021–2025 (`src_06`). Porównanie z drogą musi zatem obejmować długoterminowe ścieżki utrzymania i kosztów zewnętrznych, nie tylko inwestycje pierwotne.

**Klasyfikacja Monte Carlo (M1, N = 10 000, seed 20261225):** Wartość punktowa +360,6 mln € (BCR 1,054) leży na górnej krawędzi własnego rozkładu. Baza: NKI p10 −3 278, p50 −1 126, p90 +828 mln €; P(NKI > 0) = 23,4 %; mediana zwrotu 66,6 lat; mediana CAPEX 24,69 mln €/km. Z 25 % buforem ryzyka: P(NKI > 0) = 4,3 %; wszystkie opcje multi-utility: 34,7 % (z buforem 7,4 %). Jako izolowany projekt towarowy NKI jest ujemny w większości światów; rentowność zależy od sprzężenia sektorowego (fundusz energii/HVDC), łączenia i etapowego startu pilotażu (Baulos 0). Zdyskontowane TCO (1,8 %): TSB 6 627 vs kolej 17 971 mln € = +11,3 mld €; symetryczna wrażliwość OPEX 2,2 % vs 2,2 % p.a. = +7,25 mld €. Korzyści przewozów pasażerskich KDP Drezno–Praga nie są ujęte.

### 5.2 Rozdział NKI/BCR, tryb uczciwy i bufor ryzyka (Fala B)

| Wskaźnik (P1, baza) | Referencja brutto | Rebound 10 % | Odliczenia etapu 9 13,36 % | Budowa 3,5 roku | Łącznie |
|---|---:|---:|---:|---:|---:|
| NKI (mln €) | +360,6 | −338,1 | −572,9 | +240,4 | −644,4 |
| BCR (korzyści/koszty) | 1,054 | 0,949 | 0,914 | 1,038 | 0,899 |

Tryb uczciwy jest deterministycznie zaimplementowany w `js/economics.js` i objęty testem `tests/simulation.test.mjs`. TCO stosuje wartości zdyskontowane (1,8 %): TSB **6 627 mln €** vs kolej **17 971 mln €** = **+11,3 mld €** (bez dyskonta +16,6 mld €). Symetryczna wrażliwość OPEX (2,2 % vs 2,2 % p.a.) daje **+7,25 mld €**. Korzyści pasażerskie KDP Drezno–Praga nie są wycenione w kalkulatorze towarowym. Bufor ryzyka wynosi jednolicie **4 593,75 mln €**.

## 5.1 Bankowalność biznesowo-finansowa (W1) & most cashflow SCE (W2)

**Strict separation of socio-economic and business-financial views:** the socio-economic view appraises ENPV/NKI and BCR at 1.8 % / 3.0 % with shadow prices (CO₂ + external costs); the business-financial view runs the real cashflow waterfall at **4.0 % real** (EC CBA Guide) including taxes, re-CAPEX, debt service, DSCR and funding gap. Capital basis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 units × €0.60m = €300.0m). `debtAmount = totalCapex × debt_share_pct/100` (default 40 %, 30-year annuity at 4.0 %), `grantAmount = totalCapex × grant_share_pct/100` (default 10 %) and `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. The 4 construction years follow `construction_curve = [0.20, 0.35, 0.30, 0.15]` (t = 0..3); OPEX, revenue, taxes, reserves and debt service start only in operating year 1 (t = 4); in the honest socio-economic mode OPEX PV is also discounted only from operating start. Re-CAPEX: fleet + control/power electronics (10 % of `grossInfraCapex`) in operating years 20 and 40, stator components (8 %) in year 30; tax 30 % with loss carryforward (straight-line depreciation infrastructure 60 yrs, fleet 20 yrs); decommissioning reserve 0.15 % of `grossInfraCapex` p.a. **DSCR zones:** < 1.00 `breach` (cash trap `distribution_locked = true`, FCFE = 0, `debtServiceShortfallMioEur > 0`); 1.00–1.19 `watch_below_covenant` (neither bankable nor locked); ≥ 1.20 `bankable`. `fundingGapPct` is always a percentage 0–100: `max(0, PV(CAPEX+ReCAPEX) − PV(EBITDA−tax−decommissioning)) / PV(CAPEX) × 100`.

| P1 metric (honest unless noted) | Base (no MU) | All-on (PV + HVDC co-financing + fibre) |
|---|---:|---:|
| `totalCapex` (€m) / of which fleet | 3,975.0 / 300.0 | 3,675.0 / 300.0 |
| `debtAmount` (40 % `totalCapex`, €m) | 1,590.0 | 1,470.0 |
| `grantAmount` (10 % `totalCapex`, €m) | 397.5 | 367.5 |
| `equityAndAnchorAmount` (remainder, €m) | 1,987.5 | 1,837.5 |
| Annuity 30 yrs / 4 % (€m/yr) | 91.95 | 85.01 |
| EBITDA operating year 1 (€m) | 47.466 | 80.016 |
| Min DSCR (status) | 0.516 (`breach`, locked) | 0.941 (`breach`, locked) |
| FNPV(C) @ 4 % (€m) | −3,396.566 | −2,457.738 |
| FIRR (%) | −3.395 | −0.754 |
| Funding gap (€m / %) | 3,396.566 / 80.101 % | 2,457.738 / 62.124 % |
| FCFE operating year 1 (€m) | 0 | 0 |

*Note:* Base gross (without 13.36 % deduction): min DSCR 0.731 (`breach`), FNPV −€2,998.616m, funding gap 70.716 %, FCFE Y1 = 0. All-on gross: min DSCR 1.174 (`watch_below_covenant`), FNPV −€2,084.861m, funding gap 52.699 %, FCFE Y1 = €9.280m. All values `[Model assumption]`, reproduced in `tests/simulation.test.mjs`.

### 5.1.1 SCE cashflow bridge (W2) and distribution rules

The SCE layer (governance: `docs/03` section 3.1; parameters: `data/cooperative_model.json`; engine: `js/cooperative_model.mjs`; tests: `tests/cooperative_model.test.mjs`) distributes **real cashflows only**, taken from `cashflowLedger` (`js/economics.js#buildCashflowLedger`). The Wave-2 `cost_ledger` (`js/power_core.mjs`) remains the welfare, PV/CAPEX reference and anti-double-counting audit; `transport_benefit` (CO₂/external shadow prices) is locked for any payout. Without `cashflowLedger` the function fails deterministically (no legacy welfare payout mode).

| Cashflow line (`cashflowLedger`) | Disposition | Use |
|---|---|---|
| `toll_revenue`, `dark_fiber_revenue`, `transport_opex` | `goods_pot_cash` | Goods pot (real net cashflow) |
| `pv_energy_value`, `hvdc_lease_revenue` | `energy_pot_cash` | Energy pot |
| `senior_debt_service`, `reserves_and_decomm` | `senior_waterfall_deduction` | Senior deduction before any payout |
| `transport_benefit` | `excluded_welfare_shadow` | Shadow price – locked for payouts |
| `grid_redispatch_cost`, `grid_eens_cost` | `excluded_system_cost` | Welfare/system cost, not distributed |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Cost synergy, not distributed |
| `tsb_capex` | `financing_reference_only` | Financing/collateral reference only |

**Waterfall:** `G_cash = toll_revenue + dark_fiber_revenue + transport_opex`, `E_cash = pv_energy_value + hvdc_lease_revenue`, `SD = senior_debt_service + reserves_and_decomm`, `DSCR = (G_cash + E_cash − tax) / senior_debt_service`. If `DSCR < 1.0` or `G_cash + E_cash <= SD`, `distribution_locked = true` and **all** participant payouts are exactly 0. Otherwise `fcfe_distributable = max(0, cfads − SD)` and the senior deduction is served `goods_first` from the goods pot by default (remainder incl. negative goods cash from the energy pot); alternatively `pro_rata` in proportion to positive pot shares (`debt_service_allocation`). Always `G_dist + E_dist = fcfe_distributable`. Two-stage pool (65 % direct / 35 % network pool), tranche schedule (`T0 1.50 / T1 1.25 / T2 1.00`), transfer reset, SCE voting cap and core cap (10 % T2 in direct energy pot) operate unchanged on `G_dist`/`E_dist`; 100 % FCFE/pool conservation holds. New invariants: `no_welfare_shadow_payout`, `senior_debt_precedence`, `fcfe_conservation`; fault injections `welfare_in_goods_pot` and `payout_under_dscr_breach` must yield `guard.ok = false`.

**Deterministic evidence (P1 operating-year fixture, bankable):** `G_cash = 126.000`, `E_cash = 29.950`, `SD = 90.000`, DSCR `1.949` (`bankable`), `goods_first`: `G_dist = 36.000`, `E_dist = 29.950`, `fcfe_distributable = €65.950m`; network pool `€23.0825m`; P1 total `44.140104` / ALPS `21.809896` €m, solidarity transfer P1 `−1.722396` / ALPS `+1.722396` €m; 5 % core cap binds in ALPS (excess `0.188667`), 10 %/15 % do not. Counter-check honest all-on cashflow: DSCR 0.941 < 1.0 → `distribution_locked = true`, all payouts 0; gross all-on (watch zone 1.174): `fcfe = €9.279754m` entirely from the energy pot. Mutating `transport_benefit` changes no payout; `pv_energy_value` and `transport_opex` act exactly once in their pot.

## 5.2 Własny business case Baulos 0 (W4, ściśle oddzielony od P1)

`data/cost_model.json#baulos0_business_case` is a standalone business case for the Bavarian nucleus (**112.5 km** = 38.0 km 0a north-west + 6.5 km Feucht loop + 68.0 km 0b Regensburg) and does not enter P1 metrics or `computed_results`. Own traffic basis: 8,500 trucks/day (3,200 / 1,300 / 4,000 per section), 350 days, 60 % shift; pilot construction-logistics range `[-2.0; -0.5]` €m/km (mean −1.25 → €21.25m/km), 3 nodes at €150m, fleet 120 × €0.60m = €72.0m; multi-utility: HVDC co-financing €2.0m/km and lease €0.10m/km/yr, PV 1 MWp/km, dark fibre €40,000/km/yr. Deterministic values (`computed`): gross ENPV −€2,253.1m (BCR 0.522), honest (13.36 % + construction) −€2,519.8m (BCR 0.445); honest `totalCapex` €2,687.625m (fleet €72.0m), `debtAmount` €1,075.05m, annuity €62.17m/yr, EBITDA Y1 €18.405m, min DSCR 0.296 (`breach`, locked), FNPV(C) @ 4 % −€2,534.089m, FIRR −5.967 %, funding gap €2,534.089m / 89.908 %; construction-logistics range (€20.5–22.0m/km): honest ENPV −€2,373.3m to −€2,666.4m. **Package 0 is therefore not bankable without grants/de-risking** – exactly what the two-phase refinancing cascade (`data/cooperative_model.json#financing_layer.refinancing_cascade`, `docs/03` section 4) is designed for.

### 5.2a W5-Bankability-Szenarien (DSCR-Pfad & T2-Reife)

W5 adds an explicit sensitivity layer on top of W1–W4. The **W1 reference formula remains unchanged** (`debtAmount = 40 % × totalCapex`; grant share alone changes neither DSCR nor FNPV). For the grant sensitivity, the separate mode `financing_mode = "debt_reducing_grant"` reduces the debt base first (`debtBase = max(0, totalCapex − grantAmount)`, `debtAmount = 40 % × debtBase`); the grant does not change the pre-financing project FNPV/funding gap. **T2 refinancing readiness** is flagged only when `minDscr >= 1.20` and `distribution_locked === false`; the pension-fund target band is `minDscr >= 1.25`.

| W5 scenario (P1 All-on honest unless noted) | Min-DSCR (Year 1) | DSCR status | T2 ready | FNPV @ 4 % (Mio. €) | Funding Gap (%) |
|---|---:|---|---:|---:|---:|
| Reference (grant 10 %, HFÜ lease 0, Take-or-Pay 0 %) | 0,941 (0,941) | `breach`, locked | no | −2.457,7 | 62,1 % |
| `grant_share` 10–85 % in W1 mode `contract_base` | 0,941 (unchanged) | `breach`, locked | no | −2.457,7 | 62,1 % |
| `debt_reducing_grant` 30 % / 50 % / 70 % | 1,345 / 1,883 / 3,138 | `bankable` | yes | −2.457,7 | 62,1 % |
| HGÜ lease 30 Mio. €/a | 1,169 (1,294) | `watch_below_covenant` | no | −1.916,5 | 48,3 % |
| HGÜ lease 60 Mio. €/a | 1,416 (1,612) | `bankable` | yes | −1.475,5 | 37,3 % |
| Take-or-Pay uplift 15 % / 20 % | 1,168 / 1,243 | `watch` / `bankable` | no / yes | −2.094,0 / −1.986,8 | 53,0 % / 50,2 % |
| Combined: HGÜ lease 30 + Take-or-Pay 15 % | 1,327 | `bankable` | yes | −1.626,9 | 41,1 % |
| Combined: `debt_reducing_grant` 50 % + lease 30 + Take-or-Pay 15 % | 2,643 | `bankable` | yes | −1.722,1 | 43,5 % |

**Break-even thresholds for `Min-DSCR >= 1.20` (bisection):** P1 All-on: grant 21,5624 % (`debt_reducing_grant`), HGÜ lease 33,7789 Mio. €/a, Take-or-Pay uplift 17,1423 %. P1 Basis: grant 56,9820 %, lease 75,9681 Mio. €/a, Take-or-Pay 59,2040 %. **Baulos 0 (112,5 km, honest):** reference Min-DSCR 0,296; `contract_base` grants 10–85 % remain 0,296; `debt_reducing_grant` 70 % = 0,987 (not ready), 85 % = 1,974 (ready), break-even grant 75,3305 %; default HGÜ lease 11,25 Mio. €/a; break-even lease 78,1724 Mio. €/a; break-even Take-or-Pay 147,941 % (not realistic alone); combined `debt_reducing_grant` 70 % + lease 30 + Take-or-Pay 15 % reaches Min-DSCR 2,356 (T2 ready).

**MC results (N = 10.000, P1 All-on honest basis variables):** `w5_grant_reduces_debt` (50 %) `P(DSCR >= 1.2) = 70,3 %`, FNPV-P50 −2.929,2 Mio. €; `w5_hvdc_lease_path` (40 Mio. €/a) `P(DSCR >= 1.2) = 44,8 %`, FNPV-P50 −2.174,3 Mio. €; `w5_take_or_pay_floor` (+20 %) `P(DSCR >= 1.2) = 32,0 %`, FNPV-P50 −2.422,1 Mio. €. **Consequence:** Baulos 0 remains a grant/pilot corridor without a T2 bond case; P1 All-on becomes a T2 refinancing candidate only in scenarios with verified `Min-DSCR >= 1.20`, no distribution lock and ideally in the pension-fund target band ≥ 1.25. Data: `data/cost_model.json#bankability_sensitivity`, `data/uncertainty_summary.json#w5_sensitivity`, `scripts/run_uncertainty.py`, tests in `tests/simulation.test.mjs`.

### 5.2b Dreiteiliger Container-Tarif für Speditionen (W6)

`data/cost_model.json#calculator.shipper_tariff` explicitly separates the shipper tariff into three components: **infrastructure slot/toll** (default 26 ct/km, range 20–35 ct/km, goods pot), **traction & control** (default 18 ct/km, range 14–28 ct/km, excluding driver labour) and **terminal handling** (default €35/container, range €25–55, allocated over corridor length). The calculator value `routePriceCtPerKm = 26` is therefore explicitly only the slot, not the all-in price. Take-or-pay tiers: `spot` 0 %, `anchor_commit` from 30 % base commitment 5 % slot discount, `multi_year_take_or_pay` from 60 % 10 % slot discount; rebates run exclusively via goods points without a parallel expense.

| Metric | P1 (150 km) | Package 0 (112.5 km) |
|---|---:|---:|
| Slot / traction / handling share (ct/km) | 26.0 / 18.0 / 23.3 | 26.0 / 18.0 / 31.1 |
| All-in spot (ct/container-km) | 67.33 | 75.11 |
| All-in anchor 30 % (−5 % slot) | 66.03 | 73.81 |
| All-in take-or-pay 60 % (−10 % slot) | 64.73 | 72.51 |
| Total spot cost per container (€) | 101.00 | 84.50 |
| Break-even distance vs diesel truck (spot range; distance-independent) | 36.5–38.5 km | 36.5–38.5 km |
| Break-even distance vs toll-exempt e-truck until 2031 (spot) | 57.2–62.3 km | 57.2–62.3 km |

**E-truck counter-check (toll exemption until 30 June 2031):** in a pure toll comparison the TSB slot at 26 ct/km is 8.8 ct/km below diesel toll class 1 (34.8 ct/km) and 0.9 ct/km below class 4 (26.9 ct/km), but 26 ct/km above the toll-exempt e-truck (0 ct/km). Assuming the toll exemption passes 1:1 into total truck costs (`[model assumption]`), the break-even distance rises from about 37 km to about 60 km; on the 150-km reference the TSB all-in tariff at ~67 ct/km remains well below the diesel truck (~€1.38/km) and below the derived toll-exempt e-truck all-in (~€1.03/km). Across handling, traction and road ranges (all tiers) the break-even envelope spans about 24–68 km (diesel) and 37–119 km (toll-exempt e-truck) – tariff assumptions must therefore remain transparent in outreach and the sensitivity curve. Reproduced by `computeShipperTariff()` in `js/economics.js`, fixture in `tests/simulation.test.mjs`.

**Time slice instead of a permanent discount (bank/investor review):** the toll exemption until 30 June 2031 is modelled exclusively as a temporary ramp-up sensitivity in years 1–5 (`horizon_treatment`, `affects_fcfe = false`, `affects_dscr = false`, no blanket deduction from `route_price_ct_per_km`). After 30 June 2031 the post-window rate is deliberately open (`e_truck_toll_after_window_ct_per_km = null`): `deltaVsETruckTollCtPerKm` and the e-truck break-even then stay `null` (`postWindowTollPending = true`) instead of silently computing against `0.0`; sensitivities are e.g. 26.9 ct/km (CO₂ class 4) or the full toll anchor of 34.8 ct/km. For the T2 pension-fund case, the exemption is a short-term ramp-up risk mitigated by take-or-pay contracts, HVDC lease and grants, while the 30–60-year return depends on structural drivers: throughput, OPEX, HVDC lease and debt service.

## 5.1a Spółdzielcza warstwa dystrybucji i finansowania (krótkie odniesienie)

The former Wave-2 netting table (`goods_pot_netting`/`energy_pot`) is replaced by the cashflow bridge in section 5.1.1. The financing layer (`financing_layer.instruments`) remains indicative: SCE shares/in-kind contributions 35 %, preferred shares/green infrastructure bonds without voting control 40 %, subordinated/capped public anchor shares 15 %, CEF/TEN-T grants 10 %; CAPEX remains a pure collateral and financing reference. Legal and state-aid checkpoints (SCE Regulation, Art. 107 TFEU/GBER/DAFI, CEF/TEN-T open access, valuation of in-kind contributions) are documented in `docs/03` section 3.1 and `data/cooperative_model.json`; this is a structural concept, not legal advice.

## 6. Granice i otwarte punkty

- Wszystkie wartości CAPEX są założeniami planistycznymi; wyniki przetargów i badania gruntu/ochrony przyrody dla konkretnej lokalizacji mogą znacznie się różnić. Zakres 20–35 mln €/km w kalkulatorze czyni to ryzyko widocznym.
- Kalkulator BCR jest uproszczonym, przejrzystym szacunkiem kosztów i korzyści, a nie pełną oceną BVWP (brak efektów czasu podróży, dostępności lub efektów indukowanych, brak cen cienia pracy/ziemi).
- Efekt rebound nie jest w kalkulatorze BCR odjęty jako strata dobrobytu; symulacja pokazuje go oddzielnie.
- Pełną rozbudowę UE należy czytać jako górną granicę (suma wszystkich segmentów sieci), a nie jako finansowalny program jednostkowy.
- Miejska krytyka kosztów (`src_03`) i zatrzymanie projektu w Norymberdze (`src_02`) są celowo udokumentowane jako pozycje przeciwne; wzmacniają one koncentrację na intermodalnych korytarzach dalekobieżnych zamiast miejskich systemów wyspowych.

> **Ramowanie M7: `reliefRules` i `tsbShiftPct` to egzogeniczne wejścia przeniesienia (scenariusza), nie endogeniczny model popytu, wyboru trasy czy elastyczności; model deterministycznie sprawdza routing, łączenie, fizyczną przepustowość krawędzi, wąskie gardła i przeciwciśnienie.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
