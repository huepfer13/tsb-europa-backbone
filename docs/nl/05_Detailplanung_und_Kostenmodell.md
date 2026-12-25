# TSB Europa-Backbone – Detailplanning en kostenmodel

> **Doel:** Transparante detailplanning van de drie kerncorridors P1, P2 en P3 met variantenvergelijking (A: bundeling met de autosnelweg, B: hybride verkorting door het middelgebergte, C: conventionele referentie) evenals een navolgbare CAPEX-, OPEX-, TCO- en BCR-raming op basis van openbare referentiegegevens (stand 2026). Elk getal is via `data/sources.json` aan een bron of uitdrukkelijk als **[Modelaanname]** gekenmerkt.

## 1. Empirische en openbare referentiebasis

| Referentie | Kernwaarde | Source-ID | Betekenis voor het project |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | 150 km/h reguliere exploitatie, 181 km/h record (Chengdu 2024), 10 % helling, 45 m minimale radius, 180 containers/h en richting in 20-s-interval, 3,3 vs. 4,2 kWh/km, onderhoud 0,27 vs. 0,87 €/km | `src_01` | Technische haalbaarheid van de hybride varianten B zonder basistunnel; OPEX-voordeel |
| TSB Nürnberg (stad Neurenberg) | Bauernfeindstraße–Klinikum Süd: 71,1 mln. € evenementgeval of 63,8 mln. € reguliere exploitatie vs. 68,1 mln. € tram, LOI 2024, **afwijzing april 2026 wegens gering nut** | `src_02` | Aantoont: TSB als stedelijk eilandsysteem faalt – kernthese „intermodale langeafstands-goederenbackbone" |
| TSB Spandau (Senaatsadministratie Berlijn, dossierinzage feb./okt. 2026) | 592,1–888,1 mln. € kostenraming in dichte bestaande bebouwing, geen neutrale haalbaarheidsstudie | `src_03` | Kritisch tegenwicht: kostenrisico in dichte bestaande bebouwing, 46–68 mln. €/km (592,1–888,1 mln. € op ~13 km; 19 mln. €/km verworpen) |
| NBS Dresde–Praag (rapport federale regering 12.05.2026; DIE GÜTERBAHNEN 21.05.2026) | 5,6 mld. € basis, 8,0 mld. € risicomaximumprognose; ongeveer 30 km Ertsgebergte-basistunnel; bouwstart dec. 2032, ingebruikname tunnel dec. 2044 | `src_04`, `src_04b` | Spoorreferentie voor P1 C: hoge CAPEX, ca. 12 jaar bouwtijd |
| Franken-Sachsen-Magistrale (IHK Oberfranken Bayreuth 07/2025; stand maart 2026) | BMDV-herbeoordeling april 2025: NKV 1,06; realisatie onder begrotingsvoorbehoud; geen doorlopende planningsopdracht; SFS Wendlingen–Ulm ca. 67 mln. €/km (niet onderbouwd door src_05; IHK-URL zonder opvraagbare artikelinhoud) | `src_05` | Structurele spoorlacune Neurenberg–Dresde–Praag |
| Autobahn GmbH FRP 2025–2029 (p. 13) | Rond **60 %** van de totale behoefte valt op louter instandhouding; de instandhoudingsbehoefte groeit met **+69 %** ten opzichte van FRP 2021–2025 | `src_06` | Achterstallig onderhoud en OPEX-druk van de weg; +69 % is de groei, niet het totale aandeel |
| Vrachtwagentol Duitsland 2026 (BFStrMG bijlage 1, Toll Collect) | 34,8 ct/km (5 assen, Euro 6, CO₂-klasse 1): 15,5 infrastructuur, 15,8 CO₂, 2,3 lucht, 1,2 geluid; 34.800 €/jaar bij 100.000 km; E-vrachtwagen vrijgesteld tot 30.06.2031 | `src_07` | Betalingsbereidheid en concurrentiemaatstaf voor de TSB-tracéprijs |
| UBA-klimaatkosten | 300 €₂₀₂₄/t CO₂-eq. (MK 3.2, conservatief); MK 4.0 (11.12.2026): 345 €₂₀₂₅/t of 880 €/t bij 0 % PRTP als sensitiviteit | `src_08` | BCR-waardering van de CO₂-besparing; sensitiviteit 150–400 €/t |
| Autobahn Open Data API | `verkehr.autobahn.de` (wegwerkzaamheden/waarschuwingen, geen key) | `src_09` | Live-snapshot en capaciteitsdemping |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20 mln.), bbp/KKS in % EU-27 | `src_10` | Welvaarts- en pullmodel |

