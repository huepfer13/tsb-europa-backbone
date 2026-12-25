# TSB Europa-Backbone – Propojení elektrických sítí, HVDC vrstva a propojená simulace sektorového propojení

> **Veřejná plánovací část:** Tento dokument popisuje deterministický model propojení elektrických sítí a sektorového propojení mapy (`map.html`) a dokumentu (`paper.html`). Všechny síťové parametry, reaktance, bilance zón, výkony měničů, baterie a předpoklady sektorové zátěže jsou **modelové předpoklady `[Modelový předpoklad]`** (`src_18`, `src_20`, `src_21`, `src_22`) a nejde o repliku modelů sítí provozovatelů přenosových soustav.

## 1. Účel a architektura

Platforma rozšiřuje simulaci nákladní dopravy o přepínatelnou **vrstvu elektrických tras a HVDC / stejnosměrného přenosu** (stejnosměrný přenos VVN (HVDC), „Propojení elektrických sítí a HVDC (525 kV)“) a o **propojenou simulaci sektorového propojení** mezi nákladním tokem TSB a elektrickou sítí. Hlavní myšlenka zůstává **„lepší A horší“**: vedle odlehčení a vlastního zásobování se otevřeně vykazují saturace měničů, kruhové toky, přetížení 380kV spojovacích vedení a vynucené omezování výroby (curtailment).

Implementace zůstává plně statická a bez build-stepu:

| Prvek | Soubor | Úloha |
|---|---|---|
| Síťová data | `data/power_grid.json` | Zóny, měniče, základní HVDC, 380kV spojovací vedení, TSB-HVDC hrany (etapa 1–9), scénáře zatížení, parametry modelu |
| Simulační engine | `js/power_simulation.js` | DC tok (B-theta), sektorové propojení, saturace/curtailment, odlehčení redispečinkem, přerozdělení N-1 |
| Živý kolektor | `scripts/fetch_live_power.py` | Energy-Charts `public_power` a `cbet`, zapisuje `power_snapshot` do `data/live_snapshot.json` |
| UI mapy | `map.html`, `js/app.js`, `css/style.css` | Vrstva, 4 presety, 4 KPI, popupy, klik N-1, export GeoJSON, záložka 07 |
| Dokument | `paper.html`, `i18n/*/paper.json`, `js/paper.js` | Obr. 7 v podkapitole 5.1, 3 vložené živé KPI z `power_snapshot` |
| Texty | `i18n/de/ui.json`, `i18n/en/ui.json`, `i18n/glossary.json` | Všechny nové UI, popup, legendy a texty presetů dvojjazyčně |

## 2. Datový model `data/power_grid.json`

### 2.1 Základní HVDC (stávající a plánování NEP/TYNDP)

Základ zobrazuje stávající a plánovaná HVDC spojení se zaokrouhlenými jmenovitými výkony a opěrnými body (`src_21`, `src_22`). Každá hrana končí ve vlastních uzlech měničů, které jsou přes rozhraní měniče propojeny s příslušnou síťovou zónou.

| Hrana | Jmenovitý výkon | Stav | Role v modelu |
|---|---:|---|---|
| SuedLink (Brunsbüttel – Bergrheinfeld/Grainau) | 4,0 GW | Plánování NEP | Severojižní páteř DE |
| SuedOstLink (Wolmirstedt – Landshut/Isar) | 4,0 GW  | Plánování NEP | Východojužní páteř DE |
| A-Nord / Ultranet (Severní moře – Osterath – Philippsburg) | 2,0 GW | Plánování NEP | Vítr Severního moře směrem na západ/jih |
| NordLink (Büsum – Tonstad, NO) | 1,4 GW | Stávající | Vyrovnávání Norsko |
| NorNed (Eemshaven, NL – Fedafjord, NO) | 0,7 GW | Stávající | Propojení Severního moře |
| Baltic Cable (Lübeck – Arrie, SE) | 0,6 GW | Stávající | Skandinávské propojení |
| ALEGrO (Oberzier – Lixhe, BE) | 1,0 GW | Stávající | Západní propojení |
| INELFE (Baixas, FR – Santa Llogaia, ES) | 2,0 GW | Stávající | Pyrenejské propojení |

