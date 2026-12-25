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

**Vymezení Cargo (H2):** 10 % sklon, 45 m poloměr, 3,3/4,2 kWh/km a 0,27/0,87 €/km jsou referenční hodnoty osobního TSB/tramvaje; pro TSB Cargo (150 km/h, 180 kontejnerů/h, dokumentováno do ~50 km) je přenos na 150km koridory otevřeným technickým validačním úkolem. – **Stav schválení (listopad 2025):** Obecné provozní povolení podle § 5 AMbG (EBA, 19. 11. 2025) existuje; schválení konkrétní trasy (EIA, § 9 FStrG) a přenos cargo parametrů na dlouhé koridory zůstávají v procesu schvalování. **Cargo parametry & governance:** Nadzemní provedení v nákladním provozu snižuje konflikty se silničním provozem, nenahrazuje však schválení konkrétní trasy ani průkaz těžkých/cargo parametrů v trvalém provozu; rozšíření typu/cargo je v zájmu výrobce, nesmí se však míchat s družstevní governance.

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
- **Současná hodnota NKI (odděleně od BCR):** **+360,6 mil. €** v základu; bezrozměrné **BCR** je **1,054** (přínosy/náklady). S 25 % rizikovým bufferem (jednotně na základní CAPEX vč. uzlů = 4 593,75 mil. €) je NKI záporné (−1 296,0 mil. €, BCR 0,844). **Poctivý režim:** rebound 10 % → −338 mil. €; odpočty stupně 9 vč. rebound (13,36 %) → −573 mil. €; výstavba 3,5 roku → +240,4 mil. €; kombinovaně → −644,4 mil. €.
- **Zařazení FRP:** Autobahn GmbH plánuje v letech 2025–2029 zhruba 60 % své celkové potřeby na pouhou údržbu; potřeba údržby roste o +69 % oproti 2021–2025 (`src_06`). Srovnání se silnicí proto musí zahrnovat dlouhodobé cesty údržby a externalit, nikoli jen první investice.

**Monte Carlo zařazení (M1, N = 10 000, seed 20261225):** Bodová hodnota +360,6 mil. € (BCR 1,054) leží na horním okraji vlastního rozdělení. Základ: NKI p10 −3 278, p50 −1 126, p90 +828 mil. €; P(NKI > 0) = 23,4 %; medián návratnosti 66,6 let; medián CAPEX 24,69 mil. €/km. S 25 % rizikovým bufferem: P(NKI > 0) = 4,3 %; všechny multi-utility opce: 34,7 % (s bufferem 7,4 %). Jako izolovaný nákladní projekt je NKI ve většině světů záporné; životaschopnost závisí na sektorovém propojení (energetický fond/HVDC), sdružování a postupném pilotním startu (Baulos 0). Diskontované TCO (1,8 %): TSB 6 627 vs železnice 17 971 mil. € = +11,3 mld. €; symetrická citlivost OPEX 2,2 % vs 2,2 % p.a. = +7,25 mld. €. Přínosy osobní dopravy NBS Drážďany–Praha nejsou zahrnuty.

### 5.2 Oddělení NKI/BCR, poctivý režim a rizikový buffer (Vlna B)

| Ukazatel (P1, základ) | Hrubá reference | Rebound 10 % | Odpočty stupně 9 13,36 % | Výstavba 3,5 roku | Kombinovaně |
|---|---:|---:|---:|---:|---:|
| NKI (mil. €) | +360,6 | −338,1 | −572,9 | +240,4 | −644,4 |
| BCR (přínosy/náklady) | 1,054 | 0,949 | 0,914 | 1,038 | 0,899 |

Poctivý režim je deterministicky implementován v `js/economics.js` a pokryt testem `tests/simulation.test.mjs`. TCO používá diskontované hodnoty (1,8 %): TSB **6 627 mil. €** vs železnice **17 971 mil. €** = **+11,3 mld. €** (nediskontovaně +16,6 mld. €). Symetrická citlivost OPEX (2,2 % vs 2,2 % p.a.) dává **+7,25 mld. €**. Přínosy osobní železnice NBS Drážďany–Praha nejsou v nákladní kalkulačce oceněny. Rizikový buffer je jednotně **4 593,75 mil. €**.

## 5.1 Podnikatelsko-finanční bankovnictví (W1) & SCE cashflow bridge (W2)

