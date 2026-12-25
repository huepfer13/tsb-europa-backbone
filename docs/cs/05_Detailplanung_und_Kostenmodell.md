# TSB Europa-Backbone – Detailní plánování a nákladový model

> **Účel:** Transparentní detailní plánování tří klíčových koridorů P1, P2 a P3 se srovnáním variant (A: sdružování s dálnicí, B: hybridní zkratka středohořím, C: konvenční reference) a sledovatelný odhad CAPEX, OPEX, TCO a BCR na základě veřejných referenčních dat (stav 2026). Každé číslo je přes `data/sources.json` přiřazeno ke zdroji nebo výslovně označeno jako **[Modelový předpoklad]**.

## 1. Empirická a veřejná referenční základna

| Reference | Hodnota | Source-ID | Význam pro projekt |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | 150 km/h pravidelný provoz, rekord 181 km/h (Chengdu 2024), sklon 10 %, minimální poloměr 45 m, 180 kontejnerů/h a směr ve 20s taktu, 3,3 vs. 4,2 kWh/km, údržba 0,27 vs. 0,87 €/km | `src_01` | Technická proveditelnost hybridních variant B bez základového tunelu; výhoda OPEX |
| TSB Norimberk (město Norimberk) | Bauernfeindstraße–Klinikum Süd: 71,1 mil. € případ akce nebo 63,8 mil. € běžný provoz vs. 68,1 mil. € tramvaj, LOI 2024, **zamítnuto v dubnu 2026 pro nízký přínos** | `src_02` | Dokazuje: TSB jako městský ostrovní systém selhává – hlavní teze „intermodální dálková nákladní páteř“ |
| TSB Spandau (senátní správa Berlín, nahlédnutí do spisů únor/říjen 2026) | 592,1–888,1 mil. € odhad nákladů v husté zástavbě, žádná neutrální studie proveditelnosti | `src_03` | Kritický protipól: riziko nákladů v husté zástavbě, 46–68 mil. €/km (592,1–888,1 mil. € na ~13 km; 19 mil. €/km odmítnuto) |
| VRT Drážďany–Praha (zpráva spolkové vlády 12. 5. 2026; DIE GÜTERBAHNEN 21. 5. 2026) | 5,6 mld. € základ, 8,0 mld. € rizikové maximum; přibližně 30 km Krušnohorský tunel; začátek stavby prosinec 2032, uvedení tunelu do provozu prosinec 2044 | `src_04`, `src_04b` | Železniční reference pro P1 C: vysoký CAPEX, ~12 let výstavby |
| Magistrála Franken–Sasko (IHK Oberfranken Bayreuth 07/2025; stav březen 2026) | Nové hodnocení BMDV duben 2025: poměr přínosů a nákladů 1,06; realizace s výhradou rozpočtu; žádné souvislé zadání projektové přípravy; VRT Wendlingen–Ulm ~67 mil. €/km (neprokázáno zdrojem src_05; URL IHK bez dostupného obsahu článku) | `src_05` | Strukturální železniční mezera Norimberk–Drážďany–Praha |
| Autobahn GmbH FRP 2025–2029 (s. 13) | Zhruba **60 %** celkové potřeby připadá na pouhou údržbu; potřeba údržby roste oproti FRP 2021–2025 o **+69 %** | `src_06` | Dluh na údržbě a tlak na OPEX silnic; +69 % je přírůstek, nikoli celkový podíl |
| Mýto pro kamiony Německo 2026 (BFStrMG příloha 1, Toll Collect) | 34,8 ct/km (5 náprav, Euro 6, třída CO₂ 1): 15,5 infrastruktura, 15,8 CO₂, 2,3 ovzduší, 1,2 hluk; 34 800 €/rok při 100 000 km; elektrické kamiony osvobozeny do 30. 6. 2031 | `src_07` | Ochota platit a měřítko hospodářské soutěže pro cenu trasy TSB |
| Klimatické náklady UBA | 300 €₂₀₂₄/t ekv. CO₂ (MK 3.2, konzervativně); MK 4.0 (11. 12. 2026): 345 €₂₀₂₅/t nebo 880 €/t při 0 % PRTP jako citlivost | `src_08` | Hodnocení BCR úspory CO₂; citlivost 150–400 €/t |
| Autobahn Open Data API | `verkehr.autobahn.de` (Roadworks/Warnings, bez klíče) | `src_09` | Živý snímek a útlum kapacity |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20 mil.), HDP/PPP v % EU-27 | `src_10` | Model prosperity a pull |

