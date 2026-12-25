# TSB Europa-Backbone – Topologie du réseau et paliers de déploiement

> **En bref :** 41 sites réels de transbordement de marchandises, 18 autoroutes de transit, 10 macro-losanges non remplis, 11 tracés pilotes, 8 traverses/raccordements et 10 paliers de déploiement de 2026 à 2055 – complétés par le rail TEN-T, 10 voies navigables/canaux intérieurs et 3 autoroutes maritimes short sea comme patrimoine tabou.

## 1. La topologie en une phrase

Le TSB Europa-Backbone est une **chaîne / maillage à l'échelle européenne** : dix macro-losanges fermés (Z1–Z10) forment les mailles, les tracés pilotes (P1–P10, incl. P4a/P4b) et les traverses ferment les mailles et les densifient. Chaque losange est construit de telle sorte qu'en cas de défaillance d'une arête, un contournement par les autres arêtes reste possible (**Redondance N-1**). Sur la carte, les losanges sont **non remplis** (`fillOpacity: 0`) et clairement différenciables par leur couleur ; ils marquent des corridors, pas des surfaces.

## 2. Architecture nord : pas d'anneau Fehmarn

Le tunnel de Fehmarnbelt reste **strictement dédié au rail TEN-T** et n'est pas traversé par un anneau TSB au-dessus du Belt. Il n'y a donc aucune concurrence avec le rail ni avec les liaisons maritimes de la mer Baltique. L'architecture nord du TSB repose en revanche sur trois éléments :

- **Raccordement TSB Lübeck-Travemünde (Skandinavienkai) – Hambourg CTA** (traverse B1, 75 km, palier 5) : raccordement court et performant entre Skandinavienkai et Hambourg.
- **P7 : Lübeck-Travemünde – GVZ Berlin Süd (Großbeeren) – Poznań – Warszawa-Praga** (780 km, palier 5) : axe continu de la mer Baltique via Berlin et Poznań jusqu'à Varsovie.
- **P6 : Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga** (340 km, palier 5) : pont portuaire direct de la Baltique entre le port en eaux profondes de Gdańsk et l'arrière-pays polonais.

Le tracé P7 croise à hauteur de Poznań l'axe est-ouest (env. 52,40° N, 16,92° E) et suit ainsi géographiquement l'axe Berlin–Poznań–Varsovie, sans inventer un site de transbordement supplémentaire à cet endroit.

## 3. Macro-losanges (chaîne / maillage, non remplis)

| ID | Macro-losange | Palier | Périmètre | Nœuds / tracé | Fonction |
|---|---|---|---|---|---|
| Z1 | Losange de Bohême | 3 | 1 120 km | Nuremberg/Feucht – Dresde – Prague – Vienne – Linz – Nuremberg/Feucht | Cellule centrale de l'Europe centrale ; fermeture annulaire N-1 autour des monts Métallifères (Erzgebirge) |
| Z3 | Port–intérieur | 4 | 1 450 km | Duisbourg Logport – Lehrte – Dresde – Francfort Ost – Duisbourg Logport | Relie les ports de la mer du Nord et du Rhin à l'arrière-pays et aux axes de l'Est |
| Z10 | Danube–Adriatique | 4 | 1 240 km | Vienne – Budapest – Trieste – Linz – Vienne | Accès à l'Adriatique et corridor du Danube ; alternative en cas de basses eaux |
| Z4 | Losange Nord-Est (Berlin) | 6 | 1 320 km | GVZ Berlin Süd – Varsovie – Prague – Dresde – GVZ Berlin Süd | Raccorde le Nord-Est à la chaîne / au maillage |
| Z9 | Losange Pologne | 6 | 1 180 km | Varsovie – Sławków – Brno – Prague – Łódź – Varsovie | Ouvre la Pologne et le nœud à voie large/KV le plus à l'est, Sławków |
| Z2 | Rhin–Rhône | 7 | 1 380 km | Nuremberg/Feucht – Francfort Ost – Bâle – Lyon – Stuttgart – Nuremberg/Feucht | Axe Rhin–Rhône avec raccordement suisse |
| Z5 | Alpes occidentales | 7 | 980 km | Bâle – Lyon – Turin – Milan – Bâle | Fermeture annulaire des Alpes occidentales (Lyon–Turin) avec raccordement à l'Italie |
| Z6 | France | 8 | 2 150 km | Paris – Lyon – Marseille-Fos – Bordeaux – Paris | Losange national français avec accès à l'Atlantique et à la Méditerranée |
| Z7 | Ibérie | 8 | 1 650 km | Barcelone – Madrid – Algeciras – Valence – Barcelone | Péninsule ibérique incl. pont d'écartement des Pyrénées (P5) |
| Z8 | Italie | 8 | 1 680 km | Milan – Vérone – Trieste – Naples – Gênes – Milan | Losange italien avec côtes adriatique, tyrrhénienne et ligure |

