# TSB Europa-Backbone – Simulation et modèle de prospérité

> **Idée directrice :** une simulation de scénario transparente ne montre pas seulement des barres vertes. Outre le délestage, le modèle rend visibles les **effets d’entonnoir, la contre-pression des terminaux, le rebond et les défaillances N-1** et les complète par un modèle gravitaire des effets régionaux de prospérité au niveau NUTS-2 (points d’indice PPS, effet de niveau).

## 1. Du délestage linéaire à la simulation de flux

Le modèle de base (document 02) calcule avec des parts de délestage statiques par autoroute et par palier de déploiement. Le moteur de simulation `js/simulation.js` remplace ce calcul par une simulation déterministe de graphe sur les 41 terminaux, 18 autoroutes et toutes les arêtes TSB actives à chaque palier (tracés pilotes, traverses et arêtes individuelles des losanges). Elle est entièrement côté client, sans étape de build et sans dépendance d'exécution externe.

**Entrées par exécution :** palier de déploiement `s` (0–9), réglages de scénario, liste de défaillances (arêtes/terminaux) et en option `data/live_snapshot.json`.

**Curseurs de scénario dans la barre latérale :**

| Curseur | Plage | Défaut | Effet |
|---|---|---|---|
| Croissance des marchandises | −20 % à +60 % | 0 % | Multiplicateur sur le trafic poids lourds de tous les corridors |
| Taux de report TSB | 20 % à 85 % | 60 % | met à l'échelle la règle de délestage calibrée (`baseRelief × Quote / 60`) |
| Capacité de transbordement des terminaux | 60 % à 150 % | 100 % | met à l'échelle `max_teu_day` de tous les terminaux (grues, rampes, surfaces) |
| Élasticité du rebond | 0 % à 40 % | 10 % | part du trafic reporté qui revient sur la route comme trafic nouveau |
| Défaillances en direct | Case à cocher | activé | intègre les facteurs d'atténuation de `live_snapshot.json` |
| Tester une défaillance (N-1) | Bascule de mode | désactivé | un clic sur une arête TSB ou un terminal active/désactive la défaillance |
| Réinitialiser | Bouton | – | réinitialise les valeurs par défaut et toutes les défaillances |

## 2. Demande et atténuation en direct

Pour chaque autoroute `h` et palier `s` avec année `Y(s)`, on a :

1. `G = (1 + annualGrowth_h)^(Y(s) − 2026) × (1 + croissance_fret)`
2. `PL_sans = round(baseLkw_h × G)`
3. `Charge_sans = round(baseLoad2026_h × G / liveFaktor_h)`
4. `Allègement_base = min(0,75; Σ reliefRules_h avec step ≤ s)`
5. `Taux_report_h = min(0,85; Allègement_base × TSB-Quote / 60)`
6. `Demande_flux_h = round(PL_sans × Taux_report_h)`

Le **facteur en direct** provient de `live_snapshot.json` (module A) : il se situe entre 0,70 et 1,00 et met à l'échelle la capacité routière disponible. Un facteur de 0,88 signifie que 12 % de la capacité sont immobilisés par des chantiers/alertes ; le taux de charge sans et avec TSB augmente en conséquence. Les corridors non allemands sans flux en direct restent à 1,00. Si la case est décochée, 1,00 est utilisé pour tous les corridors.

### 2.1 Cadrage M7 : hypothèses exogènes de report modal au lieu d’une simulation de demande