**Vymezení Cargo (H2):** 10 % sklon, 45 m poloměr, 3,3/4,2 kWh/km a 0,27/0,87 €/km jsou referenční hodnoty osobního TSB/tramvaje; pro TSB Cargo (150 km/h, 180 kontejnerů/h, dokumentováno do ~50 km) je přenos na 150km koridory otevřeným technickým validačním úkolem.

## 2. Srovnání variant P1, P2 a P3

Všechny varianty jsou uloženy v `data/route_variants.json` se souřadnicemi, rozpětím CAPEX, dobou výstavby, stavem projektové přípravy a ID zdrojů a na mapě je lze zapnout jako vrstvu „Varianty tras A/B/C“.

### P1: Drážďany – Praha

| Varianta | Délka | max. sklon | Poloměr | Tunel | CAPEX základ (rozpětí) | Doba výstavby | Hodnocení z hlediska stavebního práva |
|---|---|---|---|---|---|---|---|
| **A · Sdružování s dálnicí A17/D8** | 150 km | 4,0 % | 250 m | 0 km | 3 675 mil. € (3 240–4 110) | 3,5 let | Sdružování, nejnižší riziko zásahu, koordinace DE/CZ |
| **B · Přímé překonání Krušných hor** | 132 km | 9,8 % | 45 m | 0 km | 4 013 mil. € (3 540–4 485) | 4,5 let | Nová trasa, EIA/ochrana přírody, využívá 10 % sklon |
| **C · VRT Krušnohorský tunel** | 131 km | 2,5 % | 3 000 m | přibližně 30 km | 6 800 mil. € (5 600–8 000) | 12 let | Železniční reference, začátek stavby od 2032, stav přípravy otevřený |

Varianty TSB A/B stojí včetně dvou velkých uzlů (základ 150 mil. €/uzel, `src_11`, `[Modelový předpoklad]`) a 22,5 mil. €/km (`src_12`, `[Modelový předpoklad]`, rozpětí 20–25 mil. €/km) zhruba 3,7–4,0 mld. € – výrazně méně než železniční reference C (5,6–8,0 mld. €), ale s jinými rizikovými profily. S 25 % rizikovým bufferem (`src_13`, `[Modelový předpoklad]`) je P1 A na 4 593,75 mil. €.

### P2: Norimberk (Feucht/GVZ) – Plzeň – Praha

| Varianta | Délka | max. sklon | CAPEX základ (rozpětí) | Doba výstavby | Hodnocení |
|---|---|---|---|---|---|
| **A · Sdružování A6/D5** | 282 km | 4,5 % | 6 795 mil. € (6 000–7 590) | 5,0 let | Tři uzly včetně Plzně, robustní sdružování |
| **B · Zkratka Horní Falc–Český les** | 254 km | 9,9 % | 7 594 mil. € (6 710–8 478) | 5,5 let | ~28 km kratší, ale riziko FFH/ochrany přírody a +25 % CAPEX/km |
| **C · VRT/úprava trati Norimberk–Praha (železnice)** | 295 km | 2,0 % | 11 000 mil. € (9 500–12 500) | 12 let | Drahé a pomalé; stav přípravy nejistý (`src_05`, `src_04`) |

### P3: Norimberk – Heilbronn – Stuttgart (Kornwestheim)