**Strict separation of socio-economic and business-financial views:** the socio-economic view appraises ENPV/NKI and BCR at 1.8 % / 3.0 % with shadow prices (CO₂ + external costs); the business-financial view runs the real cashflow waterfall at **4.0 % real** (EC CBA Guide) including taxes, re-CAPEX, debt service, DSCR and funding gap. Capital basis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 units × €0.60m = €300.0m). `debtAmount = totalCapex × debt_share_pct/100` (default 40 %, 30-year annuity at 4.0 %), `grantAmount = totalCapex × grant_share_pct/100` (default 10 %) and `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. The 4 construction years follow `construction_curve = [0.20, 0.35, 0.30, 0.15]` (t = 0..3); OPEX, revenue, taxes, reserves and debt service start only in operating year 1 (t = 4); in the honest socio-economic mode OPEX PV is also discounted only from operating start. Re-CAPEX: fleet + control/power electronics (10 % of `grossInfraCapex`) in operating years 20 and 40, stator components (8 %) in year 30; tax 30 % with loss carryforward (straight-line depreciation infrastructure 60 yrs, fleet 20 yrs); decommissioning reserve 0.15 % of `grossInfraCapex` p.a. **DSCR zones:** < 1.00 `breach` (cash trap `distribution_locked = true`, FCFE = 0, `debtServiceShortfallMioEur > 0`); 1.00–1.19 `watch_below_covenant` (neither bankable nor locked); ≥ 1.20 `bankable`. `fundingGapPct` is always a percentage 0–100: `max(0, PV(CAPEX+ReCAPEX) − PV(EBITDA−tax−decommissioning)) / PV(CAPEX) × 100`.

| P1 metric (honest unless noted) | Base (no MU) | All-on (PV + HVDC co-financing + fibre) |
|---|---:|---:|
| `totalCapex` (€m) / of which fleet | 3,975.0 / 300.0 | 3,675.0 / 300.0 |
| `debtAmount` (40 % `totalCapex`, €m) | 1,590.0 | 1,470.0 |
| `grantAmount` (10 % `totalCapex`, €m) | 397.5 | 367.5 |
| `equityAndAnchorAmount` (remainder, €m) | 1,987.5 | 1,837.5 |
| Annuity 30 yrs / 4 % (€m/yr) | 91.95 | 85.01 |
| EBITDA operating year 1 (€m) | 47.466 | 80.016 |
| Min DSCR (status) | 0.516 (`breach`, locked) | 0.941 (`breach`, locked) |
| FNPV(C) @ 4 % (€m) | −3,396.566 | −2,457.738 |
| FIRR (%) | −3.395 | −0.754 |
| Funding gap (€m / %) | 3,396.566 / 80.101 % | 2,457.738 / 62.124 % |
| FCFE operating year 1 (€m) | 0 | 0 |

*Note:* Base gross (without 13.36 % deduction): min DSCR 0.731 (`breach`), FNPV −€2,998.616m, funding gap 70.716 %, FCFE Y1 = 0. All-on gross: min DSCR 1.174 (`watch_below_covenant`), FNPV −€2,084.861m, funding gap 52.699 %, FCFE Y1 = €9.280m. All values `[Model assumption]`, reproduced in `tests/simulation.test.mjs`.

### 5.1.1 SCE cashflow bridge (W2) and distribution rules

The SCE layer (governance: `docs/03` section 3.1; parameters: `data/cooperative_model.json`; engine: `js/cooperative_model.mjs`; tests: `tests/cooperative_model.test.mjs`) distributes **real cashflows only**, taken from `cashflowLedger` (`js/economics.js#buildCashflowLedger`). The Wave-2 `cost_ledger` (`js/power_core.mjs`) remains the welfare, PV/CAPEX reference and anti-double-counting audit; `transport_benefit` (CO₂/external shadow prices) is locked for any payout. Without `cashflowLedger` the function fails deterministically (no legacy welfare payout mode).

| Cashflow line (`cashflowLedger`) | Disposition | Use |
|---|---|---|
| `toll_revenue`, `dark_fiber_revenue`, `transport_opex` | `goods_pot_cash` | Goods pot (real net cashflow) |
| `pv_energy_value`, `hvdc_lease_revenue` | `energy_pot_cash` | Energy pot |
| `senior_debt_service`, `reserves_and_decomm` | `senior_waterfall_deduction` | Senior deduction before any payout |
| `transport_benefit` | `excluded_welfare_shadow` | Shadow price – locked for payouts |
| `grid_redispatch_cost`, `grid_eens_cost` | `excluded_system_cost` | Welfare/system cost, not distributed |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Cost synergy, not distributed |
| `tsb_capex` | `financing_reference_only` | Financing/collateral reference only |

