# TSB Europa-Backbone – Simulace a model prosperity

> **Hlavní myšlenka:** Transparentní scénářová simulace neukazuje jen zelené sloupce. Model vedle odlehčení zviditelňuje také **efekty trychtýře, zpětný tlak terminálů, rebound a poruchy N-1** a doplňuje je gravitačním modelem regionálních efektů prosperity na úrovni NUTS-2 (indexové body PPS, úrovňový efekt).

## 1. Od lineárního odlehčení k simulaci toků

Základní model (dokument 02) počítá se statickými podíly odlehčení na dálnici a etapu výstavby. Simulační engine `js/simulation.js` nahrazuje tento výpočet deterministickou simulací grafu přes 41 terminálů, 18 dálnic a všechny v dané etapě aktivní hrany TSB (pilotní trasy, příčná spojení a jednotlivé hrany kosočtverců). Je plně na straně klienta, bez build-stepu a bez externích běhových závislostí.

**Vstupy každého běhu:** etapa výstavby `s` (0–9), nastavení scénáře, seznam poruch (hrany/terminály) a volitelně `data/live_snapshot.json`.

**Regulátory scénáře v postranním panelu:**

| Regulátor | Rozsah | Výchozí | Účinek |
|---|---|---|---|
| Růst nákladní dopravy | −20 % až +60 % | 0 % | Multiplikátor objemu kamionů všech koridorů |
| Míra přesunu na TSB | 20 % až 85 % | 60 % | škáluje kalibrované pravidlo odlehčení (`baseRelief × Quote / 60`) |
| Výkonnost překládky terminálů | 60 % až 150 % | 100 % | škáluje `max_teu_day` všech terminálů (jeřáby, rampy, plochy) |
| Elasticita rebound | 0 % až 40 % | 10 % | podíl přesunuté dopravy, který se jako nová doprava vrací na silnici |
| Živé poruchy | Zaškrtávací pole | zapnuto | zahrnuje faktory útlumu z `live_snapshot.json` |
| Otestovat poruchu (N-1) | Přepínač režimu | vypnuto | kliknutím na hranu TSB nebo terminál zapnete/vypnete poruchu |
| Reset | Tlačítko | – | obnoví výchozí hodnoty a zruší všechny poruchy |

## 2. Poptávka a živý útlum

Pro každou dálnici `h` a etapu `s` s rokem `Y(s)` platí:

1. `G = (1 + annualGrowth_h)^(Y(s) − 2026) × (1 + růst nákladní dopravy)`
2. `LKW_ohne = round(baseLkw_h × G)`
3. `Last_ohne = round(baseLoad2026_h × G / liveFaktor_h)`
4. `Základní odlehčení = min(0,75; Σ reliefRules_h s step ≤ s)`
5. `Míra přesunu_h = min(0,85; Základní odlehčení × TSB-Quote / 60)`
6. `Požadavek toku_h = round(LKW_ohne × Míra přesunu_h)`

**Živý faktor** pochází z `live_snapshot.json` (modul A): leží mezi 0,70 a 1,00 a škáluje dostupnou silniční kapacitu. Faktor 0,88 znamená, že 12 % kapacity je vázáno staveništi/výstrahami; vytížení bez TSB a s TSB odpovídajícím způsobem roste. Ne-německé koridory bez živého feedu zůstávají na 1,00. Je-li zaškrtávací pole vypnuto, použije se pro všechny koridory 1,00.

### 2.1 Rámec M7: exogenní přesunové vstupy místo simulace poptávky