### 2.2 380kV AC spojovací vedení a kruhové toky (loop flows; smyčkový tok / loop flow)

Ústřední hraniční propojení spojují síťové zóny a zviditelňují kruhové toky:

- **DE–PL** (Eisenhüttenstadt – Plewiska, 1,6 GW), **DE–CZ** (Etzenricht – Hradec, 1,4 GW), **DE–AT** (Simbach – Pocking, 2,6 GW), **DE–NL** (Emmerich – Meeden, 3,6 GW), **DE–FR** (Kehl – Strasbourg, 3,0 GW).
- Doplňková hraniční propojení (mimo jiné DE–CH, CZ–PL, CZ–AT, AT–IT, AT–HU, CH–IT, CH–FR, FR–BE, BE–NL, BE–DE, DK–DE, DK–SE, SE–NO, ES–FR, HU–RO, HU–RS, RO–BG, RS–BG, BG–GR, RO–RS) a vnitrostátní 380kV páteřní hrany (DE sever–východ/západ, DE západ–jih, DE východ–jih, PL sever–střed, IT sever–jih) uzavírají síť pro přerozdělení N-1 a cesty kruhových toků.
- Všechny kapacity jsou zaokrouhlené **modelové předpoklady** (`src_21`, `src_22`, `src_18`); reaktance jsou syntetické plánovací hodnoty.

### 2.3 S TSB propojené 525kV HVDC hrany (etapa 1–9)

Podél etap výstavby TSB vzniká 33 propojených 525kV hran. Každá hrana nese jednotně:

- `hvdc_capacity_gw`: **2,0 GW** `[Modelový předpoklad]`
- `pv_mwp_per_km`: **1,0 MWp/km** `[Modelový předpoklad]` (FV traťového tělesa 750 V DC, `src_18`)
- `stage`: 1–9 (aktivace s příslušnou etapou výstavby TSB)
- `network_ref`: reference na koridory pilotů/kosočtverců/příčných spojení (např. P1, P2, P4b, Z1, Z3, P7, P9, B3)

Příklady: etapa 1 P1 Drážďany–Praha (150 km) a P4b Rotterdam–Duisburg (205 km); etapa 2 P2 Norimberk–Plzeň–Praha (282 km) a P3 Norimberk–Stuttgart (200 km); etapa 3 Český kosočtverec (Norimberk–Drážďany–Praha–Vídeň–Norimberk, Linec–Mnichov); etapa 4 Z3 Přístav–vnitrozemí a Z10 Dunaj–Jadran; etapa 5 P7 Hamburg–Berlín–Varšava a P6 Gdaňsk–Varšava; etapa 6 Z4/Z9 Berlín–Brno–Katovice–Praha; etapa 7 Z2/Z5/P10 Frankfurt–Basilej–Lyon–Turín, Basilej–Milán, Verona–Vídeň; etapa 8 P5 Barcelona–Marseille, Paříž–Frankfurt, Milán–Neapol; etapa 9 balkánské/černomořské osy a příčná spojení (Budapešť–Bělehrad–Sofie–Pireus, Budapešť–Constanța–Sofie, Brno–Katovice, Frankfurt–Lehrte, Paříž–Duisburg).

### 2.4 Uzly víceuzlových měníren HVDC (vícterminálový HVDC měnič)

Uzly měničů jsou propojeny se skutečnými terminály TSB (mimo jiné Norimberk-Feucht, Drážďany, Praha, Hamburk, Rotterdam, Gdaňsk, Vídeň, Lyon, Milán a Lehrte, Duisburg, Stuttgart, Frankfurt, Berlín, Varšava, Katovice, Brno, Linec, Mnichov, Budapešť, Basilej, Turín, Terst, Verona, Paříž, Marseille, Barcelona, Neapol, Bělehrad, Sofie, Pireus, Constanța). Každý uzel má:

- `converter_gw`: výkon měniče (2,0–3,2 GW na lokalitě TSB; 0,6–4,0 GW u koncových bodů základní sítě)
- `battery_mwh`: bateriový buffer terminálu (200–600 MWh na lokalitách TSB, 0 MWh u koncových bodů základní sítě)
- `zone`: přiřazená síťová zóna (např. `DE_S`, `CZ`, `AT`, `NL`, `PL_N`, `PL_C`, `FR`, `IT_N`)

### 2.5 Parametry modelu (`[Modelový předpoklad]`)

| Parametr | Hodnota | Zdroj / poznámka |
|---|---:|---|
| Kapacita TSB-HVDC na hranu | 2,0 GW | `src_18`, `src_21` |
| FV traťového tělesa | 1,0 MWp/km | `src_18` |
| Trakce TSB | 3,3 kWh/km | `src_01` |
| Portálové jeřáby | 1,8 kWh/TEU | `src_18` (modelový předpoklad) |
| MCS nabíječky (Nabíjecí systém megawattového výkonu (MCS)) | 12 % přesunutých kamionů × 180 kWh | `src_18` (modelový předpoklad) |
| Bateriový buffer | 85 % využitelných v okně 4 h | `src_18` (modelový předpoklad) |
| Nákladový přístup redispečinku | 120 €/MWh × 1 200 h/rok | `src_18` (modelový předpoklad) |
| Reaktance rozhraní měniče | 0,02 p.u. | `src_21` (modelový předpoklad) |

## 3. Simulace `js/power_simulation.js`

### 3.1 Aproximace stejnosměrného toku (B-theta)

Síť je modelována jako graf z 23 síťových zón a aktivních uzlů měničů. Každá hrana má kapacitu a relativní reaktanci; susceptance je vážena kapacitou (`b = kapacita / reaktance`), aby vysoké jmenovité výkony nesly i vyšší podíly zatížení. Pro každou souvislou komponentu se řeší redukovaná Laplaceova rovnice `B·θ = P` Gaussovou eliminací s pivotingem sloupců; slack uzel fixuje referenční úroveň úhlu. Tok hrany a vytížení vycházejí jako:

- `f_ij = b_ij · (θ_i − θ_j)` v GW
- `load_pct = |f_ij| / capacity_gw · 100`

Vstupy do uzlů jsou kladné pro přebytek a záporné pro zátěž. Sektorový čistý efekt z FV traťového tělesa a zátěže TSB se rozdělí na aktivní měniče TSB (úměrně `converter_gw`), takže nákladní a elektrická simulace jsou propojeny. Ostrovy, resp. nevyrovnatelné části sítě, jsou rozpoznány a vykázány jako omezení výroby/odpojení zátěže.

### 3.2 Sektorové propojení: zátěž TSB ↔ FV traťového tělesa

Z nákladní simulace (`js/simulation.js`) se pro každou etapu výstavby a nastavení regulátorů přebírají:

- **Nákladní tok:** součet `loadLkw × km` přes všechny aktivní hrany TSB → vozidlo-km/den; z toho `Trakce [MW] = vozidlo-km/den × 3,3 kWh/km / 1 000 / 24`.
- **Portálové jeřáby:** `TEU/den` všech připojených, nevyřazených terminálů × 1,8 kWh/TEU / 1 000 / 24.
- **Regionální megawattové nabíjení (MCS) elektrických kamionů (Nabíjecí systém megawattového výkonu (MCS)):** `servedLkw/den × 12 % × 180 kWh / 1 000 / 24`.
- **FV traťového tělesa:** `TSB-km × 1,0 MWp/km × faktor kapacity` (750 V DC, bifaciální moduly).
- **Baterie terminálů:** součet `battery_mwh` aktivních měničů TSB × 0,85 / 4 h jako výkon bufferu.

**Stupeň soběstačnosti** je:

`Soběstačnost [%] = (min(zátěž, FV) + min(zátěž − min(zátěž, FV), výkon baterie)) / zátěž × 100`