| Varianta | Délka | max. sklon | CAPEX základ (rozpětí) | Doba výstavby | Hodnocení |
|---|---|---|---|---|---|
| **A · Sdružování A6/A81** | 205 km | 4,5 % | 4 913 mil. € (4 340–5 485) | 4,0 let | Nejjednodušší plánování, synergie s dálnicí |
| **B · Přímá trasa Frankenské výšiny** | 184 km | 9,7 % | 5 475 mil. € (4 840–6 110) | 4,5 let | ~21 km kratší, nová trasa v citlivé krajině |
| **C · Šestipruhová dostavba dálnice + úprava železnice** | 205 km | 4,5 % | 3 000 mil. € (2 400–3 600) | 9 let | Levnější v CAPEX, ale trvalá staveniště, rebound a vysoké náklady na údržbu |

**Plánovací zařazení:** Varianta A je díky sdružování z hlediska stavebního práva nejrychlejší a nejméně konfliktní, ale kvůli oklikám stojí délku. Varianta B využívá specifických 10 % sklonu TSB a poloměru 45 m pro přímé vedení bez základového tunelu, musí však projít procesy EIA a ochrany přírody v citlivých středohořích. Varianta C je konvenční reference a slouží jako benchmark – nikoli jako alternativa TSB.

## 3. Odhad CAPEX

**Vzorec:** `CAPEX = délka × stavební náklady/km × faktor terénu + uzly × náklady na uzel`.

- Stavební náklady TSB: 22,5 mil. €/km základ, rozpětí 20–25 mil. €/km (`src_12`, `[Modelový předpoklad]`; přístup výrobce/studie, kritický protipól 46–68 mil. €/km (592,1–888,1 mil. € na ~13 km; 19 mil. €/km odmítnuto) v husté zástavbě podle `src_03`).
- Faktor terénu: 1,0 při sdružování s dálnicí, 1,25 ve středohoří (`src_12`, `[Modelový předpoklad]`).
- Uzly: 150 mil. € na plně automatizovaný velký terminál/výhybkový uzel, rozpětí 120–180 mil. € (`src_11`, `[Modelový předpoklad]`).
- Rizikový buffer: 25 % na základní CAPEX (`src_13`, `[Modelový předpoklad]`).
- Životnost traťového tělesa: 60–80 let, kapitálová služba zhruba o 24 % nižší než u konvenčních systémů (`src_01`, `src_12`).

| Koridor | Délka | Uzly | CAPEX základ | Rozpětí | včetně 25 % rizikového bufferu | OPEX ročně (2,2 %) | TCO 60 let |
|---|---|---|---|---|---|---|---|
| P1 Drážďany–Praha (A) | 150 km | 2 | 3 675,0 mil. € | 3 240–4 110 | 4 593,75 mil. € | 80,8 mil. € | 8 526,0 mil. € |
| P2 Norimberk–Plzeň–Praha (A) | 282 km | 3 | 6 795,0 mil. € | 6 000–7 590 | 8 493,8 mil. € | 149,5 mil. € | 15 764,4 mil. € |
| P3 Norimberk–Stuttgart (A) | 205 km | 2 | 4 912,5 mil. € | 4 340–5 485 | 6 140,6 mil. € | 108,1 mil. € | 11 397,0 mil. € |
| Český kosočtverec Z1 | 1 120 km | 5 | 29 730,0 mil. € | 26 360–33 100 | 37 162,5 mil. € | 654,1 mil. € | 68 973,6 mil. € |
| Plná výstavba EU (horní hranice) | 21 810 km | 41 | 570 483,8 mil. € | 506 550–634 418 | 713 104,7 mil. € | 12 550,6 mil. € | 1 323 522,3 mil. € |

*Poznámka:* Plná výstavba EU sčítá všechny pilotní trasy, obvody kosočtverců a příčná spojení (síťový ukazatel 21 810 km) a je proto **horní hranicí**, nikoli očištěnou délkou jedinečných tras. Český kosočtverec obsahuje překryvy s P1/P2/P3. Všechny hodnoty jsou v `data/cost_model.json` (`source_ids` u každé položky).

## 4. OPEX, TCO (60 let) a citlivost

