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

**Granica Cargo (H2):** 10 % nachylenia, promień 45 m, 3,3/4,2 kWh/km i 0,27/0,87 €/km to wartości referencyjne TSB pasażerskiego/tramwaju; dla TSB Cargo (150 km/h, 180 kontenerów/h, udokumentowane do ~50 km) przeniesienie na korytarze 150 km jest otwartym zadaniem walidacji technicznej.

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
- **Wartość bieżąca NKI (oddzielnie od BCR):** **+360,6 mln €** w bazie; bezwymiarowe **BCR** wynosi **1,054** (korzyści/koszty). Z 25 % buforem ryzyka (jednolicie na bazowy CAPEX z węzłami = 4 593,75 mln €) NKI jest ujemne (−1 296,0 mln €, BCR 0,844). **Tryb uczciwy:** rebound 10 % → −338 mln €; odliczenia etapu 9 z rebound (13,36 %) → −573 mln €; budowa 3,5 roku → −62,3 mln €; łącznie → −939 mln €.
- **Ujęcie FRP:** Autobahn GmbH planuje w latach 2025–2029 około 60 % całkowitego zapotrzebowania na samo utrzymanie; potrzeby utrzymaniowe rosną o +69 % wobec 2021–2025 (`src_06`). Porównanie z drogą musi zatem obejmować długoterminowe ścieżki utrzymania i kosztów zewnętrznych, nie tylko inwestycje pierwotne.

**Klasyfikacja Monte Carlo (M1, N = 10 000, seed 20261225):** Wartość punktowa +360,6 mln € (BCR 1,054) leży na górnej krawędzi własnego rozkładu. Baza: NKI p10 −3 278, p50 −1 126, p90 +828 mln €; P(NKI > 0) = 23,4 %; mediana zwrotu 66,6 lat; mediana CAPEX 24,69 mln €/km. Z 25 % buforem ryzyka: P(NKI > 0) = 4,3 %; wszystkie opcje multi-utility: 34,7 % (z buforem 7,4 %). Jako izolowany projekt towarowy NKI jest ujemny w większości światów; rentowność zależy od sprzężenia sektorowego (fundusz energii/HVDC), łączenia i etapowego startu pilotażu (Baulos 0). Zdyskontowane TCO (1,8 %): TSB 6 627 vs kolej 17 971 mln € = +11,3 mld €; symetryczna wrażliwość OPEX 2,2 % vs 2,2 % p.a. = +7,25 mld €. Korzyści przewozów pasażerskich KDP Drezno–Praga nie są ujęte.

### 5.2 Rozdział NKI/BCR, tryb uczciwy i bufor ryzyka (Fala B)

| Wskaźnik (P1, baza) | Referencja brutto | Rebound 10 % | Odliczenia etapu 9 13,36 % | Budowa 3,5 roku | Łącznie |
|---|---:|---:|---:|---:|---:|
| NKI (mln €) | +360,6 | −338,1 | −572,9 | −62,3 | −939,3 |
| BCR (korzyści/koszty) | 1,054 | 0,949 | 0,913 | 0,991 | 0,858 |

Tryb uczciwy jest deterministycznie zaimplementowany w `js/economics.js` i objęty testem `tests/simulation.test.mjs`. TCO stosuje wartości zdyskontowane (1,8 %): TSB **6 627 mln €** vs kolej **17 971 mln €** = **+11,3 mld €** (bez dyskonta +16,6 mld €). Symetryczna wrażliwość OPEX (2,2 % vs 2,2 % p.a.) daje **+7,25 mld €**. Korzyści pasażerskie KDP Drezno–Praga nie są wycenione w kalkulatorze towarowym. Bufor ryzyka wynosi jednolicie **4 593,75 mln €**.

## 5.1 Spółdzielcza warstwa dystrybucji i finansowania na cost_ledgerze fali 2

Warstwa SCE (governance: `docs/03` sekcja 3.1; parametry: `data/cooperative_model.json`; silnik: `js/cooperative_model.mjs`; testy: `tests/cooperative_model.test.mjs`) jest wyraźnie **warstwą dystrybucji i finansowania** na rocznych wierszach przychodów netto istniejącego `cost_ledger` z `js/power_core.mjs` — nie drugą, równoległą rachunkowością kosztów. Każdy wiersz ledgeru ma dokładnie jedną dyspozycję:

| Wiersz ledgeru (`annual_mio_eur_per_year` lub `pv_mio_eur`) | Dyspozycja | Zastosowanie w spółdzielni |
|---|---|---|
| `transport_benefit` | `goods_pot_netting` | Raz w funduszu towarowym; z `transport_opex` tworzy jego przychód netto |
| `transport_opex` | `goods_pot_netting` | Jedna pozycja nettingowa w funduszu towarowym; brak drugiego odliczenia OPEX |
| `pv_energy_value` | `energy_pot` | Raz w funduszu energii; brak drugiego podziału PV |
| `tsb_capex` | `financing_reference_only` | Tylko odniesienie finansowe/zabezpieczeniowe (wartość bieżąca); nie jest częścią funduszy, poolu ani rabatów |
| `grid_redispatch_cost` | `excluded_system_cost` | Wiersz kosztów systemowych; nie jest dzielony ani dwukrotnie księgowany w rabatach |
| `grid_eens_cost` | `excluded_system_cost` | Wiersz kosztów systemowych; nie jest dzielony |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Już ujęte jako synergia kosztowa w ledgerze fali 2; brak dodatkowej wypłaty lub podwójnego liczenia |

**Obliczenie (deterministyczne, bez kosztów równoległych):** `G_net = transport_benefit + transport_opex`; `E_net = pv_energy_value`; dla odcinka `s`: `R_s = goods_ledger_share_s × G_net + energy_ledger_share_s × E_net` (udziały odcinków w każdym funduszu = 100 %). Dwustopniowy pool: `Pool_s = pool_share × max(0, R_s)`, `Direct_net_s = R_s − Pool_s`; domyślnie 65 % bezpośrednio / 35 % pool sieciowy, granice 60–70 % / 30–40 %. Wypłata bezpośrednia: `A_i,s = (P_energy_i,s / Σ_j P_energy_j,s) × E_direct,s + (P_goods_i,s / Σ_j P_goods_j,s) × G_direct,s`; dywidenda poolu sieciowego: `Pool_total × P_total_i / Σ_global P_total`. Punkty: `P_energy = units × energy_factor(aktor) × early_bonus(miesiące) × m_tranche(transza)` i `P_goods = units × goods_factor(aktor) × early_bonus(miesiące) × m_tranche(transza)` (czynniki, zakresy i bonus w `data/cooperative_model.json`). Konserwacja/rezerwa są już zawarte w istniejącym podejściu OPEX/ledger i nie są ponownie odejmowane.

**Drabinka transz i zasady ochrony przed finansowymi spekulantami (bez wycieku z poolu):** Oprócz czynnika aktora i bonusu szybkiej budowy działa ryzyko-ważony mnożnik transzy `m_tranche`: T0 inicjatorzy (planowanie i odcinek 0 przed rozpoczęciem budowy) `1,50`, T1 wcześni uczestnicy (faza budowy) `1,25`, T2 regularna eksploatacja/refinansowanie `1,00`. Obowiązuje `P_eff = P_basis × f_actor × m_tranche`; podział pozostaje normalizowany przez `Σ P_eff`, więc 100-procentowa konserwacja funduszy i poolu jest dokładnie zachowana. Zasady ochrony (`anti_takeover_rules`, `[założenie modelowe]`): (1) transfer reset — bonus jest przypisany do osoby (minimalny okres posiadania T0 10 lat, T1 7 lat) i przy odsprzedaży osobom trzecim spada do `1,00`; (2) limit głosów SCE — „jeden członek, jeden głos” lub ograniczone wielokrotne prawa głosu zgodnie z art. 59 rozporządzenia o SCE (maks. 5 głosów), brak wpływu T2 na statut, opłaty lub Open Access; (3) pierwszeństwo cashflow — w funduszu energii T0/T1 są obsługiwane w pierwszej kolejności, T2 jest ograniczony pułapem 10 % bezpośredniego funduszu energii odcinka, a nadwyżka jest proporcjonalnie redystrybuowana do T0/T1 w tym samym odcinku. Wkłady referencyjne odcinka 0 są przypisane do T0/T1/T2 według fazy wejścia (np. Max Bögl/zakład Sengenthal T0, sektor publiczny T1, bank T2).

**Strażnik anty-double-counting i dowód:** `guard` sprawdza unikalną dyspozycję, jednokrotne użycie każdego wiersza, wykluczenie wierszy systemowych/CAPEX/synergii z podziału, konserwację funduszy i poolu, granice poolu, nieujemność punktów, Open Access, zasadę słupa i rozdział finansowania. Testy mutacyjne w `tests/cooperative_model.test.mjs` dowodzą: zmiany `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` i `tsb_capex` nie zmieniają żadnej wypłaty; `pv_energy_value` działa dokładnie raz tylko w funduszu energii; `transport_opex` działa dokładnie raz w funduszu towarowym; CAPEX pozostaje czystym odniesieniem finansowania. Fault-injection (`ledger_double_count`, `pool_leak`, `open_access_exclusive`) uruchamia guard. W fixture referencyjnym (P1 z 150 km PV na trasie, 1,8 %) otrzymujemy `G_net = 110,544`, `E_net = 19,950`, razem `1około 3094 mln €`; pool sieciowy `45,673 mln €`; udziały bezpośrednie P1 `56,430` i przeprawa alpejska `28,391 mln €`; transfer solidarnościowy P1 `−2,032` / Alpy `+2,032 mln €` przy zachowanej sumie.

