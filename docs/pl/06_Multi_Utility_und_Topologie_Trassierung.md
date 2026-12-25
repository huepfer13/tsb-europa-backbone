# TSB Europa-Backbone – Korytarz multi-utility i geologiczno-topologiczne trasowanie konturowe

> **Część architektury publicznej:** Dokument opisuje wyłącznie ogólne, publiczne elementy planistyczne i techniczne. Dane osobowe, pracownicze lub zleceniowe ani poufne dokumenty rozmów nie są częścią tego repozytorium.

## 1. Od trasy transportowej do platformy multi-utility

Wyniesione torowisko TSB to więcej niż trasa transportu towarowego: dźwigary, filary i rów trasowy oferują chronioną przestrzeń dla przewodów, energii i sensoryki. Jeśli te dodatkowe zastosowania są planowane od początku, transport towarowy, operatorzy systemów przesyłowych, dostawcy telekomunikacyjni i dostawcy komunalni dzielą koszty prac ziemnych, pozwoleń i nabycia gruntów. Trasa staje się w ten sposób **refinansowalną platformą infrastrukturalną**.

Wszystkie poniższe wskaźniki są **założeniami planistycznymi `[Założenie modelowe]`** (`src_18`) i można je zmieniać w kalkulatorze kosztów dokumentu. Nie są ofertami, zobowiązaniami ani umowami operatorów sieci, telekomów lub gmin.

### 1.1 Fotowoltaika na torowisku (synergia 750 V DC)

- **Zasada:** System torowiska TSB pracuje z prądem stałym 750 V; fotowoltaika również dostarcza DC. Bifacjalne moduły na bocznych krawędziach torowiska lub lekkie częściowe zadaszenie zasilają przez lokalne przetwornice DC/DC i baterie buforowe bezpośrednio podstacje – bez kosztownych strat falowników i przesyłu sieciowego.
- **Potencjał:** Przy około 5–6 m² powierzchni modułów na bieżący metr podwójnej trasy przyjmuje się **0,8–1,2 MWp/km** (`src_18`). Dla 150-kilometrowego korytarza pilotażowego P1 daje to przy 1,0 MWp/km i 950 pełnych godzin obciążenia około **142,5 GWh/rok** – wystarczająco, aby wytworzyć znaczną część całodobowego zapotrzebowania podstawowego na prąd bezpośrednio na miejscu.
- **Efekt konstrukcyjny:** Zadaszenie chroni torowisko przed śniegiem, lodem i opadaniem liści.
- **Warunki:** Większe obciążenia wiatrem muszą być od początku uwzględnione w statyce filarów i fundamentów; wzdłuż autostrad obowiązkowe jest szkło nieoślepiające.

### 1.2 Trasy elektroenergetyczne HVDC (525 kV) – największa dźwignia współfinansowania

Wspólne ułożenie **połączenia HVDC 525 kV** rozwiązuje dwa wąskie gardła w jednej procedurze pozwoleniowej: tranzyt towarowy i przesył energii. Jako współfinansujących można rozważyć operatorów systemów przesyłowych **50Hertz, TenneT, Amprion i TransnetBW**.

| Opcja | Zaleta | Trudny punkt |
|---|---|---|
| **Wspólny rów trasowy filarów (preferowany)** | Kabel ziemny w już zabezpieczonym pasie serwisowym i fundamentowym; omija problemy masy i spoin na moście; oszczędza nabycie gruntów i oceny środowiskowe | Ściśle oddzielić dostęp operatora sieci od serwisu TSB |
| **Pusty dźwigar skrzynkowy (wyniesiony)** | Chroniony kanał kablowy, serwis/chłodzenie/lokalizacja awarii bez rozkopywania | Duża masa kabla, rozszerzalność cieplna przy każdej spoinie dźwigara, ciężkie mufy co 1–2 km |

**Kompatybilność elektromagnetyczna:** HVDC wytwarza statyczne pola magnetyczne (brak pola przemiennego 50 Hz); oddziaływanie na technikę sterującą TSB jest przez to łatwiejsze do opanowania niż przy prądzie trójfazowym. Oddzielne dostępy eksploatacyjne i serwisowe pozostają obowiązkiem.

