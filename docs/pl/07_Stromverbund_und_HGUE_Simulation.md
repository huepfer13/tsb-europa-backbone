# TSB Europa-Backbone – Sieć elektroenergetyczna, warstwa HVDC i sprzężona symulacja sektorowa

> **Publiczna część planistyczna:** Niniejszy dokument opisuje deterministyczny model sieci elektroenergetycznej i sprzężenia sektorowego mapy (`map.html`) oraz dokumentu (`paper.html`). Wszystkie parametry sieci, reaktancje, bilanse stref, moce konwerterów, baterie i założenia obciążeń sektorowych są **założeniami modelowymi `[Założenie modelowe]`** (`src_18`, `src_20`, `src_21`, `src_22`) i nie stanowią repliki modeli sieci operatorów systemów przesyłowych.

## 1. Cel i architektura

Platforma rozszerza symulację transportu towarowego o przełączalną **warstwę tras elektroenergetycznych i HVDC / przesyłu prądem stałym** (przesył prądem stałym wysokiego napięcia (HVDC), „Sieć elektroenergetyczna i HVDC (525 kV)”) oraz o **sprzężoną symulację sektorową** między przepływem towarowym TSB a siecią elektroenergetyczną. Myśl przewodnia pozostaje **„lepiej I gorzej”**: obok odciążenia i samowystarczalności jawnie wykazuje się nasycenie konwerterów, przepływy kołowe, przeciążenia linii sprzęgających 380 kV i wymuszone ograniczanie generacji (curtailment).

Implementacja pozostaje w pełni statyczna i bez build-stepu:

| Element | Plik | Zadanie |
|---|---|---|
| Dane sieci | `data/power_grid.json` | Strefy, konwertery, bazowe HVDC, linie sprzęgające 380 kV, krawędzie TSB-HVDC (etap 1–9), scenariusze obciążenia, parametry modelu |
| Silnik symulacji | `js/power_simulation.js` | Przepływ DC (B-theta), sprzężenie sektorowe, nasycenie/curtailment, odciążenie przez redysponowanie, redystrybucja N-1 |
| Kolektor na żywo | `scripts/fetch_live_power.py` | Energy-Charts `public_power` i `cbet`, zapisuje `power_snapshot` do `data/live_snapshot.json` |
| UI mapy | `map.html`, `js/app.js`, `css/style.css` | Warstwa, 4 presety, 4 KPI, popupy, klik N-1, eksport GeoJSON, zakładka 07 |
| Dokument | `paper.html`, `i18n/*/paper.json`, `js/paper.js` | Rys. 7 w podrozdziale 5.1, 3 wbudowane KPI na żywo z `power_snapshot` |
| Teksty | `i18n/de/ui.json`, `i18n/en/ui.json`, `i18n/glossary.json` | Wszystkie nowe teksty UI, popupów, legend i presetów dwujęzycznie |

## 2. Model danych `data/power_grid.json`

### 2.1 Bazowe HVDC (istniejące i planowanie NEP/TYNDP)

Baza odwzorowuje istniejące i planowane połączenia HVDC z zaokrąglonymi mocami znamionowymi i punktami podparcia (`src_21`, `src_22`). Każda krawędź kończy się we własnych węzłach konwerterów sprzężonych z odpowiednią strefą sieci przez interfejs konwertera.

| Krawędź | Moc znamionowa | Status | Rola w modelu |
|---|---:|---|---|
| SuedLink (Brunsbüttel – Bergrheinfeld/Grainau) | 4,0 GW | Planowanie NEP | Szkielet północ–południe DE |
| SuedOstLink (Wolmirstedt – Landshut/Isar) | 4,0 GW  | Planowanie NEP | Szkielet wschód–południe DE |
| A-Nord / Ultranet (Morze Północne – Osterath – Philippsburg) | 2,0 GW | Planowanie NEP | Wiatr Morza Północnego w kierunku zachód/południe |
| NordLink (Büsum – Tonstad, NO) | 1,4 GW | Istniejąca | Bilansowanie Norwegia |
| NorNed (Eemshaven, NL – Fedafjord, NO) | 0,7 GW | Istniejąca | Łącznik Morza Północnego |
| Baltic Cable (Lübeck – Arrie, SE) | 0,6 GW | Istniejąca | Sprzężenie skandynawskie |
| ALEGrO (Oberzier – Lixhe, BE) | 1,0 GW | Istniejąca | Sprzężenie zachodnie |
| INELFE (Baixas, FR – Santa Llogaia, ES) | 2,0 GW | Istniejąca | Sprzężenie pirenejskie |