**Pourquoi non remplis ?** Les losanges sont des corridors annulaires. Un remplissage surfacique masquerait les autoroutes, les voies navigables et les rails TEN-T et suggérerait à tort des revendications de surfaces. Le contour (avec `fillOpacity: 0`) et une étiquette de cellule centrée rendent la cellule identifiable sans ambiguïté.

## 4. Tracés pilotes P1–P10

La numérotation suit le concept de référence : P4 est divisé en **P4a** et **P4b**, ce qui donne 11 segments de ligne.

| ID | Palier | Longueur | Tracé | Objectif |
|---|---|---|---|---|
| P1 | 1 | 150 km | Dresde-Friedrichstadt – Praha-Uhříněves | Premier pont portuaire des monts Métallifères ; soulage l'A17/D8 |
| P4a | 1 | 150 km | Hambourg CTA – MegaHub Lehrte | Pont portuaire de la mer du Nord vers l'arrière-pays |
| P4b | 1 | 205 km | Rotterdam Maasvlakte II – Duisbourg Logport | Embouchure du Rhin–Ruhr ; soulage l'A3/A12 |
| P2 | 2 | 280 km | GVZ Nürnberg/Feucht – Pilsen-Nýřany – Praha-Uhříněves | Raccordement du super-nœud à la Bohême |
| P3 | 2 | 200 km | GVZ Nürnberg/Feucht – DUSS Kornwestheim (Stuttgart) | Liaison est-ouest de l'Allemagne du Sud |
| P9 | 4 | 245 km | WienCont – BILK Budapest | Raccordement Danube–Adriatique |
| P6 | 5 | 340 km | Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga | Pont portuaire direct Baltique Gdańsk–Varsovie |
| P7 | 5 | 780 km | Skandinavienkai (Lübeck) – GVZ Berlin Süd – Poznań – Warszawa-Praga | Axe nord sans anneau Fehmarn |
| P8 | 7 | 290 km | Quadrante Europa (Vérone) – Milano Melzo – SITO Orbassano (Turin) | Densification de l'Italie du Nord |
| P10 | 7 | 310 km | Lyon Vénissieux – SITO Orbassano (Alpes occidentales) | Pont direct Lyon–Turin |
| P5 | 8 | 420 km | Barcelone BEST – Marseille-Fos 2XL (Pyrénées) | Pont d'écartement des Pyrénées (voie standard en exploitation TSB) |

## 4.1 Lot de construction 0 – noyau bavarois : Nuremberg ↔ boucle Feucht ↔ Sengenthal ↔ Ratisbonne (extension bidirectionnelle)

Le lot 0 est un pré-étage de logistique de construction **avant l'étape 1** et ne modifie ni les 10 étapes, ni les 41 terminaux, ni les 11 tracés pilotes existants. Il rend l'Europe Backbone physiquement démarrable et sert de segment de référence réel pour le système de points SCE (`docs/03` section 3.1, `docs/05` section 5.1, `data/cooperative_model.json#baulos0_reference`). Toutes les longueurs, coordonnées et paramètres sont **[Hypothèse de modèle]** ; le tracé physique et les autorisations restent ouverts.

