# TSB Europa-Backbone – Topologie sítě a etapy výstavby

> **Stručně:** 41 skutečných překladišť, 18 tranzitních dálnic, 10 nevyplněných makro-kosočtverců, 11 pilotních tras, 8 příčných spojení/přivaděčů a 10 etap výstavby od 2026 do 2055 – doplněných železnicí TEN-T, 10 vnitrozemskými vodními cestami/průplavy a 3 námořními dálnicemi short sea jako stávající vrstvou tabu.

## 1. Topologie v jedné větě

TSB Europa-Backbone je **celoevropské řetězové pletivo**: deset uzavřených makro-kosočtverců (Z1–Z10) tvoří oka, pilotní trasy (P1–P10 včetně P4a/P4b) a příčná spojení oka uzavírají a zahušťují. Každý kosočtverec je zkonstruován tak, aby při výpadku jedné hrany zůstal možný oběh po ostatních hranách (**redundance N-1**). Kosočtverce jsou na mapě **nevyplněné** (`fillOpacity: 0`) a barevně jasně odlišené; označují koridory, nikoli plochy.

## 2. Severní architektura: žádný okruh přes Fehmarn

Tunel pod Fehmarnbeltem zůstává **striktně železnicí TEN-T** a není veden jako okruh TSB přes Belt. Nevzniká tak konkurence železnici ani baltským trajektovým spojením. Severní architektura TSB sází místo toho na tři prvky:

- **Přivaděč TSB Lübeck-Travemünde (Skandinavienkai) – Hamburk CTA** (příčné spojení B1, 75 km, etapa 5): krátký, výkonný přivaděč mezi Skandinavienkai a Hamburkem.
- **P7: Lübeck-Travemünde – GVZ Berlín Süd (Großbeeren) – Poznaň – Warszawa-Praga** (780 km, etapa 5): průběžná osa od Baltského moře přes Berlín a Poznaň do Varšavy.
- **P6: Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga** (340 km, etapa 5): přímý přístavní most Baltského moře z hlubokovodního přístavu Gdaňsk do polského zázemí.

Trasa P7 křižuje u Poznaně východozápadní osu (cca 52,40° s. š., 16,92° v. d.) a vede tak geograficky po ose Berlín–Poznaň–Varšava, aniž by zde vytvářela dodatečné překladiště.

## 3. Makro-kosočtverce (řetězové pletivo, nevyplněné)

| ID | Makro-kosočtverec | Etapa | Obvod | Uzly / průběh | Funkce |
|---|---|---|---|---|---|
| Z1 | Český kosočtverec | 3 | 1 120 km | Norimberk/Feucht – Drážďany – Praha – Vídeň – Linec – Norimberk/Feucht | Jádrová buňka střední Evropy; uzavření okruhu N-1 kolem Krušných hor |
| Z3 | Přístav–vnitrozemí | 4 | 1 450 km | Duisburg Logport – Lehrte – Drážďany – Frankfurt Ost – Duisburg Logport | Spojuje přístavy Severního moře/Rýna s vnitrozemím a východními osami |
| Z10 | Dunaj–Jadran | 4 | 1 240 km | Vídeň – Budapešť – Terst – Linec – Vídeň | Přístup k Jadranu a dunajský koridor; alternativa při nízké vodě |
| Z4 | Severovýchodní kosočtverec (Berlín) | 6 | 1 320 km | GVZ Berlín Süd – Varšava – Praha – Drážďany – GVZ Berlín Süd | Napojuje severovýchod na řetězové pletivo |
| Z9 | Polský kosočtverec | 6 | 1 180 km | Varšava – Sławków – Brno – Praha – Łódź – Varšava | Zpřístupňuje Polsko a nejvýchodnější širokorozchodný/KV uzel Sławków |
| Z2 | Rýn–Rhôna | 7 | 1 380 km | Norimberk/Feucht – Frankfurt Ost – Basilej – Lyon – Stuttgart – Norimberk/Feucht | Osa Rýn–Rhôna se švýcarským napojením |
| Z5 | Západní Alpy | 7 | 980 km | Basilej – Lyon – Turín – Milán – Basilej | Uzavření okruhu Západní Alpy (Lyon–Turín) s napojením Itálie |
| Z6 | Francie | 8 | 2 150 km | Paříž – Lyon – Marseille-Fos – Bordeaux – Paříž | Národní francouzský kosočtverec s přístupem k Atlantiku a Středomoří |
| Z7 | Ibérie | 8 | 1 650 km | Barcelona – Madrid – Algeciras – Valencie – Barcelona | Iberský poloostrov včetně pyrenejského mostu rozchodu kolejí (P5) |
| Z8 | Itálie | 8 | 1 680 km | Milán – Verona – Terst – Neapol – Janov – Milán | Italský kosočtverec s jaderským, tyrhénským a ligurským pobřežím |

