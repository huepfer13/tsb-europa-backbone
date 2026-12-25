# TSB Europa-Backbone – Interconnexion électrique, couche CCHT/HVDC et simulation couplée de couplage sectoriel

> **Partie de planification publique :** ce document décrit le modèle déterministe d'interconnexion électrique et de couplage sectoriel de la carte (`map.html`) et du paper (`paper.html`). Tous les paramètres de réseau, réactances, bilans de zones, puissances de convertisseurs, batteries et hypothèses de charges sectorielles sont des **hypothèses de modèle [Hypothèse de modèle]** (`src_18`, `src_20`, `src_21`, `src_22`) et ne constituent pas une reproduction du réseau des gestionnaires de transport.

## 1. Objet et architecture

La plateforme étend la simulation du trafic de marchandises par une **couche commutable de tracés électriques & d'interconnexion CCHT** (« Interconnexion électrique & CCHT (525 kV) ») ainsi qu'une **simulation couplée de couplage sectoriel** entre le flux de marchandises TSB et le réseau électrique. L'idée directrice reste **« meilleur ET moins bon »** : outre le délestage et l'autoproduction, la saturation des convertisseurs, les flux en boucle, les surcharges des lignes de couplage 380 kV et l'**écrêtement de la production (curtailment)** forcé sont clairement affichés.

La mise en œuvre reste entièrement statique et sans étape de build :

| Composant | Fichier | Fonction |
|---|---|---|
| Données de réseau | `data/power_grid.json` | Zones, convertisseurs, CCHT de référence, lignes de couplage 380 kV, arêtes CCHT TSB (paliers 1–9), scénarios de charge, paramètres de modèle |
| Moteur de simulation | `js/power_simulation.js` | Flux de puissance DC (B-theta), couplage sectoriel, saturation/curtailment, allègement par Redispatching (gestion des congestions), redistribution N-1 |
| Collecteur en direct | `scripts/fetch_live_power.py` | Energy-Charts `public_power` et `cbet`, écrit `power_snapshot` dans `data/live_snapshot.json` |
| UI cartographique | `map.html`, `js/app.js`, `css/style.css` | Couches, 4 préréglages, 4 KPI, popups, clic N-1, export GeoJSON, onglet 07 |
| Paper | `paper.html`, `i18n/*/paper.json`, `js/paper.js` | fig. 7 au sous-chapitre 5.1, 3 KPI en direct intégrés issus de `power_snapshot` |
| Textes | `i18n/de/ui.json`, `i18n/en/ui.json`, `i18n/glossary.json` | tous les nouveaux textes d'interface, de popups, de légendes et de préréglages en deux langues |

## 2. Modèle de données `data/power_grid.json`

### 2.1 CCHT de référence (existant & planification NEP/TYNDP)

Le niveau de référence représente les liaisons CCHT existantes et prévues avec des puissances nominales et des points d'appui arrondis (`src_21`, `src_22`). Chaque arête se termine à ses propres nœuds de convertisseurs, couplés à la zone de réseau respective via une interface de convertisseur.

| Arête | Puissance nominale | Statut | Rôle dans le modèle |
|---|---:|---|---|
| SuedLink (Brunsbüttel – Bergrheinfeld/Grainau) | 4,0 GW | planification NEP | colonne vertébrale nord-sud DE |
| SuedOstLink (Wolmirstedt – Landshut/Isar) | 4,0 GW  | planification NEP | colonne vertébrale est-sud DE |
| A-Nord / Ultranet (mer du Nord – Osterath – Philippsburg) | 2,0 GW | planification NEP | éolien mer du Nord vers ouest/sud |
| NordLink (Büsum – Tonstad, NO) | 1,4 GW | existant | compensation Norvège |
| NorNed (Eemshaven, NL – Fedafjord, NO) | 0,7 GW | existant | interconnexion mer du Nord |
| Baltic Cable (Lübeck – Arrie, SE) | 0,6 GW | existant | couplage Scandinavie |
| ALEGrO (Oberzier – Lixhe, BE) | 1,0 GW | existant | couplage ouest |
| INELFE (Baixas, FR – Santa Llogaia, ES) | 2,0 GW | existant | couplage Pyrénées |