**Lot 0a (noyau pilote, ~38 km d'axe + ~6,5 km de boucle) :**
- **Départ à l'usine de préfabrication Max Bögl Sengenthal :** production en série de poutres et piliers, **piste d'essai TSB de 860 m (depuis 2012)** et **raccordement ferroviaire d'usine depuis Neumarkt (Haut-Palatinat, depuis 1992)**. Les matières premières (granulats, ciment, acier de précontrainte, tambours de câble 525 kV) arrivent par train ; piliers et poutres rejoignent le front de montage par **construction en avant-tête** le long de la piste prolongée ou via une navette de chantier — pas d'avalanche de camions lourds.
- **Axe principal / bypass transit :** usine Sengenthal – A6/Südwesttangente – **bayernhafen Nuremberg / GVZ & Feucht** ; le transit reste à vitesse nominale.
- **Boucle hors ligne parc d'activités Feucht / A6 :** aiguillage vers une boucle fermée à sens unique, desserte automatique des stations des parties prenantes (gare conteneurs/GVZ, hub de distribution du parc, transfert A6/A73), aiguillage d'entrée avec rampe d'accélération et **slot merging** numérique vers le flux de transit. Si une station est pleine, l'unité fait un tour supplémentaire ou utilise une voie tampon ; le corridor principal n'est jamais bloqué.
- **Bénéfice immédiat :** le trafic pendulaire conteneurs port ↔ gare conteneurs ↔ hubs du parc soulage la Südwesttangente, l'A6 et l'A73 ; bayernhafen Nuremberg devient une **Extended Gate Rotterdam** (hub intérieur automatisé).
- **Extension bidirectionnelle depuis le hub de construction central de Sengenthal :** la construction en avant-tête progresse vers le nord-ouest (0a : Sengenthal → boucle Feucht → Bayernhafen Nuremberg/GVZ, ~38 km d'axe + ~6,5 km de boucle) et vers le sud-est (0b : Sengenthal → axe A3 → **bayernhafen Ratisbonne**, ~65–70 km, cible fixe). 0b contourne indépendamment de la météo le **haut Danube et les écluses Main-Danube** sensibles aux basses eaux et couple Nuremberg + Ratisbonne en un **double hub** bavarois hautement redondant ; pas un remplacement de la voie d'eau, mais un pont terrestre résilient.
- **Matériaux en vrac des deux ports et livraison d'éléments aux chantiers :** Via l'axe 0a/0b et le raccordement ferroviaire d'usine, **les deux ports bavarois (Nuremberg/GVZ et Ratisbonne)** approvisionnent l'usine de Sengenthal en matériaux en vrac et matières premières (granulats, ciment, acier de précontrainte, tambours de câble 525 kV) ; inversement, l'usine livre poutres et piliers de série aux chantiers du Backbone — p. ex. pour la **liaison vers Prague (P2 : GVZ Nuremberg/Feucht – Pilsen – Praha)**.

**Cadre juridique et de planification – corridor de regroupement pré-contraint à risque contentieux réduit (pas un corridor exempt d'autorisation) :** Le tracé le long de l'**A3** (vers Ratisbonne) et de l'**A6 / A73 / Südwesttangente** (vers Feucht/Nuremberg) exploite le **principe de regroupement (Bündelungsgebot)** et des espaces déjà impactés ; la nouvelle fragmentation du paysage diminue et l'EIE est facilitée mais reste obligatoire. Quatre obstacles concrets sont ancrés dans le modèle :
- **Zone d'interdiction de construction (§ 9 FStrG) :** interdiction de 40 m / restriction de 100 m depuis le bord de chaussée ; accord obligatoire de l'**Autobahn GmbH des Bundes** (protection contre les chocs des piliers, accès de maintenance, préservation d'élargissements futurs des voies).
- **Droit de planification sectorielle dédié :** La lévitation magnétique ne relève ni du droit routier ni du droit ferroviaire classique, mais de l'**Allgemeines Magnetschwebebahngesetz (AMbG)** et d'une procédure d'approbation de plan dédiée avec EIE – même directement le long d'une autoroute.
- **Statut d'autorisation (nov. 2025) :** L'autorisation générale d'exploitation de lignes publiques de sustentation magnétique au titre du § 5 AMbG a été délivrée (EBA, 19.11.2025, TSB Betrieb GmbH) – **pas une autorisation de tracé en blanc**. L'approbation du tracé (y compris EIA, § 9 FStrG, aiguillages/nœuds) et le transfert des paramètres TSB Cargo (charges, service continu, aiguillages/manutention, interfaces) aux longs corridors restent dans le parcours d'autorisation et d'examen.
- **Paramètres cargo et gouvernance :** L'autorisation générale AMbG est un bon point de départ ; en exploitation fret surélevée, la surélévation réduit les conflits avec la circulation routière mais ne remplace ni l'approbation du tracé ni la preuve des paramètres lourds/cargo (charges linéiques et ponctuelles de la voie/des appuis, y compris centre de gravité de la charge utile et majorations dynamiques à 150 km/h, réserves d'entrefer et de force magnétique pour conteneurs lourds, cas de charge aiguillages/nœuds/énergie de freinage, vent, conséquences d'incident) en service continu. L'extension de type et cargo relève de l'intérêt du fabricant, mais ne doit pas être mélangée à la gouvernance coopérative au regard des marchés publics et des aides d'État.
- **Zones protégées le long du corridor :** **Nuremberg Reichswald** (statut bannwald/zone protégée) entre Sengenthal, Feucht et bayernhafen Nuremberg, ainsi que des sections sensibles de vallées et forêts sur l'axe A3 vers Ratisbonne ; l'examen des zones protégées, du bannwald et des compensations reste obligatoire.
- **Nœuds plutôt que ligne libre :** La ligne libre le long de l'autoroute est relativement plus simple ; le véritable travail d'autorisation se concentre sur les échangeurs (**AK Nuremberg-Sud / AK Altdorf**), la **boucle du parc d'activités Feucht** et les accès aux **ports bavarois**.
L'**Autobahn GmbH des Bundes** est ancrée comme partenaire d'infrastructure pour bandes latérales/aires de regroupement et coordination § 9 FStrG contre des parts backbone plafonnées dans la matrice d'acteurs SCE (`docs/03` section 3.1, `data/cooperative_model.json`).

**Séparation des coûts (pilote vs réseau régulier) :** raccordement ferroviaire d'usine, piste d'essai de 860 m et construction en avant-tête sont exclusivement de la logistique du lot 0 (`data/cost_model.json#baulos0_logistics`, `pilot_only: true`, `regular_network_capex_untouched: true`). Les coûts réguliers par km (22,5 M€/km par défaut) et le chiffrage Europe Backbone restent inchangés ; aucune généralisation des avantages pilotes à P1/P2/P3, aux losanges ou au déploiement complet UE.

**Ancrage dans les données :** topologie dans `data/tsb_network.json#baulos0` et `data/route_variants.json#baulos0_route` ; indicateurs d'ancrage sud sur le terminal existant `NUE` dans `data/terminals.json` (le nombre de terminaux reste 41) ainsi que l'ancre 0b fixe `REGENSBURG_HAFEN` dans `data/tsb_network.json#baulos0.anchors` (hors liste des 41 terminaux) ; paramètres logistiques dans `data/cost_model.json#baulos0_logistics` ; segment de référence SCE dans `data/cooperative_model.json#baulos0_reference` ; vérification déterministe dans `tests/cooperative_model.test.mjs`.

## 5. Traverses et raccordements

| ID | Palier | Longueur | Tracé | Remarque |
|---|---|---|---|---|
| B1 | 5 | 75 km | Lübeck-Travemünde (Skandinavienkai) – Hambourg CTA | Raccordement TSB **au lieu** de l'anneau Fehmarn |
| B2 | 4 | 195 km | Anvers Deurganckdok – Duisbourg Logport | Antenne vers le losange Port–intérieur |
| B3 | 9 | 1 380 km | Budapest – Belgrade – Sofia – Pirée PCT | Axe Balkans–Égée |
| B4 | 9 | 1 120 km | Budapest – Constanța CSCT – Sofia-Ouest | Fermeture annulaire mer Noire |
| B5 | 9 | 430 km | Praha-Uhříněves – Brno Heršpice – Sławków | Traverse Bohême–Moravie–Pologne |
| B6 | 9 | 350 km | Francfort Ost – MegaHub Lehrte | Densification Rhin-Main–Basse-Saxe |
| B7 | 9 | 170 km | GVZ Nürnberg/Feucht – München-Riem | Accès au Brenner et densification sud |
| B8 | 9 | 570 km | Gennevilliers (Paris) – Francfort Ost | Liaison France–Europe centrale |

## 6. Infrastructures existantes comme couche taboue

Les réseaux existants sont gérés comme une **couche taboue** : le TSB-Backbone n'établit aucune concurrence, mais soulage, relie et assure la résilience.

### 6.1 Rail TEN-T (7 corridors)

1. **Rhin-Alpes / NEAT (Gotthard) :** Rotterdam – Duisbourg – Bâle – Milan – Gênes.
2. **Scandinavie–Méditerranée (Brenner) :** Hambourg – Hanovre – Munich – Vérone.
3. **Rail du tunnel de Fehmarnbelt (existant / tabou) :** Hambourg – Lübeck – Fehmarnbelt – Copenhague – Malmö. **Aucun anneau TSB au-dessus du Belt.**
4. **Rail Baltique–Adriatique :** Gdańsk – Sławków – Vienne – Trieste.
5. **Rail mer du Nord–Baltique :** Rotterdam – Hanovre – Berlin – Varsovie.
6. **Corridor Méditerranée (rail) :** Algeciras – Valence – Barcelone – Lyon – Milan – Budapest.
7. **Rail Orient / Est-Méditerranée :** Vienne – Budapest – Belgrade – Pirée.

### 6.2 Voies navigables intérieures et canaux (10)

| N° | Voie navigable | Type | Remarque |
|---|---|---|---|
| W1 | Rhin | Fleuve | Voie navigable intérieure la plus importante ; limites de capacité en basses eaux |
| W2 | Danube (jusqu'à Constanța) | Fleuve | **Risque de basses eaux :** niveaux variant selon les saisons ; TSB comme pont terrestre toute l'année |
| W3 | Main & canal Main-Danube | Canal | Liaison Rhin–Danube ; raccordement Nuremberg/Feucht |
| W4 | Elbe | Fleuve | Raccordement Hambourg–Dresde–Prague ; phases de basses eaux possibles |
| W5 | Canal du Mittelland / DEK | Canal | Axe est-ouest avec raccordement au canal Elbe-Havel et à Berlin |
| W6 | Moselle | Fleuve | Raccordement au Rhin pour la Lorraine et le Luxembourg |
| W7 | Rhône & Saône | Fleuve | Axe du Sud de la France jusqu'à Marseille-Fos |
| W8 | Seine | Fleuve | Paris/Gennevilliers comme plateforme portuaire intérieure |
| W9 | Pô | Fleuve | Voie navigable du Nord de l'Italie vers l'Adriatique |
| W10 | Oder & canal de Gliwice | Fleuve/canal | Voie navigable vers la Silésie ; complète le losange Pologne |

### 6.3 Short Sea Shipping (3 autoroutes maritimes)

- **Mer du Nord–Manche–Gibraltar–Méditerranée :** Rotterdam – Atlantique – Algeciras – Valence – Barcelone – Marseille – Gênes.
- **Baltique (Lübeck–Gdańsk–Scandinavie) :** Skandinavienkai – Copenhague – Gdańsk.
- **Adriatique–Égée (Trieste–Pirée) :** Trieste – Adriatique – Pirée.

## 7. Les 10 paliers de déploiement 2026–2055

Les paliers 0 à 9 de la chronologie sont les dix paliers de déploiement. Les valeurs KPI proviennent du modèle cartographique (arrondies ; taux de charge autoroutier moyen = moyenne arithmétique sur 18 corridors).

| Palier | Période | Priorité | Nouveau dans ce palier | Terminaux | TSB-km | Poids lourds/jour économisés | Taux de charge moyen sans → avec TSB |
|---|---|---|---|---|---|---|---|
| 0 | 2026 | État actuel sans TSB | – | 0 / 41 | 0 | 0 | 116 % → 116 % |
| 1 | 2028–2030 | Premiers pilotes | P1, P4a, P4b | 6 / 41 | 505 | 38 468 | 119 % → 107 % |
| 2 | 2030–2033 | Super-nœud Nürnberg/Feucht | P2, P3 | 9 / 41 | 985 | 61 947 | 121 % → 103 % |
| 3 | 2033–2036 | Losange de Bohême | Z1 | 13 / 41 | 2 105 | 97 064 | 125 % → 96 % |
| 4 | 2036–2039 | Port–intérieur & Danube–Adriatique | Z3, Z10, P9, B2 | 17 / 41 | 5 235 | 139 462 | 129 % → 87 % |
| 5 | 2039–2042 | Raccordements nord & pont portuaire Baltique | P6, P7, B1 | 22 / 41 | 6 430 | 168 301 | 134 % → 83 % |
| 6 | 2042–2045 | Losange Nord-Est et Pologne | Z4, Z9 | 24 / 41 | 8 930 | 193 312 | 138 % → 80 % |
| 7 | 2045–2048 | Rhin–Rhône & Alpes occidentales | Z2, Z5, P8, P10 | 30 / 41 | 11 890 | 243 049 | 144 % → 70 % |
| 8 | 2048–2052 | France, Ibérie & Italie | Z6, Z7, Z8, P5 | 37 / 41 | 17 790 | 293 338 | 150 % → 61 % |
| 9 | 2052–2055 | Achèvement complet de la chaîne / du maillage | B3–B8 (Balkans–Égée, mer Noire, traverses) | 41 / 41 | 21 810 | 90 202 (TSB: 103 680 / 515 887; spill 222 385) | 171 % → 140 % |

*Remarque étape 9 :* valeur simulée avec atténuation live et capacité physique des arêtes (5 760 équiv. PL/jour par double voie) : volume desservi par TSB **103 680 poids lourds/jour** sur 515 887 au total ; économisés **90 202 poids lourds/jour (−17,5 %)**, charge moyenne 171 % → 140 %, 18 arêtes surchargées, spill **222 385 PL/jour** ; rebond 10 % et 3 110 PL/jour d’entonnoir inclus. L’ancienne formule linéaire de longueur sans capacité physique est remplacée ; `reliefRules` et `tsbShiftPct` sont des entrées de scénario exogènes (M7).

**Aide à la lecture :** les paliers 4 et 9 comprennent des traverses supplémentaires (B2 ou B3–B8), qui ne sont pas toujours mentionnées dans le titre court. Le palier 5 inclut, avec P7 et B1, l'architecture nord sans anneau Fehmarn. Au palier 9, 17 des 18 corridors autoroutiers sont verts (< 70 %), MW7 (Rotterdam–Duisbourg) se situe à 70 % dans la zone jaune.

## 8. Modèle d'impact des 18 autoroutes de transit

Les 18 corridors montent sans TSB jusqu'en 2055 à 139–178 % de taux de charge (tous > 115 %, donc en zone de saturation). Avec TSB, le taux de charge baisse en fonction des règles de délestage activées et du délestage maximal plafonné à 75 %.

**Formules par autoroute `h` et palier `s` avec année `Y(s)` :**

1. Facteur de croissance : `G = (1 + annualGrowth_h)^(Y(s) − 2026)`
2. Sans TSB : `PL_sans = round(baseLkw_h × G)` et `Charge_sans = round(baseLoad2026_h × G)`
3. Délestage : `r = min(0,75; Σ pct pour toutes les règles avec step ≤ s)`
4. Avec TSB : `PL_avec = round(PL_sans × (1 − r))` et `Charge_avec = round(Charge_sans × (1 − r))`
5. Économisé : `PL_économisés = PL_sans − PL_avec`

**Logique de couleurs et de statut du taux de charge (avec TSB) :**

| Taux de charge | Couleur | Statut |
|---|---|---|
| > 115 % | Magenta `#ff0055` | Effondrement |
| 100–115 % | Rouge `#ef4444` | Surchargé |
| 85–99 % | Orange `#f59e0b` | Fortement chargé |
| 70–84 % | Jaune `#eab308` | Normalisé |
| < 70 % | Vert `#10b981` | Fluide / délesté |

**Hypothèses et limites :** Les valeurs de base 2026 (104–128 % de taux de charge, 12 000–29 500 poids lourds/jour) et les taux de croissance annuels (1,0–1,3 %) sont des hypothèses de planification issues du concept de référence. Le modèle ne représente ni chantiers, ni profils journaliers, ni effets de report entre corridors, ni trafic induit, ni limites de capacité de terminaux individuels. C'est une heuristique déterministe et transparente pour la communication et la comparaison de scénarios – et non une expertise officielle. Les règles de délestage sont calibrées de manière à rendre plausibles le déploiement des tracés TSB et des traverses correspondants.

## 9. Catégories de terminaux et échelle de pression

| Catégorie | Nombre | Exemples | Symbole |
|---|---|---|---|
| Terminal portuaire maritime | 14 | Rotterdam Maasvlakte II, Anvers Deurganckdok, Hambourg CTA, Gdańsk Baltic Hub, Trieste, Gênes, Marseille-Fos, Pirée | Ancre |
| Gare KV / GVZ | 21 | Praha-Uhříněves, MegaHub Lehrte, Kornwestheim, Warszawa-Praga, Quadrante Europa (Vérone), Madrid Vicálvaro | Conteneur + voie |
| Terminal portuaire intérieur | 5 | Duisbourg Logport, WienCont, Lyon Vénissieux, Gennevilliers, Linz-Stadthafen | Barge + vagues |
| Super-nœud GVZ / hub autoroutier | 1 | Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht | Étoile de hub |

**Pression marchandises (`pressure` 1–5) :** l'anneau pulsant est proportionnel à la pression, de 14 px (niveau 1) à 24 px, 36 px et 52 px jusqu'à 72 px (niveau 5). Les terminaux non raccordés pulsent en rouge/orange d'avertissement (pression 4–5 rouge, 3 orange, 1–2 ambre). Dès qu'un terminal est raccordé au palier en cours, la pulsation passe au vert émeraude/cyan et diminue à 65 % du diamètre d'origine (−35 %).

## 10. Modèle cartographique et de données

| Fichier | Contenu |
|---|---|
| `data/terminals.json` | 41 sites réels de transbordement de marchandises avec type, pression, palier de raccordement, texte court, pays et coordonnées |
| `data/highways.json` | 18 autoroutes de transit avec poids lourds/jour de base, taux de charge de base 2026, croissance, règles de délestage, coordonnées |
| `data/baseline_infra.json` | Rail TEN-T (7), voies navigables/canaux intérieurs (10), short sea (3) ainsi que la règle taboue |
| `data/tsb_network.json` | Tracés pilotes (11), macro-losanges (10, non remplis), traverses (8), paliers de déploiement (10) |

L'**export GeoJSON** (`tsb_europa_backbone.geojson`) contient toutes les couches actives dans la barre latérale pour le palier en cours – y compris les métriques de délestage par autoroute, le statut de raccordement par terminal et `fill-opacity: 0` pour les macro-losanges. Les couches inactives ou les niveaux désélectionnés ne sont pas exportés.

**Fonds de carte :** exclusivement des tuiles Esri ArcGIS MapServer sans clé API : Dark Gray Canvas (standard, avec étiquettes de référence), Light Gray Canvas, World Topo Map et World Street Map. Pas de Carto, pas de serveur de tuiles OSM.

## 11. Points ouverts du développement du réseau

- **Preuve de capacité aux nœuds :** la capacité de transbordement, les surfaces tampons et la desserte (camions électriques, rail, voie navigable intérieure) doivent être vérifiées site par site pour chaque terminal.
- **Planification fine des tracés :** les lignes de la carte sont des corridors entre nœuds réels ; le tracé physique (emplacement des piliers, protection de la nature, proximité des zones habitées, croisements) relève des phases de planification ultérieures.
- **Autorisations transfrontalières :** en particulier les traversées des Alpes, le pont d'écartement des Pyrénées et l'axe Balkans–Égée nécessitent des procédures et des standards bilatéraux ou multilatéraux.
- **Résilience en période de basses eaux :** le Danube reste, malgré le TSB, un pilier majeur ; le TSB crée une option supplémentaire, plus indépendante des conditions météorologiques, mais ne remplace pas la voie navigable.
- **Suivi :** chaque palier de déploiement est accompagné d'un suivi avant-après (comptages de poids lourds, parts de report, CO₂, disponibilité, coûts) ; la carte est actualisée avec des mesures réelles.