- **OPEX TSB:** 2,2 % CAPEX ročně (údržba 0,8 %, energie/provoz 0,9 %, pojištění/režie 0,5 %; `src_14`, `[Modelový předpoklad]`). Díky bezkontaktnímu provozu, automatizaci a dlouhé životnosti jsou běžné náklady výrazně nižší než u silničních/železničních referencí (reference 4,5 % ročně, `[Modelový předpoklad]`).
- **TCO 60 let (diskontováno 1,8 %):** `CAPEX + OPEX × PV faktor 36,51`; P1 A: 3 675 + 80,85 × 36,51 = **6 627 mil. €** vs železnice 6 800 + 306 × 36,51 = **17 971 mil. €** → diskontovaná výhoda TCO **+11,3 mld. €** (nediskontovaně 8 526 vs 25 160 mil. € = +16,6 mld. €). Symetrická citlivost OPEX (2,2 % vs 2,2 % p.a., 60 let): **+7,25 mld. €** (diskontovaně +5,63 mld. €).
- **Kapitálová služba:** Dlouhá životnost (60–80 let) snižuje roční kapitálovou službu; berlínský odhad nákladů (`src_03`) a neúspěch v Norimberku (`src_02`) však ukazují, že těchto výhod lze dosáhnout jen při vhodné volbě tras (dálkové koridory místo městských ostrovních linek) a spolehlivém řízení nákladů.

**Citlivost (reference P1, kalkulačka v dokumentu):**

| Regulační veličina | Rozpětí | Účinek (příklady) |
|---|---|---|
| Stavební náklady TSB | 18–35 mil. €/km | Návratnost 36,5 let (18 €/km) až 213,4 let (35 €/km) při ceně trasy 26 ct/km |
| Míra přesunu | 20–85 % | Současná hodnota BCR −4 630 mil. € (20 %) až +1 858 mil. € (85 %) |
| Cena CO₂ | 150–400 €/t | Současná hodnota BCR −1 885 mil. € (150 €/t) až +1 858 mil. € (400 €/t) |
| Mýto/cena trasy | 15–50 ct/km | Návratnost 800 let (15 ct/km) až 18 let (50 ct/km) |

## 5. Celospolečenské hodnocení – Poměr přínosů a nákladů (BCR)

Kalkulačka v dokumentu hodnotí referenční koridor P1 po dobu 60 let s diskontní sazbou 1,8 % (`src_17`, `[Modelový předpoklad]`):

- **Jízdy/rok:** 15 500 kamionů/den × 350 dní × 70 % přesunu = 3 797 500 jízd.
- **Úspora CO₂:** 0,72 kg CO₂ na kamion-km × 150 km × 3 797 500 = **410 130 t CO₂/rok**; při 300 €/t (`src_08`) to odpovídá 123,0 mil. €/rok.
- **Externí náklady (bez CO₂):** 0,12 €/kamion-km za nehody, kongesce, hluk a opotřebení (`src_17`, `[Modelový předpoklad]`) → 68,4 mil. €/rok.
- **Roční přínos BCR:** 191,4 mil. €; současná hodnota za 60 let (faktor 36,51): 6 986 mil. €.
- **Současná hodnota nákladů:** CAPEX 3 675 + OPEX 80,85 × 36,51 = 6 626 mil. €.
- **Současná hodnota NKI (odděleně od BCR):** **+360,6 mil. €** v základu; bezrozměrné **BCR** je **1,054** (přínosy/náklady). S 25 % rizikovým bufferem (jednotně na základní CAPEX vč. uzlů = 4 593,75 mil. €) je NKI záporné (−1 296,0 mil. €, BCR 0,844). **Poctivý režim:** rebound 10 % → −338 mil. €; odpočty stupně 9 vč. rebound (13,36 %) → −573 mil. €; výstavba 3,5 roku → −62,3 mil. €; kombinovaně → −939 mil. €.
- **Zařazení FRP:** Autobahn GmbH plánuje v letech 2025–2029 zhruba 60 % své celkové potřeby na pouhou údržbu; potřeba údržby roste o +69 % oproti 2021–2025 (`src_06`). Srovnání se silnicí proto musí zahrnovat dlouhodobé cesty údržby a externalit, nikoli jen první investice.

