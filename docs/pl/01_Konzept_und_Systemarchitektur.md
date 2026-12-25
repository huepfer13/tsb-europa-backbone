# TSB Europa-Backbone – Koncepcja i architektura systemu

> **Myśl przewodnia:** Najpierw towary – wyniesiony, zautomatyzowany i dostępny bez dyskryminacji system transportowy dla europejskiego dalekobieżnego transportu towarowego. Transport pasażerski jest uwzględniany, ale nie wyznacza przebiegu tras.

## 1. Sytuacja wyjściowa i cel

Europejski drogowy transport towarowy stale rośnie, podczas gdy kluczowe autostrady tranzytowe już w 2026 roku na wielu odcinkach przekraczają nominalną granicę wydajności. Jednocześnie kolej TEN-T, śródlądowe drogi wodne i short sea stoją przed własnymi ryzykami dotyczącymi przepustowości, utrzymania i klimatu (np. powodzie, niska woda, budowy, brak specjalistów). Dodatkowy, **wyniesiony i zautomatyzowany szkielet** może zdjąć dalekobieżny transport ciężarowy z autostrad, nie konkurując z istniejącymi sieciami.

**TSB Europa-Backbone** wykorzystuje **Transport System Bögl (TSB)** jako technologię nośną: smukłe, wyniesione na filarach torowiska z prefabrykowanych elementów betonowych, automatycznie eksploatowane jednostki transportowe oraz kompaktowe węzły przeładunkowe przy istniejących terminalach intermodalnych, portach morskich i śródlądowych. Koncepcja sieci to **kolczuga z pierścieni (makro-rombów)** zamiast gwiazdy promienistej. Każda komórka jest zaprojektowana tak, aby po awarii jednej krawędzi możliwy pozostał objazd krawędziami sąsiednimi (**redundancja N-1**).

**Cele do 2055 roku**

- Przeniesienie **90 202 przejazdów ciężarówek dziennie** (wolumen obsługiwany przez TSB 103 680 z 515 887 wszystkich ciężarówek/dzień, −17,5 %) na szkielet TSB (wartość symulacyjna etap 9, 2055, fizyczna przepustowość krawędzi 5 760 ekw. ciężarówki/den na podwójny tor, w tym 10 % rebound; spill 222 385 ciężarówek/dzień).
- Podłączenie wszystkich **41 rzeczywistych terminali** w 16 krajach.
- Budowa **10 niewypełnionych makro-rombów**, **11 tras pilotażowych** (P1–P10 w tym P4a/P4b) i **8 poprzeczek/dowiązań** o łącznej dodanej długości tras i obwodów rombów około 21 800 km.
- **Brak konkurencji** dla kolei TEN-T, dróg wodnych i short sea: sieci te stanowią istniejącą warstwę tabu i są celowo wykorzystywane jako dowiązania.
- **Open access** dla wszystkich dopuszczonych operatorów i załadowców.

## 2. Architektura systemu

| Warstwa | Element | Rola w całym systemie |
|---|---|---|
| Torowisko | Wyniesiona szyna nośna TSB na betonowych filarach i prefabrykowanych dźwigarach | Bezkolizyjna, niezależna trasa; budowa modułowa; niezależność od ruchu drogowego |
| Pojazd | Zautomatyzowane, elektrycznie napędzane jednostki transportowe | Przyjmowanie kontenerów ISO (20'/40') i nadwozi wymiennych BDF; bez maszynisty w ruchu regularnym |
| Energia | Zelektryfikowane torowisko, podstacje, rekuperacja, PPA z dostawcami energii | Eksploatacja neutralna klimatycznie, niskie koszty energii, oddawanie energii przy hamowaniu |
| Węzły | Moduły przeładunkowe TSB przy istniejących terminalach (intermodalne, porty, GVZ) | Standardowy przeładunek kontenerów/nadwozi wymiennych, krótkie drogi do kolei i dróg wodnych |
| Super-węzeł | **Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht** | Centralny węzeł Czeskiego rombu i kilku tras pilotażowych; wiązanie, buforowanie, priorytetyzacja |
| Sterowanie | Centrum sterowania TSB, rynek przepustowości i slotów, otwarte interfejsy | Eksploatacja automatyczna, przejrzysty przydział tras, zarządzanie zakłóceniami i kryzysami |
| Model biznesowy | Otwarty operator sieci, partner technologiczny, załadowcy, sektor publiczny | Niedyskryminacyjny dostęp, sprawiedliwe finansowanie, skalowanie w etapach rozbudowy |

