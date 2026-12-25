# TSB Europa-Backbone – Multi-utility koridor a geologicko-topologické vrstevnicové trasování

> **Veřejná architektonická část:** Tento dokument popisuje výhradně obecné, veřejné plánovací a technické prvky. Osobní, zaměstnavatelské nebo zakázkové údaje ani důvěrné podklady jednání nejsou součástí tohoto repozitáře.

## 1. Od dopravní trasy k multi-utility platformě

Zvýšené traťové těleso TSB je více než nákladní dopravní trasa: nosníky, pilíře a trasový žlab nabízejí chráněný prostor pro vedení, energii a senzoriku. Pokud jsou tato souběžná využití plánována od počátku, dělí se nákladní doprava, provozovatelé přenosových soustav, telekomunikační poskytovatelé a komunální dodavatelé o náklady na zemní práce, povolení a výkup pozemků. Trasa se tak stává **refinancovatelnou infrastrukturní platformou**.

Všechny následující ukazatele jsou **plánovací předpoklady `[Modelový předpoklad]`** (`src_18`) a v kalkulačce nákladů dokumentu lze měnit. Nejsou nabídkami, přísliby ani smlouvami provozovatelů sítí, telekomunikačních společností nebo obcí.

### 1.1 Fotovoltaika na traťovém tělese (synergie 750 V DC)

- **Princip:** Traťový systém TSB pracuje s 750 V stejnosměrného proudu; fotovoltaika také dodává DC. Bifaciální moduly na bočních okrajích traťového tělesa nebo lehké částečné zastřešení napájejí přes lokální DC/DC měniče a bufferové baterie přímo do trafostanic – bez drahých ztrát střídačů a přenosu sítí.
- **Potenciál:** Při zhruba 5–6 m² plochy modulů na běžný metr dvojité trasy se předpokládá **0,8–1,2 MWp/km** (`src_18`). Pro 150km pilotní koridor P1 to při 1,0 MWp/km a 950 plných zátěžových hodinách dává zhruba **142,5 GWh/rok** – dost na výrobu podstatné části 24/7 základního nákladu proudu přímo na místě.
- **Konstrukční vedlejší účinek:** Zastřešení chrání traťové těleso před sněhem, ledem a opadáváním listí.
- **Předpoklady:** Vyšší zatížení větrem musí být od počátku zohledněno ve statice pilířů a základů; podél dálnic je neoslňující sklo povinností.

### 1.2 HVDC elektrické trasy (525 kV) – největší páka spolufinancování

Společné uložení **525kV HVDC spojení** řeší dvě úzká místa v jednom povolovacím řízení: nákladní tranzit a přenos elektřiny. Jako spolufinancující přicházejí v úvahu provozovatelé přenosových soustav **50Hertz, TenneT, Amprion a TransnetBW**.

| Možnost | Výhoda | Záludný bod |
|---|---|---|
| **Společný pilířový trasový žlab (preferováno)** | Zemní kabel v již zajištěném údržbovém a základovém pásu; obejde problémy s hmotností a spárami na mostě; šetří výkup pozemků a environmentální posouzení | Přísně oddělit přístup pro provozovatele sítě a údržbu TSB |
| **Dutý skříňový nosník (zvýšený)** | Chráněná kabelová trasa, údržba/chlazení/lokalizace poruch bez výkopů | Vysoká hmotnost kabelu, tepelná roztažnost v každé spáře nosníku, těžké spojky každé 1–2 km |

**Elektromagnetická kompatibilita:** HVDC vytváří statická magnetická pole (žádné 50Hz střídavé pole); ovlivnění řídicí techniky TSB je proto lépe zvládnutelné než u třífázového proudu. Oddělené provozní a údržbové přístupy zůstávají povinností.

**Modelový předpoklad:** Spolufinancování provozovatelem přenosové soustavy **2,0 mil. €/km** (rozpětí 1,0–3,0 mil. €/km, `src_18`) – pro P1 (150 km) to odpovídá **300 mil. €** nebo zhruba 8,2 % základního CAPEX. Efektivní čistý CAPEX klesá z 3 675 na 3 375 mil. € (24,5 → 22,5 mil. €/km včetně uzlů).

### 1.3 Vysokorychlostní optické vlákno / dark fiber

Pro řízení TSB je v traťovém tělese stejně tak uloženo sklo. Dodatečné **svazky prázdných trubek (speedpipes/dark fiber)** v dutém skříňovém nosníku způsobují při stavbě jen okrajové dodatečné náklady, ale vytvářejí **bezpečnou proti bagrům, vysoce dostupnou ultra-nízkolatenční páteř** mezi velkými ekonomickými regiony. Telekomunikační poskytovatelé a provozovatelé datových center platí nájemné za takto chráněné trasy.

**Modelový předpoklad:** Nájem **40 000 €/km/rok** (rozpětí 25 000–70 000 €/km/rok, `src_18`) → pro P1 **6,0 mil. €/rok** běžných příjmů.

### 1.4 Místní teplárenské sítě / anergické sítě (bodově)