**Proč nevyplněné?** Kosočtverce jsou okruhové koridory. Plošné vybarvení by překrylo dálnice, vodní cesty a železnice TEN-T a falešně naznačovalo plošné nároky. Obrys (s `fillOpacity: 0`) a centrovaný popisek buňky činí buňku jednoznačně identifikovatelnou.

## 4. Pilotní trasy P1–P10

Číslování následuje referenční koncept: P4 je vedeno jako **P4a** a **P4b**; tím vzniká 11 liniových segmentů.

| ID | Etapa | Délka | Průběh | Účel |
|---|---|---|---|---|
| P1 | 1 | 150 km | Drážďany-Friedrichstadt – Praha-Uhříněves | První přístavní most přes Krušné hory; odlehčuje A17/D8 |
| P4a | 1 | 150 km | Hamburk CTA – MegaHub Lehrte | Most z přístavu Severního moře do vnitrozemí |
| P4b | 1 | 205 km | Rotterdam Maasvlakte II – Duisburg Logport | Ústí Rýna–Porúří; odlehčuje A3/A12 |
| P2 | 2 | 280 km | GVZ Norimberk/Feucht – Plzeň-Nýřany – Praha-Uhříněves | Napojení super-uzlu na Čechy |
| P3 | 2 | 200 km | GVZ Norimberk/Feucht – DUSS Kornwestheim (Stuttgart) | Jihoněmecké východozápadní spojení |
| P9 | 4 | 245 km | WienCont – BILK Budapešť | Dunajsko-jaderský přivaděč |
| P6 | 5 | 340 km | Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga | Přímý přístavní most Baltského moře Gdaňsk–Varšava |
| P7 | 5 | 780 km | Skandinavienkai (Lübeck) – GVZ Berlín Süd – Poznaň – Warszawa-Praga | Severní osa bez okruhu přes Fehmarn |
| P8 | 7 | 290 km | Quadrante Europa (Verona) – Milano Melzo – SITO Orbassano (Turín) | Zahuštění severní Itálie |
| P10 | 7 | 310 km | Lyon Vénissieux – SITO Orbassano (Západní Alpy) | Přímý most Lyon–Turín |
| P5 | 8 | 420 km | Barcelona BEST – Marseille-Fos 2XL (Pyreneje) | Pyrenejský most rozchodu kolejí (standardní rozchod v provozu TSB) |

## 4.1 Stavební úsek 0 – bavorské jádro: Norimberk ↔ smyčka Feucht ↔ Sengenthal ↔ Řezno (dvousměrný rozvoj)

Stavební úsek 0 je stavebně-logistický předstupeň **před etapou 1** a nemění stávajících 10 etap, 41 terminálů ani 11 pilotních tras. Činí Europa-Backbone fyzicky spustitelným a zároveň slouží jako reálný referenční segment pro SCE bodový systém (`docs/03` oddíl 3.1, `docs/05` oddíl 5.1, `data/cooperative_model.json#baulos0_reference`). Všechny délky, souřadnice a parametry jsou **[Modelový předpoklad]**; fyzické vedení trasy a povolení zůstávají otevřené.

