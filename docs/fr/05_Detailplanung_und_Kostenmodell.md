# TSB Europa-Backbone – Planification détaillée et modèle de coûts

> **Objet :** planification détaillée transparente des trois corridors centraux P1, P2 et P3 avec comparaison de variantes (A : regroupement le long de l'autoroute, B : raccourci hybride par les moyennes montagnes, C : référence conventionnelle) ainsi qu'une estimation CAPEX, OPEX, TCO et ratio avantages-coûts (BCR) traçable sur la base de données publiques de référence (état 2026). Chaque chiffre est rattaché via `data/sources.json` à une source ou expressément marqué **[Hypothèse de modèle]**.

## 1. Base de référence empirique et publique

| Référence | Valeur caractéristique | Source-ID | Signification pour le projet |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | exploitation normale 150 km/h, record 181 km/h (Chengdu 2024), pente 10 %, rayon minimal 45 m, 180 conteneurs/h et par sens à cadence de 20 s, 3,3 vs 4,2 kWh/km, maintenance 0,27 vs 0,87 €/km | `src_01` | Faisabilité technique des variantes hybrides B avec besoin de tunnel ouvert (H2 non validé) ; avantage OPEX |
| TSB Nürnberg (ville de Nuremberg) | Bauernfeindstraße–Klinikum Süd : 71,1 M€ cas événementiel ou 63,8 M€ exploitation régulière contre 68,1 M€ tram, LOI 2024, **abandon en avril 2026 faute d'utilité suffisante** | `src_02` | Prouve que le TSB comme système urbain isolé échoue – thèse centrale « backbone fret intermodal longue distance » |
| TSB Spandau (Senatsverwaltung Berlin, accès au dossier févr./oct. 2026) | estimation de coûts 592,1–888,1 M€ en tissu dense, aucune étude de faisabilité neutre | `src_03` | Contre-point critique : risque de coût en tissu dense, 46–68 M€/km (592,1–888,1 M€ sur ~13 km ; 19 M€/km rejeté) |
| Nouvelle ligne Dresde–Prague (NBS) (rapport du gouvernement fédéral 12.05.2026 ; DIE GÜTERBAHNEN 21.05.2026) | 5,6 Md€ en base, 8,0 Md€ prévision maximale de risque ; environ 30 km de tunnel de base des monts Métallifères ; début des travaux déc. 2032, mise en service du tunnel déc. 2044 | `src_04`, `src_04b` | Référence ferroviaire pour P1 C : CAPEX élevé, ~12 ans de travaux |
| Magistrale francs-saxonne (IHK Oberfranken Bayreuth 07/2025 ; état mars 2026) | réévaluation BMDV avril 2025 : ratio avantages-coûts de 1,06 ; réalisation sous réserve budgétaire ; aucun mandat de planification continu ; LGV Wendlingen–Ulm ~67 M€/km (non étayé par src_05 ; URL IHK sans contenu d’article accessible) | `src_05` | Lacune ferroviaire structurelle Nuremberg–Dresde–Prague |
| Autobahn GmbH FRP 2025–2029 (p. 13) | près de **60 %** du besoin total relèvent de la maintenance pure ; le besoin de maintenance croît de **+69 %** par rapport au FRP 2021–2025 | `src_06` | retard de rénovation et pression OPEX de la route ; +69 % est la croissance, et non la part totale |
| Péage poids lourds Allemagne 2026 (BFStrMG annexe 1, Toll Collect) | 34,8 ct/km (5 essieux, Euro 6, classe CO₂ 1) : 15,5 infrastructure, 15,8 CO₂, 2,3 air, 1,2 bruit ; 34 800 €/an pour 100 000 km ; camions électriques exonérés jusqu'au 30.06.2031 | `src_07` | disposition à payer et référence concurrentielle pour le prix du tracé TSB |
| Coûts climatiques UBA | 300 €₂₀₂₄/t éq. CO₂ (MC 3.2, prudent) ; MC 4.0 (11.12.2026) : 345 €₂₀₂₅/t ou 880 €/t à 0 % PRTP en sensibilité | `src_08` | évaluation BCR des économies de CO₂ ; sensibilité 150–400 €/t |
| API Open Data autoroutes | `verkehr.autobahn.de` (Roadworks/Warnings, sans clé) | `src_09` | snapshot en direct et atténuation de capacité |
| Eurostat GISCO / `tgs00006` | NUTS 2 2021 (1:20 Mio.), PIB/SPA en % UE-27 | `src_10` | modèle de prospérité et d'attraction |

**Frontière Cargo (H2) :** 10 % de pente, rayon 45 m, 3,3/4,2 kWh/km et 0,27/0,87 €/km sont des valeurs de référence TSB passagers/tramway ; pour TSB Cargo (150 km/h, 180 conteneurs/h, documenté jusqu’à ~50 km), la transposition aux corridors de 150 km est un besoin de validation technique ouvert. – **Statut d'autorisation (nov. 2025) :** L'autorisation générale d'exploitation au titre du § 5 AMbG (EBA, 19.11.2025) existe ; l'approbation du tracé (EIA, § 9 FStrG) et le transfert des paramètres cargo aux longs corridors restent dans le parcours d'autorisation. **Paramètres cargo et gouvernance :** La surélévation réduit les conflits avec la circulation routière en fret surélevé, mais ne remplace ni l'approbation du tracé ni la preuve des paramètres lourds/cargo en service continu ; l'extension type/cargo relève de l'intérêt du fabricant mais ne doit pas être mélangée à la gouvernance coopérative.

## 2. Comparaison des variantes P1, P2 et P3

Toutes les variantes sont documentées dans `data/route_variants.json` avec coordonnées, fourchette CAPEX, durée des travaux, état de planification et identifiants de sources, et peuvent être activées sur la carte comme couche « Variantes de tracé A/B/C ».

### P1 : Dresde – Prague

| Variante | Longueur | Pente max. | Rayon | Tunnel | CAPEX base (fourchette) | Durée des travaux | Évaluation au regard du droit de l'aménagement |
|---|---|---|---|---|---|---|---|
| **A · Regroupement le long de l'autoroute A17/D8** | 150 km | 4,0 % | 250 m | 0 km | 3 675 M€ (3 240–4 110) | 3,5 ans | regroupement, risque d'emprise le plus faible, concertation DE/CZ |
| **B · Traversée directe des monts Métallifères** | 162,955 km | 27,247 % | 45 m (Ziel) | offen | 4883.1 Mio. € (4308.1–5458.1) | 4,5 J. | Pente DEM > 10 % (hypothèse 10 % contredite) ; retraçage requis |
| **C · Nouvelle ligne ferroviaire avec tunnel de base des monts Métallifères** | 131 km | 2,5 % | 3 000 m | environ 30 km | 6 800 M€ (5 600–8 000) | 12 ans | référence ferroviaire, travaux à partir de 2032, état de planification ouvert |

Les variantes TSB A coûtent, nœuds majeurs inclus (150 M€/nœud, `src_11`, `[Hypothèse de modèle]`), 22,5 M€/km (`src_12`, fourchette 20–25 M€/km), soit 3 675–6 795 M€. Les profils EU-DEM 25 m contredisent l’hypothèse de pente de 10 % des variantes B ; leur CAPEX est calculé sur la longueur DEM (P1-B 4 883,1 ; P2-B 8 000,0 ; P3-B 4 956,9 M€) et les tracés doivent être refaits. Avec la réserve de risque 25 % (`src_13`), P1 A atteint 4 593,75 M€.

### P2 : Nuremberg (Feucht/GVZ) – Pilsen – Prague

| Variante | Longueur | Pente max. | CAPEX base (fourchette) | Durée des travaux | Évaluation |
|---|---|---|---|---|---|
| **A · Regroupement A6/D5** | 282 km | 4,5 % | 6 795 M€ (6 000–7 590) | 5,0 ans | trois nœuds incl. Pilsen, regroupement robuste |
| **B · Raccourci Haut-Palatinat–Forêt de Bohême** | 268,446 km | 12,691 % | 8000.0 Mio. € (7068.9–8931.0) | 4,5 J. | Pente DEM > 10 % (hypothèse 10 % contredite) ; retraçage requis |
| **C · Nouvelle ligne/aménagement Nuremberg–Prague (rail)** | 295 km | 2,0 % | 11 000 M€ (9 500–12 500) | 12 ans | coûteux et lent ; état de planification incertain (`src_05`, `src_04`) |

### P3 : Nuremberg – Heilbronn – Stuttgart (Kornwestheim)

| Variante | Longueur | Pente max. | CAPEX base (fourchette) | Durée des travaux | Évaluation |
|---|---|---|---|---|---|
| **A · Regroupement A6/A81** | 205 km | 4,5 % | 4 913 M€ (4 340–5 485) | 4,0 ans | planification la plus simple, synergie avec l'autoroute |
| **B · Tracé direct Frankenhöhe** | 165,577 km | 15,037 % | 4956.9 Mio. € (4382.0–5531.8) | 4,5 J. | Pente DEM > 10 % (hypothèse 10 % contredite) ; retraçage requis |
| **C · Élargissement autoroutier à 6 voies + développement ferroviaire** | 205 km | 4,5 % | 3 000 M€ (2 400–3 600) | 9 ans | moins cher en CAPEX, mais chantiers permanents, rebond et coûts d'entretien élevés |

**Classement au regard de la planification :** **Principe de regroupement des corridors** : la variante A est, pour cette raison, la plus rapide et la moins conflictuelle sur le plan du droit de l'aménagement, mais coûte de la longueur en raison de détours. La variante B utilise la pente de 10 % et le rayon de 45 m propres au TSB pour des tracés directs avec besoin de tunnel ouvert (H2 non validé), mais doit pour cela réussir les procédures d'EIE et de protection de la nature dans des moyennes montagnes sensibles. La variante C est la référence conventionnelle et sert de benchmark – et non d'alternative TSB.

## 3. Estimation CAPEX

**Formule :** `CAPEX = Longueur × Coût_construction/km × Facteur_terrain + Nœuds × Coût_nœud`.

- Coûts de construction TSB : 22,5 M€/km en base, fourchette 20–25 M€/km (`src_12`, [Hypothèse de modèle] ; approche constructeur/études, contre-point critique 46–68 M€/km (592,1–888,1 M€ sur ~13 km ; 19 M€/km rejeté) en tissu dense selon `src_03`).
- Facteur de terrain : 1,0 avec regroupement le long de l'autoroute, 1,25 en moyenne montagne (`src_12`, [Hypothèse de modèle]).
- Nœuds : 150 M€ par grand terminal/nœud d'aiguillage entièrement automatisé, fourchette 120–180 M€ (`src_11`, [Hypothèse de modèle]).
- Réserve de risque : 25 % sur le CAPEX de base (`src_13`, [Hypothèse de modèle]).
- Durée de vie de la voie : 60–80 ans, service du capital environ 24 % inférieur à celui des systèmes conventionnels (`src_01`, `src_12`).

| Corridor | Longueur | Nœuds | CAPEX base | Fourchette | incl. réserve de risque 25 % | OPEX p. a. (2,2 % maintenance + energy) | TCO 60 ans |
|---|---|---|---|---|---|---|---|
| P1 Dresde–Prague (A) | 150 km | 2 | 3.675,0 Mio. € | 3.240–4.110 | 4.593,75 Mio. € | 241,5 Mio. € | 20.094,9 Mio. € |
| P2 Nuremberg–Pilsen–Prague (A) | 282 km | 3 | 6 795,0 M€ | 6 000–7 590 | 8 493,8 M€ | 149,5 M€ | 15 764,4 M€ |
| P3 Nuremberg–Stuttgart (A) | 205 km | 2 | 4 912,5 M€ | 4 340–5 485 | 6 140,6 M€ | 108,1 M€ | 11 397,0 M€ |
| Losange de Bohême Z1 | 1 120 km | 5 | 29 730,0 M€ | 26 360–33 100 | 37 162,5 M€ | 654,1 M€ | 68 973,6 M€ |
| Déploiement complet UE (borne supérieure) | 21 810 km | 41 | 570 483,8 M€ | 506 550–634 418 | 713 104,7 M€ | 12 550,6 M€ | 1 323 522,3 M€ |

*Remarque :* le déploiement complet UE additionne tous les tracés pilotes, périmètres de losanges et traverses (indicateur réseau 21 810 km) et constitue donc une **borne supérieure**, et non une longueur unique de tracés nettoyée des doublons. Le losange de Bohême contient des recoupements avec P1/P2/P3. Toutes les valeurs figurent dans `data/cost_model.json` (`source_ids` par position).

## 4. OPEX, TCO (60 years) and sensitivity

- **TSB OPEX:** 2.2 % of gross CAPEX p.a. for maintenance/operation/overhead (`src_14`, `[Model assumption]`) **plus operating electricity**. Annual demand is 1,147.6 GWh (traction 3.3 kWh/km + 15 % auxiliary) at €0.14/kWh = **€160.7m/year** (sensitivity €0.06/kWh: €68.9m/year). Total P1 base OPEX: **€241.5m/year**. PV revenues are private revenues and are not added to NKI as social benefit.
- **TCO 60 years (discounted at 1.8 %, incl. one initial fleet €300m and re-CAPEX years 20/40/30):** TSB base **€13,758.3m** vs. rail (NBS base €5,600m) **€14,799.8m** → discounted difference **+€1,041.4m** (≈ +€1.0bn; undiscounted €20,094.9 vs €20,720.0m = +€625.1m). Symmetric OPEX sensitivity (2.2 % vs 2.2 % p.a.): **+€2,537.0m** undiscounted (+€2,204.7m discounted). Passenger rail benefits are excluded.
- **Capital service:** Long service life (60–80 years) lowers annual capital service; urban cost risks (`src_03`) and the Nuremberg cancellation (`src_02`) limit viability to long-distance corridors.

**Sensitivity (P1 reference, paper calculator):**

| Parameter | Range | Effect (examples) |
|---|---|---|
| TSB construction cost | €18–35m/km | not amortisable at 26 ct/km slot (OPEX > revenue) |
| Modal shift | 20–85 % | NKI NPV −€7,787.0m (20 %) to −€8,782.7m (85 %, capacity cap) |
| CO₂ price | €150–400/t | NKI NPV −€9,974.9m (€150/t) to −€7,987.8m (€400/t) |
| Toll/route price | 15–50 ct/km | not amortisable (OPEX > revenue across 15–50 ct/km) |

## 5. Socio-economic assessment (NKI/BCR)

The paper calculator values P1 over 60 years at a 1.8 % discount rate (`src_17`, `[Model assumption]`):

- **Trips/year:** capacity cap 5,760 trucks/day × 350 days = 2,016,000 trips (requested 10,850; spill 5,090 trucks/day).
- **CO₂ savings:** 0.72 kg CO₂ per truck-km × 150 km × 2,016,000 = **217,728 t CO₂/year**; at €300/t (`src_08`) = €65.3m/year.
- **External costs (excl. CO₂):** €0.12/truck-km (`src_17`, `[Model assumption]`) → €36.3m/year.
- **Annual NKI benefit:** €101.6m; present value over 60 years (factor 36.51): €3,709.4m.
- **Present value of costs:** gross CAPEX €3,675m + OPEX €241.5m × 36.51 = €12,492.0m.
- **NKI NPV (separate from BCR):** **−€8,782.7m** in the base scenario; dimensionless **BCR 0.297**. Without external costs: −€10,107.4m / BCR 0.191. With 25 % risk buffer (€4,593.75m): −€10,439.3m / BCR 0.262. **Honest mode:** 10 % rebound and stage-9 deduction (13.36 %) remain at −€8,782.7m due to the capacity cap; construction 3.5 yrs → −€8,426.4m (BCR 0.294; without external costs −€9,682.1m / 0.189); ramp-up → −€8,296.9m.
- **FRP context:** about 60 % of 2025–2029 total needs are pure maintenance; maintenance needs grow by +69 % (`src_06`).

**Monte Carlo interpretation (M1, N = 10,000, seed 20261225):** base p10/p50/p90 **−€16,541.4 / −€11,381.5 / −€8,190.7m**, median BCR 0.208, P(NKI > 0) = **0.0 %**, distribution locked in 100 %; median CAPEX €36.17m/km. `honest_all_on` P50 **−€11,160.7m** (BCR 0.200; without external costs −€12,223.5m / 0.123), P(NKI > 0) = 0.0 %, distribution locked in 100 %. Viability depends on grants/de-risking, sector coupling, bundling and a staged pilot start (Package 0).

### 5.2 NKI/BCR separation, honest mode and risk buffer (Wave B)

| Metric (P1, base) | Gross reference | Rebound 10 % | Stage-9 deductions 13.36 % | Construction 3.5 yrs | Combined (deduction + construction) |
|---|---:|---:|---:|---:|---:|
| NKI (€m) | −8,782.7 | −8,782.7 | −8,782.7 | −8,426.4 | −8,426.4 |
| BCR (benefit/cost) | 0.297 | 0.297 | 0.297 | 0.294 | 0.294 |

The honest mode is deterministic in `js/economics.js` and covered by `tests/simulation.test.mjs`. Discounted TCO (1.8 %): TSB **€13,758.3m** vs. rail **€14,799.8m** = **+€1,041.4m** (undiscounted +€625.1m); symmetric OPEX sensitivity (2.2 % vs 2.2 % p.a.) = **+€2,537.0m** undiscounted (+€2,204.7m discounted). The risk buffer is uniformly **€4,593.75m**.

## 5.1 Business-financial bankability (W1) & SCE cashflow bridge (W2)

**Strict separation of socio-economic and business-financial views:** the socio-economic view appraises ENPV/NKI and BCR at 1.8 % / 3.0 % with shadow prices; the business-financial view runs the real cashflow waterfall at **4.0 % real** (EC CBA Guide) with taxes, re-CAPEX, debt service, DSCR and funding gap. Capital basis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 units × €0.60m = €300.0m). Financial OPEX = 2.2 % of gross CAPEX **plus electricity €160.665m/year**. `debtAmount = totalCapex × debt_share_pct/100` (default 40 %, 30-year annuity at 4.0 %), `grantAmount = totalCapex × grant_share_pct/100` (default 10 %), `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. Four construction years follow `construction_curve = [0.20, 0.35, 0.30, 0.15]` (t = 0..3); OPEX, revenue, taxes, reserves and debt service start in operating year 1 (t = 4). Re-CAPEX: fleet + control/power electronics (10 % of `grossInfraCapex`) in operating years 20 and 40, stator components (8 %) in year 30; tax 30 % with loss carryforward; decommissioning reserve 0.15 % of `grossInfraCapex` p.a. **DSCR zones:** < 1.00 `breach` (cash trap `distribution_locked = true`, FCFE = 0); 1.00–1.19 `watch_below_covenant`; ≥ 1.20 `bankable`. `fundingGapPct` is bounded 0–100.

| P1 metric (honest unless noted) | Base (no MU) | All-on (PV + HVDC co-financing + fibre) |
|---|---:|---:|
| `totalCapex` (€m) / of which fleet | 3,975.0 / 300.0 | 3,890.0 / 300.0 |
| `debtAmount` (40 % `totalCapex`, €m) | 1,590.0 | 1,556.0 |
| `grantAmount` (10 % `totalCapex`, €m) | 397.5 | 389.0 |
| `equityAndAnchorAmount` (remainder, €m) | 1,987.5 | 1,945.0 |
| Annuity 30 yrs / 4 % (€m/yr) | 91.95 | 89.98 |
| OPEX operating year 1 (€m) | 241.515 | 246.245 |
| EBITDA operating year 1 (€m) | −162.891 | −141.671 |
| Min DSCR (status) | −1.772 (`breach`, locked) | −1.574 (`breach`, locked) |
| FNPV(C) @ 4 % (€m) | −7,627.311 | −7,143.918 |
| FIRR (%) | null (all cashflows negative) | null (all cashflows negative) |
| Funding gap (€m / %) | 7,627.311 / 100.0 % | 7,143.918 / 100.0 % |
| FCFE operating year 1 (€m) | 0 | 0 |

*Note:* Base and All-on share gross/honest DSCR/FNPV values because the capacity cap lies above demand and the financial model always applies the four-year construction curve. All values `[Model assumption]`, reproduced in `tests/simulation.test.mjs`.

### 5.1.1 SCE cashflow bridge (W2) and distribution rules

The SCE layer distributes **real cashflows only** from `cashflowLedger` (`js/economics.js#buildCashflowLedger`). The Wave-2 `cost_ledger` remains a welfare/CAPEX reference; `transport_benefit` (CO₂/external shadow prices) is locked for any payout. Without `cashflowLedger` the function fails deterministically.

