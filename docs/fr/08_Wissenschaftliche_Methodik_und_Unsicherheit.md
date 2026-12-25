# TSB Europa-Backbone – Méthodologie scientifique, incertitude et falsifiabilité

> **Statut :** M1 (méthodologie, incertitude Monte-Carlo, sources) et M2 (noyau PTDF/LODF/EENS dans `js/power_core.mjs`, couche UMD `js/power_simulation.js`, suite de fixtures `tests/power_simulation.test.mjs`, audit CI `coupling-rent-audits`) sont mis en œuvre. La vague 2 ajoute un ledger de coûts signé univoque avec bases physiques disjointes, décomposition de la rente de couplage (synergie de coûts vs. interaction physique du réseau) et garde anti-double-comptage avec preuve par injection de faute. La vague 3 génère l'adaptateur UMD de manière déterministe à partir du noyau ESM et contrôle la dérive en CI.

## 1. Taxonomie du modèle : ce qui est observé, planifié et supposé

| Niveau | Contenu dans le projet | Fiabilité |
|---|---|---|
| **Observed State** | Chantiers/alertes autoroutiers (`src_09`), snapshot Energy-Charts (`src_20`, `cbet` vs. `cbpf`, production en MW, échanges en GW, repli sur 503), PIB/SPA Eurostat (`src_10`), sources `src_01`–`src_10` | observé/mesuré ; API en direct avec horodatage, unités et repli |
| **Engineering Design** | Topologie en chaîne / maillage, co-acheminement 525 kV, lignes de couplage 380 kV, sites de convertisseurs/batteries, PV sur voie, tracé de contour | décisions de conception, aucune prévision |
| **Scenario Heuristics** | Taux de report, flux d'arête d'ancrage, effet d'entonnoir, contre-pression, rebond, attraction NUTS 2, préréglages électriques, paramètres de coûts/BCR | hypothèses transparentes ([Hypothèse de modèle]) ; aucune prétention d'équilibre ou de physique de réseau |

**Clarification :** le modèle de trafic (`js/simulation.js`) est une **heuristique déterministe de scénario et de communication** – ni équilibre utilisateur de Wardrop, ni modèle de file d'attente (M/D/c), ni modèle de demande stochastique. Le modèle électrique (`js/power_core.mjs` avec couche de compatibilité UMD `js/power_simulation.js`) utilise depuis M2 un calcul de réseau DC basé sur les PTDF via `B_red`, LODF/reconstruction N-1, protection EENS/VoLL et quatre contrefactuels ; il reste un modèle de planification déterministe, et non un calcul de flux de charge des gestionnaires de réseau. L'actualisation à 1,8 % du calculateur est une préférence temporelle réelle délibérément faible ; la référence EC/CINEA de 3 % (économique) et 4 % (financière) est indiquée comme bande de sensibilité 1,8–3,0 % (`src_23`, `src_24`).

## 2. Analyse d'incertitude Monte-Carlo (M1)

`scripts/run_uncertainty.py` (bibliothèque standard Python) lit `config/model_runs.json` et `data/cost_model.json`, tire **N = 10 000** échantillons avec la graine fixe `20261225` (Latin Hypercube + copule gaussienne, rangs corrélés par Cholesky) et écrit `data/uncertainty_summary.json`.

**Distributions et corrélations (extrait) :** CAPEX/km triangulaire (18 ; 22,5 ; 35) M€ ; taux de report bêta(14,8 ; 6,4) limité à 20–85 % (moyenne ≈ 0,70, P05/P95 ≈ 52,7/84,7 %) ; prix du CO₂ triangulaire (150 ; 300 ; 400) €/t ; taux d'actualisation uniforme 1,8–3,0 % ; prix de tracé triangulaire (20 ; 26 ; 35) ct/km ; taux OPEX triangulaire (1,6 ; 2,2 ; 3,0) % ; facteurs multi-utility pour le cofinancement CCHT (0,5–1,5), le PV (0,8–1,2) et la dark fiber (0,625–1,75). Corrélations notamment CAPEX↔OPEX (+0,35), CAPEX↔facteur CCHT (+0,25), report↔prix du tracé (−0,35), prix du CO₂↔prix du tracé (+0,20).

