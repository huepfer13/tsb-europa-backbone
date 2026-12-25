# TSB Europa-Backbone – Topologia sieci i etapy rozbudowy

> **W skrócie:** 41 rzeczywistych terminali, 18 autostrad tranzytowych, 10 niewypełnionych makro-rombów, 11 tras pilotażowych, 8 poprzeczek/dowiązań i 10 etapów rozbudowy od 2026 do 2055 – uzupełnionych koleją TEN-T, 10 śródlądowymi drogami wodnymi/kanałami i 3 autostradami morskimi short sea jako istniejącą warstwą tabu.

## 1. Topologia w jednym zdaniu

TSB Europa-Backbone to **ogólnoeuropejska kolczuga**: dziesięć zamkniętych makro-rombów (Z1–Z10) tworzy oczka, a trasy pilotażowe (P1–P10 w tym P4a/P4b) i poprzeczki domykają i zagęszczają oczka. Każdy romb jest skonstruowany tak, aby po awarii jednej krawędzi możliwy pozostał objazd pozostałymi krawędziami (**redundancja N-1**). Romby są na mapie **niewypełnione** (`fillOpacity: 0`) i wyraźnie różnią się kolorami; oznaczają korytarze, a nie powierzchnie.

## 2. Architektura północna: żaden pierścień przez Fehmarn

Tunel pod Fehmarnbelt pozostaje **ściśle koleją TEN-T** i nie jest prowadzony jako pierścień TSB przez Belt. Nie powstaje zatem konkurencja dla kolei ani połączeń promowych na Bałtyku. Architektura północna TSB stawia zamiast tego na trzy elementy:

- **Dowiązanie TSB Lubeka-Travemünde (Skandinavienkai) – Hamburg CTA** (poprzeczka B1, 75 km, etap 5): krótkie, wydajne dowiązanie między Skandinavienkai a Hamburgiem.
- **P7: Lubeka-Travemünde – GVZ Berlin Süd (Großbeeren) – Poznań – Warszawa-Praga** (780 km, etap 5): ciągła oś od Bałtyku przez Berlin i Poznań do Warszawy.
- **P6: Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga** (340 km, etap 5): bezpośredni most portowy Bałtyku z głębokowodnego portu Gdańsk w polskie zaplecze.

Trasa P7 przecina przy Poznaniu oś wschód–zachód (ok. 52,40° N, 16,92° E) i biegnie zatem geograficznie po osi Berlin–Poznań–Warszawa, nie tworząc tam dodatkowego terminala.

## 3. Makro-romby (kolczuga, niewypełnione)

| ID | Makro-romb | Etap | Obwód | Węzły / przebieg | Funkcja |
|---|---|---|---|---|---|
| Z1 | Czeski romb | 3 | 1 120 km | Norymberga/Feucht – Drezno – Praga – Wiedeń – Linz – Norymberga/Feucht | Komórka rdzeniowa Europy Środkowej; domknięcie pierścienia N-1 wokół Rudaw |
| Z3 | Port–zaplecze | 4 | 1 450 km | Duisburg Logport – Lehrte – Drezno – Frankfurt Ost – Duisburg Logport | Łączy porty Morza Północnego/Renu z zapleczem i osiami wschodnimi |
| Z10 | Dunaj–Adriatyk | 4 | 1 240 km | Wiedeń – Budapeszt – Triest – Linz – Wiedeń | Dostęp do Adriatyku i korytarz dunajski; alternatywa przy niskiej wodzie |
| Z4 | Romb północno-wschodni (Berlin) | 6 | 1 320 km | GVZ Berlin Süd – Warszawa – Praga – Drezno – GVZ Berlin Süd | Podłącza północny wschód do kolczugi |
| Z9 | Romb polski | 6 | 1 180 km | Warszawa – Sławków – Brno – Praga – Łódź – Warszawa | Otwiera Polskę i najbardziej wschodni szerokotorowy/węzeł intermodalny Sławków |
| Z2 | Ren–Rodan | 7 | 1 380 km | Norymberga/Feucht – Frankfurt Ost – Bazylea – Lyon – Stuttgart – Norymberga/Feucht | Oś Ren–Rodan z połączeniem szwajcarskim |
| Z5 | Alpy Zachodnie | 7 | 980 km | Bazylea – Lyon – Turyn – Mediolan – Bazylea | Domknięcie pierścienia Alpy Zachodnie (Lyon–Turyn) z połączeniem Włoch |
| Z6 | Francja | 8 | 2 150 km | Paryż – Lyon – Marsylia-Fos – Bordeaux – Paryż | Narodowy romb francuski z dostępem do Atlantyku i Morza Śródziemnego |
| Z7 | Półwysep Iberyjski | 8 | 1 650 km | Barcelona – Madryt – Algeciras – Walencja – Barcelona | Półwysep Iberyjski wraz z pirenejskim mostem szerokości torów (P5) |
| Z8 | Włochy | 8 | 1 680 km | Mediolan – Werona – Triest – Neapol – Genua – Mediolan | Romb włoski z wybrzeżem Adriatyku, Tyrreńskim i Liguryjskim |