| Cashflow line (`cashflowLedger`) | Disposition | Use |
|---|---|---|
| `toll_revenue`, `dark_fiber_revenue`, `transport_opex` | `goods_pot_cash` | Goods pot (real net cashflow, OPEX incl. electricity) |
| `pv_energy_value`, `hvdc_lease_revenue` | `energy_pot_cash` | Energy pot |
| `senior_debt_service`, `reserves_and_decomm` | `senior_waterfall_deduction` | Senior deduction before any payout |
| `transport_benefit` | `excluded_welfare_shadow` | Shadow price – locked for payouts |
| `grid_redispatch_cost`, `grid_eens_cost` | `excluded_system_cost` | Welfare/system cost, not distributed |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Cost synergy, not distributed |
| `tsb_capex` | `financing_reference_only` | Financing/collateral reference only |

**Waterfall:** `G_cash = toll_revenue + dark_fiber_revenue + transport_opex`, `E_cash = pv_energy_value + hvdc_lease_revenue`, `SD = senior_debt_service + reserves_and_decomm`, `DSCR = (G_cash + E_cash − tax) / senior_debt_service`. If `DSCR < 1.0` or `G_cash + E_cash <= SD`, `distribution_locked = true` and all payouts are 0. Two-stage pool (65 % direct / 35 % network pool), tranches (`T0 1.50 / T1 1.25 / T2 1.00`), transfer reset, SCE voting cap and core cap operate unchanged.