**Contrôle de reproduction déterministe (réussi) :** CAPEX de base 3 675,0 M€, amortissement 54,6 ans, TCO 8 526,0 M€, BCR +360,6 M€ ; les trois options multi-utility : CAPEX net 3 375,0 M€, amortissement 33,8 ans, TCO 6 273,0 M€, BCR +901,6 M€ ; les trois options + 25 % de réserve de risque : CAPEX net 4 218,75 M€, amortissement 51,9 ans, TCO 8 230,5 M€, **BCR −619,8 M€**.

### Résultats (valeur actualisée du BCR sur 60 ans, M€ ; P10 / P50 / P90)

| Scénario | P10 | P50 | P90 | P(BCR > 0) | Amortissement P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Base (sans multi-utility, sans réserve) | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 66,6 ans | 9 456,3 |
| uniquement recettes PV | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 50,0 ans | 8 409,3 |
| uniquement cofinancement CCHT | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 55,5 ans | 8 760,3 |
| uniquement loyer dark fiber | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 60,0 ans | 9 096,3 |
| les trois options multi-utility | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 39,6 ans | 7 142,0 |
| Base + 25 % réserve de risque | −5 201,0 | −2 711,4 | −578,1 | 5,0 % | 125,0 ans | 11 711,4 |
| **les trois options + 25 % réserve de risque** | **−4 626,3** | **−2 209,0** | **−76,9** | **8,9 %** | **63,7 ans** | **9 327,4** |

*Remarque :* l'entrée ponctuelle déterministe (70 % de report, 22,5 M€/km, 300 €/t, 1,8 %) se situe au bord supérieur de la distribution ; c'est pourquoi les valeurs P50 sont plus pessimistes que la valeur ponctuelle. C'est voulu : les valeurs ponctuelles ne sont pas une espérance.

### Seuils de rentabilité (autres paramètres au niveau de référence)

| Seuil | Base | les trois options | les trois + réserve 25 % |
|---|---:|---:|---:|
| max. CAPEX/km pour BCR = 0 | 23,83 M€ | 25,83 M€ | 20,67 M€ |
| min. taux de report pour BCR = 0 | 66,39 % | 60,97 % | 76,21 % |
| min. prix du CO₂ pour BCR = 0 | 275,91 €/t | 239,78 €/t | 341,40 €/t |
| max. taux d'actualisation pour BCR = 0 | 2,19 % | 2,81 % | 1,18 % |
| min. prix du tracé pour un amortissement ≤ 60 ans | 24,95 ct/km | 18,35 ct/km | 24,08 ct/km |

**Facteurs moteurs (corrélation des rangs de Spearman avec le BCR, base) :** CAPEX/km −0,66 ; taux de report +0,52 ; prix du CO₂ +0,45 ; taux OPEX −0,41. Dans le scénario avec réserve, dominent CAPEX/km (−0,73), report (+0,47) et OPEX (−0,44).

**Interprétation Monte-Carlo (M1, N = 10 000, seed 20261225) :** la valeur ponctuelle +360,6 M€ (BCR 1,054) se situe au bord supérieur de la propre distribution. Base : NKI p10 −3 278, p50 −1 126, p90 +828 M€ ; P(NKI > 0) = 23,4 % ; payback médian 66,6 ans (> 60 ans de durée de vie) ; CAPEX médian 24,69 M€/km. Avec coussin de risque 25 % : P(NKI > 0) = 5,0 % ; toutes options multi-utility : 34,7 % (avec coussin 8,9 %). En tant que projet fret isolé, le NKI est négatif dans la majorité des mondes modélisés ; la viabilité économique dépend avant tout du couplage sectoriel (pot énergie/CCHT), du regroupement et du démarrage pilote par étapes (lot 0).

## 3. Mise en œuvre M2 : réseau DC PTDF, N-1, EENS/VoLL et rente de couplage

### 3.1 Noyau PTDF dans `js/power_core.mjs` (couche UMD `js/power_simulation.js`)