**Dlaczego niewypełnione?** Romby są korytarzami pierścieniowymi. Wypełnienie powierzchni zasłoniłoby autostrady, drogi wodne i koleje TEN-T oraz fałszywie sugerowałoby roszczenia powierzchniowe. Obrys (z `fillOpacity: 0`) i wyśrodkowana etykieta komórki jednoznacznie identyfikują komórkę.

## 4. Trasy pilotażowe P1–P10

Numeracja podąża za koncepcją referencyjną: P4 jest prowadzone jako **P4a** i **P4b**; daje to 11 segmentów liniowych.

| ID | Etap | Długość | Przebieg | Cel |
|---|---|---|---|---|
| P1 | 1 | 150 km | Drezno-Friedrichstadt – Praha-Uhříněves | Pierwszy most portowy przez Rudawy; odciąża A17/D8 |
| P4a | 1 | 150 km | Hamburg CTA – MegaHub Lehrte | Most portowy Morza Północnego w głąb lądu |
| P4b | 1 | 205 km | Rotterdam Maasvlakte II – Duisburg Logport | Ujście Renu–Zagłębie Ruhry; odciąża A3/A12 |
| P2 | 2 | 280 km | GVZ Norymberga/Feucht – Plzeň-Nýřany – Praha-Uhříněves | Podłączenie super-węzła do Czech |
| P3 | 2 | 200 km | GVZ Norymberga/Feucht – DUSS Kornwestheim (Stuttgart) | Południowoniemieckie połączenie wschód–zachód |
| P9 | 4 | 245 km | WienCont – BILK Budapeszt | Dowiązanie Dunaj–Adriatyk |
| P6 | 5 | 340 km | Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga | Bezpośredni most portowy Bałtyku Gdańsk–Warszawa |
| P7 | 5 | 780 km | Skandinavienkai (Lubeka) – GVZ Berlin Süd – Poznań – Warszawa-Praga | Oś północna bez pierścienia Fehmarn |
| P8 | 7 | 290 km | Quadrante Europa (Werona) – Milano Melzo – SITO Orbassano (Turyn) | Zagęszczenie północnych Włoch |
| P10 | 7 | 310 km | Lyon Vénissieux – SITO Orbassano (Alpy Zachodnie) | Bezpośredni most Lyon–Turyn |
| P5 | 8 | 420 km | Barcelona BEST – Marseille-Fos 2XL (Pireneje) | Pirenejski most szerokości torów (standardowa szerokość w eksploatacji TSB) |

## 4.1 Odcinek budowy 0 – bawarski rdzeń: Norymberga ↔ pętla Feucht ↔ Sengenthal ↔ Ratyzbona (rozbudowa dwukierunkowa)