**Stavební úsek 0a (pilotní jádro, ~38 km osa + ~6,5 km smyčka):**
- **Start v závodě Max Bögl Sengenthal:** sériová výroba nosníků a stožárů, **860m zkušební trať TSB (od 2012)** a **závodní železniční přípojka z Neumarktu (Horní Falc, od 1992)**. Suroviny (kamenivo, cement, předpjatá ocel, kabelové bubny 525 kV) přicházejí vlakem; stožáry a nosníky se dopravují k montážní frontě **stavbou před čelem** po prodloužené zkušební trati nebo srostoucím stavebním shuttlu — bez laviny těžkých kamionů.
- **Hlavní osa / transitní bypass:** závod Sengenthal – A6/Südwesttangente – **bayernhafen Norimberk / GVZ & Feucht**; tranzit zůstává na traťové rychlosti.
- **Offline smyčka průmyslový park Feucht / A6:** výhybka do uzavřené jednosměrné smyčky, automatické obsluhování zastávek aktérů (kontejnerové nádraží/GVZ, distribuční uzel parku, předávka A6/A73), vjezdová výhybka se zrychlovací rampou a digitálním **slot merging** zpět do tranzitního proudu. Při plných stanicích jednotka jede další kolo nebo použije odstavnou kolej; hlavní koridor není nikdy blokován.
- **Okamžitý přínos:** kyvadlová kontejnerová doprava přístav ↔ kontejnerové nádraží ↔ uzly parku odlehčuje Südwesttangente, A6 a A73; bayernhafen Norimberk se stává **Extended Gate Rotterdam** (automatizovaný vnitrozemský hub).
- **Dvousměrný rozvoj z centrálního stavebního hubu Sengenthal:** Stavba před čelem roste na severozápad (0a: Sengenthal → smyčka Feucht → Bayernhafen Norimberk/GVZ, ~38 km osa + ~6,5 km smyčka) a na jihovýchod (0b: Sengenthal → osa A3 → **bayernhafen Řezno**, ~65–70 km, pevný cíl). 0b povětrnostně nezávisle obchází **horní Dunaj včetně plavebních komor Main-Dunaj** náchylný na nízký stav vody a spojuje Norimberk + Řezno do vysoce redundantního bavorského **dvojitého hubu**; nejde o náhradu vodní cesty, ale o odolnou pevninskou spojnici.
- **Sypké materiály z obou přístavů a dodávka dílů na staveniště:** Po ose 0a/0b a závodní železniční přípojce zásobují **oba bavorské přístavy (Norimberk/GVZ a Řezno)** závod Sengenthal sypkými materiály a surovinami (kamenivo, cement, předpjatá ocel, bubny kabelů 525 kV); závod naopak dodává nosníky a stožáry ze sériové výroby na staveniště Backbone — např. pro **trasu do Prahy (P2: GVZ Norimberk/Feucht – Plzeň – Praha)**.

**Plánovací a právní rámec – vorbelastěný (v předchozím zatížení) kolejový svazkový koridor se sníženým rizikem sporů (nikoli koridor bez povolení):** Vedení podél **A3** (směr Řezno) a **A6 / A73 / Südwesttangente** (směr Feucht/Norimberk) využívá **princip sdružování (Bündelungsgebot)** a již zatížené prostory; tím klesá nové dělení krajiny a posuzování vlivů (UVP) se usnadňuje, zůstává však povinné. V modelu jsou ukotveny čtyři konkrétní překážky:
- **Ochranné pásmo zástavby (§ 9 FStrG):** 40 m zákaz zástavby / 100 m stavební omezení od okraje vozovky; povinný souhlas **Autobahn GmbH des Bundes** (ochrana proti nárazu pro stožáry, přístupy k údržbě, zachování možnosti rozšíření jízdních pruhů).
- **Vlastní oborové plánovací právo:** Magnetická dráha nespadá pod silniční ani klasické železniční právo, ale pod **Allgemeines Magnetschwebebahngesetz (AMbG)** a samostatné územní/plánovací řízení s UVP – i bezprostředně vedle dálnice.
- **Stav schválení (listopad 2025):** Obecné provozní povolení pro veřejné magnetické dráhy podle § 5 AMbG bylo uděleno (EBA, 19. 11. 2025, TSB Betrieb GmbH) – **nejde o paušální schválení trasy**. Schválení trasy (vč. EIA, § 9 FStrG, výhybek/uzlů) a přenos parametrů TSB Cargo (zatížení, trvalý provoz, výhybky/manipulace, rozhraní) na dlouhé koridory zůstávají v procesu schvalování a ověřování.
- **Cargo parametry & governance:** Obecné povolení podle AMbG je silný start; v nadzemním nákladním provozu elevace snižuje konflikty se silničním provozem, nenahrazuje však schválení konkrétní trasy ani průkaz těžkých/cargo parametrů (nosné/tratové liniové a bodové zatížení vč. těžiště užitečného zatížení a dynamických přirážek při 150 km/h, rezervy vzduchové mezery a magnetické síly pro těžké kontejnery, zátěžové případy výhybek/uzlů/brzdné energie, vítr, následky poruch) v trvalém provozu. Rozšíření typu a cargo je v zájmu výrobce, nesmí se však míchat s družstevní governance z hlediska zadávání a veřejné podpory.
- **Chráněná území na koridoru:** **Norimberský Reichswald** (status bannwald/ochranné území) mezi Sengenthalem, Feuchtem a bayernhafen Norimberk a citlivé úseky údolí a lesů na ose A3 směrem k Řeznu; přezkum ochranných území, bannwaldu a kompenzací zůstává povinný.
- **Uzly místo volné trati:** Volná trať vedle dálnice je relativně jednodušší; vlastní povolovací práce spočívají v dálničních křižovatkách (**AK Norimberk-jih / AK Altdorf**), **smyčce průmyslového parku Feucht** a vjezdech do **bayernhäfen**.
**Autobahn GmbH des Bundes** je v matici aktérů SCE ukotvena jako infrastrukturní partner pro okrajové pásy/sdružovací plochy a koordinaci podle § 9 FStrG výměnou za zastropované backbone podíly (`docs/03` oddíl 3.1, `data/cooperative_model.json`).