- **Nœuds/injections :** 23 zones de réseau ; injection nette `P_inj,i` issue de l'éolien/PV, de la production/charge conventionnelle, du solde de transfert CCHT actif et du couplage sectoriel TSB (traction, grues, recharge MCS moins PV sur voie et batteries). Le nœud de référence (slack) est réduit.
- **Réseau AC :** susceptances `b_e = 1/x_e` ; matrice de Laplace réduite `B_red` ; inversion par Gauss-Jordan/LU, mise en cache ; `PTDF ∈ R^{E×(N−1)}`, `f_AC = PTDF · P_inj,red`.
- **CCHT :** le CCHT de référence (SuedLink 4 GW, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE) et les artères 525 kV couplées au TSB agissent comme des **paires injection/transfert pilotables** aux nœuds de convertisseurs, limitées par `converter_gw`/`hvdc_capacity_gw` ; la surcharge thermique réduit le transfert de manière itérative → écrêtement/redispatching.
- **Unités/signes :** en interne MW (compatible avec Energy-Charts `public_power`), KPI d'interface en GW ; `cbet`/`cbpf` : import positif, export négatif.

### 3.2 N-1, LODF, EENS/VoLL

- **LODF :** flux post-contingence en cas de défaillance d'une arête AC `k` via LODF ou nouvelle résolution de `B_red^{(-k)}` ; les îlots/antennes fournissent un indicateur propre d'îlot/EENS au lieu de `NaN`.
- **Criblage des contingences :** `max_e |f_e^{(c)}|/F_e^max` par défaillance ; > 100 % → besoin de redispatching (MW).
- **EENS :** `EENS = Σ_{s,c} w_s · p_c · ΔP_unserved(s,c) · Δt` ; monétarisation via VoLL (hypothèse de modèle explicite avec bande de sensibilité) plus coûts de redispatching évités. Orientation sur TYNDP 2024 : flux de charge DC, PTDF, N-1, EENS/VoLL, taux climatiques/de défaillance Monte-Carlo (`src_25`).

### 3.3 Schéma de snapshot `cbet`/`cbpf` et repli

`power_snapshot` sépare `generated_at`, `source`, `api_version`, `status`, `units` (`generation: MW`, `exchange_cbet: GW`, `physical_flow_cbpf: GW`), `sign_convention` (`import_positive_export_negative`), `countries` (`wind_mw`, `solar_mw`, `cbet_net_gw`, `cbpf_net_gw`, `neighbors_cbpf_gw`) et `fallback_reason`. En cas de HTTP 503, timeout, écart de schéma ou unités inversées : `status: "fallback"`, `fallback_reason` défini, **aucun badge live** ; les valeurs limites thermiques se calibrent en priorité sur `cbpf`, `cbet` sert de référence commerciale (sources `src_20`, `src_25`).

### 3.4 Quatre contrefactuels et rente de couplage

| Exécution | Trafic | Réseau électrique | Objet |
|---|---|---|---|
| Référence `W_0` | existant/référence | existant/référence NEP | point de comparaison contrefactuel |
| `W_TSB` | palier de déploiement actif | sans nouvelles artères CCHT TSB | effet isolé trafic/secteur |
| `W_HVDC` | sans report TSB | avec corridor CCHT | effet isolé réseau/redispatching/EENS |
| `W_joint` | palier de déploiement actif | CCHT 525 kV couplé + PV | exécution système commune |

`ΔW_TSB = W_TSB − W_0`, `ΔW_HVDC = W_HVDC − W_0`, `ΔW_joint = W_joint − W_0` et **`ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`**. `ΔW_syn > 0` : synergie réelle (tracé partagé, coûts fixes plus faibles, doubles interventions évitées) ; `ΔW_syn < 0` : cannibalisation/renforcement des goulets d'étranglement. L'horizon, le taux d'actualisation (1,8 % vs 3,0 %) et la graine sont identiques dans les quatre exécutions.

#### 3.4.1 Ledger de coûts univoque et anti-double-comptage

Chacune des quatre exécutions est tenue comme un ledger signé en valeur actuelle (`cost_ledger`, M€) ; la somme des lignes PV `transport_benefit`, `transport_opex`, `tsb_capex`, `grid_redispatch_cost`, `grid_eens_cost`, `pv_energy_value` et `shared_corridor_cost_synergy` correspond exactement au bien-être `W` (tolérance `< 1e-3` M€). La rente de couplage est décomposée en `ΔW_syn = ΔW_synergie_coûts + ΔW_interaction_physique_réseau + ΔW_résidu_transport_CAPEX` ; le résidu doit être nul. La synergie de coûts du tracé partagé (`shared_corridor_cost_synergy`) n'apparaît que dans l'exécution `joint`, tandis que l'interaction physique du réseau provient exclusivement des interactions des coûts de redispatching/EENS et de la valeur énergétique PV entre trafic/couplage sectoriel et réseau (dans l'exécution de référence sans effets trafic/secteur, la rente peut donc être entièrement une synergie de coûts).

