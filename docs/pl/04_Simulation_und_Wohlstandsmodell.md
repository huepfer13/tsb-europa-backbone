# TSB Europa-Backbone – Symulacja i model dobrobytu

> **Myśl przewodnia:** Rzetelne planowanie nie pokazuje tylko zielonych słupków. Model obok odciążenia ukazuje również **efekty lejka, przeciwciśnienie terminali, rebound i awarie N-1** oraz uzupełnia je modelem grawitacyjnym regionalnych efektów dobrobytu na poziomie NUTS-2.

## 1. Od liniowego odciążenia do symulacji przepływów

Model bazowy (dokument 02) liczy ze statycznymi udziałami odciążenia na autostradę i etap rozbudowy. Silnik symulacji `js/simulation.js` zastępuje ten rachunek deterministyczną symulacją grafową przez 41 terminali, 18 autostrad i wszystkie aktywne w danym etapie krawędzie TSB (trasy pilotażowe, poprzeczki i pojedyncze krawędzie rombów). Działa w pełni po stronie klienta, bez build-stepu i bez zewnętrznych zależności środowiskowych.

**Wejścia każdego uruchomienia:** etap rozbudowy `s` (0–9), ustawienia scenariusza, lista awarii (krawędzie/terminale) i opcjonalnie `data/live_snapshot.json`.

**Regulatory scenariusza w panelu bocznym:**

| Regulator | Zakres | Domyślnie | Działanie |
|---|---|---|---|
| Wzrost przewozów towarowych | −20 % do +60 % | 0 % | Mnożnik natężenia ciężarówek wszystkich korytarzy |
| Wskaźnik przeniesienia na TSB | 20 % do 85 % | 60 % | skaluje skalibrowaną regułę odciążenia (`baseRelief × Quote / 60`) |
| Wydajność przeładunku terminali | 60 % do 150 % | 100 % | skaluje `max_teu_day` wszystkich terminali (suwnice, rampy, powierzchnie) |
| Elastyczność rebound | 0 % do 40 % | 10 % | udział ruchu przeniesionego, który wraca na drogę jako ruch nowy |
| Zakłócenia na żywo | Pole wyboru | włączone | uwzględnia współczynniki tłumienia z `live_snapshot.json` |
| Test awarii (N-1) | Przełącznik trybu | wyłączony | kliknięcie krawędzi TSB lub terminala włącza/wyłącza awarię |
| Reset | Przycisk | – | przywraca ustawienia domyślne i usuwa wszystkie awarie |

## 2. Popyt i tłumienie na żywo

Dla każdej autostrady `h` i etapu `s` z rokiem `Y(s)` obowiązuje:

1. `G = (1 + annualGrowth_h)^(Y(s) − 2026) × (1 + wzrost przewozów towarowych)`
2. `LKW_ohne = round(baseLkw_h × G)`
3. `Last_ohne = round(baseLoad2026_h × G / liveFaktor_h)`
4. `Odciążenie bazowe = min(0,75; Σ reliefRules_h z step ≤ s)`
5. `Wskaźnik przeniesienia_h = min(0,85; Odciążenie bazowe × TSB-Quote / 60)`
6. `Zapotrzebowanie przepływu_h = round(LKW_ohne × Wskaźnik przeniesienia_h)`

**Współczynnik na żywo** pochodzi z `live_snapshot.json` (moduł A): mieści się między 0,70 i 1,00 i skaluje dostępną przepustowość drogową. Współczynnik 0,88 oznacza, że 12 % przepustowości jest zajęte przez budowy/ostrzeżenia; obciążenie bez TSB i z TSB odpowiednio rośnie. Korytarze nie-niemieckie bez kanału na żywo pozostają na 1,00. Gdy pole wyboru jest wyłączone, dla wszystkich korytarzy stosuje się 1,00.

## 3. Budowa grafu i test awarii N-1