**Cargo-afbakening (H2):** 10 % helling, 45 m radius, 3,3/4,2 kWh/km en 0,27/0,87 €/km zijn referentiewaarden voor passagiers-TSB/tram; voor TSB Cargo (150 km/h, 180 containers/h, gedocumenteerd tot ~50 km) blijft overdracht naar 150-km-corridors een open technische validatiebehoefte.

## 2. Variantenvergelijking P1, P2 en P3

Alle varianten zijn in `data/route_variants.json` vastgelegd met coördinaten, CAPEX-bandbreedte, bouwtijd, planningsstatus en bron-ID's en op de kaart als laag „Tracévarianten A/B/C" selecteerbaar.

### P1: Dresde – Praag

| Variant | Lengte | max. helling | Radius | Tunnel | CAPEX basis (bandbreedte) | Bouwtijd | Planologisch-juridische beoordeling |
|---|---|---|---|---|---|---|---|
| **A · Bundeling autosnelweg A17/D8** | 150 km | 4,0 % | 250 m | 0 km | 3.675 mln. € (3.240–4.110) | 3,5 jaar | Bundeling, geringste ingrijpingsrisico, DE/CZ-afstemming |
| **B · Ertsgebergte-directe oversteek** | 132 km | 9,8 % | 45 m | 0 km | 4.013 mln. € (3.540–4.485) | 4,5 jaar | Nieuw tracé, MER/natuurbescherming, benut 10 % helling |
| **C · NBS Ertsgebergte-basistunnel** | 131 km | 2,5 % | 3.000 m | ongeveer 30 km | 6.800 mln. € (5.600–8.000) | 12 jaar | Spoorreferentie, bouwstart vanaf 2032, planningsstatus open |

De TSB-varianten A/B kosten inclusief twee grote knooppunten (basis 150 mln. €/knooppunt, `src_11`, [Modelaanname]) en 22,5 mln. €/km (`src_12`, [Modelaanname], bandbreedte 20–25 mln. €/km) circa 3,7–4,0 mld. € – duidelijk onder de spoorreferentie C (5,6–8,0 mld. €), maar met andere risicoprofielen. Met 25 % risicobuffer (`src_13`, [Modelaanname]) ligt P1 A op 4.593,75 mln. €.

### P2: Neurenberg (Feucht/GVZ) – Pilsen – Praag

| Variant | Lengte | max. helling | CAPEX basis (bandbreedte) | Bouwtijd | Beoordeling |
|---|---|---|---|---|---|
| **A · A6/D5-bundeling** | 282 km | 4,5 % | 6.795 mln. € (6.000–7.590) | 5,0 jaar | Drie knooppunten incl. Pilsen, robuuste bundeling |
| **B · Boven-Palts-Bohemerwoud-verkorting** | 254 km | 9,9 % | 7.594 mln. € (6.710–8.478) | 5,5 jaar | ca. 28 km korter, maar FFH-/natuurbeschermingsrisico en +25 % CAPEX/km |
| **C · NBS/ABS Neurenberg–Praag (spoor)** | 295 km | 2,0 % | 11.000 mln. € (9.500–12.500) | 12 jaar | Duur en traag; planningsstatus niet gegarandeerd (`src_05`, `src_04`) |

### P3: Neurenberg – Heilbronn – Stuttgart (Kornwestheim)