Odcinek budowy 0 jest przedetapem logistyki budowy **przed etapem 1** i nie zmienia istniejących 10 etapów, 41 terminali ani 11 tras pilotażowych. Czyni Europa-Backbone fizycznie startowalnym i służy zarazem jako rzeczywisty segment referencyjny systemu punktowego SCE (`docs/03` sekcja 3.1, `docs/05` sekcja 5.1, `data/cooperative_model.json#baulos0_reference`). Wszystkie długości, współrzędne i parametry to **[Założenie modelowe]**; fizyczne prowadzenie trasy i pozwolenia pozostają otwarte.

**Odcinek budowy 0a (rdzeń pilotażowy, ~38 km oś + ~6,5 km pętla):**
- **Start w zakładzie prefabrykatów Max Bögl Sengenthal:** seryjna produkcja belek i słupów, **860 m tor testowy TSB (od 2012)** oraz **zakładowa bocznica kolejowa z Neumarkt (Górny Palatynat, od 1992)**. Surowce (kruszywa, cement, stal sprężająca, bębny kabli 525 kV) przyjeżdżają koleją; słupy i belki jadą do frontu montażu **budową przed czołem** po przedłużonym torze testowym lub rosnącym shuttlu budowlanym — bez lawiny ciężarówek.
- **Oś główna / bypass tranzytowy:** zakład Sengenthal – A6/Südwesttangente – **bayernhafen Norymberga / GVZ & Feucht**; tranzyt pozostaje z prędkością szlakową.
- **Pętla offline park przemysłowy Feucht / A6:** zwrotnica do zamkniętej jednokierunkowej pętli, automatyczne obsługiwanie przystanków interesariuszy (dworzec kontenerowy/GVZ, hub dystrybucyjny parku, przekazanie A6/A73), zwrotnica wjazdowa z rampą przyspieszającą i cyfrowym **slot merging** z powrotem do strumienia tranzytowego. Przy pełnych stacjach jednostka wykonuje kolejne okrążenie lub korzysta z toru buforowego; korytarz główny nigdy nie jest blokowany.
- **Natychmiastowa korzyść:** wahadłowy ruch kontenerowy port ↔ dworzec kontenerowy ↔ huby parku odciąża Südwesttangente, A6 i A73; bayernhafen Norymberga staje się **Extended Gate Rotterdam** (zautomatyzowany hub śródlądowy).
- **Rozbudowa dwukierunkowa z centralnego hubu budowy Sengenthal:** budowa przed czołem rośnie na północny zachód (0a: Sengenthal → pętla Feucht → Bayernhafen Norymberga/GVZ, ~38 km oś + ~6,5 km pętla) i na południowy wschód (0b: Sengenthal → oś A3 → **bayernhafen Ratyzbona**, ~65–70 km, stały cel). 0b niezależnie od pogody omija **górny Dunaj wraz ze śluzami Main-Dunaj** wrażliwy na niski stan wody i łączy Norymbergę + Ratyzbonę w wysoce redundantny bawarski **podwójny hub**; nie zastępuje drogi wodnej, lecz jest odpornym mostem lądowym.
- **Materiały sypkie z obu portów i dostawa elementów na budowy:** Osią 0a/0b i bocznicą zakładową **oba bawarskie porty (Norymberga/GVZ i Ratyzbona)** zaopatrują zakład Sengenthal w materiały sypkie i surowce (kruszywa, cement, stal sprężająca, bębny kabli 525 kV); zakład dostarcza natomiast belki i słupy z produkcji seryjnej na budowy Backbone — np. na **trasę do Pragi (P2: GVZ Norymberga/Feucht – Pilzno – Praha)**.