### 2.2 Linie sprzęgające AC 380 kV i przepływy kołowe (loop flows; przepływ pętlowy / loop flow)

Centralne połączenia graniczne łączą strefy sieci i czynią widocznymi przepływy kołowe:

- **DE–PL** (Eisenhüttenstadt – Plewiska, 1,6 GW), **DE–CZ** (Etzenricht – Hradec, 1,4 GW), **DE–AT** (Simbach – Pocking, 2,6 GW), **DE–NL** (Emmerich – Meeden, 3,6 GW), **DE–FR** (Kehl – Strasbourg, 3,0 GW).
- Dodatkowe sprzężenia graniczne (m.in. DE–CH, CZ–PL, CZ–AT, AT–IT, AT–HU, CH–IT, CH–FR, FR–BE, BE–NL, BE–DE, DK–DE, DK–SE, SE–NO, ES–FR, HU–RO, HU–RS, RO–BG, RS–BG, BG–GR, RO–RS) oraz krajowe krawędzie szkieletowe 380 kV (DE północ–wschód/zachód, DE zachód–południe, DE wschód–południe, PL północ–centrum, IT północ–południe) domykają sieć dla redystrybucji N-1 i ścieżek przepływów kołowych.
- Wszystkie przepustowości są zaokrąglonymi **założeniami modelowymi** (`src_21`, `src_22`, `src_18`); reaktancje są syntetycznymi wartościami planistycznymi.

### 2.3 Krawędzie TSB-HVDC 525 kV sprzężone z TSB (etap 1–9)

Wzdłuż etapów rozbudowy TSB powstaje 33 sprzężone krawędzie 525 kV. Każda krawędź niesie jednolicie:

- `hvdc_capacity_gw`: **2,0 GW** `[Założenie modelowe]`
- `pv_mwp_per_km`: **1,0 MWp/km** `[Założenie modelowe]` (PV torowiska 750 V DC, `src_18`)
- `stage`: 1–9 (aktywacja wraz z odpowiednim etapem rozbudowy TSB)
- `network_ref`: referencja do korytarzy pilotażowych/rombów/poprzeczek (np. P1, P2, P4b, Z1, Z3, P7, P9, B3)

Przykłady: etap 1 P1 Drezno–Praga (150 km) i P4b Rotterdam–Duisburg (205 km); etap 2 P2 Norymberga–Plzeň–Praga (282 km) i P3 Norymberga–Stuttgart (200 km); etap 3 Czeski romb (Norymberga–Drezno–Praga–Wiedeń–Norymberga, Linz–Monachium); etap 4 Z3 Port–zaplecze i Z10 Dunaj–Adriatyk; etap 5 P7 Hamburg–Berlin–Warszawa i P6 Gdańsk–Warszawa; etap 6 Z4/Z9 Berlin–Brno–Katowice–Praga; etap 7 Z2/Z5/P10 Frankfurt–Bazylea–Lyon–Turyn, Bazylea–Mediolan, Werona–Wiedeń; etap 8 P5 Barcelona–Marsylia, Paryż–Frankfurt, Mediolan–Neapol; etap 9 osie bałkańskie/czarnomorskie i poprzeczki (Budapeszt–Belgrad–Sofia–Pireus, Budapeszt–Constanța–Sofia, Brno–Katowice, Frankfurt–Lehrte, Paryż–Duisburg).

### 2.4 Stacje przekształtnikowe HVDC i konwertery HVDC z wieloma terminalami

Węzły konwerterów są powiązane z rzeczywistymi terminalami TSB (m.in. Norymberga-Feucht, Drezno, Praga, Hamburg, Rotterdam, Gdańsk, Wiedeń, Lyon, Mediolan oraz Lehrte, Duisburg, Stuttgart, Frankfurt, Berlin, Warszawa, Katowice, Brno, Linz, Monachium, Budapeszt, Bazylea, Turyn, Triest, Werona, Paryż, Marsylia, Barcelona, Neapol, Belgrad, Sofia, Pireus, Constanța). Każdy węzeł posiada:

- `converter_gw`: moc konwertera (2,0–3,2 GW na lokalizację TSB; 0,6–4,0 GW przy punktach końcowych bazy)
- `battery_mwh`: bufor bateryjny terminala (200–600 MWh w lokalizacjach TSB, 0 MWh w punktach końcowych bazy)
- `zone`: przypisana strefa sieci (np. `DE_S`, `CZ`, `AT`, `NL`, `PL_N`, `PL_C`, `FR`, `IT_N`)

### 2.5 Parametry modelu (`[Założenie modelowe]`)

| Parametr | Wartość | Źródło / uwaga |
|---|---:|---|
| Przepustowość TSB-HVDC na krawędź | 2,0 GW | `src_18`, `src_21` |
| PV torowiska | 1,0 MWp/km | `src_18` |
| Trakcja TSB | 3,3 kWh/km | `src_01` |
| Suwnice bramowe | 1,8 kWh/TEU | `src_18` (założenie modelowe) |
| Ładowanie megawatowe (MCS) / system ładowania megawatowego (MCS) | 12 % przeniesionych ciężarówek × 180 kWh | `src_18` (założenie modelowe) |
| Bufor bateryjny | 85 % użyteczne w oknie 4 h | `src_18` (założenie modelowe) |
| Podstawa kosztowa redysponowania | 120 €/MWh × 1 200 h/rok | `src_18` (założenie modelowe) |
| Reaktancja interfejsu konwertera | 0,02 p.u. | `src_21` (założenie modelowe) |

## 3. Symulacja `js/power_simulation.js`

### 3.1 Aproksymacja przepływu DC (B-theta)

Sieć jest modelowana jako graf z 23 stref sieci i aktywnych węzłów konwerterów. Każda krawędź ma przepustowość i reaktancję względną; susceptancja jest ważona przepustowością (`b = przepustowość / reaktancja`), aby duże moce znamionowe przenosiły również większe udziały obciążenia. Dla każdej składowej spójnej rozwiązywane jest zredukowane równanie Laplace'a `B·θ = P` metodą eliminacji Gaussa z pivotowaniem kolumn; węzeł slack ustala referencyjny poziom kąta. Przepływ krawędzi i obciążenie wynikają jako:

- `f_ij = b_ij · (θ_i − θ_j)` w GW
- `load_pct = |f_ij| / capacity_gw · 100`

Wstrzyknięcia węzłowe są dodatnie dla nadwyżki i ujemne dla obciążenia. Sektorowy efekt netto z PV torowiska i obciążenia TSB jest rozdzielany na aktywne konwertery TSB (proporcjonalnie do `converter_gw`), dzięki czemu symulacja towarowa i elektroenergetyczna są sprzężone. Wyspy, względnie części sieci niemożliwe do zbilansowania, są rozpoznawane i wykazywane jako ograniczanie generacji/zrzut obciążenia.

### 3.2 Sprzężenie sektorowe: obciążenie TSB ↔ PV torowiska

Z symulacji towarowej (`js/simulation.js`) przejmuje się dla każdego etapu rozbudowy i ustawienia regulatorów:

- **Przepływ towarowy:** suma `loadLkw × km` po wszystkich aktywnych krawędziach TSB → pojazdo-km/dzień; z tego `Trakcja [MW] = pojazdo-km/dzień × 3,3 kWh/km / 1 000 / 24`.
- **Suwnice bramowe:** `TEU/dzień` wszystkich podłączonych, nieuszkodzonych terminali × 1,8 kWh/TEU / 1 000 / 24.
- **Regionalne ładowanie megawatowe (MCS) e-ciężarówek (system ładowania megawatowego (MCS)):** `servedLkw/dzień × 12 % × 180 kWh / 1 000 / 24`.
- **PV torowiska:** `TSB-km × 1,0 MWp/km × współczynnik wykorzystania` (750 V DC, moduły bifacjalne).
- **Baterie terminali:** suma `battery_mwh` aktywnych konwerterów TSB × 0,85 / 4 h jako moc buforowa.

**Stopień samowystarczalności** wynosi:

`Samowystarczalność [%] = (min(obciążenie, PV) + min(obciążenie − min(obciążenie, PV), moc baterii)) / obciążenie × 100`