**Deterministic evidence (P1 operating-year fixture, bankable):** `G_cash = 126.000`, `E_cash = 29.950`, `SD = 90.000`, DSCR `1.949` (`bankable`), `G_dist = 36.000`, `E_dist = 29.950`, `fcfe_distributable = €65.950m`; network pool `€23.0825m`; P1 total `44.140104` / ALPS `21.809896`. Counter-check honest all-on cashflow: DSCR −1.832 < 1.0 → `distribution_locked = true`, all payouts 0; gross all-on at 106 ct/km (watch zone 1.114): `fcfe = €4.430246m` entirely from the energy pot. Mutating `transport_benefit` changes no payout.

## 5.2 Standalone Package 0 business case (W4, strictly separated from P1)

`data/cost_model.json#baulos0_business_case` is a standalone business case for the Bavarian nucleus (**112.5 km** = 38.0 km 0a north-west + 6.5 km Feucht loop + 68.0 km 0b Regensburg) and does not enter P1 metrics or `computed_results`. Traffic basis as section flows: 3,200 trucks/day × 38 km + 1,300 × 6.5 km + 4,000 × 68 km = 402,050 truck-km/day (8,500 trucks/day is the sum of section flows, not an OD assumption over the full length); converted to 3,573.7778 full-length corridor equivalents/day, 350 days, 60 % shift; pilot construction-logistics range `[-2.0; -0.5]` €m/km (mean −1.25 → €21.25m/km), 3 nodes at €150m, fleet 120 × €0.60m = €72.0m; multi-utility: HVDC co-financing €2.0m/km and lease €0.10m/km/yr, PV 1 MWp/km, dark fibre €40,000/km/yr. Deterministic values (`computed`): gross ENPV **−€6,014.8m** (BCR 0.147), honest (13.36 % + construction) **−€5,915.4m** (BCR 0.126); honest `totalCapex` €2,848.875m (fleet €72.0m), `debtAmount` €1,139.55m, annuity €65.90m/yr, OPEX €110.90m/yr, EBITDA Y1 −€61.168m, min DSCR **−0.928** (`breach`, locked), FNPV(C) @ 4 % **−€4,305.133m**, FIRR null, funding gap €4,305.133m / **100.0 %**; construction-logistics range (€20.5–22.0m/km): honest ENPV −€5,768.8m to −€6,061.9m. The 25 % risk buffer is not included in the base but reported as `risk_buffer_sensitivity` (honest NKI −€7,148.7m, BCR 0.106, FNPV(C) −€5,371.012m); PV revenues remain private revenues outside NKI; a financing surplus from grant + debt > 100 % CAPEX is booked explicitly as `financingSurplusMio`. **Package 0 is not bankable without grants/de-risking** – the refinancing cascade (`docs/03` section 4) is designed for this.