**Ramy planistyczno-prawne – wstępnie obciążony korytarz wiązania z obniżonym ryzykiem sporów (nie korytarz zwolniony z pozwoleń):** Przebieg wzdłuż **A3** (w kierunku Ratyzbony) oraz **A6 / A73 / Südwesttangente** (w kierunku Feucht/Norymbergi) wykorzystuje **zasadę wiązania (Bündelungsgebot)** i tereny już obciążone; zmniejsza to nową fragmentację krajobrazu i ułatwia ocenę środowiskową (UVP), która pozostaje obowiązkowa. W modelu zakotwiczono cztery konkretne przeszkody:
- **Strefa zakazu zabudowy (§ 9 FStrG):** 40 m zakazu zabudowy / 100 m ograniczenia budowlanego od krawędzi jezdni; obowiązkowa zgoda **Autobahn GmbH des Bundes** (ochrona przed uderzeniem słupów, dostępy serwisowe, zachowanie możliwości poszerzenia pasów).
- **Własne prawo planistyczne branży:** Kolej magnetyczna nie podlega prawu drogowemu ani klasycznemu prawu kolejowemu, lecz **Allgemeines Magnetschwebebahngesetz (AMbG)** i odrębnej procedurze zatwierdzenia planu z UVP – także bezpośrednio obok autostrady.
- **Status zatwierdzenia (listopad 2025):** Ogólne zezwolenie na eksploatację publicznych linii kolei magnetycznej na podstawie § 5 AMbG zostało wydane (EBA, 19.11.2025, TSB Betrieb GmbH) – **nie jest to blankietowa zgoda na trasę**. Zatwierdzenie konkretnej trasy (w tym EIA, § 9 FStrG, rozjazdy/węzły) oraz przeniesienie parametrów TSB Cargo (obciążenia, praca ciągła, rozjazdy/przeładunek, interfejsy) na długie korytarze pozostają w ścieżce zatwierdzeń i weryfikacji.
- **Parametry cargo i governance:** Ogólne zezwolenie AMbG to dobry punkt startowy; w naziemnej eksploatacji towarowej wyniesienie zmniejsza konflikty z ruchem drogowym, ale nie zastępuje zatwierdzenia konkretnej trasy ani dowodu parametrów ciężkich/cargo (liniowe i punktowe obciążenia nośne/trasy, w tym środek ciężkości ładunku i dynamiczne wzmocnienia przy 150 km/h, rezerwy szczeliny powietrznej i siły magnetycznej dla ciężkich kontenerów, przypadki obciążeń rozjazdów/węzłów/energii hamowania, wiatr, skutki awarii) w pracy ciągłej. Rozszerzenie typu i cargo leży w interesie producenta, ale nie może być mieszane z governance spółdzielni w świetle zamówień i pomocy publicznej.
- **Obszary chronione na korytarzu:** **Las Cesarski w Norymberdze (Nürnberger Reichswald)** (status bannwald/obszar chroniony) między Sengenthalem, Feucht i bayernhafen Norymberga oraz wrażliwe odcinki dolin i lasów na osi A3 w kierunku Ratyzbony; ocena obszarów chronionych, bannwaldu i kompensacji pozostaje obowiązkowa.
- **Węzły zamiast wolnej trasy:** Wolna trasa obok autostrady jest relatywnie prostsza; właściwa praca pozwoleńcza skupia się na skrzyżowaniach autostradowych (**AK Norymberga-Południe / AK Altdorf**), **pętli parku przemysłowego Feucht** i wjazdach do **bayernhäfen**.
**Autobahn GmbH des Bundes** jest zakotwiczona w macierzy aktorów SCE jako partner infrastrukturalny dla pasów skrajnych/obszarów wiązania i koordynacji § 9 FStrG w zamian za ograniczone udziały backbone (`docs/03` sekcja 3.1, `data/cooperative_model.json`).

**Rozdzielenie kosztów (pilot vs. sieć regularna):** bocznica zakładowa, 860 m tor testowy i budowa przed czołem to wyłącznie logistyka odcinka 0 (`data/cost_model.json#baulos0_logistics`, `pilot_only: true`, `regular_network_capex_untouched: true`). Regularne koszty kilometrowe (domyślnie 22,5 mln €/km) i kalkulacja Europa-Backbone pozostają bez zmian; brak uogólniania korzyści pilota na P1/P2/P3, romby ani pełną rozbudowę UE.