Klasické dálkové vytápění na 300 km volné krajiny je kvůli tepelným ztrátám, hmotnosti potrubí a tepelné roztažnosti neekonomické. Smysluplné jsou **nízkoteplotní dálkové vytápění, resp. anergické sítě** výhradně na **5–25 km dlouhých úsecích aglomerací a průmyslových parků** – například odpadní teplo z průmyslu, spaloven odpadů, datových center nebo geotermie přímo do měst a logistických parků (např. Norimberk/Feucht). Lehké kompozitní trubky lze vést v pilířovém žlabu nebo nosníku.

**Modelový předpoklad:** 0,8 mil. €/km/rok potenciálu užitku na vhodných 5–25km úsecích (`src_18`). Pro 150km dálkový koridor P1 tento prvek **není** zahrnut; prověřuje se specificky podle lokality v plánování uzlů.

### 1.5 Strukturální monitoring zdraví (SHM)

Integrovaná senzorika pilířů (kmitání, náklon, sedání) prediktivně zajišťuje předpokládanou **životnost 60–80 let**: sedání základů, posuny vlastních frekvencí, teplotní pnutí nebo odchylky vzduchové mezery jsou rozpoznány dříve, než dojde k poškození nebo provozním poruchám. Náklady SHM jsou zahrnuty v předpokladu OPEX (`src_18`); rozsáhlejší koncepce senzoriky nebo spolupráce nejsou předmětem tohoto veřejného dokumentu.

### 1.6 Souhra v kalkulačce nákladů a BCR

Kalkulačka v `paper.html` nabízí tři zaškrtávací pole: **Výnosy z FV**, **Spolufinancování HVDC** a **Pronájem tmavého vlákna**. Pro referenční koridor P1 (150 km, 15 500 kamionů/den, 70 % přesun, cena trasy 26 ct/km, 300 €/t CO₂) vycházejí v základním scénáři (`src_17`, `src_18`):

| Scénář | Čistý CAPEX | Čistý CAPEX/km včetně uzlů | Příjmy ročně (mýto + multi-utility) | Návratnost | TCO 60 let | Současná hodnota BCR 60 let |
|---|---|---|---|---|---|---|
| Základ bez multi-utility | 3 675,0 mil. € | 24,5 mil. €/km | 148,1 mil. € | 54,6 let | 8 526,0 mil. € | +360,6 mil. € |
| pouze výnosy z FV | 3 675,0 mil. € | 24,5 mil. €/km | 168,1 mil. € | 42,1 let | 7 329,0 mil. € | +360,6 mil. € |
| pouze spolufinancování HVDC | 3 375,0 mil. € | 22,5 mil. €/km | 148,1 mil. € | 45,7 let | 7 830,0 mil. € | +901,6 mil. € |
| pouze pronájem tmavého vlákna | 3 675,0 mil. € | 24,5 mil. €/km | 154,1 mil. € | 50,2 let | 8 166,0 mil. € | +360,6 mil. € |
| **všechny tři možnosti** | **3 375,0 mil. €** | **22,5 mil. €/km** | **174,1 mil. €** | **33,8 let** | **6 273,0 mil. €** | **+901,6 mil. €** |

**Nápověda ke čtení:** Výnosy z FV a tmavého vlákna jsou soukromé výnosy a zlepšují návratnost a TCO; v BCR se navíc neúčtují jako společenský přínos. Spolufinancování HVDC naopak snižuje čistý CAPEX, který má nést veřejnost/operátor, a zlepšuje tak i hodnotu BCR. S 25 % rizikovým bufferem zůstává ekonomická výhodnost nadále citlivá (`computed_results.multi_utility.all_on_with_risk_buffer` v `data/cost_model.json`).

### 1.7 Jednotný rizikový buffer, poctivý režim a diskontované TCO (Vlna B)

25% rizikový buffer se jednotně vztahuje na **celý základní CAPEX vč. uzlů**: P1 = (150 km × 22,5 mil. €/km + 2 × 150 mil. €) × 1,25 = **4 593,75 mil. €** (netto po 300 mil. € spolufinancování HVDC 4 293,75 mil. €; OPEX 94,46 mil. €/rok; návratnost 53,9 let; TCO 60 let 8 404,5 mil. €; NKI −755,1 mil. €).

Kalkulačka odděluje **NKI (mil. €)** a **BCR (poměr přínosů/nákladů)** a vedle hrubé reference ukazuje **poctivý režim** (rebound 10 %, odpočty stupně 9 vč. rebound 13,36 %, výstavba 3,5 roku, volitelný ramp-up 3 roky). Diskontované TCO (1,8 %): TSB **6 627 mil. €** vs železnice **17 971 mil. €** = **+11,3 mld. €** (nediskontovaně +16,6 mld. €); symetrická citlivost OPEX 2,2 % vs 2,2 % p.a. = **+7,25 mld. €**. Přínosy osobní dopravy NBS Drážďany–Praha nejsou zahrnuty (hranice srovnání).

## 2. Geologicko-topologické vrstevnicové trasování (varianta B)