Współczynnik wykorzystania PV wynosi w presetach `wind_north` 0,10, `solar_south` 0,72 i `dunkelflaute` 0,03; w presecie na żywo jest wyprowadzany z niemieckiej produkcji solarnej `power_snapshot` (`0,10 + Solar_GW / 45`, ograniczone do 5–75 %). Różnica `PV − obciążenie` jest przekazywana konwerterom TSB jako wstrzyknięcie netto, względnie dodatkowe obciążenie.

### 3.3 Nasycenie konwerterów, ograniczanie produkcji (curtailment) i odciążenie przez redysponowanie (zarządzanie ograniczeniami, redispatch)

- Gdy przepustowość konwertera przekroczy jego `converter_gw` lub krawędź przekroczy moc znamionową (`load_pct > 100`), wyświetlanie przechodzi na **ostrzegawczo-magentowy** (`#ff2d95`). Przekroczenie jest wykazywane w MW jako **ograniczanie generacji (curtailment)**. Aby uniknąć podwójnego liczenia, przekroczenie krawędzi HVDC/TSB wiszącej przy już nasyconym konwerterze liczy się tylko raz.
- **Odciążenie przez redysponowanie** oblicza się przez scenariusz kontrfaktyczny bez krawędzi 525 kV sprzężonych z TSB: `Odciążenie [GW] = wielkość wąskiego gardła bez TSB − wielkość wąskiego gardła z TSB`. Podstawą wyceny jest `120 €/MWh × 1 200 h/rok` (`[Założenie modelowe]`, `src_18`). Wartości ujemne są rzetelnie wykazywane jako dodatkowe obciążenie.

### 3.4 Scenariusze obciążenia (presety)

| Preset | Opis | Typowy efekt |
|---|---|---|
| `live` | Bieżący przypadek obciążenia z `power_snapshot` (Energy-Charts), wartości awaryjne przy awarii API | Umiarkowane obciążenie, wskaźniki na żywo w panelu |
| `wind_north` | Silny wiatr północ z napięciem północ–południe i przepływami kołowymi przez PL/CZ w etapie 0–3 | Wysokie obciążenie HVDC/konwerterów, curtailment, dodatnie odciążenie przez redysponowanie wraz z rozbudową TSB |
| `solar_south` | Południowe słońce w południe z wysokim PV torowiska | Wysoki stopień samowystarczalności (do 100 %), niewiele wąskich gardeł sieci |
| `dunkelflaute` | Europejska dunkelflaute z bilansowaniem przez łączniki | Niska samowystarczalność, wysokie obciążenie importem na NordLink/NorNed/Baltic Cable, wąskie gardła rzetelnie widoczne |

### 3.5 Test awarii N-1 (click-to-fail)

W istniejącym trybie zakłóceń można dodatkowo kliknięciem wyłączać krawędzie HVDC/380 kV i konwertery. Wyłączone krawędzie są pokazane czerwonym przerywaniem, wyłączone konwertery na czerwono; rozwiązanie B-theta redystrybuuje przepływ na żywo przez sąsiednie ścieżki HVDC i 380 kV. Przez parametry URL awarie są odtwarzalne: `fail=power:hvdc_suedlink` lub `fail=converter:cv_nue`.

## 4. Dane energetyczne na żywo `scripts/fetch_live_power.py`

Kolektor używa wyłącznie standardowej biblioteki Pythona (`urllib.request`, `json`, `datetime`) i pobiera bez klucza API:

- `https://api.energy-charts.info/public_power?country=<cc>` dla `de`, `cz`, `pl`, `fr`, `nl`, `at`, `ch` (produkcja wiatru i słońca w GW, suma serii wiatrowych w tym offshore)
- `https://api.energy-charts.info/cbet?country=de` dla przepływów transgranicznych (eksport netto na każdy kraj sąsiedni)

Wynik jest zapisywany jako obiekt `power_snapshot` w `data/live_snapshot.json`, **bez** nadpisywania istniejących danych autostradowych. Zawiera `generated_at`, `status` (`"ok"` lub `"fallback"`), `wind_gw`, `solar_gw`, `net_export_gw` na kraj (zarówno pod `countries.<cc>`, jak i jako mapy krajów) oraz uwagi o błędach. Przy timeout, błędzie HTTP lub `--offline` zapisywane są prawdopodobne wartości awaryjne (`[Założenie modelowe]`) i ustawiany `status: "fallback"`. Istniejący workflow `.github/workflows/live-data.yml` wywołuje kolektor dodatkowo obok kolektora ruchu; trigger `gh workflow run pages.yml --ref main` pozostaje bez zmian.