### 2.1 Najpierw towary, pasażerowie uwzględnieni

Torowisko, taktowanie i węzły są wymiarowane wyłącznie według przepływów towarowych, czasów przeładunku i stabilności łańcuchów dostaw. Transport pasażerski jest **opcjonalnym wykorzystaniem wtórnym**: tam, gdzie technika pojazdów i torowisko na to pozwalają, poza głównymi godzinami towarowymi lub na przystosowanych odcinkach można oferować miejsca dla pasażerów. Nie buduje się objazdów, dodatkowych przystanków ani tras wyłącznie dla ruchu pasażerskiego. System pozostaje zatem szkieletem towarowym z opcjonalną korzyścią pasażerską – nie nową siecią pasażerską.

### 2.2 Super-węzeł Norymberga-Feucht

Norymberga/Feucht jako jedyny super-węzeł łączy funkcje **Bayernhafen Nürnberg** (śródlądowa droga wodna Men–Dunaj), **GVZ Nürnberg** i **Gewerbepark Feucht** na przecięciu A3, A6 i A9. Położenie w centrum planowanego Czeskiego rombu (Norymberga–Drezno–Praga–Wiedeń–Linz–Norymberga) czyni z węzła naturalne miejsce priorytetyzacji i buforowania:

- łączenie pilotaży P2 (kierunek Plzeň/Praga) i P3 (kierunek Stuttgart/Kornwestheim),
- powiązanie z koleją TEN-T i Kanałem Men–Dunaj,
- krótkie dowozy i odstawienia e-ciężarówkami do regionu metropolitalnego Norymbergi i całych południowych Niemiec,
- możliwość wiązania przesyłek różnych załadowców w stałych taktach.

## 3. Techniczne i ekonomiczne bariery ochronne

### 3.1 Zasada e-ciężarówek poniżej 250 km

*Jako bariera planistyczna podziału pracy między drogą a szkieletem.*

Bateryjne ciężarówki elektryczne są już dziś najefektywniejszym rozwiązaniem na krótkich i średnich dystansach – pod warunkiem że trasę można zorganizować z ładowaniem w zajezdni lub przy okazji. Jako bariera planistyczna obowiązuje:

- **Do około 250 km dziennego zasięgu** e-ciężarówka przejmuje dowóz, odstawienie i transport bezpośredni. Ładuje się w terminalu, w zajezdni lub w trakcie przeładunku.
- **Powyżej około 250 km** czasy ładowania, dodatkowa masa pojazdu i zależność od infrastruktury rosną tak silnie, że szkielet TSB z automatycznym, ciągłym transportem może być bardziej ekonomiczny i odporny.
- TSB i e-ciężarówki są zatem **komplementarne**: e-ciężarówka obsługuje obszar i ostatnią milę, TSB długie osie między terminalami. Tam, gdzie e-ciężarówka jest ekonomiczna, nie powstaje równoległa oferta TSB.

### 3.2 Kontenery ISO i nadwozie wymienne BDF

TSB przewozi **standardowe kontenery ISO (20', 40')** i **nadwozia wymienne BDF** – dokładnie te jednostki ładunkowe, które dziś dominują w transporcie kombinowanym i drogowym transporcie towarowym. Odpadają zatem specjalne pojemniki, nowe standardy opakowań lub przebudowa u załadowców. Warunkiem jest jednolity moduł przeładunkowy w węzłach (koncepcja dźwigu/suwnicy, punkty chwytne, twist-locki, interfejsy ważenia i odprawy celnej). Kompatybilność z istniejącymi terminalami intermodalnymi, portami morskimi i śródlądowymi jest centralnym elementem architektury.