**Zakotwiczenie w danych:** topologia w `data/tsb_network.json#baulos0` i `data/route_variants.json#baulos0_route`; flagi węzła południowego przy istniejącym terminalu `NUE` w `data/terminals.json` (liczba terminali pozostaje 41) oraz stały 0b-kotwica `REGENSBURG_HAFEN` w `data/tsb_network.json#baulos0.anchors` (poza listą 41 terminali); parametry logistyki budowy w `data/cost_model.json#baulos0_logistics`; segment referencyjny SCE w `data/cooperative_model.json#baulos0_reference`; deterministyczna weryfikacja w `tests/cooperative_model.test.mjs`.

## 5. Poprzeczki i dowiązania

| ID | Etap | Długość | Przebieg | Uwaga |
|---|---|---|---|---|
| B1 | 5 | 75 km | Lubeka-Travemünde (Skandinavienkai) – Hamburg CTA | Dowiązanie TSB **zamiast** pierścienia Fehmarn |
| B2 | 4 | 195 km | Antwerpia Deurganckdok – Duisburg Logport | Odnoga ślepa do rombu Port–zaplecze |
| B3 | 9 | 1 380 km | Budapeszt – Belgrad – Sofia – Pireus PCT | Oś bałkańsko-egejska |
| B4 | 9 | 1 120 km | Budapeszt – Constanța CSCT – Sofia-West | Domknięcie pierścienia Morze Czarne |
| B5 | 9 | 430 km | Praha-Uhříněves – Brno Heršpice – Sławków | Poprzeczka Czechy–Morawy–Polska |
| B6 | 9 | 350 km | Frankfurt Ost – MegaHub Lehrte | Zagęszczenie Ren–Men–Dolna Saksonia |
| B7 | 9 | 170 km | GVZ Norymberga/Feucht – Monachium-Riem | Dojazd do Brennera i zagęszczenie południowe |
| B8 | 9 | 570 km | Gennevilliers (Paryż) – Frankfurt Ost | Połączenie Francja–Europa Środkowa |

## 6. Istniejąca infrastruktura jako warstwa tabu

Istniejące sieci są prowadzone jako **warstwa tabu**: szkielet TSB nie tworzy konkurencji, lecz odciąża, łączy i zapewnia odporność.

### 6.1 Kolej TEN-T (7 korytarzy)

1. **Ren–Alpy / NEAT (Gotthard):** Rotterdam – Duisburg – Bazylea – Mediolan – Genua.
2. **Skandynawia–Morze Śródziemne (Brenner):** Hamburg – Hanower – Monachium – Werona.
3. **Kolej tunelem pod Fehmarnbelt (istniejąca / tabu):** Hamburg – Lubeka – Fehmarnbelt – Kopenhaga – Malmö. **Żaden pierścień TSB przez Belt.**
4. **Kolej Bałtyk–Adriatyk:** Gdańsk – Sławków – Wiedeń – Triest.
5. **Kolej Morze Północne–Bałtyk:** Rotterdam – Hanower – Berlin – Warszawa.
6. **Korytarz śródziemnomorski (kolej):** Algeciras – Walencja – Barcelona – Lyon – Mediolan – Budapeszt.
7. **Orient / wschodnie Morze Śródziemne (kolej):** Wiedeń – Budapeszt – Belgrad – Pireus.

### 6.2 Śródlądowe drogi wodne i kanały (10)