`reliefRules` (`data/highways.json`) et `tsbShiftPct` sont des **hypothèses exogènes de report modal (entrées de scénario)** – ni modèle endogène de demande, ni choix d’itinéraire, ni modèle d’élasticité. Pour ces entrées, le modèle teste de manière déterministe le routage, le groupement, la capacité physique des arêtes, les goulets et la contre-pression. Ce cadrage suit la littérature empirique sur les élasticités-prix et de report (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`) ; la partie trafic n’est explicitement pas un équilibre de Wardrop ou d’élasticité.

## 3. Construction du graphe et test de défaillance N-1

- **Nœuds :** 41 terminaux ; les coins de losange isolés sans terminal (p. ex. le point intermédiaire atlantique du losange Z7/Z6) sont traités comme des nœuds synthétiques.
- **Arêtes :** chaque ligne pilote active, chaque traverse et **chaque arête individuelle d'un losange** (entre coordonnées successives) est une arête logique. Si plusieurs couches reposent sur la même liaison physique (p. ex. P1 et l'arête Z1 Dresde–Prague), elles sont regroupées en **une seule arête physique** avec plusieurs références.
- **Capacité :** dérivée physiquement de la performance documentée de TSB Cargo : `180 conteneurs/h · sens × 24 h × 2 sens = 8 640 conteneurs/jour` ; à `1,5 TEU/équivalent PL` cela donne **`5 760 équivalents poids lourds/jour par double voie`** (`src_01`). Un facteur explicite `tracks` ne joue que si une arête est modélisée avec plusieurs voies ; il n’y a plus de dépendance cachée à la longueur.
- **Arête d'ancrage :** chaque autoroute avec demande de flux est associée à l'arête TSB active géométriquement la plus proche (distance moyenne symétrique des points d'appui de la polyligne). Le choix de l'ancrage est indépendant des défaillances, afin qu'une panne touche réellement la même arête.
- **Affectation du flux :** le flux est placé sur l'arête d'ancrage. Si celle-ci ou un terminal d'extrémité est défaillant, Dijkstra cherche un itinéraire alternatif entre les nœuds d'extrémité de l'ancrage (déviation N-1 par les arêtes voisines du losange). S'il n'existe aucun itinéraire, le flux retombe sur l'autoroute (`spilledLkw`).
- **Débordement :** si la somme des flux dépasse la capacité d'une arête, celle-ci est réduite itérativement proportionnellement à sa capacité ; la part non reportable est imputée à nouveau à l'autoroute comme `spilledLkw`. Les arêtes surchargées sont marquées `overloaded` et signalées dans le popup/tooltip.

**Utilisation :** en mode « Tester une défaillance (N-1) », un clic sur une ligne pilote ou une traverse désactive l'arête physique. Un clic sur une arête de losange (contour du polygone) sélectionne l'arête annulaire la plus proche. Un clic sur un terminal bascule sa défaillance. Les défaillances sont représentées en rouge pointillé ; un nouveau clic ou « Valeurs par défaut & lever toutes les défaillances » les réinitialise. Dans les URL d'intégration, une défaillance peut être préremplie via `fail=e_dd_prg` (Dresde–Prague), `pilot:P2`, `cell:Z1:0`, `brace:B3` ou `terminal:NUE`.

**N-1 par défaut (étape 5, `fail=e_dd_prg`) :** à `tsbShiftPct = 60`, le flux MW2 est dévié par le losange de Bohême (`routeType = rerouted`). La capacité physique contraignante sert 627 PL/jour et déverse 11 881 PL/jour (étape 5 au total : `saved = 48 049`, `spill = 109 923` ; sans panne `saved = 57 716`, `spill = 99 182`). À l’étape 9, l’allègement sous N-1 chute de 90 202 à 80 427 PL/jour (spill 233 245). `pilot:P1` touche la même arête physique `DRS|PRG`.

## 4. Effet d'entonnoir, contre-pression et rebond

### 4.1 Effet d'entonnoir en déploiement partiel

Un flux TSB qui se termine à un nœud d'extrémité faiblement connecté au réseau doit y être réparti sur la surface. La simulation le pénalise via un **trafic de distribution sur les deux autoroutes les plus proches** (60 % / 40 %, sans l'autoroute d'ancrage, dans la mesure où une alternative existe) :

- Degré du nœud d'extrémité ≤ 1 (feuille) : **30 %** du flux,
- Degré 2 : **12 %** du flux,
- Degré ≥ 3 : 0 %.

Exemple palier 1 : P1 se termine à Prague, qui n'est alors raccordée que par P1. Le trafic de distribution touche l'A6/D5 (MW1) et l'axe Prague–Brno–Vienne (MW15). MW15 ne disposait pas encore de délestage propre au palier 1 et se trouve ainsi **chargée en plus** – un véritable effet d'entonnoir qui ne disparaît qu'avec la fermeture annulaire du losange de Bohême au palier 3. Le bilan présente donc, outre les « autoroutes délestées », les « autoroutes chargées en plus ».

### 4.2 Saturation des terminaux (contre-pression)

Chaque terminal dispose dans `data/terminals.json` de deux valeurs de planification :

- `baseline_teu_day` : trafic journalier actuel (dérivé des valeurs annuelles de la carte de référence lorsqu'elles existent, sinon estimation plausible),
- `max_teu_day` : capacité journalière nominale du module de transbordement TSB à 100 % de capacité de transbordement (hypothèse de planification, **aucune capacité officielle de terminal** ; `src_15`).

La capacité effective est `max_teu_day × Taux_transbordement / 100`. Chaque flux reporté est enregistré à 50 % au nœud de départ et à 50 % au nœud d'arrivée comme transbordement en TEU (`1 équivalent PL = 1,5 TEU`, `src_15`) :

`Gesamt_TEU = baseline_teu_day + TSB_Zufluss_TEU`

Si `Gesamt_TEU` dépasse la capacité effective, le terminal est considéré comme **surchargé / contre-pression** : le marqueur passe au magenta d'avertissement, le popup indique le taux d'utilisation, l'afflux, la capacité et l'excédent. L'excédent `(TEU_total − Capacité) / 1,5` est renvoyé comme trafic de distribution poids lourds supplémentaire sur les deux autoroutes les plus proches. À faible capacité de transbordement (60 %) ou forte croissance (+60 %), de nombreux terminaux entrent en contre-pression ; à 150 % de capacité de transbordement, ils se détendent. Les capacités par défaut sont calibrées de telle sorte qu'en déploiement complet (étape 9, scénario standard) 0 terminal soit surchargé, tandis que 18 arêtes TSB à 5 760 équiv. PL/jour et 222 385 PL/jour de spill rendent visible la capacité physique.

### 4.3 Effet de rebond

La baisse des coûts de transport génère de nouveaux volumes de trafic. La simulation applique `Rebond = servedLkw × Élasticité_rebond` (défaut 10 %, curseur 0–40 %) et ajoute ce trafic nouveau sur l'autoroute d'origine. Avec 40 % de rebond, le délestage net baisse sensiblement ; avec 0 %, le délestage correspond à l'effet de report pur.

### 4.4 Bilan « meilleur ET moins bon »

Pour chaque autoroute, on a :

`PL_avec = round(PL_sans − servedLkw + Entonnoir + Supplément_contre-pression + Rebond)`

`Charge_avec = round(Charge_sans × PL_avec / PL_sans)`

- **délestée :** `Charge_avec ≤ Charge_sans − 1`
- **chargée en plus :** `Charge_avec ≥ Charge_sans + 1`
- **inchangée :** entre les deux

La carte narrative et le tableau de bord présentent ces trois chiffres ainsi que le nombre de terminaux surchargés, d'arêtes TSB surchargées et la somme des poids lourds d'entonnoir/rebond/contre-pression. L'export GeoJSON contient toutes les valeurs de simulation par entité (`sim_with_tsb_load_pct`, `sim_saved_lkw_per_day`, `backpressure`, `failed`, `load_lkw`, `utilization_pct` …).

**Calibrage (valeurs par défaut, snapshot direct actif, capacité physique 5 760 équiv. PL/jour) :** étape 1 : 4 autoroutes délestées / 3 chargées en plus, `saved = 10 368`, `spill = 21 188`, entonnoir 5 184, rebond 1 728 PL/jour, 3 arêtes surchargées. Étape 5 : 12 / 2, `saved = 57 716`, `spill = 99 182`, entonnoir 4 493, rebond 6 912, 12 arêtes surchargées. Étape 9 : 18 / 0, `saved = 90 202`, `spill = 222 385`, entonnoir 3 110, rebond 10 368, 18 arêtes surchargées, 0 terminal en contre-pression (TSB sert 103 680 sur 515 887 PL/jour, −17,5 %). Valeurs déterministes reproductibles (tests : `tests/simulation.test.mjs`).

## 5. Collecteur de données en direct (module A)

`scripts/fetch_live_traffic.py` utilise exclusivement la bibliothèque standard Python et interroge l'API ouverte des autoroutes (`src_09`) pour 13 autoroutes de transit allemandes (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81 ; Roadworks et Warnings). Par autoroute :

`Amortissement = max(0,70; 1 − min(0,22; 0,018·√Chantiers) − min(0,08; 0,03·√Alertes))`

La valeur du corridor est le minimum des autoroutes associées ; les corridors non allemands reçoivent `status: "not_covered"` et le facteur 1,00. En cas de timeout ou d'erreur HTTP, le collecteur ne s'interrompt pas, mais écrit pour la route concernée `status: "fallback"` avec le facteur 1,00 et documente l'erreur. Le workflow GitHub Actions `.github/workflows/live-data.yml` se déclenche toutes les heures (cron `17 * * * *`) et par `workflow_dispatch`, valide le JSON et ne commit `data/live_snapshot.json` qu'en cas de changement. Le commit déclenche automatiquement `pages.yml` ; aucune boucle infinie ne se produit, car `live-data.yml` ne réagit pas à `push`.

## 6. Modèle régional de prospérité et d’attraction (NUTS-2)

Base : 279 régions NUTS 2 d’Europe continentale d’Eurostat GISCO (1:20 M, 2021) avec le PIB par habitant en SPA (UE-27 = 100 ; Eurostat `tgs00006`, valeur disponible la plus récente, 2024 ; `src_10`). **226 régions** ont une valeur ; **53 régions sans `gdp_pps`** (UK 41, CH 7, PT 3, NL 2) sont explicitement marquées `no_data` / `unclassified`, **ne sont pas** silencieusement fixées à `g = 100` et sont exclues des statistiques de classification (base n = 226 sur 279). Elles restent grises sur la carte. La couche est rendue comme choroplèthe discret (`fillOpacity` 0,26) **sous** les tracés et losanges.

**Modèle (`src_16`) :** pour chaque région `r` avec indice PIB/SPA `g_r` et centroïde, on calcule les distances haversine à tous les hubs TSB actifs et non défaillants `h`. `d1, d2` = distances au plus proche et au deuxième hub ; masse économique accessible `M_r = Σ(w_h · clamp(g_h/100; 0,4; 1,8) · e^(−d_h/600)) / Σ w_h` avec poids de hub `w_h = (super-nœud ? 1,75 : 1) · (0,6 + 0,4 · pressure/5)` ; `massAmp = 0,45 + 0,55 · min(1; 1,9 · M_r)` ; `catchup = clamp((130 − g_r)/50; 0,35; 1,6)` ; `maturity = hubs actifs / 41` ; `stageScale = 0,40 + 0,60 · maturity`.

**Fonction de transition lisse à 250 km :** au lieu d’un saut dur à 250 km, une rampe cosinus sur 200–300 km est utilisée : `w(d) = 1` pour `d ≤ 200 km`, `w(d) = 0,5 · (1 + cos(π · (d − 200)/100))` pour `200 < d < 300 km`, `w(d) = 0` pour `d ≥ 300 km`. La branche pull positive (`access = clamp(1 − 0,5 · d1/250; 0,35; 1,0)`, `localBonus = 1,0` jusqu’à 75 km, sinon 0,85 ; `pull = 22 · access · localBonus · catchup · massAmp · stageScale`) et la branche drain négative (`sog = 20 · clamp((d1 − 250)/500; 0, 1) · maturity · gFactor · (0,55 + 0,45 · massAmp)`) sont pondérées par `w(d1)` et `1 − w(d1)`. La décote de transit entre deux hubs passe aussi par `1 − w(d2)`. Delta est borné à [−25 ; +25] **points d’indice PPS (effet de niveau)** et arrondi à 0,1 ; `≥ +4` = rattrapage, `≤ −3` = drain, sinon neutre. Continuité autour de 250 km et exclusion `no_data` testées dans `tests/simulation.test.mjs`.

**Unité et interprétation :** toutes les valeurs delta sont des **points d’indice PPS (effet de niveau)**, pas des taux de croissance ou variations en pourcentage. Étape 0 : les 226 régions avec données sont neutres (delta 0), 53 non classées. Étape 9 (snapshot direct) : 163 rattrapage, 31 neutres, 32 drain ; delta moyen +6,06 points d’indice PPS (base n = 226). Le modèle est une aide de scénario heuristique, pas un modèle d’équilibre général ou économétrique.

## 7. Liaison des données et des sources

| Fichier | Contenu | Source |
|---|---|---|
| `data/live_snapshot.json` | Chantiers/alertes en direct, facteurs d'atténuation | `src_09` |
| `data/nuts2_prosperity.geojson` | 279 régions NUTS 2, PIB/SPA, centroïdes | `src_10` |
| `data/terminals.json` | 41 terminaux incl. `baseline_teu_day`, `max_teu_day` | Carte de référence + `src_15` (hypothèse de modèle) |
| `data/sources.json` | Liste centrale des sources et références | toutes |
| `js/simulation.js` | Moteur graphe, contre-pression, rebond, gravitation | – |

Toutes les valeurs empiriques du paper et des popups sont référencées via `data/sources.json` ; les paramètres de modèle y sont marqués `type: "model_assumption"` et peuvent être modifiés dans le calculateur de sensibilité.
