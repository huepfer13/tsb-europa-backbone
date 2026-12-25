# TSB Europa-Backbone – Méthodologie scientifique, incertitude et falsifiabilité

> **Statut :** M1 (méthodologie, incertitude Monte-Carlo, sources) et M2 (noyau PTDF/LODF/EENS dans `js/power_core.mjs`, couche UMD `js/power_simulation.js`, suite de fixtures `tests/power_simulation.test.mjs`, audit CI `coupling-rent-audits`) sont mis en œuvre. La vague 2 ajoute un ledger de coûts signé univoque avec bases physiques disjointes, décomposition de la rente de couplage (synergie de coûts vs. interaction physique du réseau) et garde anti-double-comptage avec preuve par injection de faute. La vague 3 génère l'adaptateur UMD de manière déterministe à partir du noyau ESM et contrôle la dérive en CI.

## 1. Taxonomie du modèle : ce qui est observé, planifié et supposé

| Niveau | Contenu dans le projet | Fiabilité |
|---|---|---|
| **Observed State** | Chantiers/alertes autoroutiers (`src_09`), snapshot Energy-Charts (`src_20`, `cbet` vs. `cbpf`, production en MW, échanges en GW, repli sur 503), PIB/SPA Eurostat (`src_10`), sources `src_01`–`src_10` | observé/mesuré ; API en direct avec horodatage, unités et repli |
| **Engineering Design** | Topologie en chaîne / maillage, co-acheminement 525 kV, lignes de couplage 380 kV, sites de convertisseurs/batteries, PV sur voie, tracé de contour | décisions de conception, aucune prévision |
| **Scenario Heuristics** | Taux de report, flux d'arête d'ancrage, effet d'entonnoir, contre-pression, rebond, attraction NUTS 2, préréglages électriques, paramètres de coûts/BCR | hypothèses transparentes ([Hypothèse de modèle]) ; aucune prétention d'équilibre ou de physique de réseau |

**Clarification :** le modèle de trafic (`js/simulation.js`) est une **heuristique déterministe de scénario et de communication** – ni équilibre utilisateur de Wardrop, ni modèle de file d'attente (M/D/c), ni modèle de demande stochastique. Le modèle électrique (`js/power_core.mjs` avec couche de compatibilité UMD `js/power_simulation.js`) utilise depuis M2 un calcul de réseau DC basé sur les PTDF via `B_red`, LODF/reconstruction N-1, protection EENS/VoLL et quatre contrefactuels ; il reste un modèle de planification déterministe, et non un calcul de flux de charge des gestionnaires de réseau. L'actualisation à 1,8 % du calculateur est une préférence temporelle réelle délibérément faible ; la référence EC/CINEA de 3 % (économique) et 4 % (financière) est indiquée comme bande de sensibilité 1,8–3,0 % (`src_23`, `src_24`).