### 3.3 Nachylenie 10 %

Technologia TSB jest zaprojektowana na **nachylenia do 10 %**. Umożliwia to:

- rampy i dostosowanie wysokości przy terminalach, portach i dolinach rzecznych bez długich tuneli lub kosztownych obiektów inżynierskich,
- podłączenie portów śródlądowych i GVZ na zboczach,
- alpejskie dojazdy i przekroczenia z wyraźnie mniejszym ruchem ziemnym niż konwencjonalne trasy kolejowe lub drogowe.

Przy zjeżdżaniu energia jest odzyskiwana (rekuperacja) i oddawana do sieci lub akumulatora pojazdu.

### 3.4 Brak zużycia nawierzchni

W przeciwieństwie do drogi i klasycznej kolei w TSB **nie powstaje klasyczne zużycie koło–szyna ani asfaltowe** od obciążeń tocznych. Torowisko jest projektowane na długą żywotność i niskie koszty utrzymania; części zużywające się koncentrują się na pojazdach, transmisji energii i technice przeładunkowej. Obniża to bieżące koszty utrzymania i zwiększa dostępność – pod warunkiem systematycznej konserwacji torowiska i pojazdów oraz odpowiedniej jakości budowy.

### 3.5 OPEX vs. CAPEX

| Blok kosztów | Szkielet TSB | Alternatywy konwencjonalne |
|---|---|---|
| Inwestycja (CAPEX) | Wysoka: torowisko, filary, węzły, pojazdy, podstacje | Droga: średnia do wysokiej (przebudowa/budowa); kolej: wysoka (budowa, elektryfikacja) |
| Eksploatacja (OPEX) | Niska: automatyzacja, mało personelu, brak zużycia nawierzchni, energia z rekuperacją | Droga: kierowcy, paliwo/myto, zużycie nawierzchni; kolej: opłaty za trasę/utrzymanie |
| Skalowanie | Modułowe w odcinkach i etapach rozbudowy | Długie czasy planowania i budowy, duża zależność od sieci |
| Cykl życia | Długa żywotność, niskie koszty następne – ale wysokie obciążenie początkowe | Niższa inwestycja początkowa, stale rosnące koszty utrzymania i personelu |

Kluczowym wyzwaniem nie jest zatem eksploatacja, lecz **finansowanie początkowego CAPEX**. Dlatego projekt stawia na modułowe pilotaże, publiczne finansowanie startowe (UE/TEN-T/CEF, federacja, kraje związkowe), prywatne współfinansowanie załadowców i firm logistycznych oraz stopniową logikę rozbudowy z wiarygodnymi kontrolami kosztów i popytu (patrz dokument 03).

### 3.6 Energia i eksploatacja

Torowisko jest zelektryfikowane; podstacje zasilają pojazdy, energia hamowania jest odzyskiwana. Dostawcy energii są wcześnie włączani w planowanie sieci, aby moce przyłączeniowe, stacje transformatorowe i PPA OZE były zsynchronizowane z tempem rozbudowy. Eksploatacja odbywa się automatycznie z centrum sterowania; koncepcja bezpieczeństwa, cyberbezpieczeństwo i niedyskryminacyjny rynek slotów są częścią architektury systemu.

## 4. Zasada sieci: kolczuga zamiast gwiazdy

Sieć TSB składa się z **10 makro-rombów** (Z1–Z10), które leżą jak kolczuga nad Europą. Każdy romb jest zamkniętym pierścieniem z rzeczywistych terminali i punktów pośrednich. Po awarii jednej krawędzi ruch można przekierować pozostałymi krawędziami pierścienia (N-1). **Poprzeczki** łączą sąsiednie romby i dalej zwiększają redundancję. Romby są na mapie celowo pokazane **niewypełnione**: są korytarzami, a nie roszczeniami powierzchniowymi, i pozostawiają widoczne istniejące sieci oraz osie autostrad.

