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

**Frontière Cargo (H2) :** 10 % de pente, rayon 45 m, 3,3/4,2 kWh/km et 0,27/0,87 €/km sont des valeurs de référence TSB passagers/tramway ; pour TSB Cargo (150 km/h, 180 conteneurs/h, documenté jusqu’à ~50 km), la transposition aux corridors de 150 km est un besoin de validation technique ouvert.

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
- **Valeur actualisée NKI (séparée du BCR) :** **+360,6 M€** en scénario de base ; le **BCR** sans dimension vaut **1,054** (bénéfices/coûts). Avec réserve de risque 25 % (uniforme sur CAPEX de base incl. nœuds = 4 593,75 M€), le NKI devient négatif (−1 296,0 M€, BCR 0,844). **Mode honnête :** rebond 10 % → −338 M€ ; déductions étape 9 incl. rebond (13,36 %) → −573 M€ ; construction 3,5 ans → −62,3 M€ ; combiné → −939 M€.
- **Classement FRP :** l'Autobahn GmbH prévoit pour 2025–2029 près de 60 % de son besoin total pour la maintenance pure ; le besoin de maintenance croît de +69 % par rapport à 2021–2025 (`src_06`). La comparaison avec la route doit donc intégrer les trajectoires de maintenance et d'externalités à long terme, et non seulement les investissements initiaux.

**Interprétation Monte-Carlo (M1, N = 10 000, seed 20261225) :** la valeur ponctuelle +360,6 M€ (BCR 1,054) se situe au bord supérieur de la propre distribution. Base : NKI p10 −3 278, p50 −1 126, p90 +828 M€ ; P(NKI > 0) = 23,4 % ; payback médian 66,6 ans ; CAPEX médian 24,69 M€/km. Avec réserve de 25 % : P(NKI > 0) = 4,3 % ; toutes options multi-utility : 34,7 % (avec réserve 7,4 %). En projet fret isolé, le NKI est négatif dans la majorité des mondes ; la viabilité dépend du couplage sectoriel (panier énergie/CCHT), du groupement et du démarrage pilote par étapes (lot 0). TCO actualisé (1,8 %) : TSB 6 627 vs rail 17 971 M€ = +11,3 Md€ ; sensibilité OPEX symétrique 2,2 % vs 2,2 % p.a. = +7,25 Md€. Les bénéfices voyageurs de la LGV Dresde–Prague ne sont pas inclus.

### 5.2 Séparation NKI/BCR, mode honnête et réserve de risque (Vague B)

| Indicateur (P1, base) | Référence brute | Rebond 10 % | Déductions étape 9 13,36 % | Construction 3,5 ans | Combiné |
|---|---:|---:|---:|---:|---:|
| NKI (M€) | +360,6 | −338,1 | −572,9 | −62,3 | −939,3 |
| BCR (bénéfices/coûts) | 1,054 | 0,949 | 0,913 | 0,991 | 0,858 |

Le mode honnête est implémenté de façon déterministe dans `js/economics.js` et couvert par `tests/simulation.test.mjs`. Le TCO utilise des valeurs actualisées (1,8 %) : TSB **6 627 M€** vs rail **17 971 M€** = **+11,3 Md€** (non actualisé +16,6 Md€). La sensibilité OPEX symétrique (2,2 % vs 2,2 % p.a.) donne **+7,25 Md€**. Les bénéfices voyageurs de la LGV Dresde–Prague ne sont pas valorisés dans ce calculateur fret. La réserve de risque est uniformément **4 593,75 M€**.

## 5.1 Couche coopérative de distribution et de financement sur le cost_ledger de la vague 2

La couche SCE (gouvernance : `docs/03` section 3.1 ; paramètres : `data/cooperative_model.json` ; moteur : `js/cooperative_model.mjs` ; tests : `tests/cooperative_model.test.mjs`) est explicitement une **couche de distribution et de financement** sur les lignes de revenus nets annuels du `cost_ledger` existant de `js/power_core.mjs` — pas une seconde comptabilité de coûts parallèle. Chaque ligne du ledger a exactement une disposition :