Des bases comptables disjointes empêchent le double comptage : le redispatching n'est valorisé que sur `edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw` ; les écarts d'îlot/bilan (`island_imbalance_mw`) ne sont pas valorisés en plus comme redispatching, tandis que l'EENS découle uniquement de l'énergie non desservie (`eens_volume_mwh`). La valeur énergétique PV est une ligne séparée (`capacity_mwp × heures pleines × €/kWh`) et n'est pas ajoutée au bénéfice transport ; bénéfice transport (CO₂ + coûts externes), OPEX et CAPEX restent séparés. Un garde déterministe (`double_counting_guard`) vérifie toutes les identités du ledger/de la décomposition et les règles de base ; les tests d'injection de faute (`options.ledgerFaultInjection` : `island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) vérifient que les règles violées sont détectées.

### 3.5 Interface de module et suite de fixtures (`node --test`)

Fonction pure `computePowerSimulation({ grid, costModel, trafficState, snapshot, preset, contingencies, options, regime, n1Mode })` sans accès au DOM ; déterministe, découplée de la locale (valeurs brutes identiques sous `de-DE`/`en-US`/`cs-CZ`/`pl-PL`). Fixtures :
1. **Mini-losange (4 nœuds, arête parallèle `AC_12A/B`) :** KCL `|Δ| < 1e-6` GW ; linéarité PTDF `f(2P)=2f(P)` et superposition ; LODF vs nouvelle résolution `max|Δf| < 1e-4` GW ; `isFinite()` pour les flux et l'EENS.
2. **Réseau complet (23 zones) :** préréglages `wind_north`, `solar_south`, `dunkelflaute`, `fallback` ; N-1 sur `hvdc_suedlink` + défaillance de convertisseur.
3. **Contrat snapshot/repli :** 503/timeout/champs manquants/unités inversées → `status: "fallback"`, `show_live_badge: false`, `reference_flow_type: "cbpf"`, simulation opérationnelle.
4. **Saturation des convertisseurs :** afflux > `converter_gw`/`hvdc_capacity_gw` → limitation, écrêtement > 0, bilan énergétique exact.
5. **Contrefactuels :** identité de la rente de couplage `< 1e-3` M€ ; monotonie pour un taux d'actualisation de 1,8 % → 3,0 %.
6. **Ledger de coûts & injection de faute :** identités du ledger `< 1e-3` M€, `double_counting_guard.ok === true`, décomposition exacte de la rente de couplage ; l'injection de faute (`island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) doit déclencher le garde.

Reproduction CI : `COUPLING_DISCOUNT_RATE=0.018|0.030 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-*.json node --test tests/power_simulation.test.mjs` ; `artifacts/` n'est pas versionné, les JSON d'audit sont téléversés comme artefact de workflow `coupling-rent-audits`.

Source unique de vérité (vague 3) : `js/power_simulation.js` est généré de manière déterministe depuis `js/power_core.mjs` (`node scripts/build_power_umd.mjs`) ; l'étape CI `node scripts/build_power_umd.mjs --check` échoue en cas de dérive. `map.html` charge toujours l'adaptateur de manière synchrone comme `<script>` classique, sans bundler ni étape de build du site.

### 3.6 MAUP, snapshots et limites du modèle (périmètre de revue)