**Oddělení nákladů (pilot vs. pravidelná síť):** závodní železniční přípojka, 860m zkušební trať a stavba před čelem jsou výhradně logistikou úseku 0 (`data/cost_model.json#baulos0_logistics`, `pilot_only: true`, `regular_network_capex_untouched: true`). Pravidelné kilometrové náklady (22,5 mil. €/km výchozí) a kalkulace Europa-Backbone zůstávají beze změny; žádné zobecnění pilotních výhod na P1/P2/P3, rauty ani plnou výstavbu EU.

**Zakotvení v datech:** topologie v `data/tsb_network.json#baulos0` a `data/route_variants.json#baulos0_route`; příznaky jižního uzlu u existujícího terminálu `NUE` v `data/terminals.json` (počet terminálů zůstává 41) a pevný 0b-anker `REGENSBURG_HAFEN` v `data/tsb_network.json#baulos0.anchors` (mimo seznam 41 terminálů); parametry stavební logistiky v `data/cost_model.json#baulos0_logistics`; referenční segment SCE v `data/cooperative_model.json#baulos0_reference`; deterministické ověření v `tests/cooperative_model.test.mjs`.

## 5. Příčná spojení a přivaděče

| ID | Etapa | Délka | Průběh | Poznámka |
|---|---|---|---|---|
| B1 | 5 | 75 km | Lübeck-Travemünde (Skandinavienkai) – Hamburk CTA | Přivaděč TSB **místo** okruhu přes Fehmarn |
| B2 | 4 | 195 km | Antverpy Deurganckdok – Duisburg Logport | Slepá přípojka do kosočtverce Přístav–vnitrozemí |
| B3 | 9 | 1 380 km | Budapešť – Bělehrad – Sofie – Pireus PCT | Balkánsko-egejská osa |
| B4 | 9 | 1 120 km | Budapešť – Constanța CSCT – Sofie-West | Uzavření okruhu Černého moře |
| B5 | 9 | 430 km | Praha-Uhříněves – Brno Heršpice – Sławków | Příčné spojení Čechy–Morava–Polsko |
| B6 | 9 | 350 km | Frankfurt Ost – MegaHub Lehrte | Zahuštění Rýn–Mohan–Dolní Sasko |
| B7 | 9 | 170 km | GVZ Norimberk/Feucht – Mnichov-Riem | Přístup k Brenneru a jižní zahuštění |
| B8 | 9 | 570 km | Gennevilliers (Paříž) – Frankfurt Ost | Spojení Francie–střední Evropa |