### 2.2 Flux en boucle (loop flow) : lignes de couplage AC 380 kV

Des postes de couplage frontaliers centraux relient les zones de réseau et rendent visibles les flux en boucle :

- **DE–PL** (Eisenhüttenstadt – Plewiska, 1,6 GW), **DE–CZ** (Etzenricht – Hradec, 1,4 GW), **DE–AT** (Simbach – Pocking, 2,6 GW), **DE–NL** (Emmerich – Meeden, 3,6 GW), **DE–FR** (Kehl – Strasbourg, 3,0 GW).
- Des couplages frontaliers complémentaires (notamment DE–CH, CZ–PL, CZ–AT, AT–IT, AT–HU, CH–IT, CH–FR, FR–BE, BE–NL, BE–DE, DK–DE, DK–SE, SE–NO, ES–FR, HU–RO, HU–RS, RO–BG, RS–BG, BG–GR, RO–RS) ainsi que des arêtes dorsales 380 kV internes (DE Nord–Est/Ouest, DE Ouest–Sud, DE Est–Sud, PL Nord–Centre, IT Nord–Sud) ferment le réseau pour les déviations N-1 et les chemins de flux en boucle.
- Toutes les capacités sont des **hypothèses de modèle** arrondies (`src_21`, `src_22`, `src_18`) ; les réactances sont des valeurs de planification synthétiques.

### 2.3 Arêtes CCHT 525 kV couplées au TSB (paliers 1–9)

Le long des paliers de déploiement TSB naissent 33 arêtes couplées de 525 kV. Chaque arête porte uniformément :

- `hvdc_capacity_gw` : **2,0 GW** [Hypothèse de modèle]
- `pv_mwp_per_km` : **1,0 MWp/km** [Hypothèse de modèle] (PV sur voie 750 V DC, `src_18`)
- `stage` : 1–9 (activation avec le palier de déploiement TSB correspondant)
- `network_ref` : référence aux corridors pilotes/losanges/traverses (p. ex. P1, P2, P4b, Z1, Z3, P7, P9, B3)

Exemples : palier 1 P1 Dresde–Prague (150 km) et P4b Rotterdam–Duisbourg (205 km) ; palier 2 P2 Nuremberg–Pilsen–Prague (282 km) et P3 Nuremberg–Stuttgart (200 km) ; palier 3 losange de Bohême (Nuremberg–Dresde–Prague–Vienne–Nuremberg, Linz–Munich) ; palier 4 Z3 Port–intérieur et Z10 Danube–Adriatique ; palier 5 P7 Hambourg–Berlin–Varsovie et P6 Gdańsk–Varsovie ; palier 6 Z4/Z9 Berlin–Brno–Katowice–Prague ; palier 7 Z2/Z5/P10 Francfort–Bâle–Lyon–Turin, Bâle–Milan, Vérone–Vienne ; palier 8 P5 Barcelone–Marseille, Paris–Francfort, Milan–Naples ; palier 9 axes Balkans/mer Noire et traverses (Budapest–Belgrade–Sofia–Pirée, Budapest–Constanța–Sofia, Brno–Katowice, Francfort–Lehrte, Paris–Duisbourg).

### 2.4 Convertisseur CCHT multiterminal : nœuds de conversion

Les nœuds de convertisseurs sont associés à de vrais terminaux TSB (notamment Nuremberg-Feucht, Dresde, Prague, Hambourg, Rotterdam, Gdańsk, Vienne, Lyon, Milan ainsi que Lehrte, Duisbourg, Stuttgart, Francfort, Berlin, Varsovie, Katowice, Brno, Linz, Munich, Budapest, Bâle, Turin, Trieste, Vérone, Paris, Marseille, Barcelone, Naples, Belgrade, Sofia, Pirée, Constanța). Chaque nœud possède :

