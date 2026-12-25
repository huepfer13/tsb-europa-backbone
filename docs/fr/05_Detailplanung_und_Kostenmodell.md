# TSB Europa-Backbone – Planification détaillée et modèle de coûts

> **Objet :** planification détaillée transparente des trois corridors centraux P1, P2 et P3 avec comparaison de variantes (A : regroupement le long de l'autoroute, B : raccourci hybride par les moyennes montagnes, C : référence conventionnelle) ainsi qu'une estimation CAPEX, OPEX, TCO et ratio avantages-coûts (BCR) traçable sur la base de données publiques de référence (état 2026). Chaque chiffre est rattaché via `data/sources.json` à une source ou expressément marqué **[Hypothèse de modèle]**.

## 1. Base de référence empirique et publique

| Référence | Valeur caractéristique | Source-ID | Signification pour le projet |
|---|---|---|---|
| TSB & TSB Cargo (magnetbahn.de) | exploitation normale 150 km/h, record 181 km/h (Chengdu 2024), pente 10 %, rayon minimal 45 m, 180 conteneurs/h et par sens à cadence de 20 s, 3,3 vs 4,2 kWh/km, maintenance 0,27 vs 0,87 €/km | `src_01` | Faisabilité technique des variantes hybrides B sans tunnel de base ; avantage OPEX |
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
| **B · Traversée directe des monts Métallifères** | 132 km | 9,8 % | 45 m | 0 km | 4 013 M€ (3 540–4 485) | 4,5 ans | nouveau tracé, EIE/protection de la nature, exploite la pente de 10 % |
| **C · Nouvelle ligne ferroviaire avec tunnel de base des monts Métallifères** | 131 km | 2,5 % | 3 000 m | environ 30 km | 6 800 M€ (5 600–8 000) | 12 ans | référence ferroviaire, travaux à partir de 2032, état de planification ouvert |

Les variantes TSB A/B coûtent, y compris deux grands nœuds (base 150 M€/nœud, `src_11`, [Hypothèse de modèle]) et 22,5 M€/km (`src_12`, [Hypothèse de modèle], fourchette 20–25 M€/km), environ 3,7–4,0 Md€ – nettement moins que la référence ferroviaire C (5,6–8,0 Md€), mais avec des profils de risque différents. Avec 25 % de réserve de risque (`src_13`, [Hypothèse de modèle]), P1 A atteint 4 593,75 M€.

### P2 : Nuremberg (Feucht/GVZ) – Pilsen – Prague

| Variante | Longueur | Pente max. | CAPEX base (fourchette) | Durée des travaux | Évaluation |
|---|---|---|---|---|---|
| **A · Regroupement A6/D5** | 282 km | 4,5 % | 6 795 M€ (6 000–7 590) | 5,0 ans | trois nœuds incl. Pilsen, regroupement robuste |
| **B · Raccourci Haut-Palatinat–Forêt de Bohême** | 254 km | 9,9 % | 7 594 M€ (6 710–8 478) | 5,5 ans | ~28 km de moins, mais risque FFH/protection de la nature et +25 % de CAPEX/km |
| **C · Nouvelle ligne/aménagement Nuremberg–Prague (rail)** | 295 km | 2,0 % | 11 000 M€ (9 500–12 500) | 12 ans | coûteux et lent ; état de planification incertain (`src_05`, `src_04`) |

### P3 : Nuremberg – Heilbronn – Stuttgart (Kornwestheim)

| Variante | Longueur | Pente max. | CAPEX base (fourchette) | Durée des travaux | Évaluation |
|---|---|---|---|---|---|
| **A · Regroupement A6/A81** | 205 km | 4,5 % | 4 913 M€ (4 340–5 485) | 4,0 ans | planification la plus simple, synergie avec l'autoroute |
| **B · Tracé direct Frankenhöhe** | 184 km | 9,7 % | 5 475 M€ (4 840–6 110) | 4,5 ans | ~21 km de moins, nouveau tracé dans un paysage sensible |
| **C · Élargissement autoroutier à 6 voies + développement ferroviaire** | 205 km | 4,5 % | 3 000 M€ (2 400–3 600) | 9 ans | moins cher en CAPEX, mais chantiers permanents, rebond et coûts d'entretien élevés |

**Classement au regard de la planification :** **Principe de regroupement des corridors** : la variante A est, pour cette raison, la plus rapide et la moins conflictuelle sur le plan du droit de l'aménagement, mais coûte de la longueur en raison de détours. La variante B utilise la pente de 10 % et le rayon de 45 m propres au TSB pour des tracés directs sans tunnel de base, mais doit pour cela réussir les procédures d'EIE et de protection de la nature dans des moyennes montagnes sensibles. La variante C est la référence conventionnelle et sert de benchmark – et non d'alternative TSB.

## 3. Estimation CAPEX

**Formule :** `CAPEX = Longueur × Coût_construction/km × Facteur_terrain + Nœuds × Coût_nœud`.

- Coûts de construction TSB : 22,5 M€/km en base, fourchette 20–25 M€/km (`src_12`, [Hypothèse de modèle] ; approche constructeur/études, contre-point critique 46–68 M€/km (592,1–888,1 M€ sur ~13 km ; 19 M€/km rejeté) en tissu dense selon `src_03`).
- Facteur de terrain : 1,0 avec regroupement le long de l'autoroute, 1,25 en moyenne montagne (`src_12`, [Hypothèse de modèle]).
- Nœuds : 150 M€ par grand terminal/nœud d'aiguillage entièrement automatisé, fourchette 120–180 M€ (`src_11`, [Hypothèse de modèle]).
- Réserve de risque : 25 % sur le CAPEX de base (`src_13`, [Hypothèse de modèle]).
- Durée de vie de la voie : 60–80 ans, service du capital environ 24 % inférieur à celui des systèmes conventionnels (`src_01`, `src_12`).

| Corridor | Longueur | Nœuds | CAPEX base | Fourchette | incl. réserve de risque 25 % | OPEX p. a. (2,2 %) | TCO 60 ans |
|---|---|---|---|---|---|---|---|
| P1 Dresde–Prague (A) | 150 km | 2 | 3 675,0 M€ | 3 240–4 110 | 4 593,75 M€ | 80,8 M€ | 8 526,0 M€ |
| P2 Nuremberg–Pilsen–Prague (A) | 282 km | 3 | 6 795,0 M€ | 6 000–7 590 | 8 493,8 M€ | 149,5 M€ | 15 764,4 M€ |
| P3 Nuremberg–Stuttgart (A) | 205 km | 2 | 4 912,5 M€ | 4 340–5 485 | 6 140,6 M€ | 108,1 M€ | 11 397,0 M€ |
| Losange de Bohême Z1 | 1 120 km | 5 | 29 730,0 M€ | 26 360–33 100 | 37 162,5 M€ | 654,1 M€ | 68 973,6 M€ |
| Déploiement complet UE (borne supérieure) | 21 810 km | 41 | 570 483,8 M€ | 506 550–634 418 | 713 104,7 M€ | 12 550,6 M€ | 1 323 522,3 M€ |

*Remarque :* le déploiement complet UE additionne tous les tracés pilotes, périmètres de losanges et traverses (indicateur réseau 21 810 km) et constitue donc une **borne supérieure**, et non une longueur unique de tracés nettoyée des doublons. Le losange de Bohême contient des recoupements avec P1/P2/P3. Toutes les valeurs figurent dans `data/cost_model.json` (`source_ids` par position).

## 4. OPEX, TCO (60 ans) et sensibilité

- **OPEX TSB :** 2,2 % du CAPEX p. a. (maintenance 0,8 %, énergie/exploitation 0,9 %, assurance/frais généraux 0,5 % ; `src_14`, [Hypothèse de modèle]). En raison du fonctionnement sans contact, de l'automatisation et de la longue durée de vie, les charges courantes sont nettement inférieures aux références routières/ferroviaires (référence 4,5 % p. a., [Hypothèse de modèle]).
- **TCO 60 ans (actualisé à 1,8 %) :** `CAPEX + OPEX × facteur VA 36,51` ; P1 A : 3 675 + 80,85 × 36,51 = **6 627 M€** vs rail 6 800 + 306 × 36,51 = **17 971 M€** → avantage TCO actualisé **+11,3 Md€** (non actualisé 8 526 vs 25 160 M€ = +16,6 Md€). Sensibilité OPEX symétrique (2,2 % vs 2,2 % p.a., 60 ans) : **+7,25 Md€** (actualisé +5,63 Md€).
- **Service du capital :** la longue durée de vie (60–80 ans) réduit le service annuel du capital ; l'estimation de coûts berlinoise (`src_03`) et l'échec nurembourgeois (`src_02`) montrent toutefois que ces avantages ne peuvent être réalisés qu'avec un choix de tracé approprié (corridors longue distance plutôt que lignes urbaines isolées) et une maîtrise des coûts solide.

**Sensibilité (référence P1, calculateur du paper) :**

| Variable | Fourchette | Effet (exemples) |
|---|---|---|
| Coûts de construction TSB | 18–35 M€/km | amortissement 36,5 ans (18 €/km) à 213,4 ans (35 €/km) pour un prix de tracé de 26 ct/km |
| Taux de report | 20–85 % | valeur actualisée du BCR −4 630 M€ (20 %) à +1 858 M€ (85 %) |
| Prix du CO₂ | 150–400 €/t | valeur actualisée du BCR −1 885 M€ (150 €/t) à +1 858 M€ (400 €/t) |
| Péage/prix du tracé | 15–50 ct/km | amortissement 800 ans (15 ct/km) à 18 ans (50 ct/km) |

## 5. Évaluation socio-économique : Ratio avantages-coûts (BCR)

**Ratio avantages-coûts (BCR).** Le calculateur du paper évalue le corridor de référence P1 sur 60 ans avec un taux d'actualisation de 1,8 % (`src_17`, [Hypothèse de modèle]) :

- **Trajets/an :** 15 500 poids lourds/jour × 350 jours × 70 % de report = 3 797 500 trajets.
- **Économies de CO₂ :** 0,72 kg CO₂ par poids lourd-km × 150 km × 3 797 500 = **410 130 t CO₂/an** ; à 300 €/t (`src_08`), cela correspond à 123,0 M€/an.
- **Coûts externes (hors CO₂) :** 0,12 €/poids lourd-km pour les coûts d'accident, de congestion, de bruit et d'usure (`src_17`, [Hypothèse de modèle]) → 68,4 M€/an.
- **Bénéfice annuel du BCR :** 191,4 M€ ; valeur actualisée sur 60 ans (facteur 36,51) : 6 986 M€.
- **Valeur actualisée des coûts :** CAPEX 3 675 + OPEX 80,85 × 36,51 = 6 626 M€.
- **Valeur actualisée NKI (séparée du BCR) :** **+360,6 M€** en scénario de base ; le **BCR** sans dimension vaut **1,054** (bénéfices/coûts). Avec réserve de risque 25 % (uniforme sur CAPEX de base incl. nœuds = 4 593,75 M€), le NKI devient négatif (−1 296,0 M€, BCR 0,844). **Mode honnête :** rebond 10 % → −338 M€ ; déductions étape 9 incl. rebond (13,36 %) → −573 M€ ; construction 3,5 ans → +240,4 M€ ; combiné → −644,4 M€.
- **Classement FRP :** l'Autobahn GmbH prévoit pour 2025–2029 près de 60 % de son besoin total pour la maintenance pure ; le besoin de maintenance croît de +69 % par rapport à 2021–2025 (`src_06`). La comparaison avec la route doit donc intégrer les trajectoires de maintenance et d'externalités à long terme, et non seulement les investissements initiaux.

**Interprétation Monte-Carlo (M1, N = 10 000, seed 20261225) :** la valeur ponctuelle +360,6 M€ (BCR 1,054) se situe au bord supérieur de la propre distribution. Base : NKI p10 −3 278, p50 −1 126, p90 +828 M€ ; P(NKI > 0) = 23,4 % ; payback médian 66,6 ans ; CAPEX médian 24,69 M€/km. Avec réserve de 25 % : P(NKI > 0) = 4,3 % ; toutes options multi-utility : 34,7 % (avec réserve 7,4 %). En projet fret isolé, le NKI est négatif dans la majorité des mondes ; la viabilité dépend du couplage sectoriel (panier énergie/CCHT), du groupement et du démarrage pilote par étapes (lot 0). TCO actualisé (1,8 %) : TSB 6 627 vs rail 17 971 M€ = +11,3 Md€ ; sensibilité OPEX symétrique 2,2 % vs 2,2 % p.a. = +7,25 Md€. Les bénéfices voyageurs de la LGV Dresde–Prague ne sont pas inclus.

### 5.2 Séparation NKI/BCR, mode honnête et réserve de risque (Vague B)

| Indicateur (P1, base) | Référence brute | Rebond 10 % | Déductions étape 9 13,36 % | Construction 3,5 ans | Combiné |
|---|---:|---:|---:|---:|---:|
| NKI (M€) | +360,6 | −338,1 | −572,9 | +240,4 | −644,4 |
| BCR (bénéfices/coûts) | 1,054 | 0,949 | 0,914 | 1,038 | 0,899 |

Le mode honnête est implémenté de façon déterministe dans `js/economics.js` et couvert par `tests/simulation.test.mjs`. Le TCO utilise des valeurs actualisées (1,8 %) : TSB **6 627 M€** vs rail **17 971 M€** = **+11,3 Md€** (non actualisé +16,6 Md€). La sensibilité OPEX symétrique (2,2 % vs 2,2 % p.a.) donne **+7,25 Md€**. Les bénéfices voyageurs de la LGV Dresde–Prague ne sont pas valorisés dans ce calculateur fret. La réserve de risque est uniformément **4 593,75 M€**.

## 5.1 Bancabilité financière (W1) & pont de flux SCE (W2)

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

## 5.2 Business case propre au lot 0 (W4, strictement séparé de P1)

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

## 5.1a Couche coopérative de distribution et de financement (référence courte)

The former Wave-2 netting table (`goods_pot_netting`/`energy_pot`) is replaced by the cashflow bridge in section 5.1.1. The financing layer (`financing_layer.instruments`) remains indicative: SCE shares/in-kind contributions 35 %, preferred shares/green infrastructure bonds without voting control 40 %, subordinated/capped public anchor shares 15 %, CEF/TEN-T grants 10 %; CAPEX remains a pure collateral and financing reference. Legal and state-aid checkpoints (SCE Regulation, Art. 107 TFEU/GBER/DAFI, CEF/TEN-T open access, valuation of in-kind contributions) are documented in `docs/03` section 3.1 and `data/cooperative_model.json`; this is a structural concept, not legal advice.

## 6. Limites et points ouverts

- Toutes les valeurs CAPEX sont des hypothèses de planification ; les résultats d'appels d'offres et les examens géotechniques/de protection de la nature propres au site peuvent s'en écarter sensiblement. L'amplitude de 20–35 M€/km dans le calculateur rend ce risque visible.
- Le calculateur BCR est un calcul coûts-bénéfices simplifié et transparent, et non une évaluation BVWP complète (pas d'effets de temps de parcours, d'accessibilité ou induits, pas de prix fictifs pour le travail/le sol).
- L'effet de rebond n'est pas déduit comme perte de bien-être dans le calculateur BCR ; la simulation le montre séparément.
- Le déploiement complet UE doit être lu comme une borne supérieure (somme de tous les segments du réseau) et non comme un programme unique finançable.
- La critique des coûts en milieu urbain (`src_03`) et l'arrêt du projet de Nuremberg (`src_02`) sont délibérément documentés comme contre-positions ; elles renforcent la focalisation sur les corridors intermodaux longue distance plutôt que sur des systèmes urbains isolés.

> **Cadrage M7 : `reliefRules` et `tsbShiftPct` sont des entrées exogènes de report modal (scénario), pas un modèle endogène de demande, de choix d’itinéraire ou d’élasticité ; le modèle teste de manière déterministe routage, groupement, capacité physique des arêtes, goulets et contre-pression.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
