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

### 1.6 Interaction in the cost and NKI calculator

The calculator offers three checkboxes: **PV revenues**, **HVDC co-financing** and **dark-fibre lease**. For P1 (150 km, 5,760 served trucks/day of 10,850 requested, 26 ct/km slot, €300/t CO₂; OPEX incl. electricity €160.7m/yr):

| Scenario | Net CAPEX | Net CAPEX/km incl. nodes | Annual revenue (toll + multi-utility) | Payback | 60-yr TCO discounted | 60-yr NKI NPV |
|---|---|---|---|---|---|---|
| Base without multi-utility | €3,675.0m | €24.5m/km | €78.6m | not amortisable | €13,758.3m | −€8,782.7m |
| PV revenues only | €3,885.0m | €25.9m/km | €98.6m | not amortisable | €20,640.9m | −€9,161.3m |
| HVDC co-financing only | €3,375.0m | €22.5m/km | €78.6m | not amortisable | €20,094.9m | −€8,782.7m |
| Dark-fibre lease only | €3,680.0m | €24.5m/km | €84.6m | not amortisable | €20,107.9m | −€8,791.7m |
| **all three options** | **€3,590.0m** | **€23.9m/km** | **€104.6m** | **not amortisable** | **€20,653.9m** | **−€9,170.3m** |

**Reading note:** PV and dark-fibre revenues are private revenues and improve payback/TCO; they are not added to NKI. HVDC co-financing is a financing transfer and thus NKI/TCO-neutral (gross CAPEX remains the resource basis). With the 25 % risk buffer economic viability remains sensitive.

### 1.7 Uniform risk buffer, honest mode and discounted TCO (Wave B)

The 25 % risk buffer applies uniformly to total base CAPEX incl. nodes: P1 = (150 km × €22.5m/km + 2 × €150m) × 1.25 = **€4,593.75m**; OPEX €261.73m/yr (incl. electricity), discounted 60-yr TCO €15,567.3m, NKI **−€10,439.3m** (BCR 0.262). All three multi-utility options + buffer: gross CAPEX €4,808.75m, net €4,508.75m, OPEX €266.46m/yr, TCO €23,042.7m, NKI **−€10,827.0m** (BCR 0.255).

The calculator separates **NKI (€m)** and **BCR** and shows the honest mode (10 % rebound, stage-9 deduction 13.36 %, 3.5 yrs construction, optional 3-year ramp-up). Discounted TCO (1.8 %): TSB **€13,758.3m** vs rail **€14,799.8m** = **+€1,041.4m** (undiscounted +€625.1m); symmetric OPEX sensitivity 2.2 % vs 2.2 % p.a. = **+€2,537.0m** undiscounted (+€2,204.7m discounted). Passenger benefits of the Dresden–Prague NBS are excluded.

## 2. Geological-topological contour alignment (variant B): DEM finding

### 2.1 Technical difference from conventional rail

Conventional new rail lines require **curve radii of 1,500–4,000 m** and **gradients of mostly 1.25–4 %**. TSB technology cites **45 m minimum radius** and **up to 10 % gradient** (`src_01`) as reference values; for TSB Cargo these are **not physically validated** (H2: 45 m / 10 % / 150 km/h = `open_research_question`/`unvalidated`). EU-DEM 25 m profiles of the three variants B show maximum gradients of **27.247 % (P1-B, 162.955 km)**, **12.691 % (P2-B, 268.446 km)** and **15.037 % (P3-B, 165.577 km)**, contradicting the 10 % design assumption. Variants B are therefore **contradicted and require retracing**; tunnel demand remains open. DEM lengths feed CAPEX/OPEX/NKI (P1-B €4,883.1m; P2-B €8,000.0m; P3-B €4,956.9m base CAPEX).

### 2.2 Variant B of the core corridors

| Corridor | Variant B (DEM finding) | Radius used | Tunnel demand | Status |
|---|---|---|---|---|
| P1 Dresden–Prague | DEM 162.955 km (nominal 132 km), max 27.247 % gradient, CAPEX €4,883.1m | 45 m design target (not proven); profile radius 4,843.7 m | open after retracing | contradicted, retrace required |
| P2 Nuremberg–Pilsen–Prague | DEM 268.446 km (nominal 254 km), max 12.691 % gradient, CAPEX €8,000.0m | 45 m design target (not proven); profile radius 9,568.4 m | open after retracing | contradicted, retrace required |
| P3 Nuremberg–Stuttgart | DEM 165.577 km (nominal 184 km), max 15.037 % gradient, CAPEX €4,956.9m | 45 m design target (not proven); profile radius 5,335.5 m | open after retracing | contradicted, retrace required |

**Planning assessment:** Variant A (motorway bundling) remains the simplest route but requires detours and bundling compromises. Variant B is not a proven low-tunnel route: DEM profiles contradict the 10 % gradient; retracing, ground investigation, EIA/FFH and DE/CZ coordination are required before planning. Map popups show `min_radius_used_m` (= profile radius), `design_min_radius_target_m` (45 m) and DEM status.

**Limits:** DEM elevations are an elevation model, not a ground-investigated alignment; horizontal geometry remains a sketch (`gis_used = false`). 45 m radius and 10 % gradient are unvalidated reference values, no guarantee for any terrain.

## 3. Data model and sources

| File / field | Content | Sources |
|---|---|---|
| `data/route_variants.json` | 9 variants; B with DEM profile, `dem_profile_length_km`, `max_gradient_pct`, `h2_status`, `min_radius_used_m`, `design_min_radius_target_m` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | PV, HVDC, dark-fibre, heat, SHM and geology parameters incl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | Scenarios (PV, HVDC, fibre, all three, with risk buffer) | `src_17`, `src_18` |
| `paper.html` | Subchapter “Multi-utility infrastructure corridor” and calculator checkboxes | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | This document | – |

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**