| Ligne du ledger (`annual_mio_eur_per_year` ou `pv_mio_eur`) | Disposition | Usage dans la coopérative |
|---|---|---|
| `transport_benefit` | `goods_pot_netting` | Une fois dans le pot marchandises ; avec `transport_opex` forme son revenu net |
| `transport_opex` | `goods_pot_netting` | Unique position de compensation dans le pot marchandises ; pas de second décaissement OPEX |
| `pv_energy_value` | `energy_pot` | Une fois dans le pot énergie ; pas de seconde distribution PV |
| `tsb_capex` | `financing_reference_only` | Référence de financement/garantie uniquement (valeur actuelle) ; hors pots, pools et ristournes |
| `grid_redispatch_cost` | `excluded_system_cost` | Ligne de coût système ; non distribuée et non comptée deux fois en ristourne |
| `grid_eens_cost` | `excluded_system_cost` | Ligne de coût système ; non distribuée |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Déjà prise en compte comme synergie de coûts dans le ledger vague 2 ; aucun versement supplémentaire ni double comptage |

**Calcul (déterministe, sans coûts parallèles) :** `G_net = transport_benefit + transport_opex` ; `E_net = pv_energy_value` ; pour le tronçon `s` : `R_s = goods_ledger_share_s × G_net + energy_ledger_share_s × E_net` (somme des parts par pot = 100 %). Pool à deux étages : `Pool_s = pool_share × max(0, R_s)`, `Direct_net_s = R_s − Pool_s` ; défaut 65 % direct / 35 % pool réseau, garde-fous 60–70 % / 30–40 %. Versement direct : `A_i,s = (P_energy_i,s / Σ_j P_energy_j,s) × E_direct,s + (P_goods_i,s / Σ_j P_goods_j,s) × G_direct,s` ; dividende du pool réseau : `Pool_total × P_total_i / Σ_global P_total`. Points : `P_energy = units × energy_factor(acteur) × early_bonus(mois) × m_tranche(tranche)` et `P_goods = units × goods_factor(acteur) × early_bonus(mois) × m_tranche(tranche)` (facteurs, plages et bonus dans `data/cooperative_model.json`). Maintenance/réserve sont déjà incluses dans l'approche OPEX/ledger existante et ne sont pas déduites une seconde fois.

**Échelle de tranches et garde-fous anti-prise de contrôle financière (sans fuite du pool) :** En plus du facteur d'acteur et du bonus de construction rapide, le multiplicateur de tranche ajusté au risque `m_tranche` s'applique : T0 initiateurs (planification et lot 0 avant début des travaux) `1,50`, T1 entrants précoces (phase de construction) `1,25`, T2 exploitation courante/refinancement `1,00`. Ainsi `P_eff = P_basis × f_actor × m_tranche` ; la distribution reste normalisée sur `Σ P_eff`, de sorte que la conservation à 100 % des pots et du pool est préservée exactement. Règles anti-prise de contrôle (`anti_takeover_rules`, `[hypothèse de modèle]`) : (1) transfer reset — le bonus est personnel (durée de détention minimale T0 10 ans, T1 7 ans) et retombe à `1,00` en cas de revente à des tiers ; (2) plafond de droits de vote SCE — « un membre, une voix » ou droits multiples plafonnés selon l'art. 59 du règlement SCE (max. 5 voix), aucun contrôle T2 sur les statuts, les péages ou l'Open Access ; (3) priorité de cashflow — dans le pot énergie T0/T1 sont servis en priorité, T2 est plafonné à un core cap de 10 % du pot énergie direct du segment et l'excédent est redistribué au prorata à T0/T1 dans le même segment. Les contributions de référence du lot 0 sont affectées T0/T1/T2 selon la phase d'entrée (p. ex. Max Bögl/usine de Sengenthal T0, secteur public T1, banque T2).

**Garde anti-double-comptage et preuve :** Le `guard` vérifie la disposition unique, l'usage unique de chaque ligne, l'exclusion des lignes système/CAPEX/synergie de la distribution, la conservation des pots et du pool, les bornes du pool, la non-négativité des points, l'Open Access, le principe du pilier et la séparation du financement. Les tests de mutation dans `tests/cooperative_model.test.mjs` prouvent : les modifications de `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` et `tsb_capex` ne changent aucun versement ; `pv_energy_value` agit exactement une fois uniquement dans le pot énergie ; `transport_opex` agit exactement une fois dans le pot marchandises ; CAPEX reste une pure référence de financement. L'injection de faute (`ledger_double_count`, `pool_leak`, `open_access_exclusive`) déclenche le garde. Dans le fixture de référence (P1 avec 150 km de PV, 1,8 %) : `G_net = 110,544`, `E_net = 19,950`, total `1environ 3094 M€` ; pool réseau `45,673 M€` ; parts directes P1 `56,430` et traversée alpine `28,391 M€` ; transfert de solidarité P1 `−2,032` / Alpes `+2,032 M€` à somme conservée.