| Variant | Lengte | max. helling | CAPEX basis (bandbreedte) | Bouwtijd | Beoordeling |
|---|---|---|---|---|---|
| **A · A6/A81-bundeling** | 205 km | 4,5 % | 4.913 mln. € (4.340–5.485) | 4,0 jaar | Eenvoudigste planning, synergie met autosnelweg |
| **B · Direct tracé Frankenhöhe** | 184 km | 9,7 % | 5.475 mln. € (4.840–6.110) | 4,5 jaar | ca. 21 km korter, nieuw tracé in gevoelig landschap |
| **C · 6-strooks uitbouw van de autosnelweg + spooruitbouw** | 205 km | 4,5 % | 3.000 mln. € (2.400–3.600) | 9 jaar | Goedkoper in CAPEX, maar langdurige bouwplaatsen, rebound en hoge instandhoudingskosten |

**Planologische indeling:** Variant A volgt het Bundelingsprincipe en is planologisch het snelst en het minst conflictgevoelig, maar kost door omwegen lengte. Variant B benut de TSB-specifieke 10 % helling en 45 m radius voor directe trajecten zonder basistunnel, maar moet daarvoor MER- en natuurbeschermingsprocedures in gevoelige middelgebergten doorstaan. Variant C is de conventionele referentie en dient als benchmark – niet als TSB-alternatief.

## 3. CAPEX-raming

**Formule:** `CAPEX = Lengte × Bouwkosten/km × Terreinfactor + Knooppunten × Knooppuntkosten`.

- Bouwkosten TSB: 22,5 mln. €/km basis, bandbreedte 20–25 mln. €/km (`src_12`, [Modelaanname]; fabrikanten-/studiebenadering, kritisch tegenwicht 46–68 mln. €/km (592,1–888,1 mln. € op ~13 km; 19 mln. €/km verworpen) in dichte bestaande bebouwing volgens `src_03`).
- Terreinfactor: 1,0 bij bundeling met de autosnelweg, 1,25 in het middelgebergte (`src_12`, [Modelaanname]).
- Knooppunt: 150 mln. € per volautomatisch grote terminal/wisselknooppunt, bandbreedte 120–180 mln. € (`src_11`, [Modelaanname]).
- Risicobuffer: 25 % op de basis-CAPEX (`src_13`, [Modelaanname]).
- Levensduur geleidingsbaan: 60–80 jaar, kapitaaldienst circa 24 % lager dan bij conventionele systemen (`src_01`, `src_12`).

| Corridor | Lengte | Knooppunten | CAPEX basis | Bandbreedte | incl. 25 % risicobuffer | OPEX p.j. (2,2 %) | TCO 60 jaar |
|---|---|---|---|---|---|---|---|
| P1 Dresde–Praag (A) | 150 km | 2 | 3.675,0 mln. € | 3.240–4.110 | 4.593,75 mln. € | 80,8 mln. € | 8.526,0 mln. € |
| P2 Neurenberg–Pilsen–Praag (A) | 282 km | 3 | 6.795,0 mln. € | 6.000–7.590 | 8.493,8 mln. € | 149,5 mln. € | 15.764,4 mln. € |
| P3 Neurenberg–Stuttgart (A) | 205 km | 2 | 4.912,5 mln. € | 4.340–5.485 | 6.140,6 mln. € | 108,1 mln. € | 11.397,0 mln. € |
| Boheemse ruit Z1 | 1.120 km | 5 | 29.730,0 mln. € | 26.360–33.100 | 37.162,5 mln. € | 654,1 mln. € | 68.973,6 mln. € |
| EU-volledige uitbouw (bovengrens) | 21.810 km | 41 | 570.483,8 mln. € | 506.550–634.418 | 713.104,7 mln. € | 12.550,6 mln. € | 1.323.522,3 mln. € |

*Opmerking:* De EU-volledige uitbouw somt alle pilottracés, ruiteomtrekken en dwarsverbindingen (netwerkkengetal 21.810 km) en is daarom een **bovengrens**, geen opgeschoonde unieke tracélengte. De Boheemse ruit bevat overlappingen met P1/P2/P3. Alle waarden in `data/cost_model.json` (`source_ids` per positie).

## 4. OPEX, TCO (60 jaar) en sensitiviteit