- `converter_gw` : puissance de convertisseur (2,0–3,2 GW par site TSB ; 0,6–4,0 GW aux points d'extrémité du niveau de référence)
- `battery_mwh` : batterie tampon du terminal (200–600 MWh sur les sites TSB, 0 MWh aux points d'extrémité du niveau de référence)
- `zone` : zone de réseau associée (p. ex. `DE_S`, `CZ`, `AT`, `NL`, `PL_N`, `PL_C`, `FR`, `IT_N`)

### 2.5 Paramètres de modèle ([Hypothèse de modèle])

| Paramètre | Valeur | Source / remarque |
|---|---:|---|
| Capacité CCHT TSB par arête | 2,0 GW | `src_18`, `src_21` |
| PV sur voie | 1,0 MWp/km | `src_18` |
| Traction TSB | 3,3 kWh/km | `src_01` |
| Grues portiques | 1,8 kWh/TEU | `src_18` (hypothèse de modèle) |
| Système de recharge mégawatt (MCS) | 12 % des camions reportés × 180 kWh | `src_18` (hypothèse de modèle) |
| Batterie tampon | 85 % utilisables sur une fenêtre de 4 h | `src_18` (hypothèse de modèle) |
| Approche de coût du redispatching | 120 €/MWh × 1 200 h/an | `src_18` (hypothèse de modèle) |
| Réactance d'interface du convertisseur | 0,02 p.u. | `src_21` (hypothèse de modèle) |

## 3. Simulation `js/power_simulation.js`

### 3.1 Approximation du flux de puissance DC (B-theta)

Le réseau est modélisé comme un graphe de 23 zones de réseau et des nœuds de convertisseurs actifs. Chaque arête possède une capacité et une réactance relative ; la susceptance est formée pondérée par la capacité (`b = Capacité / Réactance`), afin que les puissances nominales élevées supportent aussi des parts de charge plus importantes. Pour chaque composante connexe, l'équation de Laplace réduite `B·θ = P` est résolue par élimination de Gauss et pivotage en colonnes ; un nœud slack fixe le niveau d'angle de référence. Le flux d'arête et le taux de charge en résultent comme :

- `f_ij = b_ij · (θ_i − θ_j)` en GW
- `load_pct = |f_ij| / capacity_gw · 100`

Les injections aux nœuds sont positives pour l'excédent et négatives pour la charge. L'effet net sectoriel du PV sur voie et de la charge TSB est réparti sur les convertisseurs TSB actifs (proportionnellement à `converter_gw`), de sorte que la simulation de marchandises et la simulation électrique soient couplées. Les îlots ou sous-réseaux non équilibrables sont détectés et signalés comme écrêtement/délestage de charge.

### 3.2 Couplage sectoriel : charge TSB ↔ PV sur voie

De la simulation de marchandises (`js/simulation.js`) sont repris par palier de déploiement et position des curseurs :

- **Flux de marchandises :** somme `loadLkw × km` sur toutes les arêtes TSB actives → véhicules-km/jour ; d'où `Traction [MW] = Véhicules-km/jour × 3,3 kWh/km / 1 000 / 24`.
- **Grues portiques :** `TEU/jour` de tous les terminaux raccordés non défaillants × 1,8 kWh/TEU / 1.000 / 24.
- **Système de recharge mégawatt (MCS) régional des camions électriques :** `servedLkw/jour × 12 % × 180 kWh / 1 000 / 24`.
- **PV sur voie :** `TSB-km × 1,0 MWc/km × Facteur_capacité` (750 V DC, modules bifaciaux).
- **Batteries des terminaux :** somme `battery_mwh` des convertisseurs TSB actifs × 0,85 / 4 h comme puissance tampon.

Le **taux d'autoproduction** est :

`Autoconsommation [%] = (min(Charge, PV) + min(Charge − min(Charge, PV), Puissance_batterie)) / Charge × 100`

Le facteur de capacité du PV est dans les préréglages `wind_north` 0,10, `solar_south` 0,72 et `dunkelflaute` 0,03 ; dans le préréglage en direct, il est dérivé de la production solaire allemande du `power_snapshot` (`0,10 + Solar_GW / 45`, limité à 5–75 %). La différence `PV − Charge` est affectée aux convertisseurs TSB comme injection nette ou charge supplémentaire.

### 3.3 Saturation des convertisseurs, écrêtement et allègement par redispatching

- Si le débit d'un convertisseur dépasse sa `converter_gw` ou si une arête dépasse sa puissance nominale (`load_pct > 100`), la représentation passe au **magenta d'avertissement** (`#ff2d95`). Le dépassement est indiqué en MW comme **écrêtement / curtailment**. Pour éviter un double comptage, le dépassement d'une arête CCHT/TSB reliée à un convertisseur déjà saturé n'est compté qu'une fois.
- L'**allègement par Redispatching (gestion des congestions)** est calculé via un contre-scénario sans arêtes CCHT 525 kV couplées au TSB : `Allègement [GW] = Volume_goulet_sans_TSB − Volume_goulet_avec_TSB`. La monétarisation repose sur `120 €/MWh × 1 200 h/an` ([Hypothèse de modèle], `src_18`). Les valeurs négatives sont honnêtement signalées comme charge supplémentaire.

### 3.4 Scénarios de charge (préréglages)

| Préréglage | Description | Effet typique |
|---|---|---|
| `live` | cas de charge en direct issu de `power_snapshot` (Energy-Charts), valeurs de repli en cas de panne d'API | taux de charge modéré, KPI en direct dans le panneau |
| `wind_north` | vent fort au nord avec stress nord-sud et flux en boucle via PL/CZ aux paliers 0–3 | forte charge CCHT/convertisseurs, écrêtement, allègement positif par redispatching avec déploiement TSB |
| `solar_south` | midi solaire au sud avec fort PV sur voie | taux d'autoproduction élevé (jusqu'à 100 %), faibles congestions de réseau |
| `dunkelflaute` | absence de vent et de soleil (« dunkelflaute ») européenne avec compensation via les interconnexions | faible autoproduction, forte charge d'import sur NordLink/NorNed/Baltic Cable, goulets d'étranglement clairement visibles |

### 3.5 Test de défaillance N-1 (Click-to-Fail)

Dans le mode de défaillance existant, il est en outre possible de désactiver par clic des arêtes CCHT/380 kV et des convertisseurs. Les arêtes défaillantes sont représentées en rouge pointillé, les convertisseurs défaillants marqués en rouge ; la solution B-theta redistribue le flux en direct par les chemins CCHT et 380 kV voisins. Les défaillances sont reproductibles via des paramètres d'URL : `fail=power:hvdc_suedlink` ou `fail=converter:cv_nue`.

## 4. Données énergétiques en direct `scripts/fetch_live_power.py`

Le collecteur utilise exclusivement la bibliothèque standard Python (`urllib.request`, `json`, `datetime`) et interroge sans clé API :

- `https://api.energy-charts.info/public_power?country=<cc>` pour `de`, `cz`, `pl`, `fr`, `nl`, `at`, `ch` (production éolienne et solaire en GW, somme des séries éoliennes incl. offshore)
- `https://api.energy-charts.info/cbet?country=de` pour les flux transfrontaliers (export net par pays voisin)

Le résultat est écrit comme objet `power_snapshot` dans `data/live_snapshot.json`, **sans** écraser les données autoroutières existantes. Il contient `generated_at`, `status` (`"ok"` ou `"fallback"`), `wind_gw`, `solar_gw`, `net_export_gw` par pays (aussi bien sous `countries.<cc>` que comme cartes par pays) ainsi que des indications d'erreur. En cas de timeout, d'erreur HTTP ou de `--offline`, des valeurs de repli plausibles ([Hypothèse de modèle]) sont écrites et `status: "fallback"` est défini. Le workflow existant `.github/workflows/live-data.yml` appelle le collecteur en plus du collecteur de trafic ; le déclencheur `gh workflow run pages.yml --ref main` reste inchangé.

## 5. Intégration dans la carte, le paper et l'export

- **Couche :** case à cocher « Interconnexion électrique & CCHT (525 kV) » (désactivée par défaut) ou URL `?layers=tsb,power,terminals&power_preset=wind_north`.
- **Panneau :** 4 boutons de préréglage et 4 KPI : taux de charge CCHT moyen, autoproduction PV sur voie, écrêtement (MW), convertisseurs/lignes de couplage surchargés ; en dessous, répartition des charges et allègement par redispatching (GW / M€) ainsi que le statut du snapshot.
- **Popups :** un clic sur une arête CCHT, une ligne de couplage 380 kV ou un convertisseur affiche le type, le flux/la puissance nominale, le taux de charge, la longueur, le cas échéant le PV sur voie, la contribution à l'écrêtement, la batterie et les sources. Tous les textes passent par `tr()` et `Intl.NumberFormat`.
- **Paper :** le sous-chapitre 5.1 complète la **fig. 7** (`map.html?embed=1&stage=5&focus=europe&layers=tsb,power,terminals&power_preset=wind_north`) ainsi que trois KPI en direct intégrés issus de `power_snapshot` (éolien DE, solaire DE, export net DE) via `i18n/*/paper.json`.
- **Export GeoJSON :** entités actives d'interconnexion électrique (`power_edge`, `power_converter`) avec flux, taux de charge, saturation, écrêtement et sources ainsi que `power_kpis`/`power_sector` au niveau supérieur.
- **Documentation :** l'onglet 07 du modal de concept charge `docs/<lang>/07_Stromverbund_und_HGUE_Simulation.md`.

## 6. Exemples de résultats du modèle

Avec le snapshot de repli actuel et les réglages par défaut (palier 5, vent fort au nord), le modèle montre environ 49 % de taux de charge CCHT moyen, env. 26 % d'autoproduction et environ 2 300 MW d'écrêtement avec des convertisseurs surchargés ; dans le scénario `solar_south`, l'autoproduction monte à 100 % aux paliers 7–9, tandis que `dunkelflaute` révèle clairement la dépendance aux importations via NordLink, NorNed et Baltic Cable avec des goulets d'étranglement. Une défaillance N-1 de SuedLink augmente visiblement la quantité d'écrêtement et charge les chemins nord-sud restants – le losange CCHT n'est donc pas automatiquement redondant. Les valeurs sont des résultats déterministes du modèle, et non des prévisions.

## 7. Limites et sources

Le modèle est une **approximation du flux de puissance DC** avec des capacités arrondies et des réactances synthétiques ; elle ne remplace ni le calcul de flux de charge ni l'analyse de sécurité du réseau des gestionnaires de transport. Les batteries sont modélisées comme tampon de 4 h, et non comme dispatch de stockage résolu dans le temps. L'API Energy-Charts peut être temporairement indisponible ; le repli documenté s'applique alors.

| Fichier / champ | Contenu | Sources |
|---|---|---|
| `data/power_grid.json` | zones, 48 convertisseurs, 8 CCHT de référence, 31 arêtes AC, 33 arêtes CCHT TSB, 3 préréglages + modèle en direct | `src_18`, `src_20`, `src_21`, `src_22` |
| `scripts/fetch_live_power.py` | `power_snapshot` dans `data/live_snapshot.json` incl. repli | `src_20` |
| `js/power_simulation.js` | flux B-theta, couplage sectoriel, écrêtement, redispatching, N-1 | `src_01`, `src_18`, `src_20`, `src_21`, `src_22` |
| `docs/07_Stromverbund_und_HGUE_Simulation.md` | ce document | – |

> **Cadrage M7 : `reliefRules` et `tsbShiftPct` sont des entrées exogènes de report modal (scénario), pas un modèle endogène de demande, de choix d’itinéraire ou d’élasticité ; le modèle teste de manière déterministe routage, groupement, capacité physique des arêtes, goulets et contre-pression.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