| Nr | Droga wodna | Typ | Uwaga |
|---|---|---|---|
| W1 | Ren | Rzeka | Najważniejsza śródlądowa droga wodna; ograniczenia przepustowości przy niskiej wodzie |
| W2 | Dunaj (do Constanțy) | Rzeka | **Ryzyko niskiej wody:** sezonowo zmieniające się poziomy; TSB jako całoroczny most lądowy |
| W3 | Men & Kanał Men–Dunaj | Kanał | Połączenie Ren–Dunaj; podłączenie Norymberga/Feucht |
| W4 | Łaba | Rzeka | Dowiązanie Hamburg–Drezno–Praga; możliwe okresy niskiej wody |
| W5 | Kanał Środkowo-Niemiecki / DEK | Kanał | Oś wschód–zachód z połączeniem z Kanałem Łaba–Hawela i Berlinem |
| W6 | Mozela | Rzeka | Dowiązanie Renu dla Lotaryngii i Luksemburga |
| W7 | Rodan & Saona | Rzeka | Oś południowej Francji do Marsylii-Fos |
| W8 | Sekwana | Rzeka | Paryż/Gennevilliers jako węzeł portu śródlądowego |
| W9 | Pad | Rzeka | Północnowłoska droga wodna w kierunku Adriatyku |
| W10 | Odra & Kanał Gliwicki | Rzeka/kanał | Droga wodna w kierunku Górnego Śląska; uzupełnia polski romb |

### 6.3 Short Sea Shipping (3 autostrady morskie)

- **Morze Północne–Kanał La Manche–Gibraltar–Morze Śródziemne:** Rotterdam – Atlantyk – Algeciras – Walencja – Barcelona – Marsylia – Genua.
- **Bałtyk (Lubeka–Gdańsk–Skandynawia):** Skandinavienkai – Kopenhaga – Gdańsk.
- **Adriatyk–Morze Egejskie (Triest–Pireus):** Triest – Adriatyk – Pireus.

## 7. 10 etapów rozbudowy 2026–2055

Etapy osi czasu 0 do 9 to dziesięć etapów rozbudowy. Wartości wskaźników pochodzą z modelu mapy (zaokrąglone; Ø obciążenie autostrad = średnia arytmetyczna z 18 korytarzy).

| Etap | Okres | Fokus | Nowe w tym etapie | Terminale | TSB km | Zaoszczędzone ciężarówki/dzień | Ø obciążenie bez → z TSB |
|---|---|---|---|---|---|---|---|
| 0 | 2026 | Stan obecny bez TSB | – | 0 / 41 | 0 | 0 | 116 % → 116 % |
| 1 | 2028–2030 | Pierwsze pilotaże | P1, P4a, P4b | 6 / 41 | 505 | 38 468 | 119 % → 107 % |
| 2 | 2030–2033 | Super-węzeł Norymberga/Feucht | P2, P3 | 9 / 41 | 985 | 61 947 | 121 % → 103 % |
| 3 | 2033–2036 | Czeski romb | Z1 | 13 / 41 | 2 105 | 97 064 | 125 % → 96 % |
| 4 | 2036–2039 | Port–zaplecze & Dunaj–Adriatyk | Z3, Z10, P9, B2 | 17 / 41 | 5 235 | 139 462 | 129 % → 87 % |
| 5 | 2039–2042 | Północne dowiązania & most portowy Bałtyku | P6, P7, B1 | 22 / 41 | 6 430 | 168 301 | 134 % → 83 % |
| 6 | 2042–2045 | Romb północno-wschodni i polski | Z4, Z9 | 24 / 41 | 8 930 | 193 312 | 138 % → 80 % |
| 7 | 2045–2048 | Ren–Rodan & Alpy Zachodnie | Z2, Z5, P8, P10 | 30 / 41 | 11 890 | 243 049 | 144 % → 70 % |
| 8 | 2048–2052 | Francja, Półwysep Iberyjski & Włochy | Z6, Z7, Z8, P5 | 37 / 41 | 17 790 | 293 338 | 150 % → 61 % |
| 9 | 2052–2055 | Pełna rozbudowa kolczugi | B3–B8 (Bałkany–Morze Egejskie, Morze Czarne, poprzeczki) | 41 / 41 | 21 810 | 90 202 (TSB: 103 680 / 515 887; spill 222 385) | 171 % → 140 % |

