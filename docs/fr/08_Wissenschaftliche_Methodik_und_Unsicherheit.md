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

## 2. Monte Carlo uncertainty analysis (M1)

`scripts/run_uncertainty.py` reads `config/model_runs.json` and `data/cost_model.json`, draws **N = 10,000** samples with fixed seed `20261225` (Latin Hypercube + Gaussian copula) and writes `data/uncertainty_summary.json`.

**Distributions and correlations (excerpt):** CAPEX/km triangular (18; 22.5; 35) €m; modal shift Beta(14.8; 6.4) bounded 20–85 %; CO₂ price triangular (150; 300; 400) €/t; discount rate uniform 1.8–3.0 %; route price triangular (20; 26; 35) ct/km; OPEX rate triangular (1.6; 2.2; 3.0) %; multi-utility factors HVDC (0.5–1.5), PV (0.8–1.2), dark fibre (0.625–1.75).

**Deterministic reproduction check (passed):** base CAPEX €3,675.0m, OPEX €241.5m/yr (incl. electricity €160.7m), discounted TCO €13,758.3m, NKI **−€8,782.7m** (BCR 0.297); without external costs −€10,107.4m (BCR 0.191). All-on (PV + HVDC + fibre): gross CAPEX €3,890.0m, net €3,590.0m, TCO €14,181.7m, NKI **−€9,170.3m** (BCR 0.288). All-on + 25 % risk buffer: gross €4,808.75m, net €4,508.75m, OPEX €266.46m/yr, TCO €23,042.7m, NKI **−€10,827.0m** (BCR 0.255). Base + risk buffer: CAPEX €4,593.75m, NKI −€10,439.3m (BCR 0.262). Honest mode: 10 % rebound and stage-9 deduction 13.36 % remain at −€8,782.7m due to the capacity cap; construction 3.5 yrs −€8,426.4m (BCR 0.294; without external costs −€9,682.1m / 0.189); ramp-up −€8,296.9m. Discounted TCO (1.8 %): TSB €13,758.3m vs rail €14,799.8m = +€1,041.4m; symmetric OPEX sensitivity 2.2 % vs 2.2 % p.a. = +€2,537.0m undiscounted (passenger benefits excluded).

### Results (NKI present value 60 years, €m; P10 / P50 / P90)

| Scenario | P10 | P50 | P90 | P(NKI > 0) | Payback P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Base (no multi-utility, no buffer) | −16,541.4 | −11,381.5 | −8,190.7 | 0.0 % | > 60 yrs | 24,849.6 |
| PV revenues only | −16,915.2 | −11,744.0 | −8,541.7 | 0.0 % | > 60 yrs | 25,399.7 |
| HVDC co-financing only | −16,541.4 | −11,381.5 | −8,190.7 | 0.0 % | > 60 yrs | 24,849.6 |
| Dark-fibre lease only | −16,550.6 | −11,390.0 | −8,198.8 | 0.0 % | > 60 yrs | 24,863.2 |
| all three multi-utility options | −16,923.6 | −11,752.1 | −8,550.2 | 0.0 % | > 60 yrs | 25,413.5 |
| Base + 25 % risk buffer | −20,167.2 | −13,697.2 | −9,757.3 | 0.0 % | > 60 yrs | 28,427.0 |
| **all three options + 25 % risk buffer** | **−20,538.5** | **−14,060.5** | **−10,118.3** | **0.0 %** | **> 60 yrs** | **28,987.6** |

*Note:* The deterministic point input (70 % shift, €22.5m/km, €300/t, 1.8 %) sits at the upper edge; P50 values are deliberately more pessimistic and are not an expected value.

### Break-even thresholds (other parameters at baseline)

| Threshold | Base | all three options | all three + 25 % buffer |
|---|---:|---:|---:|
| max CAPEX/km for NKI = 0 | n/a (unreachable) | n/a | n/a |
| min shift for NKI = 0 | n/a (capacity cap) | n/a | n/a |
| min CO₂ price for NKI = 0 | n/a | n/a | n/a |
| max discount rate for NKI = 0 | n/a | n/a | n/a |
| min route price for payback ≤ 60 yrs | 100.12 ct/km | 92.64 ct/km | 104.38 ct/km |

**Drivers (Spearman rank correlation with NKI, base):** CAPEX/km −0.962; OPEX rate −0.462; HVDC factor −0.252; CO₂ price +0.115; external costs +0.080; others < 0.07. CAPEX/km and OPEX dominate in the buffer scenario.

**Monte Carlo interpretation (M1, N = 10,000, seed 20261225):** base p10/p50/p90 **−€16,541.4 / −€11,381.5 / −€8,190.7m**; P(NKI > 0) = **0.0 %**; median CAPEX €36.17m/km; distribution locked in **100 %**. `honest_all_on` P50 **−€11,160.7m** (BCR 0.200; without external costs −€12,223.5m / 0.123), P(NKI > 0) = 0.0 %, distribution locked in 100 %. Viability depends on grants/de-risking, sector coupling, bundling and pilot start (Package 0).