**Couche de financement :** Le CAPEX (`tsb_capex` dans le run de référence −3 675 M€ de valeur actuelle) est uniquement une référence de garantie et de financement, non distribué. Instruments indicatifs (`[Hypothèse de modèle]`) : parts SCE/apports en nature (cible 35 %), actions préférentielles/obligations vertes d'infrastructure sans domination de vote (40 %), parts d'ancrage publiques subordonnées/plafonnées et garanties (15 %), subventions CEF/TEN-T (10 %). Les servitudes, baux emphytéotiques et droits de tracé apportés renforcent les fonds propres et la base de garantie pour BEI/KfW/obligations de projet sans remplacer la liquidité de construction. Les points d'examen juridique et d'aides d'État (règlement SCE, art. 107 TFUE/GBER/DAFI, Open Access CEF/TEN-T, évaluation des apports) figurent dans `docs/03` section 3.1 et `data/cooperative_model.json` ; il s'agit d'un concept structurel, pas d'un conseil juridique.

**Calcul de référence du lot 0 :** Le segment de référence `baulos0_reference` dans `data/cooperative_model.json` répartit le flux de distribution du ledger vague 2 entre `B0_AXIS` (axe nord-ouest 0a Sengenthal–A6/Südwesttangente–Bayernhafen/GVZ, 50 % marchandises / 45 % énergie), `B0_FEUCHT_LOOP` (boucle hors ligne parc d'activités Feucht/A6, 20 % marchandises / 20 % énergie) et `B0B_REGENSBURG` (axe sud-est 0b Sengenthal–A3–bayernhafen Ratisbonne, 30 % marchandises / 35 % énergie). Dans le fixture déterministe (`tests/cooperative_model.test.mjs`), les versements totaux restent exactement à `G_net + E_net = 1environ 3094 M€` (pool réseau `45,673 M€`) ; Max Bögl est représenté comme `industrial_anchor` avec le chemin de référence piste d'essai 860 m/raccordement ferroviaire d'usine, l'axe 0b renforce le double hub Nuremberg + Ratisbonne contre les basses eaux du Danube, et les mutations de `grid_redispatch_cost`, `grid_eens_cost`, `shared_corridor_cost_synergy` et `tsb_capex` ne changent aucun versement du lot 0. Les rôles logistiques couvrent l'approvisionnement en vrac de l'usine depuis les deux ports (Nuremberg/GVZ et Ratisbonne) ainsi que la livraison d'éléments aux chantiers, p. ex. P2 vers Prague. L'Autobahn GmbH des Bundes est représentée comme `highway_partner` (bandes latérales/aires de regroupement, coordination § 9 FStrG) par deux contributions dans le segment de référence du lot 0 ; le corridor reste un corridor de regroupement pré-contraint à risque contentieux réduit (pas exempt d'autorisation). Les paramètres de logistique de construction (`data/cost_model.json#baulos0_logistics`) sont `pilot_only` (0a/0b) et n'affectent pas le CAPEX régulier.

## 6. Limites et points ouverts

- Toutes les valeurs CAPEX sont des hypothèses de planification ; les résultats d'appels d'offres et les examens géotechniques/de protection de la nature propres au site peuvent s'en écarter sensiblement. L'amplitude de 20–35 M€/km dans le calculateur rend ce risque visible.
- Le calculateur BCR est un calcul coûts-bénéfices simplifié et transparent, et non une évaluation BVWP complète (pas d'effets de temps de parcours, d'accessibilité ou induits, pas de prix fictifs pour le travail/le sol).
- L'effet de rebond n'est pas déduit comme perte de bien-être dans le calculateur BCR ; la simulation le montre séparément.
- Le déploiement complet UE doit être lu comme une borne supérieure (somme de tous les segments du réseau) et non comme un programme unique finançable.
- La critique des coûts en milieu urbain (`src_03`) et l'arrêt du projet de Nuremberg (`src_02`) sont délibérément documentés comme contre-positions ; elles renforcent la focalisation sur les corridors intermodaux longue distance plutôt que sur des systèmes urbains isolés.

> **Cadrage M7 : `reliefRules` et `tsbShiftPct` sont des entrées exogènes de report modal (scénario), pas un modèle endogène de demande, de choix d’itinéraire ou d’élasticité ; le modèle teste de manière déterministe routage, groupement, capacité physique des arêtes, goulets et contre-pression.**