**Waterfall:** `G_cash = toll_revenue + dark_fiber_revenue + transport_opex`, `E_cash = pv_energy_value + hvdc_lease_revenue`, `SD = senior_debt_service + reserves_and_decomm`, `DSCR = (G_cash + E_cash − tax) / senior_debt_service`. If `DSCR < 1.0` or `G_cash + E_cash <= SD`, `distribution_locked = true` and **all** participant payouts are exactly 0. Otherwise `fcfe_distributable = max(0, cfads − SD)` and the senior deduction is served `goods_first` from the goods pot by default (remainder incl. negative goods cash from the energy pot); alternatively `pro_rata` in proportion to positive pot shares (`debt_service_allocation`). Always `G_dist + E_dist = fcfe_distributable`. Two-stage pool (65 % direct / 35 % network pool), tranche schedule (`T0 1.50 / T1 1.25 / T2 1.00`), transfer reset, SCE voting cap and core cap (10 % T2 in direct energy pot) operate unchanged on `G_dist`/`E_dist`; 100 % FCFE/pool conservation holds. New invariants: `no_welfare_shadow_payout`, `senior_debt_precedence`, `fcfe_conservation`; fault injections `welfare_in_goods_pot` and `payout_under_dscr_breach` must yield `guard.ok = false`.

**Deterministic evidence (P1 operating-year fixture, bankable):** `G_cash = 126.000`, `E_cash = 29.950`, `SD = 90.000`, DSCR `1.949` (`bankable`), `goods_first`: `G_dist = 36.000`, `E_dist = 29.950`, `fcfe_distributable = €65.950m`; network pool `€23.0825m`; P1 total `44.140104` / ALPS `21.809896` €m, solidarity transfer P1 `−1.722396` / ALPS `+1.722396` €m; 5 % core cap binds in ALPS (excess `0.188667`), 10 %/15 % do not. Counter-check honest all-on cashflow: DSCR 0.941 < 1.0 → `distribution_locked = true`, all payouts 0; gross all-on (watch zone 1.174): `fcfe = €9.279754m` entirely from the energy pot. Mutating `transport_benefit` changes no payout; `pv_energy_value` and `transport_opex` act exactly once in their pot.

## 5.2 Vlastní business case Baulos 0 (W4, striktně oddělen od P1)

`data/cost_model.json#baulos0_business_case` is a standalone business case for the Bavarian nucleus (**112.5 km** = 38.0 km 0a north-west + 6.5 km Feucht loop + 68.0 km 0b Regensburg) and does not enter P1 metrics or `computed_results`. Own traffic basis: 8,500 trucks/day (3,200 / 1,300 / 4,000 per section), 350 days, 60 % shift; pilot construction-logistics range `[-2.0; -0.5]` €m/km (mean −1.25 → €21.25m/km), 3 nodes at €150m, fleet 120 × €0.60m = €72.0m; multi-utility: HVDC co-financing €2.0m/km and lease €0.10m/km/yr, PV 1 MWp/km, dark fibre €40,000/km/yr. Deterministic values (`computed`): gross ENPV −€2,253.1m (BCR 0.522), honest (13.36 % + construction) −€2,519.8m (BCR 0.445); honest `totalCapex` €2,687.625m (fleet €72.0m), `debtAmount` €1,075.05m, annuity €62.17m/yr, EBITDA Y1 €18.405m, min DSCR 0.296 (`breach`, locked), FNPV(C) @ 4 % −€2,534.089m, FIRR −5.967 %, funding gap €2,534.089m / 89.908 %; construction-logistics range (€20.5–22.0m/km): honest ENPV −€2,373.3m to −€2,666.4m. **Package 0 is therefore not bankable without grants/de-risking** – exactly what the two-phase refinancing cascade (`data/cooperative_model.json#financing_layer.refinancing_cascade`, `docs/03` section 4) is designed for.

### 5.2a W5-Bankability-Szenarien (DSCR-Pfad & T2-Reife)

W5 adds an explicit sensitivity layer on top of W1–W4. The **W1 reference formula remains unchanged** (`debtAmount = 40 % × totalCapex`; grant share alone changes neither DSCR nor FNPV). For the grant sensitivity, the separate mode `financing_mode = "debt_reducing_grant"` reduces the debt base first (`debtBase = max(0, totalCapex − grantAmount)`, `debtAmount = 40 % × debtBase`); the grant does not change the pre-financing project FNPV/funding gap. **T2 refinancing readiness** is flagged only when `minDscr >= 1.20` and `distribution_locked === false`; the pension-fund target band is `minDscr >= 1.25`.