*Uwaga etap 9:* wartość symulacyjna z live tłumieniem i fizyczną przepustowością krawędzi (5 760 ekw. ciężarówki/den na podwójny tor): wolumen obsługiwany przez TSB **103 680 ciężarówek/dzień** z 515 887 całkowitych; zaoszczędzone **90 202 ciężarówek/dzień (−17,5 %)**, średnie obciążenie 171 % → 140 %, 18 przeciążonych krawędzi, spill **222 385 ciężarówek/dzień**; w tym 10 % rebound i 3 110 ciężarówek/dzień lejka. Wcześniejsza liniowa formuła długości bez fizycznej przepustowości została zastąpiona; `reliefRules` i `tsbShiftPct` to egzogeniczne wejścia scenariusza (M7).

**Wskazówka do czytania:** Etapy 4 i 9 zawierają dodatkowe poprzeczki (B2, względnie B3–B8), które nie zawsze są wymienione w krótkiej nazwie. Etap 5 zawiera z P7 i B1 architekturę północną bez pierścienia Fehmarn. W etapie 9 17 z 18 korytarzy autostradowych jest zielonych (< 70 %), MW7 (Rotterdam–Duisburg) z 70 % znajduje się w żółtym zakresie.

## 8. Model oddziaływania 18 autostrad tranzytowych

Wszystkie 18 korytarzy rośnie bez TSB do 2055 roku do 139–178 % obciążenia (wszystkie > 115 %, czyli obszar załamania). Z TSB obciążenie spada w zależności od aktywowanych reguł odciążenia i ograniczonego maksymalnego odciążenia 75 %.

**Wzory dla każdej autostrady `h` i etapu `s` z rokiem `Y(s)`:**

1. Współczynnik wzrostu: `G = (1 + annualGrowth_h)^(Y(s) − 2026)`
2. Bez TSB: `LKW_ohne = round(baseLkw_h × G)` i `Last_ohne = round(baseLoad2026_h × G)`
3. Odciążenie: `r = min(0,75; Σ pct dla wszystkich reguł z step ≤ s)`
4. Z TSB: `LKW_mit = round(LKW_ohne × (1 − r))` i `Last_mit = round(Last_ohne × (1 − r))`
5. Zaoszczędzone: `LKW_gespart = LKW_ohne − LKW_mit`

**Logika kolorów i statusów obciążenia (z TSB):**

| Obciążenie | Kolor | Status |
|---|---|---|
| > 115 % | Magenta `#ff0055` | Załamanie |
| 100–115 % | Czerwony `#ef4444` | Przeciążone |
| 85–99 % | Pomarańczowy `#f59e0b` | Wysokie obciążenie |
| 70–84 % | Żółty `#eab308` | Znormalizowane |
| < 70 % | Zielony `#10b981` | Płynne / odciążone |

**Założenia i granice:** Wartości bazowe 2026 (104–128 % obciążenia, 12 000–29 500 ciężarówek/dzień) i roczne stopy wzrostu (1,0–1,3 %) są założeniami planistycznymi z koncepcji referencyjnej. Model nie odwzorowuje budów, przebiegów dobowych, efektów przeniesienia między korytarzami, indukcji ani granic przepustowości poszczególnych terminali. Jest przejrzystą, deterministyczną heurystyką do komunikacji i porównywania scenariuszy – nie urzędową ekspertyzą. Reguły odciążenia są skalibrowane tak, aby uwiarygodniały rozbudowę odpowiednich tras TSB i poprzeczek.

## 9. Kategorie terminali i skala presji