**Monte Carlo zařazení (M1, N = 10 000, seed 20261225):** Bodová hodnota +360,6 mil. € (BCR 1,054) leží na horním okraji vlastního rozdělení. Základ: NKI p10 −3 278, p50 −1 126, p90 +828 mil. €; P(NKI > 0) = 23,4 %; medián návratnosti 66,6 let; medián CAPEX 24,69 mil. €/km. S 25 % rizikovým bufferem: P(NKI > 0) = 4,3 %; všechny multi-utility opce: 34,7 % (s bufferem 7,4 %). Jako izolovaný nákladní projekt je NKI ve většině světů záporné; životaschopnost závisí na sektorovém propojení (energetický fond/HVDC), sdružování a postupném pilotním startu (Baulos 0). Diskontované TCO (1,8 %): TSB 6 627 vs železnice 17 971 mil. € = +11,3 mld. €; symetrická citlivost OPEX 2,2 % vs 2,2 % p.a. = +7,25 mld. €. Přínosy osobní dopravy NBS Drážďany–Praha nejsou zahrnuty.

### 5.2 Oddělení NKI/BCR, poctivý režim a rizikový buffer (Vlna B)

| Ukazatel (P1, základ) | Hrubá reference | Rebound 10 % | Odpočty stupně 9 13,36 % | Výstavba 3,5 roku | Kombinovaně |
|---|---:|---:|---:|---:|---:|
| NKI (mil. €) | +360,6 | −338,1 | −572,9 | −62,3 | −939,3 |
| BCR (přínosy/náklady) | 1,054 | 0,949 | 0,913 | 0,991 | 0,858 |

Poctivý režim je deterministicky implementován v `js/economics.js` a pokryt testem `tests/simulation.test.mjs`. TCO používá diskontované hodnoty (1,8 %): TSB **6 627 mil. €** vs železnice **17 971 mil. €** = **+11,3 mld. €** (nediskontovaně +16,6 mld. €). Symetrická citlivost OPEX (2,2 % vs 2,2 % p.a.) dává **+7,25 mld. €**. Přínosy osobní železnice NBS Drážďany–Praha nejsou v nákladní kalkulačce oceněny. Rizikový buffer je jednotně **4 593,75 mil. €**.

## 5.1 Družstevní distribuční a finanční vrstva na cost_ledgeru vlny 2

Vrstva SCE (governance: `docs/03` oddíl 3.1; parametry: `data/cooperative_model.json`; engine: `js/cooperative_model.mjs`; testy: `tests/cooperative_model.test.mjs`) je výslovně **distribuční a finanční vrstvou** na ročních čistých výnosových řádcích existujícího `cost_ledger` z `js/power_core.mjs` — nikoli druhé paralelní nákladové účetnictví. Každý řádek ledgeru má právě jednu dispozici:

| Řádek ledgeru (`annual_mio_eur_per_year` nebo `pv_mio_eur`) | Dispozice | Použití v družstvu |
|---|---|---|
| `transport_benefit` | `goods_pot_netting` | Jednou ve zbožovém fondu; s `transport_opex` tvoří jeho čistý výnos |
| `transport_opex` | `goods_pot_netting` | Jediná nettingová položka ve zbožovém fondu; žádný druhý odpočet OPEX |
| `pv_energy_value` | `energy_pot` | Jednou v energetickém fondu; žádné druhé rozdělení FV |
| `tsb_capex` | `financing_reference_only` | Pouze finanční/zajišťovací reference (současná hodnota); není součástí fondů, poolu ani slev |
| `grid_redispatch_cost` | `excluded_system_cost` | Řádek systémových nákladů; není rozdělován ani dvakrát účtován ve slevách |
| `grid_eens_cost` | `excluded_system_cost` | Řádek systémových nákladů; není rozdělován |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Již zachyceno jako nákladová synergie v ledgeru vlny 2; žádná dodatečná výplata ani dvojí započtení |

