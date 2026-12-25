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

### 1.6 Interaction dans le calculateur de coûts et de BCR

Le calculateur dans `paper.html` propose trois cases à cocher : **recettes PV**, **cofinancement CCHT** et **loyer dark fiber**. Pour le corridor de référence P1 (150 km, 15 500 poids lourds/jour, 70 % de report, prix du tracé 26 ct/km, 300 €/t CO₂), on obtient dans le scénario de base (`src_17`, `src_18`) :

| Scénario | CAPEX net | CAPEX net/km incl. nœuds | Recettes p. a. (péage + multi-utility) | Amortissement | TCO 60 ans | Valeur actualisée BCR 60 ans |
|---|---|---|---|---|---|---|
| Base sans multi-utility | 3 675,0 M€ | 24,5 M€/km | 148,1 M€ | 54,6 ans | 8 526,0 M€ | +360,6 M€ |
| uniquement recettes PV | 3 675,0 M€ | 24,5 M€/km | 168,1 M€ | 42,1 ans | 7 329,0 M€ | +360,6 M€ |
| uniquement cofinancement CCHT | 3 375,0 M€ | 22,5 M€/km | 148,1 M€ | 45,7 ans | 7 830,0 M€ | +901,6 M€ |
| uniquement loyer dark fiber | 3 675,0 M€ | 24,5 M€/km | 154,1 M€ | 50,2 ans | 8 166,0 M€ | +360,6 M€ |
| **les trois options** | **3 375,0 M€** | **22,5 M€/km** | **174,1 M€** | **33,8 ans** | **6 273,0 M€** | **+901,6 M€** |

**Aide à la lecture :** les recettes PV et dark fiber sont des recettes privées et améliorent l'amortissement et le TCO ; elles ne sont pas comptabilisées en plus comme bénéfice sociétal dans le BCR. Le cofinancement CCHT réduit en revanche le CAPEX net à supporter par le secteur public/l'exploitation et améliore ainsi aussi la valeur actualisée du BCR. Avec 25 % de réserve de risque, la rentabilité reste sensible (`computed_results.multi_utility.all_on_with_risk_buffer` dans `data/cost_model.json`).

### 1.7 Réserve de risque uniforme, mode honnête et TCO actualisé (Vague B)

La réserve de risque de 25 % s’applique uniformément au **CAPEX de base total incl. nœuds** : P1 = (150 km × 22,5 M€/km + 2 × 150 M€) × 1,25 = **4 593,75 M€** (net après 300 M€ de cofinancement CCHT : 4 293,75 M€ ; OPEX 94,46 M€/an ; amortissement 53,9 ans ; TCO 60 ans 8 404,5 M€ ; NKI −755,1 M€).

Le calculateur sépare **NKI (M€)** et **BCR (ratio bénéfices/coûts)** et affiche le **mode honnête** à côté de la référence brute (rebond 10 %, déductions étape 9 incl. rebond 13,36 %, construction 3,5 ans, ramp-up optionnel 3 ans). TCO actualisé (1,8 %) : TSB **6 627 M€** vs rail **17 971 M€** = **+11,3 Md€** (non actualisé +16,6 Md€) ; sensibilité OPEX symétrique 2,2 % vs 2,2 % p.a. = **+7,25 Md€**. Les bénéfices voyageurs de la LGV Dresde–Prague ne sont pas inclus (limite de comparaison).

## 2. Tracé de contour géologique-topologique (variante B)

### 2.1 Différence technique avec le rail conventionnel

Les nouvelles lignes ferroviaires conventionnelles imposent, en raison des vitesses élevées et du guidage roue-rail, des **rayons de courbe de 1 500–4 000 m** et des **pentes généralement de 1,25–4 %**. Lorsque le tracé ainsi presque rectiligne rencontre des karsts, des nappes phréatiques, des versants instables, des zones inondables ou des terrains constructibles coûteux, il ne reste souvent que des tunnels à milliards ou de longs détours.

La technologie TSB autorise un **rayon minimal de 45 m** et **jusqu'à 10 % de pente** (`src_01`). La variante B est donc planifiée de manière conséquente comme **tracé de contour géologique-topologique** :