### 5.2a W5 bankability scenarios (DSCR path & T2 readiness)

W5 adds a sensitivity layer on W1–W4. The W1 reference formula remains unchanged (`debtAmount = 40 % × totalCapex`). In the separate mode `financing_mode = "debt_reducing_grant"`, the grant reduces the debt base first (`debtBase = max(0, totalCapex − grantAmount)`) but does not change FNPV/funding gap. **T2 refinancing readiness** requires `minDscr >= 1.20` and `distribution_locked === false`; pension-fund target band is `minDscr >= 1.25`. With negative EBITDA after electricity costs, no grant/uplift in the tested band reaches DSCR ≥ 1.20; break-even grant is at the 100 % boundary (then debt-free), HVDC lease break-even is €249.6515m/yr (P1 All-on) or €162.9256m/yr (Package 0), Take-or-Pay stays > 300 % (unreachable).

| W5 scenario (P1 All-on honest) | Min DSCR | Status | T2 ready | FNPV @ 4 % (€m) | Funding gap (%) |
|---|---:|---|---:|---:|---:|
| Reference (grant 10 %, HVDC lease 0, ToP 0 %) | −1.574 | `breach`, locked | no | −7,143.9 | 100.0 % |
| `grant_share` 10–85 % (`contract_base`) | −1.574 (unchanged) | `breach`, locked | no | −7,143.9 | 100.0 % |
| `debt_reducing_grant` 30 % / 50 % / 70 % | −2.249 / −3.149 / −5.248 | `breach`, locked | no | −7,143.9 | 100.0 % |
| HVDC lease 30 / 60 €m/yr | −1.241 / −0.908 | `breach`, locked | no | −6,540.6 / −5,620.9 | 100.0 % |
| Take-or-Pay uplift 15 % / 20 % | −1.443 / −1.400 | `breach`, locked | no | −6,906.7 / −6,827.7 | 100.0 % |
| Combined: lease 30 + ToP 15 % | −1.110 | `breach`, locked | no | −6,303.4 | 100.0 % |
| Combined: grant 50 % + lease 30 + ToP 15 % | −2.220 | `breach`, locked | no | −6,303.4 | 100.0 % |