- **Węzły:** 41 terminali; pojedyncze narożniki rombów bez terminala (np. atlantycki punkt pośredni rombu Z7/Z6) są prowadzone jako węzły syntetyczne.
- **Krawędzie:** Każda aktywna linia pilotażowa, poprzeczka i **każda pojedyncza krawędź rombu** (między kolejnymi współrzędnymi) jest krawędzią logiczną. Gdy na tym samym fizycznym połączeniu leży kilka warstw (np. P1 i krawędź Z1 Drezno–Praga), są one łączone w **jedną krawędź fizyczną** z wieloma referencjami.
- **Przepustowość:** `cap_h = 15 000 + 52 × długość_km` ekwiwalentów ciężarówki/dzień (założenie modelowe `src_15`). Przepustowość jest zatem ciasna dla krótkich dowiązań i hojniejsza dla długich krawędzi rombów.
- **Krawędź kotwiczna:** Każda autostrada z zapotrzebowaniem przepływu jest przypisana do geometrycznie najbardziej podobnej aktywnej krawędzi TSB (symetryczna średnia odległość punktów polilinii). Wybór kotwicy jest niezależny od awarii, aby awaria rzeczywiście dotknęła tę samą krawędź.
- **Prowadzenie przepływu:** Przepływ jest kładziony na krawędź kotwiczną. Jeśli ona lub terminal końcowy ulegnie awarii, Dijkstra szuka trasy alternatywnej między węzłami końcowymi kotwicy (przekierowanie N-1 przez sąsiednie krawędzie rombu). Jeśli trasa nie istnieje, przepływ wraca na autostradę (`spilledLkw`).
- **Przepełnienie:** Gdy suma przepływów przekroczy przepustowość krawędzi, jest iteracyjnie proporcjonalnie dławiona do przepustowości; część nieprzenośna jest ponownie doliczana autostradzie jako `spilledLkw`. Krawędzie przeciążone są oznaczane `overloaded` i pokazywane w popupie/tooltipie.

**Obsługa:** W trybie „Test awarii (N-1)” kliknięcie linii pilotażowej lub poprzeczki wyłącza krawędź fizyczną. Kliknięcie krawędzi rombu (obrys wielokąta) wybiera najbliższą krawędź pierścienia. Kliknięcie terminala przełącza jego awarię. Awarie są pokazywane czerwonym przerywaniem; ponowne kliknięcie lub „Przywróć ustawienia domyślne i usuń awarie” je resetuje. W URL osadzenia awarię można ustawić wstępnie przez `fail=e_dd_prg` (Drezno–Praga), `pilot:P2`, `cell:Z1:0`, `brace:B3` lub `terminal:NUE`.

**Domyślne N-1 (etap 5, `fail=e_dd_prg`):** Przy `tsbShiftPct = 60` krawędzie DRS|NUE (85,7 %) i NUE|PRG (91,4 %) przekierowują przepływ w pełni (`spill = 0`, `saved = 140 126` ciężarówek/dzień). Dopiero od `tsbShiftPct = 70` NUE|PRG osiąga 100 % i powstaje spill 1 952 ciężarówek/dzień.

## 4. Efekt lejka, przeciwciśnienie i rebound

### 4.1 Efekt lejka przy częściowej rozbudowie

Przepływ TSB, który kończy się w węźle końcowym o małym podłączeniu do sieci, musi tam zostać rozdzielony na obszar. Symulacja karze to **ruchem rozdzielczym na dwie najbliższe autostrady** (60 % / 40 %, bez autostrady kotwicznej, o ile istnieje alternatywa):

- stopień węzła końcowego ≤ 1 (liść): **30 %** przepływu,
- stopień 2: **12 %** przepływu,
- stopień ≥ 3: 0 %.

Przykład etap 1: P1 kończy się w Pradze, która jest wtedy podłączona tylko przez P1. Ruch rozdzielczy trafia w A6/D5 (MW1) i oś Praga–Brno–Wiedeń (MW15). MW15 w etapie 1 nie miała jeszcze własnego odciążenia i jest przez to **dodatkowo obciążona** – rzeczywisty efekt lejka, który znika dopiero wraz z domknięciem pierścienia Czeskiego rombu w etapie 3. Bilans pokazuje dlatego obok „autostrad odciążonych” także „autostrady dodatkowo obciążone”.

### 4.2 Nasycenie terminali (przeciwciśnienie / zator, przeciążenie terminala)

Każdy terminal ma w `data/terminals.json` dwie wartości planistyczne:

- `baseline_teu_day`: dzisiejszy ruch dobowy (wyprowadzony z wartości rocznych mapy referencyjnej, gdzie dostępne, w przeciwnym razie prawdopodobne oszacowanie),
- `max_teu_day`: nominalna przepustowość dobowa modułu przeładunkowego TSB przy 100 % wydajności przeładunku (założenie planistyczne, **żadne oficjalne przepustowości terminali**; `src_15`).

Przepustowość efektywna to `max_teu_day × wydajność przeładunku / 100`. Każdy przeniesiony przepływ jest księgowany w 50 % w węźle początkowym i w 50 % w węźle docelowym jako przeładunek w TEU (`1 ekwiwalent ciężarówki = 1,5 TEU`, `src_15`):

`Razem_TEU = baseline_teu_day + TSB_dopływ_TEU`