### 2.1 Technický rozdíl oproti konvenční železnici

Konvenční železniční novostavby vynucují kvůli vysokým rychlostem a vedení kola na kolejnici **poloměry oblouků 1 500–4 000 m** a **sklony většinou 1,25–4 %**. Narazí-li takto téměř přímé vedení na kras, zvodeň, svahy náchylné k sesuvům, záplavové zóny nebo drahé stavební pozemky, často zbývají jen miliardové tunely nebo dlouhé okliky.

Technologie TSB umožňuje **minimální poloměr 45 m** a **sklon až 10 %** (`src_01`). Varianta B je proto důsledně plánována jako **geologicko-topologická vrstevnicová trasa**:

- Sleduje **únosné vrstevnice a hrany terénu**, a tedy příznivé podmínky podloží a zakládání.
- **Lokálně obtéká** záplavové zóny (např. údolí Labe), krasové a poruchové zóny, svahy náchylné k sesuvům, sídla a chráněná území – místo aby je překonávala tunely nebo dlouhými mosty.
- **Vyhýbá se drahým tunelovým stavbám** a výrazně snižuje geologické riziko nákladů oproti konvenční železnici.
- Cenou jsou větší délky oblouků, náročnější optimalizace trasy a vyšší měrný CAPEX na km (+25 % ve středohoří, `src_12`).

### 2.2 Varianta B klíčových koridorů

Geometrie v `data/route_variants.json` jsou zvlněné, topografii přizpůsobené aproximace (plánovací ukazatele `length_km` a CAPEX zůstávají jako hodnoty koridoru; `geometry_length_km` dokumentuje délku linie na mapě). Každá varianta B nese pole `geology_advantage`, `tunnel_avoided_km` a `min_radius_used_m` (`src_19`).

| Koridor | Varianta B | Použitý poloměr | Vyhnutý tunel oproti C | Geologická výhoda |
|---|---|---|---|---|
| P1 Drážďany–Praha | Vrstevnicová trasa Krušné hory, 132 km, sklon až 9,8 %, CAPEX 4 013 mil. € | 45 m | **přibližně 30 km** (Krušnohorský tunel) | Vrstevnice/skalní hřbety místo přímé linie VRT; záplavové zóny údolí Labe, poruchové zóny, svahy náchylné k sesuvům a chráněná území jsou lokálně obcházeny |
| P2 Norimberk–Plzeň–Praha | Vrstevnicová trasa Horní Falc–Český les, 254 km, sklon až 9,9 %, CAPEX 7 594 mil. € | 45 m | **35,0 km** | Zvlněné vedení po hranách terénu a skalních hřebenech; obchází poruchové zóny Českého lesa, svahy náchylné k sesuvům a plochy FFH |
| P3 Norimberk–Stuttgart | Vrstevnicová trasa Frankenské výšiny, 184 km, sklon až 9,7 %, CAPEX 5 475 mil. € | 45 m | 0 km (reference C je nadzemní rozšíření silnice/železnice) | Sleduje hrany terénu Frankenských výšin, lokálně obtéká svahy náchylné k sesuvům a chráněná území; žádné tunely a žádná dlouhá dálniční staveniště |

**Zařazení z hlediska stavebního práva:** Varianta A (sdružování s dálnicí) zůstává z hlediska stavebního práva nejjednodušší cestou, ale kupuje si to oklikami a konflikty sdružování. Varianta B je technicko-geologickou optimalizací výhody TSB; nahrazuje tuhou přímou linii železniční reference C křivkovým vedením, které respektuje podloží, vodu a chráněné hodnoty. Popupy mapy zobrazují `geology_advantage`, `tunnel_avoided_km` a `min_radius_used_m` přímo.

**Hranice:** Zobrazené vrstevnice jsou plánovací aproximace, nikoli trasové návrhy podložené geologickým průzkumem. Před povolením stojí průzkum podloží, hydrogeologické a geotechnické posudky, posouzení EIA/FFH a sladění se spolkovými zeměmi, obcemi a sousedními státy. Poloměr 45 m a sklon 10 % jsou technické horní hranice, nikoli záruka pro každou topografii.

## 3. Datový model a zdroje

| Soubor / pole | Obsah | Zdroje |
|---|---|---|
| `data/route_variants.json` | 9 variant; B s vrstevnicovou geometrií, `geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`, `geometry_length_km` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | Parametry FV, HVDC, tmavého vlákna, tepla, SHM a geologie včetně `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | Scénáře (FV, HVDC, vlákno, všechny tři, s rizikovým bufferem) | `src_17`, `src_18` |
| `paper.html` | Podkapitola „Multi-utility infrastrukturní koridor“ a zaškrtávací pole kalkulačky | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | Tento dokument | – |

> **Rámec M7: `reliefRules` a `tsbShiftPct` jsou exogenní přesunové vstupy (scénářové vstupy), nikoli endogenní model poptávky, volby trasy či elasticity; model deterministicky ověřuje routing, sdružování, fyzikální kapacitu hran, úzká místa a zpětný tlak.**