- Elle suit les **courbes de niveau porteuses et les lignes de crête du terrain** et donc des conditions favorables de sol et de fondation.
- Elle **contourne localement** les zones inondables (p. ex. vallée de l'Elbe), les zones karstiques et faillées, les versants instables, les habitations et les surfaces protégées – au lieu de les franchir par des tunnels ou de longs ponts.
- Elle **évite les coûteux ouvrages en tunnel** et réduit drastiquement le risque géologique de coûts par rapport au rail conventionnel.
- Le prix à payer sont des longueurs de courbe plus grandes, une optimisation de tracé plus exigeante et un CAPEX spécifique par km plus élevé (+25 % en moyenne montagne, `src_12`).

### 2.2 Variante B des corridors centraux

Les géométries dans `data/route_variants.json` sont des approximations courbes adaptées à la topographie (les indicateurs de planification `length_km` et le CAPEX restent des valeurs de corridor ; `geometry_length_km` documente la longueur de la ligne cartographique). Chaque variante B comporte les champs `geology_advantage`, `tunnel_avoided_km` et `min_radius_used_m` (`src_19`).

| Corridor | Variante B | Rayon utilisé | Tunnel évité par rapport à C | Avantage géologique |
|---|---|---|---|---|
| P1 Dresde–Prague | Tracé de contour monts Métallifères, 132 km, jusqu'à 9,8 % de pente, CAPEX 4 013 M€ | 45 m | **environ 30 km** (tunnel de base des monts Métallifères) | Courbes de niveau/crêtes rocheuses au lieu d'une nouvelle ligne droite ; zones inondables de la vallée de l'Elbe, zones faillées, versants instables et zones protégées sont contournés localement |
| P2 Nuremberg–Pilsen–Prague | Tracé de contour Haut-Palatinat–Forêt de Bohême, 254 km, jusqu'à 9,9 % de pente, CAPEX 7 594 M€ | 45 m | **35,0 km** | Guidage courbe le long des lignes de terrain et des crêtes rocheuses ; évite les zones faillées de la Forêt de Bohême, les versants instables et les surfaces FFH |
| P3 Nuremberg–Stuttgart | Tracé de contour Frankenhöhe, 184 km, jusqu'à 9,7 % de pente, CAPEX 5 475 M€ | 45 m | 0 km (la référence C est un développement routier/ferroviaire en surface) | Suit les lignes de terrain de la Frankenhöhe, contourne les versants instables et les zones protégées ; aucun tunnel et aucun chantier autoroutier de longue durée |

**Classement au regard de la planification :** la variante A (regroupement le long de l'autoroute) reste la voie la plus simple sur le plan du droit de l'aménagement, mais le paie par des détours et des conflits de regroupement. La variante B est l'optimisation technico-géologique de l'avantage TSB ; elle remplace la droite rigide de la référence ferroviaire C par un tracé courbe qui respecte le sol, l'eau et les biens protégés. Les popups de la carte affichent directement `geology_advantage`, `tunnel_avoided_km` et `min_radius_used_m`.

**Limites :** les contours représentés sont des approximations de planification, et non des projets de tracé appuyés sur des études de sol. Avant une autorisation, il faut une reconnaissance du sol, des expertises hydrogéologiques et géotechniques, une procédure EIE/FFH ainsi qu'une concertation avec les Länder, les communes et les États voisins. Le rayon de 45 m et la pente de 10 % sont des limites techniques supérieures, et non une garantie pour chaque topographie.

## 3. Modèle de données et sources

| Fichier / champ | Contenu | Sources |
|---|---|---|
| `data/route_variants.json` | 9 variantes ; B avec géométrie de contour, `geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`, `geometry_length_km` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | paramètres PV, CCHT, dark fiber, chaleur, SHM et géologie incl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | scénarios (PV, CCHT, fibre, les trois, avec réserve de risque) | `src_17`, `src_18` |
| `paper.html` | sous-chapitre « Corridor d'infrastructure multi-utility » et cases à cocher du calculateur | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | ce document | – |

> **Cadrage M7 : `reliefRules` et `tsbShiftPct` sont des entrées exogènes de report modal (scénario), pas un modèle endogène de demande, de choix d’itinéraire ou d’élasticité ; le modèle teste de manière déterministe routage, groupement, capacité physique des arêtes, goulets et contre-pression.**