## 5. Integracja w mapie, dokumencie i eksporcie

- **Warstwa:** Pole wyboru „Sieć elektroenergetyczna i HVDC (525 kV)” (domyślnie wyłączone) lub URL `?layers=tsb,power,terminals&power_preset=wind_north`.
- **Panel:** 4 przyciski presetów i 4 KPI: Ø wykorzystanie HVDC, samowystarczalność PV torowiska, ograniczanie generacji (MW), przeciążone konwertery/linie sprzęgające; poniżej podział obciążenia i odciążenie przez redysponowanie (GW / mln €) oraz status migawki.
- **Popupy:** Kliknięcie krawędzi HVDC, linii sprzęgającej 380 kV lub konwertera pokazuje typ, przepływ/moc znamionową, obciążenie, długość, ewentualnie PV torowiska, udział w curtailment, baterię i źródła. Wszystkie teksty przechodzą przez `tr()` i `Intl.NumberFormat`.
- **Dokument:** Podrozdział 5.1 uzupełnia **Rys. 7** (`map.html?embed=1&stage=5&focus=europe&layers=tsb,power,terminals&power_preset=wind_north`) oraz trzy wbudowane KPI na żywo z `power_snapshot` (wiatr DE, słońce DE, eksport netto DE) przez `i18n/*/paper.json`.
- **Eksport GeoJSON:** Aktywne obiekty sieci elektroenergetycznej (`power_edge`, `power_converter`) z przepływem, obciążeniem, nasyceniem, curtailment i źródłami oraz `power_kpis`/`power_sector` na najwyższym poziomie.
- **Dokumentacja:** Zakładka 07 w modalu koncepcji wczytuje `docs/pl/07_Stromverbund_und_HGUE_Simulation.md` (względnie odpowiedni wariant językowy).

## 6. Przykładowe wyniki modelu

Z aktualną migawką awaryjną i domyślnymi regulatorami (etap 5, silny wiatr północ) model pokazuje około 49 % średniego wykorzystania HVDC, ok. 26 % samowystarczalności i około 2 300 MW curtailmentu przy przeciążonych konwerterach; w scenariuszu `solar_south` samowystarczalność rośnie w etapach 7–9 do 100 %, podczas gdy `dunkelflaute` jawnie ujawnia zależność importową przez NordLink, NorNed i Baltic Cable z wąskimi gardłami. Awaria N-1 SuedLink widocznie zwiększa wielkość curtailmentu i obciąża pozostałe ścieżki północ–południe – romb HVDC nie jest zatem automatycznie redundantny. Wartości są deterministycznymi wynikami modelu, a nie prognozami.

## 7. Granice i źródła

Model jest **aproksymacją przepływu DC** z zaokrąglonymi przepustowościami i syntetycznymi reaktancjami; nie zastępuje obliczeń rozpływu obciążeń ani analizy bezpieczeństwa sieci operatorów systemów przesyłowych. Baterie są modelowane jako bufor 4 h, a nie jako dyspozycja magazynu rozliczana w czasie. API Energy-Charts może być czasowo niedostępne; wtedy działa udokumentowany tryb awaryjny.

| Plik / pole | Zawartość | Źródła |
|---|---|---|
| `data/power_grid.json` | Strefy, 48 konwerterów, 8 bazowych HVDC, 31 krawędzi AC, 33 krawędzi TSB-HVDC, 3 presety + model na żywo | `src_18`, `src_20`, `src_21`, `src_22` |
| `scripts/fetch_live_power.py` | `power_snapshot` w `data/live_snapshot.json` wraz z trybem awaryjnym | `src_20` |
| `js/power_simulation.js` | Przepływ B-theta, sprzężenie sektorowe, curtailment, redysponowanie, N-1 | `src_01`, `src_18`, `src_20`, `src_21`, `src_22` |
| `docs/07_Stromverbund_und_HGUE_Simulation.md` | Niniejszy dokument | – |

> **Ramowanie M7: `reliefRules` i `tsbShiftPct` to egzogeniczne wejścia przeniesienia (scenariusza), nie endogeniczny model popytu, wyboru trasy czy elastyczności; model deterministycznie sprawdza routing, łączenie, fizyczną przepustowość krawędzi, wąskie gardła i przeciwciśnienie.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