- **MAUP (Modifiable Areal Unit Problem) :** Le modèle DC/PTDF/LODF agrège le réseau européen en **23 zones de réseau** (`data/power_grid.json`). Les flux absolus de lignes, classements de congestions et allocations dépendent de cette agrégation zonale et du regroupement de nœuds et ne sont pas transférables à un réseau de transport pleinement résolu. **Robustes** restent les identités (KCL, somme du ledger, identité de la rente de couplage `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, conservation pool/pots) et les **différences relatives entre régimes** des quatre contrefactuels, dès lors que toutes les exécutions utilisent la même agrégation. Les frontières zonales sont des hypothèses de modèle ; la sensibilité sous-zones/nœuds reste à explorer.
- **Sémantique snapshot vs annuelle :** `power_snapshot` (Energy-Charts `public_power`/`cbet`, `src_20`) est un **snapshot de flux de charge à un instant donné** (dernier horodatage valide par pays), pas une série temporelle de 8760 h. La puissance PV live utilise la valeur solaire du snapshot ; l'EENS est extrapolée avec des `eens_hours` explicites (défaut 8760 h) et le coût de redispatching avec `redispatchHoursPerYear` (défaut 1200 h). Chronologie, rampes, dispatch de stockage, années météo et marchés intrajournaliers ne sont pas représentés ; l'extrapolation annuelle est un indicateur mis à l'échelle, pas une simulation chronologique.
- **Contrat de repli `cbet`/`cbpf` :** `cbpf` (flux physique transfrontalier) est la référence primaire des limites thermiques, `cbet` (flux commercial) sert de référence de marché. En cas de HTTP 503, timeout, écart de schéma, champs manquants ou unités inversées, règle stricte : `status = "fallback"`, `fallback_reason` défini, `show_live_badge = false`, `reference_flow_type = "cbpf"`, simulation opérationnelle sur valeurs de repli. Les valeurs de repli sont `[Hypothèse de modèle]`, **pas des observations**.
- **Non-claims du modèle réseau :** Le modèle est un **calcul de planification DC/PTDF/LODF sans pertes**, pas un écoulement de charge AC ni un OPF. Explicitement **non** représentés : puissance réactive, limites de tension/réactive, puissance de court-circuit, protections, stabilité transitoire/angulaire, dynamique sub-seconde de fréquence et d'équilibrage, tarifs réseau/équilibres de marché, optimisation du redispatching ou réseau TSO complet. EENS et VoLL sont des hypothèses de planification explicites avec bande de sensibilité ; les valeurs absolues du `cost_ledger` en dépendent, tandis que les identités et décompositions testées restent exactes indépendamment.
- **Reproduction & provenance :** Les commandes exactes, environnements d'exécution, indicateurs attendus et la séparation sources/hypothèses figurent dans `REPRODUCIBILITY.md` ; `scripts/check_provenance.py` contrôle automatiquement en CI sources, marqueurs d'hypothèses, séparation `pilot_only` du lot 0 et géométries.

## 4. Falsifiabilité et limitations

- **Les trajectoires Monte-Carlo ne sont pas une prévision fréquentiste :** les probabilités sont des poids de scénario conditionnels sous hypothèses ; les formes de distribution et corrélations sont paramétrables et explicitées dans `config/model_runs.json`.
- **Risque de durée des travaux et d'autorisation :** le calculateur ne modélise ni retards de construction ni financement complémentaire ; 25 % de réserve est un ordre de grandeur, pas une preuve.
- **Cannibalisation du rail :** la référence ferroviaire reste fixe ; les effets d'éviction, interactions de capacité et pertes de correspondance ne sont pas endogénéisés.
- **Rebond :** l'évidence DfT (élasticité de capacité ~0,2 ; 10 % de capacité → 1–4 % de trafic induit ; `src_26`) soutient la bande 5–25 %, mais ne remplace pas un modèle comportemental.
- **Modèle de planification plutôt que flux de charge des gestionnaires :** le calcul M2 PTDF/LODF utilise des capacités arrondies et des réactances synthétiques ([Hypothèse de modèle]) ; il ne remplace ni le calcul de flux de charge opérationnel ni le calcul de sécurité du réseau des gestionnaires de transport.
- **Qualité des données :** Energy-Charts peut renvoyer 503 ; cbet/cbpf peuvent diverger ; les risques de monopole/d'interface et les questions de gouvernance sont traités qualitativement dans le document 03.

## 5. Sources de la méthodologie (complément)

- `src_23` : CINEA Guide on economic appraisal for CEF-T transport projects (analyse incrémentale, contrefactuel, ENPV/ERR)
- `src_24` : EC CBA Guide / Economic Appraisal Vademecum 2021–2027 (3 % taux de référence économique, 4 % financier)
- `src_25` : ENTSO-E TYNDP 2024 CBA Implementation Guidelines & Scenarios Methodology (PTDF, N-1, EENS/VoLL, Monte-Carlo)
- `src_26` : DfT (2018), Latest Evidence on Induced Travel Demand (élasticité de capacité ~0,2)

Reproduction : `python3 scripts/run_uncertainty.py` → `data/uncertainty_summary.json` (graine 20261225, N = 10 000, déterministe à l'identique en cas de répétition).