### 2.1 W3: Honest MC scenarios, FNPV/DSCR and symmetrically discounted TCO

`scripts/run_uncertainty.py` runs the honest scenarios `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer` and `honest_all_on_rampup`: stage-9 deduction 13.36 %, 4 discrete construction years, optional 3-year ramp-up and the same cashflow waterfall as `js/economics.js` (4 % real, fleet, re-CAPEX years 20/30/40, 30 % tax, 0.15 % decommissioning reserve, 40 % debt, 10 % grant). Each scenario reports FNPV at 4 %, min DSCR, funding gap and `P(DSCR >= 1.2)`; MC TCO uses the same discount rate drawn per path.

| Honest MC scenario (N = 10,000) | NKI P10 / P50 / P90 (€m) | P(NKI > 0) | FNPV @ 4 % P50 (€m) | P(DSCR ≥ 1.2) | Discounted TCO advantage P50 (€m) |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −15,700.6 / −10,800.2 / −7,769.1 | 0.0 % | −10,280.0 | 0.0 % | −1,409.0 |
| `honest_all_on` | −16,047.1 / −11,160.7 / −8,108.1 | 0.0 % | −9,791.1 | 0.0 % | −1,793.3 |
| `honest_all_on_risk_buffer` | −19,497.3 / −13,353.0 / −9,594.4 | 0.0 % | −11,852.2 | 0.0 % | −4,204.0 |
| `honest_all_on_rampup` | −19,212.2 / −13,151.8 / −9,452.3 | 0.0 % | −11,921.1 | 0.0 % | −3,919.5 |

Deterministic reference: P1 base honest (construction + 13.36 %) ENPV −€8,426.4m (BCR 0.294); All-on honest ENPV −€9,170.3m (BCR 0.288), FNPV(C) @ 4 % −€7,143.9m, min DSCR −1.574 (`breach`, locked), funding gap 100.0 % (€7,143.9m). `P(DSCR >= 1.2)` is 0.0 % in all honest scenarios.

**W5 bankability addendum:** break-even for `Min-DSCR >= 1.20`: P1 All-on grant 100 % (boundary, debt-free), HVDC lease €249.6515m/yr, Take-or-Pay unreachable (null); P1 base grant 100 %, lease €286.3253m/yr, Take-or-Pay null; Package 0 grant 100 %, lease €162.9256m/yr, Take-or-Pay null. W5 MC scenarios yield `P(DSCR >= 1.2) = 0.0 %` (`w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor`) and 100 % locked distribution. Details in docs/05 section 5.2a and `data/uncertainty_summary.json#w5_sensitivity`.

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
- **Risque de chantier, rebond et autorisations :** le mode honnête du calculateur présente séparément et combinés rebond (10 %), déductions étape 9 (13,36 %) et 3,5 ans de construction (combiné −8.426,4 M€) ; dépassements dynamiques et retards d’autorisation restent à examiner, la réserve de 25 % n’est pas une preuve.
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
| Limite principale | Hypothèses exogènes de report (pas de modèle de demande) ; snapshot DC-PTDF au lieu de 8760 h ; paramètres TSB Cargo partiellement non validés | CAPEX tunnel élevé, longs délais, pas de conteneurs intermodaux | Chantier très long, risques de coûts (optimism bias), pas de synergie réseau | N’intègre ni couplage sectoriel ni allocation coopérative du risque | Pas de modélisation contre-pression fret, terminaux ou autorisations|

**Lacune de recherche et positionnement :****Réalisme Flyvbjerg et rigueur ACE standard :** le papier reprend la rigueur des cadres BVWP/UBA (séparation NKI/BCR, durée de chantier, rebond, incertitude) et montre ouvertement que le corridor fret isolé devient négatif dans la médiane Monte-Carlo (optimism bias de Flyvbjerg ; ACE standard `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Corridor surélevé et noyau pilote du lot 0 vs CAPEX tunnel :** face à Cargo Sous Terrain, le groupement le long des autoroutes évite un CAPEX tunnel extrême et permet la compatibilité conteneurs ainsi qu’un noyau pilote démarrable sans déploiement complet préalable.**Identité comptable cost_ledger vs engagement unitaire 8760 h :** face à PyPSA-Eur, le noyau DC-PTDF/PTDF ne prétend pas à une optimisation chronologique 8760 h ; sa contribution est l’identité comptable exacte sans double comptage séparant synergie de coût et interaction physique du réseau `src_pypsa_eur_hoersch_2018`.**Gouvernance Ostrom comme code exécutable :** alors que la littérature sur la gouvernance polycentrique décrit surtout qualitativement la participation, le modèle traduit l’échelle de tranches, le transfer reset, l’art. 59 SCE-VO et le core cap de 10 % en invariants testables de façon déterministe et durcis contre l’injection de fautes `src_ostrom_1990_commons`.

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