Faktor kapacity FV je v presetech `wind_north` 0,10, `solar_south` 0,72 a `dunkelflaute` 0,03; v živém presetu se odvozuje z německé solární výroby `power_snapshot` (`0,10 + Solar_GW / 45`, omezeno na 5–75 %). Rozdíl `FV − zátěž` se zadá měničům TSB jako čisté dodávání, resp. dodatečná zátěž.

### 3.3 Saturace měničů, omezování výroby (curtailment) a odlehčení redispečinkem (řízení přetížení)

- Překročí-li průtok měniče jeho `converter_gw` nebo hrana svůj jmenovitý výkon (`load_pct > 100`), zobrazení přejde na **výstražnou purpurovou** (`#ff2d95`). Překročení se v MW vykáže jako **omezování výroby (curtailment)**. Aby nedošlo k dvojímu počítání, překročení HVDC/TSB hrany, která visí na již nasyceném měniči, se počítá jen jednou.
- **Odlehčení redispečinkem** se počítá přes protiscénář bez s TSB propojených 525kV hran: `Odlehčení [GW] = objem úzkého místa bez TSB − objem úzkého místa s TSB`. Peněžnímu vyjádření slouží `120 €/MWh × 1 200 h/rok` (`[Modelový předpoklad]`, `src_18`). Záporné hodnoty se poctivě vykážou jako dodatečné zatížení.

### 3.4 Scénáře zatížení (presety)

| Preset | Popis | Typický účinek |
|---|---|---|
| `live` | Živý případ zatížení z `power_snapshot` (Energy-Charts), záložní hodnoty při výpadku API | Mírné vytížení, živé KPI v panelu |
| `wind_north` | Silný vítr sever s napětím sever–jih a kruhovými toky přes PL/CZ v etapě 0–3 | Vysoké vytížení HVDC/měničů, curtailment, kladné odlehčení redispečinkem s výstavbou TSB |
| `solar_south` | Polední slunce jih s vysokým FV traťového tělesa | Vysoký stupeň soběstačnosti (až 100 %), malá síťová úzká místa |
| `dunkelflaute` | Evropská dunkelflaute s vyrovnáváním přes propojovací vedení | Nízká soběstačnost, vysoká dovozní zátěž na NordLink/NorNed/Baltic Cable, úzká místa poctivě viditelná |

### 3.5 Test poruchy N-1 (click-to-fail)

V existujícím režimu poruchy lze navíc kliknutím vypínat HVDC/380kV hrany a měniče. Vyřazené hrany jsou zobrazeny červeně čárkovaně, vyřazené měniče červeně; řešení B-theta přerozděluje tok živě přes sousední HVDC a 380kV cesty. Přes parametry URL jsou poruchy reprodukovatelné: `fail=power:hvdc_suedlink` nebo `fail=converter:cv_nue`.

## 4. Živá energetická data `scripts/fetch_live_power.py`

Kolektor používá výhradně standardní knihovnu Pythonu (`urllib.request`, `json`, `datetime`) a stahuje bez API klíče:

- `https://api.energy-charts.info/public_power?country=<cc>` pro `de`, `cz`, `pl`, `fr`, `nl`, `at`, `ch` (výroba větru a slunce v GW, součet větrných sérií včetně offshore)
- `https://api.energy-charts.info/cbet?country=de` pro přeshraniční toky (čistý export na každou sousední zemi)

Výsledek se zapíše jako objekt `power_snapshot` do `data/live_snapshot.json`, **aniž** by přepsal stávající dálniční data. Obsahuje `generated_at`, `status` (`"ok"` nebo `"fallback"`), `wind_gw`, `solar_gw`, `net_export_gw` na zemi (jak pod `countries.<cc>`, tak jako mapy zemí) a poznámky k chybám. Při timeoutu, HTTP chybě nebo `--offline` se zapíšou pravděpodobné záložní hodnoty (`[Modelový předpoklad]`) a nastaví `status: "fallback"`. Stávající workflow `.github/workflows/live-data.yml` volá kolektor navíc k dopravnímu kolektoru; trigger `gh workflow run pages.yml --ref main` zůstává beze změny.

