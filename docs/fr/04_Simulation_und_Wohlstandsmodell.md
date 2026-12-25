# TSB Europa-Backbone – Simulation et modèle de prospérité

> **Idée directrice :** une planification honnête ne montre pas seulement des barres vertes. Outre le délestage, le modèle rend visibles les **effets d'entonnoir, la contre-pression des terminaux, le rebond et les défaillances N-1** et les complète par un modèle gravitationnel des effets de prospérité régionaux au niveau NUTS 2.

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

## 3. Construction du graphe et test de défaillance N-1

- **Nœuds :** 41 terminaux ; les coins de losange isolés sans terminal (p. ex. le point intermédiaire atlantique du losange Z7/Z6) sont traités comme des nœuds synthétiques.
- **Arêtes :** chaque ligne pilote active, chaque traverse et **chaque arête individuelle d'un losange** (entre coordonnées successives) est une arête logique. Si plusieurs couches reposent sur la même liaison physique (p. ex. P1 et l'arête Z1 Dresde–Prague), elles sont regroupées en **une seule arête physique** avec plusieurs références.
- **Capacité :** `cap_h = 15.000 + 52 × Longueur_km` équivalents poids lourds/jour (hypothèse de modèle `src_15`). La capacité est donc faible pour les courts raccordements et plus généreuse pour les longues arêtes de losange.
- **Arête d'ancrage :** chaque autoroute avec demande de flux est associée à l'arête TSB active géométriquement la plus proche (distance moyenne symétrique des points d'appui de la polyligne). Le choix de l'ancrage est indépendant des défaillances, afin qu'une panne touche réellement la même arête.
- **Affectation du flux :** le flux est placé sur l'arête d'ancrage. Si celle-ci ou un terminal d'extrémité est défaillant, Dijkstra cherche un itinéraire alternatif entre les nœuds d'extrémité de l'ancrage (déviation N-1 par les arêtes voisines du losange). S'il n'existe aucun itinéraire, le flux retombe sur l'autoroute (`spilledLkw`).
- **Débordement :** si la somme des flux dépasse la capacité d'une arête, celle-ci est réduite itérativement proportionnellement à sa capacité ; la part non reportable est imputée à nouveau à l'autoroute comme `spilledLkw`. Les arêtes surchargées sont marquées `overloaded` et signalées dans le popup/tooltip.

**Utilisation :** en mode « Tester une défaillance (N-1) », un clic sur une ligne pilote ou une traverse désactive l'arête physique. Un clic sur une arête de losange (contour du polygone) sélectionne l'arête annulaire la plus proche. Un clic sur un terminal bascule sa défaillance. Les défaillances sont représentées en rouge pointillé ; un nouveau clic ou « Valeurs par défaut & lever toutes les défaillances » les réinitialise. Dans les URL d'intégration, une défaillance peut être préremplie via `fail=e_dd_prg` (Dresde–Prague), `pilot:P2`, `cell:Z1:0`, `brace:B3` ou `terminal:NUE`.

**N-1 par défaut (étape 5, `fail=e_dd_prg`) :** à `tsbShiftPct = 60`, DRS|NUE (85,7 %) et NUE|PRG (91,4 %) dévient entièrement le flux (`spill = 0`, `saved = 140 126` poids lourds/jour). Ce n’est qu’à partir de `tsbShiftPct = 70` que NUE|PRG atteint 100 % et qu’un spill de 1 952 poids lourds/jour apparaît.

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

Si `Gesamt_TEU` dépasse la capacité effective, le terminal est considéré comme **surchargé / contre-pression** : le marqueur passe au magenta d'avertissement, le popup indique le taux d'utilisation, l'afflux, la capacité et l'excédent. L'excédent `(TEU_total − Capacité) / 1,5` est renvoyé comme trafic de distribution poids lourds supplémentaire sur les deux autoroutes les plus proches. À faible capacité de transbordement (60 %) ou forte croissance (+60 %), de nombreux terminaux entrent en contre-pression ; à 150 % de capacité de transbordement, ils se détendent. Les capacités par défaut sont calibrées de telle sorte qu'en déploiement complet (palier 9, scénario standard), **deux terminaux** (Dresde et Budapest) soient légèrement surchargés et forcent les exploitants de réseau à renforcer la technique de transbordement.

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

**Calibrage (valeurs par défaut, snapshot en direct actif) :** le palier 1 montre 4 autoroutes délestées et 3 autoroutes chargées en plus (entonnoir) ; le palier 9 montre 18 autoroutes délestées, 0 autoroute chargée en plus, 2 terminaux en contre-pression et environ 282 000 poids lourds/jour économisés (incl. 10 % de rebond). Sans rebond ni contre-pression, la valeur du modèle se situe autour de 315 000 poids lourds/jour. Ces valeurs sont reproductibles de manière déterministe à partir des données et des réglages.

## 5. Collecteur de données en direct (module A)

`scripts/fetch_live_traffic.py` utilise exclusivement la bibliothèque standard Python et interroge l'API ouverte des autoroutes (`src_09`) pour 13 autoroutes de transit allemandes (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81 ; Roadworks et Warnings). Par autoroute :

`Amortissement = max(0,70; 1 − min(0,22; 0,018·√Chantiers) − min(0,08; 0,03·√Alertes))`

La valeur du corridor est le minimum des autoroutes associées ; les corridors non allemands reçoivent `status: "not_covered"` et le facteur 1,00. En cas de timeout ou d'erreur HTTP, le collecteur ne s'interrompt pas, mais écrit pour la route concernée `status: "fallback"` avec le facteur 1,00 et documente l'erreur. Le workflow GitHub Actions `.github/workflows/live-data.yml` se déclenche toutes les heures (cron `17 * * * *`) et par `workflow_dispatch`, valide le JSON et ne commit `data/live_snapshot.json` qu'en cas de changement. Le commit déclenche automatiquement `pages.yml` ; aucune boucle infinie ne se produit, car `live-data.yml` ne réagit pas à `push`.

## 6. Modèle régional de prospérité et d'attraction (NUTS 2)

La base de données comprend 279 régions NUTS 2 d'Europe continentale issues d'Eurostat GISCO (1:20 Mio., 2021) avec le PIB par habitant en SPA en % de la moyenne de l'UE-27 (Eurostat `tgs00006`, valeur disponible la plus récente par région, état des données 2024 ; `src_10`). Les régions hors UE-27 (UK, CH, NO, Balkans occidentaux) ne disposent parfois d'aucune valeur de comparaison UE-27 ; pour le modèle gravitationnel, 100 % est alors retenu à titre subsidiaire. La couche est rendue comme un choroplèthe discret (`fillOpacity` 0,26) **sous** les tracés et les losanges.

**Modèle (déterministe, `src_16`) :** pour chaque région `r` avec indice PIB/SPA `g_r` et centroïde `c_r`, les distances de Haversine à tous les hubs TSB actifs et non défaillants `h` (terminaux raccordés) sont calculées.

- `d1, d2` : distance au hub le plus proche et au deuxième plus proche respectivement.
- Masse économique accessible : `M_r = Σ (w_h · clamp(g_h/100; 0,4; 1,8) · e^(−d_h/600)) / Σ w_h`, avec poids de hub `w_h = (Super-nœud ? 1,75 : 1) · (0,6 + 0,4 · pressure/5)` et `g_h` = PIB/SPA de la région NUTS 2 la plus proche du hub.
- Amplitude de masse : `massAmp = 0,45 + 0,55 · min(1; 1,9 · M_r)`.
- Facteur de rattrapage : `catchup = clamp((130 − g_r)/50; 0,35; 1,6)` – les régions structurellement plus faibles profitent davantage.
- Maturité du réseau : `maturity = aktive Hubs / 41` ; `stageScale = 0,40 + 0,60 · maturity`.

**À l'intérieur du rayon de 250 km** (`d1 ≤ 250 km`, `<250-km-E-LKW-Regel`) :

`Zugang = 1 − 0,5 · d1/250` (1,0 au hub → 0,5 à 250 km), `LocalBonus = 1,0` jusqu'à 75 km, sinon 0,85.

`Pull = 22 · Zugang · LocalBonus · catchup · massAmp · stageScale`

Pour les régions **entre deux hubs sans hub proche propre** (`d1 > 90 km` et `d2 ≤ 250 km`), une décote de transit `4,5 · maturity · (1 − (d2 − d1)/250)` est déduite (effet de paille dans l'espace intermédiaire).

**Au-delà de 250 km :**

`Sog = 20 · min(1; (d1 − 250)/500) · maturity · (0,65 + 0,35 · min(1,5; g_r/110)) · (0,55 + 0,45 · massAmp)`

`Delta = clamp(positiver Impuls − Abschlag − Sog; −25; +25)`, arrondi à 0,1.

**Interprétation :** `Delta ≥ +4` → impulsion de rattrapage (vert/turquoise), `Delta ≤ −3` → pression d'exode/effet de paille (rouge/orange), neutre entre les deux. Au palier 0, il n'y a aucun hub actif, toutes les régions sont neutres (Delta 0). À chaque palier de déploiement, le nombre de régions dans le rayon de rattrapage augmente ; les espaces périphériques sans raccordement TSB (p. ex. Scandinavie, îles Britanniques, parties de l'Europe du Sud-Est) tombent de plus en plus sous l'attraction. Le mode peut être basculé dans la barre latérale entre **« Prospérité actuelle (PIB/SPA) »** (choroplèthe selon `g_r`) et **« Effet d'attraction TSB (Delta) »** ; le popup de région affiche le nom, le pays, le PIB/SPA, l'année, la distance au hub le plus proche, le delta d'attraction, l'interprétation et la masse économique accessible.

**Limites :** le modèle gravitationnel est une aide heuristique de scénario et de communication. Il ne représente ni les effets d'équilibre général, ni les effets de report ou de prix foncier ; les centroïdes sont des centres de gravité surfaciques, et non des centres pondérés par la population ; les coefficients sont des hypothèses de modèle paramétrables (`src_16`), et non des élasticités estimées économétriquement.

## 7. Liaison des données et des sources

| Fichier | Contenu | Source |
|---|---|---|
| `data/live_snapshot.json` | Chantiers/alertes en direct, facteurs d'atténuation | `src_09` |
| `data/nuts2_prosperity.geojson` | 279 régions NUTS 2, PIB/SPA, centroïdes | `src_10` |
| `data/terminals.json` | 41 terminaux incl. `baseline_teu_day`, `max_teu_day` | Carte de référence + `src_15` (hypothèse de modèle) |
| `data/sources.json` | Liste centrale des sources et références | toutes |
| `js/simulation.js` | Moteur graphe, contre-pression, rebond, gravitation | – |

Toutes les valeurs empiriques du paper et des popups sont référencées via `data/sources.json` ; les paramètres de modèle y sont marqués `type: "model_assumption"` et peuvent être modifiés dans le calculateur de sensibilité.