| W5 scenario (P1 All-on honest unless noted) | Min-DSCR (Year 1) | DSCR status | T2 ready | FNPV @ 4 % (Mio. €) | Funding Gap (%) |
|---|---:|---|---:|---:|---:|
| Reference (grant 10 %, HFÜ lease 0, Take-or-Pay 0 %) | 0,941 (0,941) | `breach`, locked | no | −2.457,7 | 62,1 % |
| `grant_share` 10–85 % in W1 mode `contract_base` | 0,941 (unchanged) | `breach`, locked | no | −2.457,7 | 62,1 % |
| `debt_reducing_grant` 30 % / 50 % / 70 % | 1,345 / 1,883 / 3,138 | `bankable` | yes | −2.457,7 | 62,1 % |
| HGÜ lease 30 Mio. €/a | 1,169 (1,294) | `watch_below_covenant` | no | −1.916,5 | 48,3 % |
| HGÜ lease 60 Mio. €/a | 1,416 (1,612) | `bankable` | yes | −1.475,5 | 37,3 % |
| Take-or-Pay uplift 15 % / 20 % | 1,168 / 1,243 | `watch` / `bankable` | no / yes | −2.094,0 / −1.986,8 | 53,0 % / 50,2 % |
| Combined: HGÜ lease 30 + Take-or-Pay 15 % | 1,327 | `bankable` | yes | −1.626,9 | 41,1 % |
| Combined: `debt_reducing_grant` 50 % + lease 30 + Take-or-Pay 15 % | 2,643 | `bankable` | yes | −1.722,1 | 43,5 % |

**Break-even thresholds for `Min-DSCR >= 1.20` (bisection):** P1 All-on: grant 21,5624 % (`debt_reducing_grant`), HGÜ lease 33,7789 Mio. €/a, Take-or-Pay uplift 17,1423 %. P1 Basis: grant 56,9820 %, lease 75,9681 Mio. €/a, Take-or-Pay 59,2040 %. **Baulos 0 (112,5 km, honest):** reference Min-DSCR 0,296; `contract_base` grants 10–85 % remain 0,296; `debt_reducing_grant` 70 % = 0,987 (not ready), 85 % = 1,974 (ready), break-even grant 75,3305 %; default HGÜ lease 11,25 Mio. €/a; break-even lease 78,1724 Mio. €/a; break-even Take-or-Pay 147,941 % (not realistic alone); combined `debt_reducing_grant` 70 % + lease 30 + Take-or-Pay 15 % reaches Min-DSCR 2,356 (T2 ready).

**MC results (N = 10.000, P1 All-on honest basis variables):** `w5_grant_reduces_debt` (50 %) `P(DSCR >= 1.2) = 70,3 %`, FNPV-P50 −2.929,2 Mio. €; `w5_hvdc_lease_path` (40 Mio. €/a) `P(DSCR >= 1.2) = 44,8 %`, FNPV-P50 −2.174,3 Mio. €; `w5_take_or_pay_floor` (+20 %) `P(DSCR >= 1.2) = 32,0 %`, FNPV-P50 −2.422,1 Mio. €. **Consequence:** Baulos 0 remains a grant/pilot corridor without a T2 bond case; P1 All-on becomes a T2 refinancing candidate only in scenarios with verified `Min-DSCR >= 1.20`, no distribution lock and ideally in the pension-fund target band ≥ 1.25. Data: `data/cost_model.json#bankability_sensitivity`, `data/uncertainty_summary.json#w5_sensitivity`, `scripts/run_uncertainty.py`, tests in `tests/simulation.test.mjs`.

### 5.2b Dreiteiliger Container-Tarif für Speditionen (W6)

`data/cost_model.json#calculator.shipper_tariff` explicitly separates the shipper tariff into three components: **infrastructure slot/toll** (default 26 ct/km, range 20–35 ct/km, goods pot), **traction & control** (default 18 ct/km, range 14–28 ct/km, excluding driver labour) and **terminal handling** (default €35/container, range €25–55, allocated over corridor length). The calculator value `routePriceCtPerKm = 26` is therefore explicitly only the slot, not the all-in price. Take-or-pay tiers: `spot` 0 %, `anchor_commit` from 30 % base commitment 5 % slot discount, `multi_year_take_or_pay` from 60 % 10 % slot discount; rebates run exclusively via goods points without a parallel expense.