**Výpočet (deterministický, bez paralelních nákladů):** `G_net = transport_benefit + transport_opex`; `E_net = pv_energy_value`; pro úsek `s`: `R_s = goods_ledger_share_s × G_net + energy_ledger_share_s × E_net` (podíly úseků na každém fondu = 100 %). Dvoustupňový pool: `Pool_s = pool_share × max(0, R_s)`, `Direct_net_s = R_s − Pool_s`; výchozí 65 % přímo / 35 % síťový pool, mantinely 60–70 % / 30–40 %. Přímá výplata: `A_i,s = (P_energy_i,s / Σ_j P_energy_j,s) × E_direct,s + (P_goods_i,s / Σ_j P_goods_j,s) × G_direct,s`; dividenda síťového poolu: `Pool_total × P_total_i / Σ_global P_total`. Body: `P_energy = units × energy_factor(aktor) × early_bonus(měsíce) × m_tranche(tranše)` a `P_goods = units × goods_factor(aktor) × early_bonus(měsíce) × m_tranche(tranše)` (faktory, rozsahy a bonus v `data/cooperative_model.json`). Údržba/rezerva již jsou v existujícím OPEX/ledger přístupu obsaženy a neodečítají se znovu.

**Tranší stupnice a ochranná pravidla proti finančním spekulantům (bez úniku z poolu):** K faktoru aktéra a bonusu rychlé výstavby se přidává rizikově odstupňovaný multiplikátor tranše `m_tranche`: T0 iniciátoři (plánování a stavební úsek 0 před zahájením stavby) `1,50`, T1 raní účastníci (stavební fáze) `1,25`, T2 běžný provoz/refinancování `1,00`. Platí `P_eff = P_basis × f_actor × m_tranche`; rozdělení zůstává normalizováno přes `Σ P_eff`, takže 100% konzervace fondů a poolu je přesně zachována. Pravidla proti finančním spekulantům (`anti_takeover_rules`, `[modelový předpoklad]`): (1) transfer reset — bonus je vázán na osobu (minimální doba držby T0 10 let, T1 7 let) a při dalším prodeji třetím stranám klesá na `1,00`; (2) strop hlasovacích práv SCE — „jeden člen, jeden hlas“ nebo omezená vícenásobná hlasovací práva podle čl. 59 nařízení o SCE (max. 5 hlasů), žádný vliv T2 na stanovy, mýtné nebo Open Access; (3) přednost cashflow — v energetickém fondu jsou T0/T1 obsluhovány přednostně, T2 je omezen stropem 10 % přímého energetického fondu segmentu a přebytek se poměrně přerozdělí T0/T1 ve stejném segmentu. Referenční příspěvky stavebního úseku 0 jsou přiřazeny T0/T1/T2 podle fáze vstupu (např. Max Bögl/závod Sengenthal T0, veřejný sektor T1, banka T2).

**Anti-double-counting guard a důkaz:** `guard` kontroluje jedinečnou dispozici, jednorázové použití každého řádku, vyloučení systémových/CAPEX/synergických řádků z rozdělení, konzervaci fondů a poolu, meze poolu, nezápornost bodů, Open Access, princip pilíře a oddělení financování. Mutační testy v `tests/cooperative_model.test.mjs` dokazují: změny `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` a `tsb_capex` nemění žádnou výplatu; `pv_energy_value` působí právě jednou jen v energetickém fondu; `transport_opex` působí právě jednou ve zbožovém fondu; CAPEX zůstává čistě finanční referencí. Fault-injection (`ledger_double_count`, `pool_leak`, `open_access_exclusive`) spustí guard. V referenčním fixture (P1 s 150 km FV na trati, 1,8 %) vychází `G_net = 110,544`, `E_net = 19,950`, celkem `1přibližně 3094 mil. €`; síťový pool `45,673 mil. €`; přímé podíly P1 `56,430` a alpský přechod `28,391 mil. €`; solidární transfer P1 `−2,032` / Alpy `+2,032 mil. €` při zachované sumě.