**Założenie modelowe:** Współfinansowanie przez operatora systemu przesyłowego **2,0 mln €/km** (zakres 1,0–3,0 mln €/km, `src_18`) – dla P1 (150 km) odpowiada to **300 mln €** lub około 8,2 % bazowego CAPEX. Efektywny CAPEX netto spada z 3 675 do 3 375 mln € (24,5 → 22,5 mln €/km wraz z węzłami).

### 1.3 Światłowód wysokiej prędkości / dark fiber

Dla sterowania TSB w torowisku i tak leży światłowód. Dodatkowe **wiązki pustych rur (speedpipes/dark fiber)** w pustym dźwigarze skrzynkowym powodują przy budowie tylko marginalne dodatkowe koszty, ale tworzą **odporną na koparki, wysoce dostępną ultra-niskolatencyjną sieć szkieletową** między dużymi regionami gospodarczymi. Dostawcy telekomunikacyjni i operatorzy centrów danych płacą dzierżawę za tak chronione trasy.

**Założenie modelowe:** Dzierżawa **40 000 €/km/rok** (zakres 25 000–70 000 €/km/rok, `src_18`) → dla P1 **6,0 mln €/rok** bieżących przychodów.

### 1.4 Lokalne sieci ciepłownicze / sieci anergiczne (punktowo)

Klasyczne ciepłownictwo na 300 km otwartego terenu jest nieekonomiczne z powodu strat ciepła, masy rur i rozszerzalności cieplnej. Sensowne są **niskotemperaturowe sieci ciepłownicze, względnie anergiczne** wyłącznie na **5–25 km długich odcinkach aglomeracji i parków przemysłowych** – np. ciepło odpadowe z przemysłu, spalarni odpadów, centrów danych lub geotermii bezpośrednio do miast i parków logistycznych (np. Norymberga/Feucht). Lekkie rury kompozytowe można prowadzić w rowie filarów lub dźwigarze.

**Założenie modelowe:** 0,8 mln €/km/rok potencjału korzyści na odpowiednich odcinkach 5–25 km (`src_18`). Dla 150-kilometrowego korytarza dalekobieżnego P1 ten element **nie** jest uwzględniony; jest sprawdzany specyficznie dla lokalizacji w planowaniu węzłów.

### 1.5 Monitorowanie stanu konstrukcji (SHM)

Zintegrowana sensoryka filarów (drgania, przechył, osiadanie) predykcyjnie zabezpiecza zakładaną **żywotność 60–80 lat**: osiadanie fundamentów, przesunięcia częstotliwości własnych, naprężenia termiczne lub odchyłki szczeliny powietrznej są rozpoznawane, zanim dojdzie do uszkodzeń lub zakłóceń eksploatacji. Koszty SHM są zawarte w założeniu OPEX (`src_18`); dalsze koncepcje sensoryki lub współpracy nie są przedmiotem tego publicznego dokumentu.

### 1.6 Współdziałanie w kalkulatorze kosztów i BCR

Kalkulator w `paper.html` oferuje trzy pola wyboru: **Przychody z PV**, **Współfinansowanie HVDC** i **Dzierżawa ciemnego światłowodu**. Dla korytarza referencyjnego P1 (150 km, 15 500 ciężarówek/dzień, 70 % przeniesienia, cena trasy 26 ct/km, 300 €/t CO₂) w scenariuszu bazowym (`src_17`, `src_18`) otrzymuje się:

| Scenariusz | CAPEX netto | CAPEX netto/km wraz z węzłami | Przychody rocznie (myto + multi-utility) | Zwrot | TCO 60 lat | Wartość bieżąca BCR 60 lat |
|---|---|---|---|---|---|---|
| Baza bez multi-utility | 3 675,0 mln € | 24,5 mln €/km | 148,1 mln € | 54,6 lat | 8 526,0 mln € | +360,6 mln € |
| tylko przychody z PV | 3 675,0 mln € | 24,5 mln €/km | 168,1 mln € | 42,1 lat | 7 329,0 mln € | +360,6 mln € |
| tylko współfinansowanie HVDC | 3 375,0 mln € | 22,5 mln €/km | 148,1 mln € | 45,7 lat | 7 830,0 mln € | +901,6 mln € |
| tylko dzierżawa ciemnego światłowodu | 3 675,0 mln € | 24,5 mln €/km | 154,1 mln € | 50,2 lat | 8 166,0 mln € | +360,6 mln € |
| **wszystkie trzy opcje** | **3 375,0 mln €** | **22,5 mln €/km** | **174,1 mln €** | **33,8 lat** | **6 273,0 mln €** | **+901,6 mln €** |

**Wskazówka do czytania:** Przychody z PV i ciemnego światłowodu są przychodami prywatnymi i poprawiają okres zwrotu oraz TCO; w BCR nie są dodatkowo księgowane jako korzyść społeczna. Współfinansowanie HVDC obniża natomiast CAPEX netto ponoszony publicznie/operacyjnie i poprawia także wartość BCR. Z 25 % buforem ryzyka opłacalność pozostaje wrażliwa (`computed_results.multi_utility.all_on_with_risk_buffer` w `data/cost_model.json`).

### 1.7 Jednolity bufor ryzyka, tryb uczciwy i zdyskontowane TCO (Fala B)

25 % bufor ryzyka stosuje się jednolicie do **całego bazowego CAPEX wraz z węzłami**: P1 = (150 km × 22,5 mln €/km + 2 × 150 mln €) × 1,25 = **4 593,75 mln €** (netto po 300 mln € współfinansowania HVDC 4 293,75 mln €; OPEX 94,46 mln €/rok; zwrot 53,9 lat; TCO 60 lat 8 404,5 mln €; NKI −755,1 mln €).

Kalkulator rozdziela **NKI (mln €)** i **BCR (iloraz korzyści/kosztów)** oraz obok referencji brutto pokazuje **tryb uczciwy** (rebound 10 %, odliczenia etapu 9 z rebound 13,36 %, budowa 3,5 roku, opcjonalny ramp-up 3 lata). Zdyskontowane TCO (1,8 %): TSB **6 627 mln €** vs kolej **17 971 mln €** = **+11,3 mld €** (bez dyskonta +16,6 mld €); symetryczna wrażliwość OPEX 2,2 % vs 2,2 % p.a. = **+7,25 mld €**. Korzyści przewozów pasażerskich KDP Drezno–Praga nie są ujęte (granica porównania).

## 2. Geologiczno-topologiczne trasowanie konturowe (wariant B)

### 2.1 Różnica techniczna wobec kolei konwencjonalnej

Konwencjonalne nowe linie kolejowe wymuszają ze względu na duże prędkości i prowadzenie koła na szynie **promienie łuków 1 500–4 000 m** i **nachylenia przeważnie 1,25–4 %**. Gdy tak niemal prostoliniowe prowadzenie napotyka kras, warstwę wodonośną, zbocza osuwiskowe, strefy zalewowe lub drogie tereny budowlane, często pozostają tylko miliardowe tunele lub długie objazdy.

Technologia TSB umożliwia **minimalny promień 45 m** i **nachylenie do 10 %** (`src_01`). Wariant B jest dlatego konsekwentnie planowany jako **geologiczno-topologiczna trasa konturowa**:

- Podąża za **nośnymi warstwicami i krawędziami terenu**, a więc korzystnymi warunkami gruntu i posadowienia.
- **Lokalnie omija** strefy zalewowe (np. dolinę Łaby), strefy krasowe i uskokowe, zbocza osuwiskowe, osiedla i obszary chronione – zamiast pokonywać je tunelami lub długimi mostami.
- **Unika kosztownych obiektów tunelowych** i drastycznie obniża geologiczne ryzyko kosztów wobec kolei konwencjonalnej.
- Ceną są większe długości łuków, bardziej pracochłonna optymalizacja trasy i wyższy jednostkowy CAPEX na km (+25 % w górach średnich, `src_12`).