| Kategoria | Liczba | Przykłady | Symbol |
|---|---|---|---|
| Terminal morski | 14 | Rotterdam Maasvlakte II, Antwerpia Deurganckdok, Hamburg CTA, Gdańsk Baltic Hub, Triest, Genua, Marsylia-Fos, Pireus | Kotwica |
| Terminal intermodalny / GVZ | 21 | Praha-Uhříněves, MegaHub Lehrte, Kornwestheim, Warszawa-Praga, Quadrante Europa (Werona), Madryt Vicálvaro | Kontener + tor |
| Terminal portu śródlądowego | 5 | Duisburg Logport, WienCont, Lyon Vénissieux, Gennevilliers, Linz-Stadthafen | Barka + fale |
| Super-węzeł GVZ / węzeł autostradowy | 1 | Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht | Gwiazda węzła |

**Presja towarowa (`pressure` 1–5):** Pierścień pulsacyjny skaluje się z presją od 14 px (stopień 1) przez 24 px, 36 px i 52 px do 72 px (stopień 5). Niepodłączone terminale pulsują ostrzegawczo-czerwono/pomarańczowo (presja 4–5 czerwony, 3 pomarańczowy, 1–2 bursztynowy). Gdy terminal jest podłączony w bieżącym etapie, puls zmienia się na szmaragdowo-zielony/cyjan i zmniejsza się do 65 % pierwotnej średnicy (−35 %).

## 10. Model mapy i danych

| Plik | Zawartość |
|---|---|
| `data/terminals.json` | 41 rzeczywistych terminali z typem, presją, etapem podłączenia, krótkim tekstem, krajem i współrzędnymi |
| `data/highways.json` | 18 autostrad tranzytowych z bazą ciężarówek/dzień, bazowym obciążeniem 2026, wzrostem, regułami odciążenia, współrzędnymi |
| `data/baseline_infra.json` | Kolej TEN-T (7), śródlądowe drogi wodne/kanały (10), short sea (3) oraz reguła tabu |
| `data/tsb_network.json` | Trasy pilotażowe (11), makro-romby (10, niewypełnione), poprzeczki (8), etapy rozbudowy (10) |

**Eksport GeoJSON** (`tsb_europa_backbone.geojson`) zawiera wszystkie aktywne w panelu bocznym warstwy dla bieżącego etapu – wraz z metrykami odciążenia na autostradę, statusem podłączenia terminala i `fill-opacity: 0` dla makro-rombów. Warstwy nieaktywne lub odznaczone poziomy nie są eksportowane.

**Mapy podkładowe:** Wyłącznie kafle Esri ArcGIS MapServer bez klucza API: Dark Gray Canvas (domyślnie, z etykietami referencyjnymi), Light Gray Canvas, World Topo Map i World Street Map. Żaden Carto, żaden serwer kafli OSM.

## 11. Otwarte punkty rozwoju sieci

- **Dowód przepustowości w węzłach:** Przepustowość przeładunkowa, powierzchnie buforowe i obsługa (e-ciężarówka, kolej, śródlądowa droga wodna) muszą być sprawdzone dla każdego terminala indywidualnie pod kątem lokalizacji.
- **Szczegółowe planowanie tras:** Linie na mapie są korytarzami między rzeczywistymi węzłami; fizyczne trasowanie (lokalizacja filarów, ochrona przyrody, bliskość osiedli, skrzyżowania) odbywa się w kolejnych etapach planowania.
- **Pozwolenia transgraniczne:** Zwłaszcza przekroczenia alpejskie, pirenejski most szerokości torów i Bałkany–Morze Egejskie wymagają procedur dwu- lub multilateralnych oraz standardów.
- **Odporność przy niskiej wodzie:** Dunaj mimo TSB pozostaje nośnym filarem; TSB tworzy dodatkowy wariant mniej zależny od pogody, ale nie zastępuje drogi wodnej.
- **Monitoring:** Każdy etap rozbudowy jest objęty monitoringiem przed i po (liczenie ciężarówek, udziały przeniesienia, CO₂, dostępność, koszty); mapa jest aktualizowana rzeczywistymi wartościami pomiarowymi.