## 6. Stávající infrastruktura jako vrstva tabu

Stávající sítě jsou vedeny jako **vrstva tabu**: páteř TSB nevytváří konkurenci, ale odlehčuje, propojuje a zajišťuje odolnost.

### 6.1 Železnice TEN-T (7 koridorů)

1. **Rýn–Alpy / NEAT (Gotthard):** Rotterdam – Duisburg – Basilej – Milán – Janov.
2. **Skandinávie–Středomoří (Brenner):** Hamburk – Hannover – Mnichov – Verona.
3. **Železnice tunelem pod Fehmarnbeltem (stávající / tabu):** Hamburk – Lübeck – Fehmarnbelt – Kodaň – Malmö. **Žádný okruh TSB přes Belt.**
4. **Železnice Balt–Jadran:** Gdaňsk – Sławków – Vídeň – Terst.
5. **Železnice Severní moře–Balt:** Rotterdam – Hannover – Berlín – Varšava.
6. **Středomořský koridor (železnice):** Algeciras – Valencie – Barcelona – Lyon – Milán – Budapešť.
7. **Orient / východní Středomoří (železnice):** Vídeň – Budapešť – Bělehrad – Pireus.

### 6.2 Vnitrozemské vodní cesty a průplavy (10)

| Č. | Vodní cesta | Typ | Poznámka |
|---|---|---|---|
| W1 | Rýn | Řeka | Nejvýznamnější vnitrozemská vodní cesta; kapacitní limity při nízké vodě |
| W2 | Dunaj (do Constanțy) | Řeka | **Riziko nízké vody:** sezónně kolísající hladiny; TSB jako celoroční pozemní most |
| W3 | Mohan & průplav Mohan–Dunaj | Průplav | Spojení Rýn–Dunaj; napojení Norimberk/Feucht |
| W4 | Labe | Řeka | Přivaděč Hamburk–Drážďany–Praha; možné fáze nízké vody |
| W5 | Středoněmecký průplav / DEK | Průplav | Východozápadní osa s napojením na průplav Labe–Havel a Berlín |
| W6 | Mosela | Řeka | Přivaděč Rýna pro Lotrinsko a Lucembursko |
| W7 | Rhôna & Saôna | Řeka | Osa jižní Francie až k Marseille-Fos |
| W8 | Seina | Řeka | Paříž/Gennevilliers jako vnitrozemský přístavní uzel |
| W9 | Pád | Řeka | Severoitalská vodní cesta směrem k Jadranu |
| W10 | Odra a Gliwický průplav | Řeka/průplav | Vodní cesta směrem ke Slezsku; doplňuje polský kosočtverec |

### 6.3 Short Sea Shipping (3 námořní dálnice)

- **Severní moře–Lamanšský průliv–Gibraltar–Středomoří:** Rotterdam – Atlantik – Algeciras – Valencie – Barcelona – Marseille – Janov.
- **Balt (Lübeck–Gdaňsk–Skandinávie):** Skandinavienkai – Kodaň – Gdaňsk.
- **Jadran–Egejské moře (Terst–Pireus):** Terst – Jadran – Pireus.

## 7. 10 etap výstavby 2026–2055

Etapy časové osy 0 až 9 jsou deseti etapami výstavby. Hodnoty ukazatelů pocházejí z modelu mapy (zaokrouhleno; Ø vytížení dálnic = aritmetický průměr přes 18 koridorů).