- **TSB-OPEX:** 2,2 % van de CAPEX per jaar (onderhoud 0,8 %, energie/exploitatie 0,9 %, verzekering/overhead 0,5 %; `src_14`, [Modelaanname]). Door de contactloze rijwijze, automatisering en lange levensduur ligt de lopende inspanning duidelijk onder weg-/spoorreferenties (referentie 4,5 % per jaar, [Modelaanname]).
- **TCO 60 jaar (verdisconteerd 1,8 %):** `CAPEX + OPEX × PV-factor 36,51`; P1 A: 3.675 + 80,85 × 36,51 = **6.627 mln. €** vs spoor 6.800 + 306 × 36,51 = **17.971 mln. €** → verdisconteerd TCO-voordeel **+11,3 mld. €** (niet-verdisconteerd 8.526 vs 25.160 mln. € = +16,6 mld. €). Symmetrische OPEX-gevoeligheid (2,2 % vs 2,2 % p.a., 60 jaar): **+7,25 mld. €** (verdisconteerd +5,63 mld. €).
- **Kapitaaldienst:** De lange levensduur (60–80 jaar) verlaagt de jaarlijkse kapitaaldienst; de Berlijnse kostenraming (`src_03`) en het Neurenbergse debacle (`src_02`) tonen echter dat deze voordelen alleen bij geschikte tracékeuze (langeafstandscorridors in plaats van stedelijke eilandlijnen) en robuuste kostensturing kunnen worden gerealiseerd.

**Sensitiviteit (P1-referentie, rekenmachine in het paper):**

| Stuurvariabele | Bandbreedte | Effect (voorbeelden) |
|---|---|---|
| Bouwkosten TSB | 18–35 mln. €/km | Terugverdientijd 36,5 jaar (18 €/km) tot 213,4 jaar (35 €/km) bij 26 ct/km tracéprijs |
| Verleggingsquote | 20–85 % | Netto contante waarde (BCR) −4.630 mln. € (20 %) tot +1.858 mln. € (85 %) |
| CO₂-prijs | 150–400 €/t | Netto contante waarde (BCR) −1.885 mln. € (150 €/t) tot +1.858 mln. € (400 €/t) |
| Tol-/tracéprijs | 15–50 ct/km | Terugverdientijd 800 jaar (15 ct/km) tot 18 jaar (50 ct/km) |

## 5. Maatschappelijk-economische waardering: Baten-kostenratio (BCR)

De rekenmachine in het paper waardeert de P1-referentiecorridor over 60 jaar met een disconteringsvoet van 1,8 % (`src_17`, [Modelaanname]):

- **Ritten/jaar:** 15.500 vrachtwagens/dag × 350 dagen × 70 % verlegging = 3.797.500 ritten.
- **CO₂-besparing:** 0,72 kg CO₂ per vrachtwagen-km × 150 km × 3.797.500 = **410.130 t CO₂/jaar**; bij 300 €/t (`src_08`) komt dat overeen met 123,0 mln. €/jaar.
- **Externe kosten (zonder CO₂):** 0,12 €/vrachtwagen-km voor ongevals-, file-, geluids- en slijtagekosten (`src_17`, [Modelaanname]) → 68,4 mln. €/jaar.
- **Jaarlijkse BCR-baten:** 191,4 mln. €; contante waarde over 60 jaar (factor 36,51): 6.986 mln. €.
- **Contante waarde van de kosten:** CAPEX 3.675 + OPEX 80,85 × 36,51 = 6.626 mln. €.
- **NKI-contantewaarde (gescheiden van BCR):** **+360,6 mln. €** in de basis; dimensieloze **BCR** is **1,054** (baten/kosten). Met 25 % risicobuffer (uniform op basis-CAPEX incl. knooppunten = 4.593,75 mln. €) wordt NKI negatief (−1.296,0 mln. €, BCR 0,844). **Eerlijke modus:** rebound 10 % → −338 mln. €; fase-9-aftrek incl. rebound (13,36 %) → −573 mln. €; bouwtijd 3,5 jaar → −62,3 mln. €; gecombineerd → −939 mln. €.
- **FRP-indeling:** De Autobahn GmbH plant voor 2025–2029 circa 60 % van haar totale behoefte voor louter instandhouding in; de instandhoudingsbehoefte groeit met +69 % ten opzichte van 2021–2025 (`src_06`). De vergelijking met de weg moet daarom langetermijnpaden voor instandhouding en externaliteiten meenemen, niet alleen de eerste investeringen.