Gdy `Razem_TEU` przekroczy przepustowość efektywną, terminal uznaje się za **przeciążony / przeciwciśnienie**: znacznik przechodzi na ostrzegawczo-magentowy, popup podaje obciążenie, dopływ, przepustowość i nadwyżkę. Nadwyżka `(Razem_TEU − przepustowość) / 1,5` wraca jako dodatkowy rozdzielczy ruch ciężarówek na dwie najbliższe autostrady. Przy niskiej wydajności przeładunku (60 %) lub wysokim wzroście (+60 %) wiele terminali popada w przeciwciśnienie; przy 150 % sytuacja się rozluźnia. Standardowe przepustowości są skalibrowane tak, aby w pełnej rozbudowie (etap 9, scenariusz standardowy) **dwa terminale** (Drezno i Budapeszt) były lekko przeciążone i zmuszały operatorów sieci do rozbudowy techniki przeładunkowej.

### 4.3 Efekt rebound

Spadające koszty transportu tworzą nowy wolumen ruchu. Symulacja stosuje `Rebound = servedLkw × elastyczność rebound` (domyślnie 10 %, regulator 0–40 %) i dodaje ten nowy ruch na pierwotnej autostradzie. Przy 40 % rebound odciążenie netto wyraźnie spada; przy 0 % odciążenie odpowiada czystemu efektowi przeniesienia.

### 4.4 Bilans „lepiej I gorzej”

Dla każdej autostrady obowiązuje:

`LKW_mit = round(LKW_ohne − servedLkw + lejek + dodatek przeciwciśnienia + rebound)`

`Last_mit = round(Last_ohne × LKW_mit / LKW_ohne)`

- **odciążona:** `Last_mit ≤ Last_ohne − 1`
- **dodatkowo obciążona:** `Last_mit ≥ Last_ohne + 1`
- **bez zmian:** pomiędzy

Karta historii i dashboard podają te trzy liczby, a także liczbę przeciążonych terminali, przeciążonych krawędzi TSB oraz sumę ciężarówek lejka/rebound/przeciwciśnienia. Eksport GeoJSON zawiera wszystkie wartości symulacyjne na obiekt (`sim_with_tsb_load_pct`, `sim_saved_lkw_per_day`, `backpressure`, `failed`, `load_lkw`, `utilization_pct` …).

**Kalibracja (wartości domyślne, aktywna migawka na żywo):** Etap 1 pokazuje 4 odciążone i 3 dodatkowo obciążone autostrady (lejek); etap 9 pokazuje 18 odciążonych, 0 dodatkowo obciążonych autostrad, 2 terminale z przeciwciśnieniem i około 282 000 zaoszczędzonych ciężarówek/dzień (w tym 10 % rebound). Bez rebound i przeciwciśnienia wartość modelowa wynosi około 315 000 ciężarówek/dzień. Wartości te są deterministycznie odtwarzalne z danych i ustawień.

## 5. Kolektor danych na żywo (moduł A)

`scripts/fetch_live_traffic.py` używa wyłącznie standardowej biblioteki Pythona i odpytuje otwarte API autostrad (`src_09`) dla 13 niemieckich autostrad tranzytowych (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81; Roadworks i Warnings). Dla każdej autostrady:

`Tłumienie = max(0,70; 1 − min(0,22; 0,018·√budowy) − min(0,08; 0,03·√ostrzeżenia))`

Wartość korytarza to minimum przypisanych autostrad; korytarze nie-niemieckie otrzymują `status: "not_covered"` i współczynnik 1,00. Przy timeoutach lub błędach HTTP kolektor nie przerywa pracy, lecz dla dotkniętej drogi zapisuje `status: "fallback"` ze współczynnikiem 1,00 i dokumentuje błąd. Workflow GitHub Actions `.github/workflows/live-data.yml` uruchamia się co godzinę (cron `17 * * * *`) i przez `workflow_dispatch`, waliduje JSON i commituje `data/live_snapshot.json` tylko przy zmianie. Commit automatycznie uruchamia `pages.yml`; pętla nieskończona nie powstaje, ponieważ `live-data.yml` nie reaguje na `push`.

## 6. Regionalny model dobrobytu i pull (NUTS-2)

Podstawą danych jest 279 regionów NUTS-2 w Europie kontynentalnej z Eurostat GISCO (1:20 mln, 2021) z PKB na mieszkańca w PPS w % średniej UE-27 (Eurostat `tgs00006`, najnowsza dostępna wartość na region, stan danych 2024; `src_10`). Regiony poza UE-27 (UK, CH, NO, Bałkany Zachodnie) częściowo nie mają wartości porównawczej UE-27; dla modelu grawitacyjnego przyjmuje się wtedy pomocniczo 100 %. Warstwa jest renderowana jako delikatna choropleta (`fillOpacity` 0,26) **pod** trasami i rombami.