**Break-even thresholds for `Min-DSCR >= 1.20`:** P1 All-on: grant 100 % (boundary, debt-free), HVDC lease €249.6515m/yr, Take-or-Pay unreachable (null). P1 base: grant 100 %, HVDC lease €286.3253m/yr, Take-or-Pay null. Package 0: reference min DSCR −0.928; `debt_reducing_grant` 70 % = −3.094 (not ready), 85 % = −6.188; break-even grant 100 %, lease €162.9256m/yr, Take-or-Pay null. **MC (N = 10,000):** `P(DSCR >= 1.2) = 0.0 %` in all W5 scenarios, distribution locked in 100 %; FNPV P50: `w5_grant_reduces_debt` −€9,791.1m, `w5_hvdc_lease_path` −€8,986.6m, `w5_take_or_pay_floor` −€9,469.7m. **Consequence:** Package 0 remains a grant/pilot corridor; T2 refinancing is not reached without grants/de-risking in any model world.

### 5.2b Three-part container tariff for freight forwarders (W6)

`data/cost_model.json#calculator.shipper_tariff` separates **infrastructure slot/toll** (26 ct/km, range 20–35 ct/km), **traction & control** (18 ct/km, range 14–28 ct/km) and **terminal handling** (€35/container, range €25–55). `routePriceCtPerKm = 26` is only the slot. Take-or-pay tiers: `spot` 0 %, `anchor_commit` from 30 % 5 % slot discount, `multi_year_take_or_pay` from 60 % 10 %; rebates run exclusively via goods points.