**Monte-Carlo-duiding (M1, N = 10.000, seed 20261225):** De puntwaarde +360,6 mln. € (BCR 1,054) ligt aan de bovenrand van de eigen verdeling. Basis: NKI p10 −3.278, p50 −1.126, p90 +828 mln. €; P(NKI > 0) = 23,4 %; mediane terugverdientijd 66,6 jaar; mediane CAPEX 24,69 mln. €/km. Met 25 % risicobuffer: P(NKI > 0) = 4,3 %; alle multi-utility-opties: 34,7 % (met buffer 7,4 %). Als geïsoleerd goederenproject is NKI negatief in de meeste modelwerelden; haalbaarheid hangt af van sectorkoppeling (energiepot/HVDC), bundeling en gefaseerde pilotstart (Pakket 0). Verdisconteerde TCO (1,8 %): TSB 6.627 vs spoor 17.971 mln. € = +11,3 mld. €; symmetrische OPEX-gevoeligheid 2,2 % vs 2,2 % p.a. = +7,25 mld. €. Reizigersbaten van de NBS Dresden–Praag zijn niet inbegrepen.

### 5.2 NKI/BCR-scheiding, eerlijke modus en risicobuffer (Golf B)

| Kengetal (P1, basis) | Bruto referentie | Rebound 10 % | Fase-9-aftrek 13,36 % | Bouwtijd 3,5 jr | Gecombineerd |
|---|---:|---:|---:|---:|---:|
| NKI (mln €) | +360,6 | −338,1 | −572,9 | −62,3 | −939,3 |
| BCR (baten/kosten) | 1,054 | 0,949 | 0,913 | 0,991 | 0,858 |

De eerlijke modus is deterministisch geïmplementeerd in `js/economics.js` en gedekt door `tests/simulation.test.mjs`. TCO gebruikt verdisconteerde waarden (1,8 %): TSB **6.627 mln. €** vs spoor **17.971 mln. €** = **+11,3 mld. €** (niet-verdisconteerd +16,6 mld. €). Symmetrische OPEX-gevoeligheid (2,2 % vs 2,2 % p.a.) geeft **+7,25 mld. €**. Reizigersbaten van de NBS Dresden–Praag zijn niet gewaardeerd in deze goederenrekenmachine. De risicobuffer is uniform **4.593,75 mln. €**.

## 5.1 Coöperatieve distributie- en financieringslaag op de cost_ledger van Golf 2

De SCE-laag (governance: `docs/03` sectie 3.1; parameters: `data/cooperative_model.json`; engine: `js/cooperative_model.mjs`; tests: `tests/cooperative_model.test.mjs`) is uitdrukkelijk een **distributie- en financieringslaag** op de jaarlijkse netto-opbrengstregels van de bestaande `cost_ledger` uit `js/power_core.mjs` — geen tweede, parallelle kostenadministratie. Elke ledgerregel heeft precies één dispositie:

| Ledgerregel (`annual_mio_eur_per_year` of `pv_mio_eur`) | Dispositie | Gebruik in de coöperatie |
|---|---|---|
| `transport_benefit` | `goods_pot_netting` | Eenmaal in de goederenpot; vormt met `transport_opex` de netto-opbrengst |
| `transport_opex` | `goods_pot_netting` | Enkele nettingpost in de goederenpot; geen tweede OPEX-aftrek |
| `pv_energy_value` | `energy_pot` | Eenmaal in de energiepot; geen tweede PV-verdeling |
| `tsb_capex` | `financing_reference_only` | Alleen financierings-/zekerhedenreferentie (contante waarde); geen deel van potten, pools of teruggaven |
| `grid_redispatch_cost` | `excluded_system_cost` | Systeemkostenregel; niet verdeeld en niet dubbel in teruggaven geboekt |
| `grid_eens_cost` | `excluded_system_cost` | Systeemkostenregel; niet verdeeld |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Al opgenomen als kostensynergie in de Golf-2-ledger; geen extra uitkering of dubbeltelling |