## 5. Integrace v mapě, dokumentu a exportu

- **Vrstva:** Zaškrtávací pole „Propojení elektrických sítí a HVDC (525 kV)“ (výchozí vypnuto) nebo URL `?layers=tsb,power,terminals&power_preset=wind_north`.
- **Panel:** 4 tlačítka presetů a 4 KPI: Ø vytížení HVDC, soběstačnost FV traťového tělesa, omezování výroby (MW), přetížené měniče/spojovací vedení; pod tím rozdělení zátěže a odlehčení redispečinkem (GW / mil. €) a stav snímku.
- **Popupy:** Klik na HVDC hranu, 380kV spojovací vedení nebo měnič zobrazí typ, tok/jmenovitý výkon, vytížení, délku, případně FV traťového tělesa, příspěvek k omezování výroby, baterii a zdroje. Všechny texty jdou přes `tr()` a `Intl.NumberFormat`.
- **Dokument:** Podkapitola 5.1 doplňuje **Obr. 7** (`map.html?embed=1&stage=5&focus=europe&layers=tsb,power,terminals&power_preset=wind_north`) a tři vložené živé KPI z `power_snapshot` (vítr DE, slunce DE, čistý export DE) přes `i18n/*/paper.json`.
- **Export GeoJSON:** Aktivní prvky elektrické sítě (`power_edge`, `power_converter`) s tokem, vytížením, saturací, curtailmentem a zdroji a také `power_kpis`/`power_sector` na nejvyšší úrovni.
- **Dokumentace:** Záložka 07 v koncepčním modalu načítá `docs/cs/07_Stromverbund_und_HGUE_Simulation.md` (resp. příslušnou jazykovou variantu).

## 6. Příklady modelových zjištění

S aktuálním záložním snímkem a výchozími regulátory (etapa 5, silný vítr sever) model ukazuje zhruba 49 % průměrného vytížení HVDC, cca 26 % soběstačnosti a přibližně 2 300 MW curtailmentu u přetížených měničů; ve scénáři `solar_south` roste soběstačnost v etapách 7–9 na 100 %, zatímco `dunkelflaute` otevřeně odhaluje dovozní závislost přes NordLink, NorNed a Baltic Cable s úzkými místy. Porucha N-1 SuedLinku viditelně zvyšuje objem curtailmentu a zatěžuje zbývající severojižní cesty – HVDC kosočtverec tedy není automaticky redundantní. Hodnoty jsou deterministické výsledky modelu, nikoli prognózy.

## 7. Hranice a zdroje

Model je **aproximací stejnosměrného toku** se zaokrouhlenými kapacitami a syntetickými reaktancemi; nenahrazuje výpočet toku zátěže ani síťovou bezpečnostní analýzu provozovatelů přenosových soustav. Baterie jsou modelovány jako 4h buffer, nikoli jako časově rozlišený dispatch úložiště. API Energy-Charts může být dočasně nedostupné; pak nastupuje zdokumentovaný záložní režim.

| Soubor / pole | Obsah | Zdroje |
|---|---|---|
| `data/power_grid.json` | Zóny, 48 měničů, 8 základních HVDC, 31 AC hran, 33 TSB-HVDC hran, 3 presety + živý model | `src_18`, `src_20`, `src_21`, `src_22` |
| `scripts/fetch_live_power.py` | `power_snapshot` v `data/live_snapshot.json` včetně záložního režimu | `src_20` |
| `js/power_simulation.js` | Tok B-theta, sektorové propojení, curtailment, redispečink, N-1 | `src_01`, `src_18`, `src_20`, `src_21`, `src_22` |
| `docs/07_Stromverbund_und_HGUE_Simulation.md` | Tento dokument | – |

> **Rámec M7: `reliefRules` a `tsbShiftPct` jsou exogenní přesunové vstupy (scénářové vstupy), nikoli endogenní model poptávky, volby trasy či elasticity; model deterministicky ověřuje routing, sdružování, fyzikální kapacitu hran, úzká místa a zpětný tlak.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