| Metric | P1 (150 km) | Package 0 (112.5 km) |
|---|---:|---:|
| Slot / traction / handling share (ct/km) | 26.0 / 18.0 / 23.3 | 26.0 / 18.0 / 31.1 |
| All-in spot (ct/container-km) | 67.33 | 75.11 |
| All-in anchor 30 % (−5 % slot) | 66.03 | 73.81 |
| All-in take-or-pay 60 % (−10 % slot) | 64.73 | 72.51 |
| Total spot cost per container (€) | 101.00 | 84.50 |
| Break-even distance vs diesel truck (spot) | 36.5–38.5 km | 36.5–38.5 km |
| Break-even distance vs toll-exempt e-truck until 2031 | 57.2–62.3 km | 57.2–62.3 km |

**E-truck counter-check:** the TSB slot (26 ct/km) is 8.8 ct/km below diesel toll class 1 (34.8), 0.9 ct/km below class 4 (26.9), but 26 ct/km above toll-exempt e-trucks (0 ct/km until 30 June 2031). From 1 July 2031 the post-window rate is deliberately open (`null`, `postWindowTollPending = true`); sensitivities are 26.9 or 34.8 ct/km.

## 5.1a Cooperative distribution and financing layer (short reference)

The former Wave-2 netting table is replaced by the cashflow bridge in section 5.1.1. The financing layer remains indicative: SCE shares/in-kind contributions 35 %, preferred shares/green infrastructure bonds without voting control 40 %, subordinated/capped public anchor shares 15 %, CEF/TEN-T grants 10 %. Legal checkpoints in `docs/03` section 3.1 and `data/cooperative_model.json`; not legal advice.

## 6. Limits and open points

- All CAPEX values are planning assumptions; tenders and site-specific ground/nature assessments may differ.
- The BCR calculator is a transparent screening estimate, not a full BVWP appraisal.
- Rebound, construction time and deductions are shown separately and combined; simulation shows funnel, backpressure and physical edge capacity (5,760 truck equivalents/day) separately.
- EU-DEM 25 m profiles contradict the 10 % gradient assumption of variants B (max. 27.25 / 12.69 / 15.04 %); H2 (45 m / 10 % / 150 km/h) remains `open_research_question`/`unvalidated`.
- EU full build-out is an upper bound, not a fundable programme.
- Urban cost criticism (`src_03`) and the Nuremberg cancellation (`src_02`) support focusing on intermodal long-distance corridors.

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX (HVDC co-financing is a financing transfer, `is_welfare_resource_saving: false`) and since v1.3.1 includes operating electricity (€160.665m/year at €0.14/kWh; sensitivity €0.06–0.14/kWh = €68.9–160.7m/year). `calculator.multi_utility_capex` lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m); `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15 %), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time series is reported as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