**Berekening (deterministisch, zonder parallelle kosten):** `G_net = transport_benefit + transport_opex`; `E_net = pv_energy_value`; voor segment `s`: `R_s = goods_ledger_share_s × G_net + energy_ledger_share_s × E_net` (som segmentaandelen per pot = 100 %). Tweestaps-pool: `Pool_s = pool_share × max(0, R_s)`, `Direct_net_s = R_s − Pool_s`; standaard 65 % direct / 35 % netwerkpool, guardrails 60–70 % / 30–40 %. Directe uitkering: `A_i,s = (P_energy_i,s / Σ_j P_energy_j,s) × E_direct,s + (P_goods_i,s / Σ_j P_goods_j,s) × G_direct,s`; netwerkpooldividend: `Pool_total × P_total_i / Σ_global P_total`. Punten: `P_energy = units × energy_factor(actor) × early_bonus(maanden) × m_tranche(tranche)` en `P_goods = units × goods_factor(actor) × early_bonus(maanden) × m_tranche(tranche)` (factoren, bandbreedtes en bonus in `data/cooperative_model.json`). Onderhoud/reserve zijn al begrepen in de bestaande OPEX/ledger-aanpak en worden niet opnieuw afgetrokken.

**Tranchestaffel en anti-overnameregels tegen financieel kapitaal (zonder poollek):** Naast de actorfactor en de snelbouwbonus geldt de risicogewogen tranchevermenigvuldiger `m_tranche`: T0 initiatiefnemers (planning & bouwdeel 0 vóór bouwstart) `1,50`, T1 vroege instappers (bouwfase) `1,25`, T2 reguliere exploitatie/herfinanciering `1,00`. Er geldt `P_eff = P_basis × f_Actor × m_tranche`; de verdeling blijft genormaliseerd over `Σ P_eff`, zodat 100%-conservering van potten en pool exact behouden blijft. Anti-overnameregels (`anti_takeover_rules`, `[modelaanname]`): (1) transfer reset — de bonus is persoonsgebonden (minimale aanhoudperiode T0 10 jaar, T1 7 jaar) en valt bij doorverkoop aan derden terug naar `1,00`; (2) SCE-stemrechtplafond — „één lid, één stem” of geplafonneerde meervoudige stemrechten volgens art. 59 SCE-verordening (max. 5 stemmen), geen T2-zeggenschap over statuten, tolheffing of Open Access; (3) cashflow-voorrang — in de energiepot worden T0/T1 eerst bediend, T2 is beperkt tot een core cap van 10 % van de directe energiepot per segment en het overschot wordt pro rata herverdeeld naar T0/T1 in hetzelfde segment. De referentiebijdragen van bouwdeel 0 zijn naar instapfase toegewezen aan T0/T1/T2 (bijv. Max Bögl/vestiging Sengenthal T0, publieke sector T1, bank T2).

**Anti-double-counting-guard en bewijs:** De `guard` controleert unieke dispositie, eenmalig gebruik van elke ledgerregel, uitsluiting van systeem-/CAPEX-/synergieregels van verdeling, pot- en poolconservering, poolgrenzen, niet-negatieve punten, Open Access, pilaarprincipe en financieringsscheiding. Mutatietests in `tests/cooperative_model.test.mjs` bewijzen: wijzigingen aan `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` en `tsb_capex` veranderen geen enkele uitkering; `pv_energy_value` werkt precies eenmaal alleen in de energiepot; `transport_opex` werkt precies eenmaal in de goederenpot; CAPEX blijft pure financieringsreferentie. Fault-injection (`ledger_double_count`, `pool_leak`, `open_access_exclusive`) laat de guard afgaan. In de referentiefixture (P1 met 150 km PV op de baan, 1,8 %): `G_net = 110,544`, `E_net = 19,950`, totaal `1ongeveer 3094 mln €`; netwerkpool `45,673 mln €`; directe aandelen P1 `56,430` en Alpenovergang `28,391 mln €`; solidariteitstransfer P1 `−2,032` / Alpen `+2,032 mln €` met behouden som.