Dla trasowania obowiązuje **zasada wiązania korytarzy** (zasada koncentracji korytarzy): w pierwszej kolejności wykorzystuje się istniejące korytarze autostradowe i kolejowe. Szczegółową topologię ze wszystkimi rombami, trasami pilotażowymi, poprzeczkami i etapami rozbudowy opisuje dokument 02.

## 5. Wyznaczenie granic podziału modalnego

| Rodzaj transportu / dystans | Sieć pierwotna | Rola szkieletu TSB |
|---|---|---|
| Krótki dystans do ok. 250 km | E-ciężarówka (ładowanie w zajezdni/terminalu) | **Brak** – TSB uzupełnia tylko przeładunek blisko terminala |
| Długi dystans drobnica/kontenery, > 250 km | Szkielet TSB + dowóz/odstawienie e-ciężarówką | **Rola kluczowa**: zautomatyzowany, niezawodny most lądowy |
| Pociągi całopociągowe/ładunki masowe | Kolej TEN-T (DB Cargo, inne RU) | Brak konkurencji; TSB dostarcza dowiązania i odciążenie |
| Ładunki ponadgabarytowe, sypkie, niebezpieczne (o ile nadają się na kolej) | Kolej / droga wodna | Brak przeniesienia; ewentualnie uzupełniające podłączenie terminala |
| Śródlądowa droga wodna | Ren, Dunaj, kanały itd. | Brak konkurencji; most lądowy przy niskiej wodzie i zakłóceniach |
| Żegluga morska/krótkodystansowa | Short sea i porty | Ruch zaplecza portowego przez TSB, brak konkurencji dla żeglugi morskiej |
| Transport pasażerski | Istniejące sieci kolejowe i drogowe | Opcjonalne wykorzystanie wtórne tras TSB, nigdy przed ładunkami |

## 6. Model oddziaływania i wskaźniki

Interaktywny model łączy 41 rzeczywistych terminali, 18 autostrad tranzytowych i etapy rozbudowy TSB 0–9 (2026–2055). Dla każdej autostrady porównuje się **obciążenie bez TSB** (baza 2026 plus roczny wzrost) i **obciążenie z TSB** (po odjęciu udziałów odciążenia aktywowanych w danym etapie). Z tego wynikają wskaźniki na żywo mapy:

- **TSB km**: suma długości aktywnych tras pilotażowych, obwodów rombów i poprzeczek,
- **zaoszczędzone ciężarówki/dzień**: różnica między prognozą bez TSB i prognozą z TSB,
- **podłączone terminale**: terminale, których etap podłączenia został osiągnięty,
- **Ø obciążenie autostrad**: średnia arytmetyczna z 18 korytarzy, każdorazowo bez TSB i z TSB.

Model jest przejrzystym narzędziem planistycznym i komunikacyjnym, a nie urzędową prognozą ruchu. Założenia, wzory i granice są ujawnione w dokumencie 02.

## 7. Wytyczne rozwojowe

1. **Rzeczywiste węzły zamiast ogólnych nazw miast:** Każda trasa kończy się w rzeczywistym terminalu intermodalnym, porcie lub GVZ.
2. **Najpierw wykorzystać istniejące:** Istniejące terminale intermodalne, porty i tereny przemysłowe są podłączane, nie duplikowane.
3. **Redundancja przed prędkością:** Gęsty układ pierścieni ze zdolnością N-1 jest bardziej odporny niż jedna szybka oś.
4. **Otwarty dostęp:** Torowisko i rynek slotów są otwarte dla wszystkich dopuszczonych operatorów.
5. **Dowód przed skalowaniem:** Każdy etap rozbudowy ma mierzalne kryteria zatrzymania i kontynuacji (odciążenie ciężarówek, dostępność, koszt na kontenero-km, bezpieczeństwo, akceptacja).
6. **Otwartość technologiczna wobec partnerów:** TSB jest technologią nośną; interfejsy do kolei, wody, drogi i sieci energetycznej pozostają znormalizowane i otwarte.

> **M7 framing:** `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; for these inputs the model deterministically tests routing, bundling, physical edge capacity (5,760 truck equiv./day per double track), bottlenecks and backpressure.