**Model (deterministyczny, `src_16`):** Dla każdego regionu `r` z indeksem PKB/PPS `g_r` i centroidem `c_r` oblicza się odległości haversine do wszystkich aktywnych, nieuszkodzonych węzłów TSB `h` (podłączone terminale).

- `d1, d2`: odległość do najbliższego, względnie drugiego najbliższego węzła.
- Osiągalna masa gospodarcza: `M_r = Σ (w_h · clamp(g_h/100; 0,4; 1,8) · e^(−d_h/600)) / Σ w_h`, z wagą węzła `w_h = (super-węzeł ? 1,75 : 1) · (0,6 + 0,4 · pressure/5)` i `g_h` = PKB/PPS najbliższego regionu NUTS-2 węzła.
- Amplituda masy: `massAmp = 0,45 + 0,55 · min(1; 1,9 · M_r)`.
- Współczynnik doganiania: `catchup = clamp((130 − g_r)/50; 0,35; 1,6)` – regiony strukturalnie słabsze korzystają bardziej.
- Dojrzałość sieci: `maturity = aktywne węzły / 41`; `stageScale = 0,40 + 0,60 · maturity`.

**W promieniu 250 km** (`d1 ≤ 250 km`, `zasada e-ciężarówek poniżej 250 km`):

`Dostęp = 1 − 0,5 · d1/250` (1,0 w węźle → 0,5 przy 250 km), `LocalBonus = 1,0` do 75 km, inaczej 0,85.

`Pull = 22 · Dostęp · LocalBonus · catchup · massAmp · stageScale`

Dla regionów **między dwoma węzłami bez własnego bliskiego węzła** (`d1 > 90 km` i `d2 ≤ 250 km`) odejmuje się potrącenie tranzytowe `4,5 · maturity · (1 − (d2 − d1)/250)` (efekt słomki w przestrzeni pośredniej).

**Poza 250 km:**

`Odpływ = 20 · min(1; (d1 − 250)/500) · maturity · (0,65 + 0,35 · min(1,5; g_r/110)) · (0,55 + 0,45 · massAmp)`

`Delta = clamp(dodatni impuls − potrącenie − odpływ; −25; +25)`, zaokrąglone do 0,1.

**Klasyfikacja:** `Delta ≥ +4` → impuls doganiania (zielony/turkusowy), `Delta ≤ −3` → presja odpływu/efekt słomki (czerwony/pomarańczowy), pomiędzy neutralny. W etapie 0 nie ma aktywnych węzłów, wszystkie regiony są neutralne (delta 0). Z każdym etapem rozbudowy rośnie liczba regionów w promieniu doganiania; obszary peryferyjne bez podłączenia do TSB (np. Skandynawia, Wyspy Brytyjskie, części Europy Południowo-Wschodniej) coraz bardziej popadają w odpływ. Tryb można w panelu bocznym przełączać między **„Obecny dobrobyt (PKB/PPS)”** (choropleta według `g_r`) i **„Efekt pull TSB (delta)”**; popup regionu pokazuje nazwę, kraj, PKB/PPS, rok, odległość do najbliższego węzła, pull delta, klasyfikację i osiągalną masę gospodarczą.

**Granice:** Model grawitacyjny jest heurystyczną pomocą scenariuszową i komunikacyjną. Nie odwzorowuje efektów równowagi ogólnej, przeniesienia ani cen gruntów; centroidy są środkami ciężkości powierzchni, a nie centrami ważonymi ludnością; współczynniki są ustawialnymi założeniami modelowymi (`src_16`), a nie oszacowanymi ekonometrycznie elastycznościami.

## 7. Powiązanie danych i źródeł

| Plik | Zawartość | Źródło |
|---|---|---|
| `data/live_snapshot.json` | Budowy/ostrzeżenia na żywo, współczynniki tłumienia | `src_09` |
| `data/nuts2_prosperity.geojson` | 279 regionów NUTS-2, PKB/PPS, centroidy | `src_10` |
| `data/terminals.json` | 41 terminali w tym `baseline_teu_day`, `max_teu_day` | Mapa referencyjna + `src_15` (założenie modelowe) |
| `data/sources.json` | Centralny wykaz źródeł i referencji | wszystkie |
| `js/simulation.js` | Silnik grafu, przeciwciśnienia, rebound i grawitacji | – |

Wszystkie wartości empiryczne w dokumencie i w popupach są referencjonowane przez `data/sources.json`; parametry modelu są tam oznaczone jako `type: "model_assumption"` i można je zmieniać w kalkulatorze wrażliwości.