| Metric | P1 (150 km) | Package 0 (112.5 km) |
|---|---:|---:|
| Slot / traction / handling share (ct/km) | 26.0 / 18.0 / 23.3 | 26.0 / 18.0 / 31.1 |
| All-in spot (ct/container-km) | 67.33 | 75.11 |
| All-in anchor 30 % (−5 % slot) | 66.03 | 73.81 |
| All-in take-or-pay 60 % (−10 % slot) | 64.73 | 72.51 |
| Total spot cost per container (€) | 101.00 | 84.50 |
| Break-even distance vs diesel truck (spot range; distance-independent) | 36.5–38.5 km | 36.5–38.5 km |
| Break-even distance vs toll-exempt e-truck until 2031 (spot) | 57.2–62.3 km | 57.2–62.3 km |

**E-truck counter-check (toll exemption until 30 June 2031):** in a pure toll comparison the TSB slot at 26 ct/km is 8.8 ct/km below diesel toll class 1 (34.8 ct/km) and 0.9 ct/km below class 4 (26.9 ct/km), but 26 ct/km above the toll-exempt e-truck (0 ct/km). Assuming the toll exemption passes 1:1 into total truck costs (`[model assumption]`), the break-even distance rises from about 37 km to about 60 km; on the 150-km reference the TSB all-in tariff at ~67 ct/km remains well below the diesel truck (~€1.38/km) and below the derived toll-exempt e-truck all-in (~€1.03/km). Across handling, traction and road ranges (all tiers) the break-even envelope spans about 24–68 km (diesel) and 37–119 km (toll-exempt e-truck) – tariff assumptions must therefore remain transparent in outreach and the sensitivity curve. Reproduced by `computeShipperTariff()` in `js/economics.js`, fixture in `tests/simulation.test.mjs`.

**Time slice instead of a permanent discount (bank/investor review):** the toll exemption until 30 June 2031 is modelled exclusively as a temporary ramp-up sensitivity in years 1–5 (`horizon_treatment`, `affects_fcfe = false`, `affects_dscr = false`, no blanket deduction from `route_price_ct_per_km`). After 30 June 2031 the post-window rate is deliberately open (`e_truck_toll_after_window_ct_per_km = null`): `deltaVsETruckTollCtPerKm` and the e-truck break-even then stay `null` (`postWindowTollPending = true`) instead of silently computing against `0.0`; sensitivities are e.g. 26.9 ct/km (CO₂ class 4) or the full toll anchor of 34.8 ct/km. For the T2 pension-fund case, the exemption is a short-term ramp-up risk mitigated by take-or-pay contracts, HVDC lease and grants, while the 30–60-year return depends on structural drivers: throughput, OPEX, HVDC lease and debt service.

## 5.1a Družstevní distribuční a finanční vrstva (krátký odkaz)

The former Wave-2 netting table (`goods_pot_netting`/`energy_pot`) is replaced by the cashflow bridge in section 5.1.1. The financing layer (`financing_layer.instruments`) remains indicative: SCE shares/in-kind contributions 35 %, preferred shares/green infrastructure bonds without voting control 40 %, subordinated/capped public anchor shares 15 %, CEF/TEN-T grants 10 %; CAPEX remains a pure collateral and financing reference. Legal and state-aid checkpoints (SCE Regulation, Art. 107 TFEU/GBER/DAFI, CEF/TEN-T open access, valuation of in-kind contributions) are documented in `docs/03` section 3.1 and `data/cooperative_model.json`; this is a structural concept, not legal advice.

## 6. Hranice a otevřené body

- Všechny hodnoty CAPEX jsou plánovací předpoklady; výsledky výběrových řízení a průzkumy podloží/ochrany přírody specifické pro lokalitu se mohou výrazně lišit. Rozpětí 20–35 mil. €/km v kalkulačce toto riziko zviditelňuje.
- Kalkulačka BCR je zjednodušený, transparentní hrubý výpočet nákladů a přínosů, nikoli úplné hodnocení BVWP (žádné efekty doby cestování, dostupnosti nebo indukované efekty, žádné stínové ceny práce/půdy).
- Efekt rebound není v kalkulačce BCR odečten jako ztráta blahobytu; simulace jej ukazuje samostatně.
- Plná výstavba EU je třeba číst jako horní hranici (součet všech síťových segmentů), nikoli jako financovatelný jednotlivý program.
- Městská nákladová kritika (`src_03`) a zastavení projektu v Norimberku (`src_02`) jsou záměrně dokumentovány jako protipozice; posilují soustředění na intermodální dálkové koridory místo městských ostrovních systémů.

> **Rámec M7: `reliefRules` a `tsbShiftPct` jsou exogenní přesunové vstupy (scénářové vstupy), nikoli endogenní model poptávky, volby trasy či elasticity; model deterministicky ověřuje routing, sdružování, fyzikální kapacitu hran, úzká místa a zpětný tlak.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