**Financieringslaag:** CAPEX (`tsb_capex` in de referentierun −3.675 mln € contante waarde) is uitsluitend zekerheids- en financieringsreferentie en wordt niet uitgekeerd. Indicatieve instrumenten (`[Modelaanname]`): SCE-aandelen/inbreng in natura (doel 35 %), preferente aandelen/groene infrastructuurobligaties zonder stemdominantie (40 %), achtergestelde/gecapte publieke ankeraandelen en garanties (15 %), CEF/TEN-T-subsidies (10 %). Ingebrachte erfdienstbaarheden, erfpachten en tracérechten versterken eigen vermogen en zekerhedenbasis voor EIB/KfW/projectobligaties maar vervangen geen bouwliquiditeit. Juridische en staatssteunpunten (SCE-verordening, art. 107 VWEU/GBER/DAFI, CEF/TEN-T Open Access, waardering van inbreng) staan in `docs/03` sectie 3.1 en `data/cooperative_model.json`; het is een structuurconcept, geen juridisch advies.

**Referentieberekening bouwdeel 0:** Het referentiesegment `baulos0_reference` in `data/cooperative_model.json` verdeelt de distributiestroom van de Golf-2-ledger over `B0_AXIS` (0a noordwestas Sengenthal–A6/Südwesttangente–Bayernhafen/GVZ, 50 % goederen / 45 % energie), `B0_FEUCHT_LOOP` (offline lus bedrijvenpark Feucht/A6, 20 % goederen / 20 % energie) en `B0B_REGENSBURG` (0b zuidoostas Sengenthal–A3–bayernhafen Regensburg, 30 % goederen / 35 % energie). In de deterministische fixture (`tests/cooperative_model.test.mjs`) blijven de totale uitkeringen exact op `G_net + E_net = 1ongeveer 3094 mln €` (netwerkpool `45,673 mln €`); Max Bögl is opgenomen als `industrial_anchor` met het referentiepad 860 m testbaan/fabrieksspooraansluiting, de 0b-as versterkt de dubbele hub Neurenberg + Regensburg tegen laagwater van de Donau, en mutaties aan `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` en `tsb_capex` veranderen geen enkele uitkering van bouwdeel 0. De logistieke rollen omvatten de bulkbevoorrading van de fabriek vanuit beide havens (Neurenberg/GVZ en Regensburg) en elementlevering aan bouwplaatsen, bijv. P2 naar Praag. Autobahn GmbH des Bundes is als `highway_partner` (randstroken/bundelingsgebieden, § 9 FStrG-coördinatie) met twee bijdragen vertegenwoordigd in het referentiesegment van bouwdeel 0; de corridor blijft een voorbelast bundelingscorridor met verlaagd geschillenrisico (geen vergunningsvrije corridor). De bouwlogistieke parameters (`data/cost_model.json#baulos0_logistics`) zijn `pilot_only` (0a/0b) en raken de reguliere CAPEX niet.

## 6. Grenzen en open punten

- Alle CAPEX-waarden zijn planningsaannames; aanbestedingsresultaten en locatiespecifieke bodem-/natuurbeschermingstoetsen kunnen aanzienlijk afwijken. De spreiding 20–35 mln. €/km in de rekenmachine maakt dit risico zichtbaar.
- De BCR-rekenmachine is een vereenvoudigde, transparante kosten-baten-schatting, geen volledige BVWP-beoordeling (geen reistijd-, bereikbaarheids- of geïnduceerde effecten, geen schaduwprijzen voor arbeid/grond).
- Het reboundeffect wordt in de BCR-rekenmachine niet als welvaartsverlies afgetrokken; de simulatie toont het apart.
- De EU-volledige uitbouw moet als bovengrens (som van alle netwerksegmenten) worden gelezen en niet als financierbaar afzonderlijk programma.
- De stedelijke kostenkritiek (`src_03`) en de stopzetting van het Neurenbergse project (`src_02`) zijn bewust als tegenposities gedocumenteerd; zij versterken de focus op intermodale langeafstandscorridors in plaats van stedelijke eilandsystemen.

> **M7-kadering: `reliefRules` en `tsbShiftPct` zijn exogene verleggingsinvoer (scenario-inputs), geen endogeen vraag-, routekeuze- of elasticiteitsmodel; het model toetst deterministisch routing, bundeling, fysieke randcapaciteit, knelpunten en backpressure.**