**Finanční vrstva:** CAPEX (`tsb_capex` v referenčním běhu −3 675 mil. € současné hodnoty) je pouze zajišťovací a finanční referencí a není rozdělován. Indikativní nástroje (`[Modelový předpoklad]`): podíly SCE/vklady v naturáliích (cíl 35 %), prioritní podíly/zelené infrastrukturní dluhopisy bez hlasovací dominance (40 %), podřízené/zastropované veřejné kotvové podíly a záruky (15 %), dotace CEF/TEN-T (10 %). Vložená věcná břemena, práva stavby a práva k trasám posilují vlastní a zajišťovací základnu pro EIB/KfW/projektové dluhopisy, nenahrazují však stavební likviditu. Právní a dotační body (nařízení SCE, čl. 107 SFEU/GBER/DAFI, Open Access CEF/TEN-T, ocenění vkladů) jsou v `docs/03` oddílu 3.1 a `data/cooperative_model.json`; jde o strukturální koncept, nikoli právní poradenství.

**Referenční výpočet stavebního úseku 0:** Referenční segment `baulos0_reference` v `data/cooperative_model.json` dělí distribuční tok ledgeru vlny 2 na `B0_AXIS` (0a severozápadní osa Sengenthal–A6/Südwesttangente–Bayernhafen/GVZ, 50 % zboží / 45 % energie), `B0_FEUCHT_LOOP` (offline smyčka průmyslový park Feucht/A6, 20 % zboží / 20 % energie) a `B0B_REGENSBURG` (0b jihovýchodní osa Sengenthal–A3–bayernhafen Řezno, 30 % zboží / 35 % energie). V deterministickém fixture (`tests/cooperative_model.test.mjs`) zůstávají celkové výplaty přesně na `G_net + E_net = 1přibližně 3094 mil. €` (síťový pool `45,673 mil. €`); Max Bögl je zachycen jako `industrial_anchor` s referenční cestou 860m zkušební trať/závodní železniční přípojka, osa 0b posiluje dvojitý hub Norimberk + Řezno proti nízkému stavu Dunaje a mutace `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` a `tsb_capex` nemění žádnou výplatu úseku 0. Logistické role zahrnují zásobení závodu sypkými materiály z obou přístavů (Norimberk/GVZ a Řezno) a dodávku dílů na staveniště, např. P2 do Prahy. Autobahn GmbH des Bundes je v referenčním segmentu úseku 0 zastoupena jako `highway_partner` (okrajové pásy/sdružovací plochy, koordinace § 9 FStrG) dvěma příspěvky; koridor zůstává vorbelastěný sdružovací koridor se sníženým rizikem sporů (nikoli bez povolení). Parametry stavební logistiky (`data/cost_model.json#baulos0_logistics`) jsou `pilot_only` (0a/0b) a nemění pravidelný CAPEX.

## 6. Hranice a otevřené body

- Všechny hodnoty CAPEX jsou plánovací předpoklady; výsledky výběrových řízení a průzkumy podloží/ochrany přírody specifické pro lokalitu se mohou výrazně lišit. Rozpětí 20–35 mil. €/km v kalkulačce toto riziko zviditelňuje.
- Kalkulačka BCR je zjednodušený, transparentní hrubý výpočet nákladů a přínosů, nikoli úplné hodnocení BVWP (žádné efekty doby cestování, dostupnosti nebo indukované efekty, žádné stínové ceny práce/půdy).
- Efekt rebound není v kalkulačce BCR odečten jako ztráta blahobytu; simulace jej ukazuje samostatně.
- Plná výstavba EU je třeba číst jako horní hranici (součet všech síťových segmentů), nikoli jako financovatelný jednotlivý program.
- Městská nákladová kritika (`src_03`) a zastavení projektu v Norimberku (`src_02`) jsou záměrně dokumentovány jako protipozice; posilují soustředění na intermodální dálkové koridory místo městských ostrovních systémů.

> **Rámec M7: `reliefRules` a `tsbShiftPct` jsou exogenní přesunové vstupy (scénářové vstupy), nikoli endogenní model poptávky, volby trasy či elasticity; model deterministicky ověřuje routing, sdružování, fyzikální kapacitu hran, úzká místa a zpětný tlak.**