`reliefRules` (`data/highways.json`) a `tsbShiftPct` jsou **exogenní přesunové vstupy (scénářové vstupy)** – nikoli endogenní model poptávky, volby trasy či elasticity. Pro tyto vstupy model deterministicky ověřuje routing, sdružování, fyzikální kapacitu hran, úzká místa a zpětný tlak. Rámec scénáře navazuje na empirickou literaturu o cenových a přesunových elasticitách (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`); dopravní část není Wardropova ani elastická rovnováha.

## 3. Stavba grafu a test poruchy N-1

- **Uzly:** 41 terminálů; jednotlivé rohy kosočtverců bez terminálu (např. atlantický mezibod kosočtverce Z7/Z6) jsou vedeny jako syntetické uzly.
- **Hrany:** Každá aktivní pilotní linie, příčné spojení a **každá jednotlivá hrana kosočtverce** (mezi po sobě jdoucími souřadnicemi) je logickou hranou. Leží-li více vrstev na stejném fyzickém spojení (např. P1 a hrana Z1 Drážďany–Praha), jsou sloučeny do **jedné fyzické hrany** s více referencemi.
- **Kapacita:** Fyzikálně odvozeno z dokumentovaného výkonu TSB Cargo: `180 kontejnerů/h · směr × 24 h × 2 směry = 8 640 kontejnerů/den`; při `1,5 TEU/ekvivalent kamionu` to dává **`5 760 ekvivalentů kamionů/den na dvojstopu`** (`src_01`). Explicitní faktor `tracks` působí jen při vícekolejném modelování hrany; skrytá závislost na délce již neexistuje.
- **Kotvová hrana:** Každá dálnice s požadavkem toku je přiřazena geometricky nejpodobnější aktivní hraně TSB (symetrická střední vzdálenost bodů polyline). Volba kotvy je nezávislá na poruchách, aby výpadek skutečně postihl stejnou hranu.
- **Uložení toku:** Tok se uloží na kotvovou hranu. Je-li tato hrana nebo koncový terminál vyřazen, hledá Dijkstra alternativní trasu mezi koncovými uzly kotvy (přesměrování N-1 přes sousední hrany kosočtverce). Neexistuje-li trasa, tok se vrací na dálnici (`spilledLkw`).
- **Přetečení:** Překročí-li součet toků kapacitu hrany, je iterativně úměrně přiškrcen na kapacitu; nepřesunutelný podíl se jako `spilledLkw` znovu připočte dálnici. Přetížené hrany jsou označeny `overloaded` a zobrazeny v popupu/tooltipu.

**Obsluha:** V režimu „Otestovat poruchu (N-1)“ kliknutí na pilotní linii nebo příčné spojení vypne fyzickou hranu. Kliknutí na hranu kosočtverce (obrys polygonu) vybere nejbližší hranu okruhu. Kliknutí na terminál přepíná jeho poruchu. Poruchy jsou zobrazeny červeně čárkovaně; další kliknutí nebo „Obnovit výchozí hodnoty a zrušit poruchy“ je resetuje. V embed URL lze poruchu přednastavit přes `fail=e_dd_prg` (Drážďany–Praha), `pilot:P2`, `cell:Z1:0`, `brace:B3` nebo `terminal:NUE`.

**Výchozí N-1 (etapa 5, `fail=e_dd_prg`):** Při `tsbShiftPct = 60` je tok MW2 přesměrován přes Český kosočtverec (`routeType = rerouted`). Vzhledem k vazbě fyzikální kapacity je obsluhováno 627 kamionů/den a 11 881 kamionů/den spill (etapa 5 celkem: `saved = 48 049`, `spill = 109 923`; bez poruchy `saved = 57 716`, `spill = 99 182`). V etapě 9 klesá odlehčení pod N-1 z 90 202 na 80 427 kamionů/den (spill 233 245). `pilot:P1` zasáhne stejnou fyzikální hranu `DRS|PRG`.

## 4. Efekt trychtýře, zpětný tlak a rebound

### 4.1 Efekt trychtýře při částečné výstavbě

Tok TSB, který končí v koncovém uzlu s malým napojením do sítě, musí být v místě rozdělen do plochy. Simulace to penalizuje **rozdělovací dopravou na dvě nejbližší dálnice** (60 % / 40 %, bez kotvové dálnice, pokud existuje alternativa):

- stupeň koncového uzlu ≤ 1 (list): **30 %** toku,
- stupeň 2: **12 %** toku,
- stupeň ≥ 3: 0 %.

Příklad etapa 1: P1 končí v Praze, která je v té době napojena jen přes P1. Rozdělovací doprava zasáhne A6/D5 (MW1) a osu Praha–Brno–Vídeň (MW15). MW15 v etapě 1 ještě neměla vlastní odlehčení, a je tak **dodatečně zatížena** – skutečný efekt trychtýře, který zmizí až uzavřením okruhu Českého kosočtverce v etapě 3. Bilance proto vedle „odlehčených dálnic“ ukazuje i „dodatečně zatížené dálnice“.

### 4.2 Saturace terminálů (zpětný tlak / zahlcení terminálu)

Každý terminál má v `data/terminals.json` dvě plánovací hodnoty:

- `baseline_teu_day`: dnešní denní objem (odvozený z ročních hodnot referenční mapy, kde jsou k dispozici, jinak pravděpodobný odhad),
- `max_teu_day`: nominální denní kapacita překladového modulu TSB při 100 % výkonu překládky (plánovací předpoklad, **žádné oficiální kapacity terminálů**; `src_15`).

Efektivní kapacita je `max_teu_day × výkon překládky / 100`. Každý přesunutý tok se z 50 % započte na výchozím a z 50 % na cílovém uzlu jako překládka v TEU (`1 ekvivalent kamionu = 1,5 TEU`, `src_15`):

`Celkem_TEU = baseline_teu_day + TSB_příliv_TEU`

Překročí-li `Celkem_TEU` efektivní kapacitu, platí terminál za **přetížený / zpětný tlak**: marker přejde na výstražnou purpurovou, popup uvede vytížení, příliv, kapacitu a přebytek. Přebytek `(Celkem_TEU − kapacita) / 1,5` se vrátí jako dodatečná rozdělovací doprava kamionů na dvě nejbližší dálnice. Při nízkém výkonu překládky (60 %) nebo vysokém růstu (+60 %) se mnoho terminálů dostane do zpětného tlaku; při 150 % se uvolní. Standardní kapacity jsou kalibrovány tak, aby v plné výstavbě (etapa 9, standardní scénář) bylo 0 terminálů přetíženo, zatímco 18 hran TSB s 5 760 ekv. kamionu/den a 222 385 kamionů/den spill zviditelňují fyzikální kapacitu.

### 4.3 Efekt rebound

Klesající náklady na dopravu vytvářejí nový objem dopravy. Simulace počítá `Rebound = servedLkw × elasticita rebound` (výchozí 10 %, regulátor 0–40 %) a tyto nové objemy přičítá na původní dálnici. Při 40 % rebound čisté odlehčení výrazně klesá; při 0 % odpovídá odlehčení čistému efektu přesunu.

### 4.4 Bilance „lepší A horší“

Pro každou dálnici platí:

`LKW_mit = round(LKW_ohne − servedLkw + trychtýř + dodatek zpětného tlaku + rebound)`

`Last_mit = round(Last_ohne × LKW_mit / LKW_ohne)`

- **odlehčená:** `Last_mit ≤ Last_ohne − 1`
- **dodatečně zatížená:** `Last_mit ≥ Last_ohne + 1`
- **nezměněná:** mezi tím

Příběhová karta a dashboard vykazují tyto tři počty stejně jako počet přetížených terminálů, přetížených hran TSB a součet kamionů trychtýře/rebound/zpětného tlaku. Export GeoJSON obsahuje všechny simulační hodnoty na prvek (`sim_with_tsb_load_pct`, `sim_saved_lkw_per_day`, `backpressure`, `failed`, `load_lkw`, `utilization_pct` …).

**Kalibrace (výchozí hodnoty, aktivní živý snímek, fyzikální kapacita hran 5 760 ekv. kamionu/den):** Etapa 1: 4 odlehčené / 3 dodatečně zatížené dálnice, `saved = 10 368`, `spill = 21 188`, trychtýř 5 184, rebound 1 728 kamionů/den, 3 přetížené hrany. Etapa 5: 12 / 2, `saved = 57 716`, `spill = 99 182`, trychtýř 4 493, rebound 6 912, 12 přetížených hran. Etapa 9: 18 / 0, `saved = 90 202`, `spill = 222 385`, trychtýř 3 110, rebound 10 368, 18 přetížených hran, 0 terminálů se zpětným tlakem (TSB obsluhuje 103 680 z 515 887 kamionů/den, −17,5 %). Hodnoty jsou deterministicky reprodukovatelné (testy: `tests/simulation.test.mjs`).

## 5. Kolektor živých dat (modul A)

`scripts/fetch_live_traffic.py` používá výhradně standardní knihovnu Pythonu a dotazuje otevřené API dálnic (`src_09`) pro 13 německých tranzitních dálnic (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81; Roadworks a Warnings). Pro každou dálnici:

`Útlum = max(0,70; 1 − min(0,22; 0,018·√staveniště) − min(0,08; 0,03·√výstrahy))`

Hodnota koridoru je minimum přiřazených dálnic; ne-německé koridory dostávají `status: "not_covered"` a faktor 1,00. Při timeoutech nebo HTTP chybách se kolektor nepřeruší, ale pro postiženou silnici zapíše `status: "fallback"` s faktorem 1,00 a chybu zdokumentuje. Workflow GitHub Actions `.github/workflows/live-data.yml` se spouští každou hodinu (cron `17 * * * *`) a přes `workflow_dispatch`, validuje JSON a commituje `data/live_snapshot.json` jen při změně. Commit automaticky spustí `pages.yml`; nekonečná smyčka nevzniká, protože `live-data.yml` nereaguje na `push`.

## 6. Regionální model prosperity a pull (NUTS-2)

Datovým základem je 279 regionů NUTS-2 v kontinentální Evropě z Eurostat GISCO (1:20 mil., 2021) s HDP na obyvatele v PPS (EU-27 = 100; Eurostat `tgs00006`, nejnovější dostupná hodnota, stav 2024; `src_10`). **226 regionů** má hodnotu; **53 regionů bez `gdp_pps`** (UK 41, CH 7, PT 3, NL 2) je výslovně vedeno jako `no_data` / `unclassified`, **nejsou** tiše nastaveny na `g = 100` a jsou vyloučeny z klasifikační statistiky (základ n = 226 z 279). V mapě zůstávají šedé. Vrstva se vykresluje jako jemný choropleth (`fillOpacity` 0,26) **pod** trasami a kosočtverci.

**Model (`src_16`):** Pro každý region `r` s indexem HDP/PPS `g_r` a centroidem se počítají Haversinovy vzdálenosti ke všem aktivním, nevypadlým TSB hubům `h`. `d1, d2` jsou vzdálenosti k nejbližšímu a druhému nejbližšímu hubu; dosažitelná ekonomická masa `M_r = Σ(w_h · clamp(g_h/100; 0,4; 1,8) · e^(−d_h/600)) / Σ w_h` s váhou hubu `w_h = (super-uzel ? 1,75 : 1) · (0,6 + 0,4 · pressure/5)`; `massAmp = 0,45 + 0,55 · min(1; 1,9 · M_r)`; `catchup = clamp((130 − g_r)/50; 0,35; 1,6)`; `maturity = aktivní huby / 41`; `stageScale = 0,40 + 0,60 · maturity`.

**Hladká přechodová funkce 250 km:** Místo skoku při 250 km se používá kosinová rampa 200–300 km: `w(d) = 1` pro `d ≤ 200 km`, `w(d) = 0,5 · (1 + cos(π · (d − 200)/100))` pro `200 < d < 300 km`, `w(d) = 0` pro `d ≥ 300 km`. Kladná pull větev (`access = clamp(1 − 0,5 · d1/250; 0,35; 1,0)`, `localBonus = 1,0` do 75 km, jinak 0,85; `pull = 22 · access · localBonus · catchup · massAmp · stageScale`) a záporná větev sání (`sog = 20 · clamp((d1 − 250)/500; 0, 1) · maturity · gFactor · (0,55 + 0,45 · massAmp)`) se váží `w(d1)` a `1 − w(d1)`. Tranzitní odpočet mezi dvěma huby je také hladký přes `1 − w(d2)`. Delta je omezena na [−25; +25] **indexových bodů PPS (úrovňový efekt)** a zaokrouhlena na 0,1; `≥ +4` = impuls dohánění, `≤ −3` = sání, jinak neutrální. Stetost kolem 250 km a vyloučení `no_data` jsou deterministicky testovány v `tests/simulation.test.mjs`.

**Jednotka a zařazení:** Všechny hodnoty delta jsou **indexové body PPS (úrovňový efekt)**, nikoli růstové míry či procentní změny. Etapa 0: všech 226 datových regionů neutrálních (delta 0), 53 neklasifikovaných. Etapa 9 (živý snímek): 163 dohánějících, 31 neutrálních, 32 se sáním; Ø delta +6,06 indexových bodů PPS (základ n = 226). Model je heuristická scénářová a komunikační pomůcka, nikoli všeobecná rovnováha či ekonometrický model.

## 7. Vazba dat a zdrojů

| Soubor | Obsah | Zdroj |
|---|---|---|
| `data/live_snapshot.json` | Živá staveniště/výstrahy, faktory útlumu | `src_09` |
| `data/nuts2_prosperity.geojson` | 279 regionů NUTS-2, HDP/PPP, centroidy | `src_10` |
| `data/terminals.json` | 41 terminálů včetně `baseline_teu_day`, `max_teu_day` | Referenční mapa + `src_15` (modelový předpoklad) |
| `data/sources.json` | Centrální seznam zdrojů a referencí | všechny |
| `js/simulation.js` | Engine grafu, zpětného tlaku, rebound a gravitace | – |

Všechny empirické hodnoty v dokumentu a v popupech jsou referencovány přes `data/sources.json`; parametry modelu jsou tam označeny jako `type: "model_assumption"` a lze je měnit v kalkulačce citlivosti.