**Warstwa finansowania:** CAPEX (`tsb_capex` w biegu referencyjnym −3 675 mln € wartości bieżącej) jest wyłącznie odniesieniem zabezpieczeniowym i finansowym i nie jest wypłacany. Orientacyjne instrumenty (`[Założenie modelowe]`): udziały SCE/wkłady rzeczowe (cel 35 %), udziały uprzywilejowane/zielone obligacje infrastrukturalne bez dominacji głosów (40 %), podporządkowane/ograniczone publiczne udziały kotwiczne i poręczenia (15 %), dotacje CEF/TEN-T (10 %). Wniesione służebności, prawa zabudowy i prawa do tras wzmacniają bazę kapitału własnego i zabezpieczeń dla EIB/KfW/obligacji projektowych, ale nie zastępują płynności budowlanej. Punkty przeglądu prawnego i pomocy publicznej (rozporządzenie SCE, art. 107 TFUE/GBER/DAFI, Open Access CEF/TEN-T, wycena wkładów) są w `docs/03` sekcji 3.1 i `data/cooperative_model.json`; jest to koncepcja strukturalna, a nie porada prawna.

**Obliczenie referencyjne odcinka budowy 0:** Segment referencyjny `baulos0_reference` w `data/cooperative_model.json` dzieli strumień dystrybucji ledgeru fali 2 na `B0_AXIS` (0a oś północno-zachodnia Sengenthal–A6/Südwesttangente–Bayernhafen/GVZ, 50 % towary / 45 % energia), `B0_FEUCHT_LOOP` (pętla offline park przemysłowy Feucht/A6, 20 % towary / 20 % energia) i `B0B_REGENSBURG` (0b oś południowo-wschodnia Sengenthal–A3–bayernhafen Ratyzbona, 30 % towary / 35 % energia). W deterministycznym fixture (`tests/cooperative_model.test.mjs`) całkowite wypłaty pozostają dokładnie na `G_net + E_net = 1około 3094 mln €` (pool sieciowy `45,673 mln €`); Max Bögl jest ujęty jako `industrial_anchor` ze ścieżką referencyjną 860 m tor testowy/bocznica zakładowa, oś 0b wzmacnia podwójny hub Norymberga + Ratyzbona wobec niskiego stanu Dunaju, a mutacje `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` i `tsb_capex` nie zmieniają żadnej wypłaty odcinka 0. Role logistyczne obejmują zaopatrzenie zakładu w materiały sypkie z obu portów (Norymberga/GVZ i Ratyzbona) oraz dostawę elementów na budowy, np. P2 do Pragi. Autobahn GmbH des Bundes jest reprezentowana w segmencie referencyjnym odcinka 0 jako `highway_partner` (pasy skrajne/obszary wiązania, koordynacja § 9 FStrG) dwoma wkładami; korytarz pozostaje wstępnie obciążonym korytarzem wiązania z obniżonym ryzykiem sporów (nie zwolnionym z pozwoleń). Parametry logistyki budowy (`data/cost_model.json#baulos0_logistics`) są `pilot_only` (0a/0b) i nie wpływają na regularny CAPEX.

## 6. Granice i otwarte punkty

- Wszystkie wartości CAPEX są założeniami planistycznymi; wyniki przetargów i badania gruntu/ochrony przyrody dla konkretnej lokalizacji mogą znacznie się różnić. Zakres 20–35 mln €/km w kalkulatorze czyni to ryzyko widocznym.
- Kalkulator BCR jest uproszczonym, przejrzystym szacunkiem kosztów i korzyści, a nie pełną oceną BVWP (brak efektów czasu podróży, dostępności lub efektów indukowanych, brak cen cienia pracy/ziemi).
- Efekt rebound nie jest w kalkulatorze BCR odjęty jako strata dobrobytu; symulacja pokazuje go oddzielnie.
- Pełną rozbudowę UE należy czytać jako górną granicę (suma wszystkich segmentów sieci), a nie jako finansowalny program jednostkowy.
- Miejska krytyka kosztów (`src_03`) i zatrzymanie projektu w Norymberdze (`src_02`) są celowo udokumentowane jako pozycje przeciwne; wzmacniają one koncentrację na intermodalnych korytarzach dalekobieżnych zamiast miejskich systemów wyspowych.

> **Ramowanie M7: `reliefRules` i `tsbShiftPct` to egzogeniczne wejścia przeniesienia (scenariusza), nie endogeniczny model popytu, wyboru trasy czy elastyczności; model deterministycznie sprawdza routing, łączenie, fizyczną przepustowość krawędzi, wąskie gardła i przeciwciśnienie.**