| Etapa | Období | Zaměření | Nové v této etapě | Terminály | TSB km | Ušetřené kamiony/den | Ø vytížení bez → s TSB |
|---|---|---|---|---|---|---|---|
| 0 | 2026 | Současný stav bez TSB | – | 0 / 41 | 0 | 0 | 116 % → 116 % |
| 1 | 2028–2030 | První piloty | P1, P4a, P4b | 6 / 41 | 505 | 38 468 | 119 % → 107 % |
| 2 | 2030–2033 | Super-uzel Norimberk/Feucht | P2, P3 | 9 / 41 | 985 | 61 947 | 121 % → 103 % |
| 3 | 2033–2036 | Český kosočtverec | Z1 | 13 / 41 | 2 105 | 97 064 | 125 % → 96 % |
| 4 | 2036–2039 | Přístav–vnitrozemí & Dunaj–Jadran | Z3, Z10, P9, B2 | 17 / 41 | 5 235 | 139 462 | 129 % → 87 % |
| 5 | 2039–2042 | Severní přivaděče & přístavní most Baltského moře | P6, P7, B1 | 22 / 41 | 6 430 | 168 301 | 134 % → 83 % |
| 6 | 2042–2045 | Severovýchodní a polský kosočtverec | Z4, Z9 | 24 / 41 | 8 930 | 193 312 | 138 % → 80 % |
| 7 | 2045–2048 | Rýn–Rhôna & Západní Alpy | Z2, Z5, P8, P10 | 30 / 41 | 11 890 | 243 049 | 144 % → 70 % |
| 8 | 2048–2052 | Francie, Ibérie & Itálie | Z6, Z7, Z8, P5 | 37 / 41 | 17 790 | 293 338 | 150 % → 61 % |
| 9 | 2052–2055 | Plná výstavba řetězového pletiva | B3–B8 (Balkán–Egejské moře, Černé moře, příčná spojení) | 41 / 41 | 21 810 | 90 202 (TSB: 103 680 / 515 887; spill 222 385) | 171 % → 140 % |

*Poznámka etapa 9:* simulační hodnota s live tlumením a fyzikální kapacitou hran (5 760 ekv. kamionu/den na dvojstopu): objem obsluhovaný TSB **103 680 kamionů/den** z 515 887 celkových; ušetřeno **90 202 kamionů/den (−17,5 %)**, průměrné vytížení 171 % → 140 %, 18 přetížených hran, spill **222 385 kamionů/den**; vč. 10 % rebound a 3 110 kamionů/den trychtýře. Dřívější lineární délková formule bez fyzikální kapacity je nahrazena; `reliefRules` a `tsbShiftPct` jsou exogenní scénářové vstupy (M7).

**Nápověda ke čtení:** Etapy 4 a 9 obsahují dodatečná příčná spojení (B2, resp. B3–B8), která nejsou vždy uvedena v krátkém názvu. Etapa 5 obsahuje s P7 a B1 severní architekturu bez okruhu přes Fehmarn. V etapě 9 je 17 z 18 dálničních koridorů zelených (< 70 %), MW7 (Rotterdam–Duisburg) je se 70 % v žlutém pásmu.

## 8. Model účinků 18 tranzitních dálnic

Všech 18 koridorů roste bez TSB do roku 2055 na 139–178 % vytížení (všechny > 115 %, tedy oblast kolapsu). S TSB vytížení klesá v závislosti na aktivovaných pravidlech odlehčení a zastropovaném maximálním odlehčení 75 %.

**Vzorce pro každou dálnici `h` a etapu `s` s rokem `Y(s)`:**

1. Faktor růstu: `G = (1 + annualGrowth_h)^(Y(s) − 2026)`
2. Bez TSB: `LKW_ohne = round(baseLkw_h × G)` a `Last_ohne = round(baseLoad2026_h × G)`
3. Odlehčení: `r = min(0,75; Σ pct pro všechna pravidla s step ≤ s)`
4. S TSB: `LKW_mit = round(LKW_ohne × (1 − r))` a `Last_mit = round(Last_ohne × (1 − r))`
5. Ušetřeno: `LKW_gespart = LKW_ohne − LKW_mit`

**Barevná a stavová logika vytížení (s TSB):**

| Vytížení | Barva | Stav |
|---|---|---|
| > 115 % | Purpurová `#ff0055` | Kolaps |
| 100–115 % | Červená `#ef4444` | Přetížené |
| 85–99 % | Oranžová `#f59e0b` | Vysoké zatížení |
| 70–84 % | Žlutá `#eab308` | Normalizované |
| < 70 % | Zelená `#10b981` | Plynulé / odlehčené |

**Předpoklady a hranice:** Základní hodnoty 2026 (104–128 % vytížení, 12 000–29 500 kamionů/den) a roční míry růstu (1,0–1,3 %) jsou plánovací předpoklady z referenčního konceptu. Model nezobrazuje staveniště, denní průběhy, přesuny mezi koridory, indukci ani kapacitní limity jednotlivých terminálů. Je transparentní deterministickou heuristikou pro komunikaci a srovnání scénářů – nikoli úředním posudkem. Pravidla odlehčení jsou kalibrována tak, aby zplausibilnila výstavbu příslušných tras TSB a příčných spojení.