**Cadrage M7 :** `reliefRules` (`data/highways.json`) et `tsbShiftPct` sont des **hypothèses exogènes de report modal (entrées de scénario)**, pas un modèle endogène de demande, de choix d’itinéraire ou d’élasticité ; pour ces entrées le modèle teste de manière déterministe routage, groupement, capacité physique des arêtes (5 760 équiv. PL/jour par double voie), goulets et contre-pression. Le cadrage suit la littérature sur les élasticités (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`).

**Unité NUTS pull & no_data :** 279 régions NUTS-2, dont 226 avec valeur PIB/SPA ; 53 sans `gdp_pps` (UK 41, CH 7, PT 3, NL 2) sont explicitement `no_data`/`unclassified`, ne sont pas silencieusement fixées à `g = 100` et sont exclues des statistiques de classification (base n = 226). Delta est exprimé exclusivement en **points d’indice PPS (effet de niveau)**, pas en taux de croissance. Le seuil dur de 250 km est remplacé par une rampe cosinus continue sur 200–300 km ; preuves dans `tests/simulation.test.mjs`.

## 2. Analyse d'incertitude Monte-Carlo (M1)

`scripts/run_uncertainty.py` (bibliothèque standard Python) lit `config/model_runs.json` et `data/cost_model.json`, tire **N = 10 000** échantillons avec la graine fixe `20261225` (Latin Hypercube + copule gaussienne, rangs corrélés par Cholesky) et écrit `data/uncertainty_summary.json`.

**Distributions et corrélations (extrait) :** CAPEX/km triangulaire (18 ; 22,5 ; 35) M€ ; taux de report bêta(14,8 ; 6,4) limité à 20–85 % (moyenne ≈ 0,70, P05/P95 ≈ 52,7/84,7 %) ; prix du CO₂ triangulaire (150 ; 300 ; 400) €/t ; taux d'actualisation uniforme 1,8–3,0 % ; prix de tracé triangulaire (20 ; 26 ; 35) ct/km ; taux OPEX triangulaire (1,6 ; 2,2 ; 3,0) % ; facteurs multi-utility pour le cofinancement CCHT (0,5–1,5), le PV (0,8–1,2) et la dark fiber (0,625–1,75). Corrélations notamment CAPEX↔OPEX (+0,35), CAPEX↔facteur CCHT (+0,25), report↔prix du tracé (−0,35), prix du CO₂↔prix du tracé (+0,20).

**Contrôle de reproduction déterministe (réussi) :** CAPEX de base 3 675,0 M€, amortissement 54,6 ans, TCO 8 526,0 M€, NKI +360,6 M€ (BCR 1,054) ; les trois options multi-utility : CAPEX net 3 375,0 M€, amortissement 33,8 ans, TCO 6 273,0 M€, NKI +901,6 M€ ; les trois options + réserve de risque 25 % (uniforme sur CAPEX de base incl. nœuds) : CAPEX net **4 293,75 M€**, amortissement 53,9 ans, TCO **8 404,5 M€**, NKI **−755,1 M€** (BCR 0,902) ; base + réserve : CAPEX 4 593,75 M€, NKI −1 296,0 M€. Mode honnête : rebond 10 % −338 M€, déductions étape 9 13,36 % −573 M€, construction 3,5 ans +240,4 M€, combiné −644,4 M€. TCO actualisé (1,8 %) : TSB 6 627 vs rail 17 971 M€ = +11,3 Md€ ; sensibilité OPEX symétrique 2,2 % vs 2,2 % p.a. = +7,25 Md€ (trafic voyageurs de la LGV Dresde–Prague non inclus).

### Résultats (valeur actualisée du BCR sur 60 ans, M€ ; P10 / P50 / P90)

| Scénario | P10 | P50 | P90 | P(BCR > 0) | Amortissement P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Base (sans multi-utility, sans réserve) | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 66,6 ans | 9 456,3 |
| uniquement recettes PV | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 50,0 ans | 8 257,6 |
| uniquement cofinancement CCHT | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 55,5 ans | 8 740,3 |
| uniquement loyer dark fiber | −3 278,2 | −1 125,9 | +828,3 | 23,4 % | 60,0 ans | 9 058,8 |
| les trois options multi-utility | −2 714,9 | −617,0 | +1 318,0 | 34,7 % | 39,6 ans | 7 142,0 |
| Base + 25 % réserve de risque | −5 329,4 | −2 839,7 | −704,7 | 4,3 % | 132,7 ans | 11 820,3 |
| **les trois options + 25 % réserve de risque** | **−4 763,2** | **−2 338,0** | **−201,9** | **7,4 %** | **66,3 ans** | **9 505,1** |

*Remarque :* l'entrée ponctuelle déterministe (70 % de report, 22,5 M€/km, 300 €/t, 1,8 %) se situe au bord supérieur de la distribution ; c'est pourquoi les valeurs P50 sont plus pessimistes que la valeur ponctuelle. C'est voulu : les valeurs ponctuelles ne sont pas une espérance.

### Seuils de rentabilité (autres paramètres au niveau de référence)

| Seuil | Base | les trois options | les trois + réserve 25 % |
|---|---:|---:|---:|
| max. CAPEX/km pour BCR = 0 | 23,83 M€ | 25,83 M€ | 20,27 M€ |
| min. taux de report pour BCR = 0 | 66,39 % | 60,97 % | 77,56 % |
| min. prix du CO₂ pour BCR = 0 | 275,91 €/t | 239,78 €/t | 350,43 €/t |
| max. taux d'actualisation pour BCR = 0 | 2,19 % | 2,81 % | 1,05 % |
| min. prix du tracé pour un amortissement ≤ 60 ans | 24,95 ct/km | 18,35 ct/km | 24,59 ct/km |

**Facteurs moteurs (corrélation des rangs de Spearman avec le BCR, base) :** CAPEX/km −0,66 ; taux de report +0,52 ; prix du CO₂ +0,45 ; taux OPEX −0,41. Dans le scénario avec réserve, dominent CAPEX/km (−0,73), report (+0,47) et OPEX (−0,44).

**Interprétation Monte-Carlo (M1, N = 10 000, seed 20261225) :** la valeur ponctuelle +360,6 M€ (BCR 1,054) se situe au bord supérieur de la propre distribution. Base : NKI p10 −3 278, p50 −1 126, p90 +828 M€ ; P(NKI > 0) = 23,4 % ; payback médian 66,6 ans ; CAPEX médian 24,69 M€/km. Avec réserve de risque 25 % : P(NKI > 0) = **4,3 %** ; toutes options multi-utility : 34,7 % (avec réserve **7,4 %**). En projet fret isolé, le NKI est négatif dans la majorité des mondes modélisés ; la viabilité dépend du couplage sectoriel (panier énergie/CCHT), du groupement et du démarrage pilote par étapes (lot 0).

### 2.1 W3 : Scénarios MC honnêtes, FNPV/DSCR et TCO actualisé symétriquement

`scripts/run_uncertainty.py` étend l'analyse M1 avec les scénarios honnêtes `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer` et `honest_all_on_rampup` : déduction étape 9 de 13,36 % (rebond 10 % + entonnoir/backpressure 3,36 %), 4 années de chantier discrètes (courbe en S), ramp-up optionnel de 3 ans et le même waterfall de flux que `js/economics.js` (4 % réel, flotte, re-CAPEX aux années 20/30/40, impôt de 30 % avec report des pertes, réserve de démantèlement 0,15 %, dette de 40 % en annuité sur 30 ans, subvention de 10 % sur `totalCapex`). Chaque scénario rapporte en plus la FNPV à 4 %, le DSCR min, le funding gap et `P(DSCR >= 1,2)`. Le TCO MC compare TSB et la référence ferroviaire avec **le même** taux d'actualisation tiré par trajectoire (actualisation symétrique) ; en mode honnête, le TCO TSB suit la courbe de chantier et le démarrage différé des OPEX.

| Scénario MC honnête (N = 10 000) | NKI P10 / P50 / P90 (M€) | P(NKI > 0) | FNPV @ 4 % P50 (M€) | P(DSCR ≥ 1,2) | Avantage TCO actualisé P50 (M€) |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −3 832,3 / −1 904,9 / −222,4 | 7,0 % | −3 885,1 | 0,3 % | +9 898,4 |
| `honest_all_on` | −3 284,4 / −1 424,7 / +250,3 | 14,4 % | −2 928,4 | 10,4 % | +11 168,9 |
| `honest_all_on_risk_buffer` | −5 257,6 / −3 065,1 / −1 196,4 | 1,5 % | −4 440,7 | 0,3 % | +9 539,7 |
| `honest_all_on_rampup` | −5 265,4 / −3 110,9 / −1 278,7 | 1,2 % | −4 551,4 | 0,0 % | +9 612,3 |

Référence déterministe : P1 base honnête (chantier + 13,36 %) ENPV −644,4 M€ (BCR 0,899) ; all-on honnête ENPV −123,4 M€ (BCR 0,979), FNPV(C) @ 4 % −2 457,7 M€, DSCR min 0,941 (breach, distribution bloquée), funding gap 62,124 % (2 457,7 M€). Les pourcentages de funding gap sont bornés à 0–100 ; `P(DSCR >= 1,2)` reste faible dans tous les scénarios honnêtes (< 11 %).

**W5 bankability addendum:** P1 All-on honest break-even thresholds for `Min-DSCR >= 1.20` are 21.56 % grant in the separate `debt_reducing_grant` mode, 33.78 Mio. €/a HGÜ lease and 17.14 % Take-or-Pay uplift; the W1 `contract_base` grant share alone leaves DSCR unchanged at 0.941. Baulos 0 needs 75.33 % grant (`debt_reducing_grant`), 78.17 Mio. €/a lease or 147.94 % Take-or-Pay uplift for the 1.20 threshold, so it remains a grant/pilot corridor without a T2 bond case. MC W5 scenarios yield `P(DSCR >= 1.2)` of 70.3 % (`w5_grant_reduces_debt`), 44.8 % (`w5_hvdc_lease_path`, 40 Mio. €/a) and 32.0 % (`w5_take_or_pay_floor`, +20 %). Details in docs/05 section 5.2a and `data/uncertainty_summary.json#w5_sensitivity`.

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
- **Risque de chantier, rebond et autorisations :** le mode honnête du calculateur présente séparément et combinés rebond (10 %), déductions étape 9 (13,36 %) et 3,5 ans de construction (combiné −644,4 M€) ; dépassements dynamiques et retards d’autorisation restent à examiner, la réserve de 25 % n’est pas une preuve.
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


## 6. État de la recherche, positionnement scientifique & perspective européenne RTE-T

**État de la recherche et positionnement scientifique :** le projet se situe à l’intersection des infrastructures fret automatisées, des grands projets ferroviaires classiques, de l’analyse coûts-bénéfices standardisée et de la modélisation open source des systèmes énergétiques. La matrice positionne notre approche face à quatre classes de référence `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_04`, `src_08`.

| Dimension | TSB Europa-Backbone | Cargo Sous Terrain (CST) | LGV Dresde–Prague | BVWP 2030 / UBA MK 4.0 | PyPSA-Eur |
|---|---|---|---|---|---|
| Type de système et focus | Corridor fret et CCHT automatisé surélevé le long des autoroutes, incl. lot 0 | Système souterrain entièrement automatisé pour fret palettisé/petits colis | Nouvelle ligne ferroviaire conventionnelle avec tunnel de base des Monts-Métallifères | Cadre normatif d’évaluation des infrastructures fédérales (NKI, NKV/BCR) | Modèle d’optimisation intersectoriel du système énergétique européen|
| Tracé et emprise | Surélevé, groupement sur A3/A6/RTE-T, construction par l’avant, faible emprise | Entièrement souterrain, forte part de tunnels, hubs en surface uniquement | Long tunnel de base, impacts aux portails, longs délais de planification/chantier | Pas de tracé propre ; compare impacts, durée et emprise | Modèle nœuds-arcs basé sur ENTSO-E/OSM|
| Bénéfices fret vs voyageurs | Fret uniquement (conteneurs/BDF), pas de voyageurs | Fret uniquement (palettes/boîtes, pas de conteneurs maritimes 40 pieds) | Trafic mixte : voyageurs et fret (limite TCO centrale) | Évalue voyageurs et fret via des modules communs | Pas de routage physique transport/logistique|
| Couplage sectoriel et énergie | Intégré explicitement : CCHT, PV sur voie, cost_ledger sépare synergie de coût et interaction réseau | Secondaire (énergie/chaleur locale), pas de colonne CCHT suprarégionale | Pas de fonction CCHT couplée ; alimentation ferroviaire classique | Coûts climat (CO₂), mais pas d’évaluation couplée des congestions | Cœur de compétence : couplage sectoriel sur 8760 h (électricité, chaleur, H₂, stockage)|
| Méthode économique | NKI/BCR séparés, 1,8 %/3,0 %, MC N=10 000, déductions chantier/rebond, TCO actualisé | Business case privé (CAPEX/OPEX, tarif), pas d’ACE ouverte | ACE standard BVWP (NKV > 1,0), forte sensibilité chantier/tunnels | Gold standard de l’ACE infrastructurelle allemande (1,7 %, coûts externes) | Minimisation des coûts système (CAPEX+OPEX, prix fictifs), pas d’ACE transport|
| Financement et gouvernance | SCE : pool à deux étages, tranches T0/T1/T2, garde-fous anti-prise de contrôle exécutables | SA privée (UGüTG), participation classique | Financement budgétaire/UE CEF par l’État/DB/Tchéquie | Pas d’architecture de financement ou de propriété | Pas de couche financement, tranches ou gouvernance|
| Classe de modèle et reproductibilité | 100 % open source, node:test, injection de faute, REPRODUCIBILITY.md, 7 langues | Expertises/études de faisabilité propriétaires, pas de code ouvert | Évaluations publiques, mais non reproductibles comme dépôt exécutable | Manuels méthodologiques publics, modèles de trafic propriétaires | Gold standard open science : code Python et données ouverts|
| Limite principale | Hypothèses exogènes de report (pas de modèle de demande) ; snapshot DC-OPF au lieu de 8760 h ; paramètres TSB Cargo partiellement non validés | CAPEX tunnel élevé, longs délais, pas de conteneurs intermodaux | Chantier très long, risques de coûts (optimism bias), pas de synergie réseau | N’intègre ni couplage sectoriel ni allocation coopérative du risque | Pas de modélisation contre-pression fret, terminaux ou autorisations|

**Lacune de recherche et positionnement :****Réalisme Flyvbjerg et rigueur ACE standard :** le papier reprend la rigueur des cadres BVWP/UBA (séparation NKI/BCR, durée de chantier, rebond, incertitude) et montre ouvertement que le corridor fret isolé devient négatif dans la médiane Monte-Carlo (optimism bias de Flyvbjerg ; ACE standard `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Corridor surélevé et noyau pilote du lot 0 vs CAPEX tunnel :** face à Cargo Sous Terrain, le groupement le long des autoroutes évite un CAPEX tunnel extrême et permet la compatibilité conteneurs ainsi qu’un noyau pilote démarrable sans déploiement complet préalable.**Identité comptable cost_ledger vs engagement unitaire 8760 h :** face à PyPSA-Eur, le noyau DC-OPF/PTDF ne prétend pas à une optimisation chronologique 8760 h ; sa contribution est l’identité comptable exacte sans double comptage séparant synergie de coût et interaction physique du réseau `src_pypsa_eur_hoersch_2018`.**Gouvernance Ostrom comme code exécutable :** alors que la littérature sur la gouvernance polycentrique décrit surtout qualitativement la participation, le modèle traduit l’échelle de tranches, le transfer reset, l’art. 59 SCE-VO et le core cap de 10 % en invariants testables de façon déterministe et durcis contre l’injection de fautes `src_ostrom_1990_commons`.

**Positionnement dans le paysage européen des infrastructures RTE-T (état 2026) :** une dorsale européenne fret et CCHT ne doit pas être planifiée contre des grands projets déjà en chantier, mais s’insérer strictement de manière **complémentaire** dans l’architecture RTE-T révisée (règlement (UE) 2024/1679). L’inventaire distingue les corridors auxquels on se raccorde seulement et les goulets structurels où un système TSB+CCHT surélevé et indépendant de l’écartement apporte un véritable avantage systémique `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

| Grand projet / corridor | État du projet (fin 2026) | Positionnement stratégique pour TSB Europa-Backbone |
|---|---|---|
| Canal Seine-Nord Europe (France) | Chantier actif (écluses Montmacq/Oisy-le-Verger, pont-canal de la Somme attribué) ; mise en service 2033–2034 | Pas de construction parallèle, mais interface : l’Europe de l’Ouest renforce la liaison fluviale Paris–ports de la mer du Nord ; TSB complète à l’intérieur de l’Europe centrale comme liaison transversale rapide et résistante à la sécheresse.|
| Rail Baltica (Baltique–Pologne) | Plus de 40 % (~270 km) de la ligne principale phase 1 en travaux/prêts à l’appel d’offres ; objectif réaliste d’exploitation décalé en sept. 2026 vers le cadre budgétaire UE 2028–2034 (échéance UE formelle 2030) | Nœud de raccordement et référence de coût : illustre les risques de délais et de coûts des nouvelles lignes classiques (optimism bias selon Flyvbjerg). TSB ne construit pas en parallèle mais se raccorde via les nœuds polonais (Varsovie/Cracovie) au réseau à écartement normal.|
| Lisbonne–Madrid et botte italienne | Focus sur les maillons nationaux grande vitesse, trafic mixte et écartement | Faible valeur ajoutée pour les étapes cœur : secondaire pour l’axe de goulet bavarois-centre-européen ; en Italie seule la traversée des Alpes vers les ports de l’Adriatique nord (Trieste/Koper) reste pertinente.|
| Rhin–Danube et Baltique–mer Noire–Égée (Roumanie, Moldavie, Ukraine/Odessa) | Officiellement raccordés depuis la révision RTE-T via Lviv–Odessa et Bucarest–Chișinău–Odessa ; Moldavie 98 % voie large (1520 mm) et non électrifiée ; JASPERS estime la dorsale 1435 mm Ukraine/Moldavie à 11,5–15 Md€ ; étude Ungheni–Chișinău début 2028 seulement | Plus grand levier stratégique long terme (perspective 2035+) : comble les ruptures structurelles où rail conventionnel et navigation intérieure échouent pendant des décennies (écartement 1435/1520 mm + basses eaux du Danube).|

**Règle de complémentarité : combler les lacunes plutôt que construire en parallèle :** **(1) Noyau court terme (lot 0 Bavière) :** soulagement immédiat des goulets locaux (Feucht/A6, bayernhafen Nuremberg/GVZ) et franchissement indépendant de la météo du Danube supérieur sujet aux basses eaux et écluses jusqu’à Ratisbonne. **(2) Croix d’Europe centrale (étapes 1–5) :** groupement le long des autoroutes RTE-T surchargées vers Prague, Vienne et Budapest avec raccordement aux hubs ferroviaires et fluviaux existants – sans construction parallèle redondante avec Canal Seine-Nord Europe ou Rail Baltica. **(3) Option long terme sud-est et mer Noire (2035+) :** vers la mer Noire, le Danube décrit un long détour par les Portes de Fer, souffre des basses eaux climatiques et finit dans le delta écologiquement sensible. Une branche sud-est ultérieure via Ratisbonne → Vienne/Budapest → Roumanie (Constanța) ou comme raccourci direct du Danube via la Moldavie vers Odessa offre trois avantages structurels : **indépendance d’écartement** (pas de goulet milliardaire de conversion 1435/1520 mm, TSB n’utilisant pas la roue-rail classique), **résilience météo-climatique** (débit conteneurs planifiable toute l’année indépendamment des niveaux et écluses) et **couplage énergétique synchronisé** (le CCHT co-acheminé renforce la synchronisation Ukraine–Moldavie avec ENTSO-E existant depuis 2022) `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

**Délimitation méthodologique du business case :** la liaison sud-est/mer Noire (Roumanie, Moldavie, Odessa) n’est **délibérément pas incluse dans le business case court terme du lot 0** et n’entre pas dans les indicateurs déterministes NKI/BCR ou Monte-Carlo du noyau pilote. Elle sert exclusivement d’**option de déploiement stratégique** documentée dans le cadre de la perspective européenne RTE-T et de reconstruction, pour laquelle le lot 0 fournit la boîte à outils techniquement et coopérativement éprouvée.

### Quellen der Standardliteratur und Projektstände

`src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`. Reproduktion: `python3 scripts/run_uncertainty.py` und `node --test tests/simulation.test.mjs`.
