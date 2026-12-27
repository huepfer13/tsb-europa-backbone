# TSB Europa-Backbone – Corridor multi-utility et tracé de contour géologique-topologique

> **Partie architecturale publique :** ce document décrit exclusivement des composants de planification et de technique généraux et publics. Les informations relatives aux personnes, aux employeurs ou aux mandats ainsi que les documents d'entretien confidentiels ne font pas partie de ce dépôt.

## 1. Du tracé de transport à la plateforme multi-utility

Une voie TSB surélevée est plus qu'une simple ligne de fret : le support, les piliers et la tranchée du tracé offrent un espace protégé pour les conduites, l'énergie et la capteurique. Si ces usages partagés sont planifiés dès le départ, le fret, les gestionnaires de réseaux de transport, les opérateurs télécoms et les fournisseurs de services communaux se partagent les coûts de génie civil, d'autorisation et d'acquisition foncière. Le tracé devient ainsi une **plateforme d'infrastructure refinancable**.

Toutes les valeurs clés suivantes sont des **hypothèses de planification [Hypothèse de modèle]** (`src_18`) et sont variables dans le calculateur de coûts du paper. Elles ne constituent ni des offres, ni des engagements, ni des contrats de gestionnaires de réseau, de telcos ou de communes.

### 1.1 Photovoltaïque le long de la voie (synergie 750 V DC)

- **Principe :** le système de voie TSB fonctionne en courant continu 750 V ; le photovoltaïque produit également du courant continu. Des modules bifaciaux sur les flancs latéraux de la voie ou une légère toiture partielle injectent directement dans les sous-stations via des convertisseurs DC/DC locaux et des batteries tampons – sans pertes coûteuses de convertisseurs AC et de transport sur le réseau.
- **Potentiel :** pour environ 5–6 m² de surface de modules par mètre linéaire de double voie, on retient **0,8–1,2 MWp/km** (`src_18`). Pour le corridor pilote P1 de 150 km, cela donne à 1,0 MWp/km et 950 heures de pleine charge environ **142,5 GWh/an** – de quoi produire sur place une part considérable du courant de base du fret 24 h/24 et 7 j/7.
- **Effet secondaire constructif :** la toiture protège la voie de la neige, de la glace et de la chute des feuilles.
- **Conditions préalables :** des charges de vent plus élevées doivent être intégrées dès le départ dans la statique des piliers et des fondations ; le long des autoroutes, un verre antireflet est obligatoire.

### 1.2 Tracés électriques CCHT (525 kV) – le plus grand levier de cofinancement

Le co-acheminement d'une **liaison CCHT (courant continu haute tension) de 525 kV** résout deux goulets d'étranglement en une seule procédure d'autorisation : le transit de marchandises et le transport d'électricité. Les gestionnaires de réseaux de transport **50Hertz, TenneT, Amprion et TransnetBW** peuvent venir comme cofinanceurs.

| Option | Avantage | Point critique |
|---|---|---|
| **Tranchée de tracé commune dans les piliers (préférée)** | Câbles enterrés dans la bande de maintenance et de fondation déjà sécurisée ; évite les problèmes de poids et de joints sur le pont ; économise l'acquisition foncière et les études environnementales | Séparer strictement l'accès des gestionnaires de réseau et la maintenance TSB |
| **Poutre caisson creuse (surélevée)** | Canal à câbles protégé, maintenance/refroidissement/localisation des défauts sans ouverture du sol | Poids élevé des câbles, dilatation thermique à chaque joint de poutre, manchons lourds tous les 1–2 km |

**Compatibilité électromagnétique :** la CCHT produit des champs magnétiques statiques (pas de champ alternatif à 50 Hz) ; l'influence sur la technique de commande du TSB est donc plus facile à maîtriser qu'avec le courant triphasé. Des accès d'exploitation et de maintenance séparés restent obligatoires.

**Hypothèse de modèle :** cofinancement par le gestionnaire de réseau de transport de **2,0 M€/km** (fourchette 1,0–3,0 M€/km, `src_18`) – pour P1 (150 km), cela correspond à **300 M€**, soit environ 8,2 % du CAPEX de base. Le CAPEX net effectif baisse de 3 675 à 3 375 M€ (24,5 → 22,5 M€/km incl. nœuds).

### 1.3 Fibre optique haut débit / Dark Fiber

Pour la commande TSB, la fibre optique est de toute façon présente dans la voie. Des **fourreaux supplémentaires (speedpipes/dark fiber)** dans la poutre caisson creuse n'entraînent que des surcoûts marginaux à la construction, mais créent un **backbone ultra-faible latence, haute disponibilité et protégé contre les pelleteuses** entre les grands espaces économiques. Les opérateurs télécoms et les exploitants de centres de données paient des loyers pour de tels tracés protégés.

**Hypothèse de modèle :** loyer **40 000 €/km/an** (fourchette 25 000–70 000 €/km/an, `src_18`) → pour P1, **6,0 M€/an** de recettes courantes.

### 1.4 Réseaux de chaleur locaux / réseaux d'énergie (ponctuels)

La chaleur à distance classique sur 300 km en rase campagne n'est pas rentable en raison des pertes thermiques, du poids des conduites et de la dilatation thermique. Seuls des **réseaux de chaleur basse température ou d'anergie froide** sur des **tronçons de 5–25 km en zones d'habitat dense et parcs industriels** sont pertinents – par exemple la chaleur résiduelle de l'industrie, des usines d'incinération, des centres de données ou de la géothermie directement vers les villes et les parcs logistiques (p. ex. Nuremberg/Feucht). Des conduites composites légères peuvent être posées dans la tranchée des piliers ou dans la poutre.

**Hypothèse de modèle :** potentiel de valeur de 0,8 M€/km/an sur des tronçons appropriés de 5–25 km (`src_18`). Pour le corridor long P1 de 150 km, ce composant **n'est pas** retenu ; il est examiné site par site dans la planification des nœuds.

### 1.5 Surveillance de l’état structurel (SHM)

Une capteurique intégrée aux piliers (vibration, inclinaison, tassement) sécurise de manière prédictive la **durée de vie supposée de 60–80 ans** : tassements de fondation, glissements de fréquence propres, contraintes thermiques ou écarts d'entrefer sont détectés avant que surviennent des dommages ou des perturbations d'exploitation. Les coûts SHM sont inclus dans l'hypothèse OPEX (`src_18`) ; des concepts de capteurs ou de coopération plus poussés ne font pas partie de ce document public.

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