## 9. Kategorie terminálů a tlaková škála

| Kategorie | Počet | Příklady | Symbol |
|---|---|---|---|
| Námořní terminál | 14 | Rotterdam Maasvlakte II, Antverpy Deurganckdok, Hamburk CTA, Gdańsk Baltic Hub, Terst, Janov, Marseille-Fos, Pireus | Kotva |
| Terminál KV / GVZ | 21 | Praha-Uhříněves, MegaHub Lehrte, Kornwestheim, Warszawa-Praga, Quadrante Europa (Verona), Madrid Vicálvaro | Kontejner + kolej |
| Terminál vnitrozemského přístavu | 5 | Duisburg Logport, WienCont, Lyon Vénissieux, Gennevilliers, Linec-Stadthafen | Loď + vlny |
| Super-uzel GVZ / dálniční uzel | 1 | Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht | Hvězda uzlu |

**Nákladní tlak (`pressure` 1–5):** Pulsový prstenec se škáluje s tlakem od 14 px (stupeň 1) přes 24 px, 36 px a 52 px až po 72 px (stupeň 5). Nepřipojené terminály pulzují výstražnou červenou/oranžovou (tlak 4–5 červená, 3 oranžová, 1–2 jantarová). Jakmile je terminál v aktuální etapě připojen, puls přejde na smaragdově zelenou/azurovou a zmenší se na 65 % původního průměru (−35 %).

## 10. Model mapy a dat

| Soubor | Obsah |
|---|---|
| `data/terminals.json` | 41 skutečných překladišť s typem, tlakem, etapou napojení, krátkým textem, zemí a souřadnicemi |
| `data/highways.json` | 18 tranzitních dálnic se základními kamiony/den, základním vytížením 2026, růstem, pravidly odlehčení, souřadnicemi |
| `data/baseline_infra.json` | Železnice TEN-T (7), vnitrozemské vodní cesty/průplavy (10), short sea (3) a pravidlo tabu |
| `data/tsb_network.json` | Pilotní trasy (11), makro-kosočtverce (10, nevyplněné), příčná spojení (8), etapy výstavby (10) |

**Export GeoJSON** (`tsb_europa_backbone.geojson`) obsahuje všechny v postranním panelu aktivní vrstvy pro aktuální etapu – včetně metrik odlehčení na dálnici, stavu napojení na terminál a `fill-opacity: 0` pro makro-kosočtverce. Neaktivní vrstvy nebo odškrtnuté úrovně se neexportují.

**Podkladové mapy:** Výhradně dlaždice Esri ArcGIS MapServer bez API klíče: Dark Gray Canvas (výchozí, s referenčními popisky), Light Gray Canvas, World Topo Map a World Street Map. Žádný Carto, žádný dlaždicový server OSM.

## 11. Otevřené body rozvoje sítě

- **Důkaz kapacity v uzlech:** Překladová kapacita, bufferové plochy a obsluha (elektrický kamion, železnice, vnitrozemská vodní cesta) musí být ověřeny pro každý terminál specificky podle lokality.
- **Detailní plánování trasy:** Linie na mapě jsou koridory mezi skutečnými uzly; fyzické trasování (umístění pilířů, ochrana přírody, blízkost sídel, křížení) probíhá v navazujících plánovacích etapách.
- **Přeshraniční povolení:** Zejména alpské přechody, pyrenejský most rozchodu kolejí a Balkán–Egejské moře vyžadují dvou- nebo multilaterální postupy a standardy.
- **Odolnost při nízké vodě:** Dunaj zůstává i přes TSB nosným pilířem; TSB vytváří dodatečnou variantu méně závislou na počasí, ale vodní cestu nenahrazuje.
- **Monitoring:** Každá etapa výstavby je doprovázena monitoringem před a po (počítání kamionů, podíly přesunu, CO₂, dostupnost, náklady); mapa se aktualizuje skutečnými naměřenými hodnotami.