### 2.2 Wariant B korytarzy kluczowych

Geometrie w `data/route_variants.json` są falującymi, dostosowanymi do topografii aproksymacjami (wskaźniki planistyczne `length_km` i CAPEX pozostają wartościami korytarza; `geometry_length_km` dokumentuje długość linii na mapie). Każdy wariant B niesie pola `geology_advantage`, `tunnel_avoided_km` i `min_radius_used_m` (`src_19`).

| Korytarz | Wariant B | Zastosowany promień | Uniknięty tunel wobec C | Przewaga geologiczna |
|---|---|---|---|---|
| P1 Drezno–Praga | Trasa konturowa Rudawy, 132 km, nachylenie do 9,8 %, CAPEX 4 013 mln € | 45 m | **około 30 km** (tunel bazowy w Rudawach) | Warstwice/grzbiety skalne zamiast prostej linii KDP; strefy zalewowe doliny Łaby, strefy uskokowe, zbocza osuwiskowe i obszary chronione są lokalnie obchodzone |
| P2 Norymberga–Plzeň–Praga | Trasa konturowa Górny Palatynat–Las Czeski, 254 km, nachylenie do 9,9 %, CAPEX 7 594 mln € | 45 m | **35,0 km** | Faliste prowadzenie po krawędziach terenu i grzbietach skalnych; omija strefy uskokowe Lasu Czeskiego, zbocza osuwiskowe i obszary FFH |
| P3 Norymberga–Stuttgart | Trasa konturowa Wyżyna Frankońska, 184 km, nachylenie do 9,7 %, CAPEX 5 475 mln € | 45 m | 0 km (referencja C to naziemna rozbudowa drogi/kolei) | Podąża za krawędziami terenu Wyżyny Frankońskiej, lokalnie omija zbocza osuwiskowe i obszary chronione; brak tuneli i długich budów autostradowych |

**Ujęcie prawno-planistyczne:** Wariant A (wiązanie z autostradą) pozostaje najprostszą drogą pod względem prawa planistycznego, ale okupuje to objazdami i konfliktami wiązania. Wariant B jest techniczno-geologiczną optymalizacją przewagi TSB; zastępuje sztywną prostą referencji kolejowej C prowadzeniem krzywoliniowym respektującym grunt, wodę i dobra chronione. Popupy mapy pokazują bezpośrednio `geology_advantage`, `tunnel_avoided_km` i `min_radius_used_m`.

**Granice:** Przedstawione kontury są aproksymacjami planistycznymi, a nie projektami tras opartymi na badaniach gruntu. Przed pozwoleniem stoją rozpoznanie gruntu, opinie hydrogeologiczne i geotechniczne, ocena EIA/FFH oraz uzgodnienia z krajami związkowymi, gminami i państwami sąsiednimi. Promień 45 m i nachylenie 10 % są technicznymi granicami górnymi, a nie gwarancją dla każdej topografii.

## 3. Model danych i źródła

| Plik / pole | Zawartość | Źródła |
|---|---|---|
| `data/route_variants.json` | 9 wariantów; B z geometrią konturową, `geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`, `geometry_length_km` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | Parametry PV, HVDC, ciemnego światłowodu, ciepła, SHM i geologii wraz z `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | Scenariusze (PV, HVDC, światłowód, wszystkie trzy, z buforem ryzyka) | `src_17`, `src_18` |
| `paper.html` | Podrozdział „Korytarz infrastrukturalny multi-utility” i pola wyboru kalkulatora | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | Niniejszy dokument | – |

> **Ramowanie M7: `reliefRules` i `tsbShiftPct` to egzogeniczne wejścia przeniesienia (scenariusza), nie endogeniczny model popytu, wyboru trasy czy elastyczności; model deterministycznie sprawdza routing, łączenie, fizyczną przepustowość krawędzi, wąskie gardła i przeciwciśnienie.**
