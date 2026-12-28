# TSB Europa-Backbone – Metodologia scientifica, incertezza e falsificabilità

> **Stato:** M1 (metodologia, incertezza Monte-Carlo, fonti) e M2 (nucleo PTDF/LODF/EENS in `js/power_core.mjs`, strato UMD `js/power_simulation.js`, suite di fixture `tests/power_simulation.test.mjs`, audit CI `coupling-rent-audits`) sono implementati. L'Ondata 2 aggiunge un ledger dei costi firmato e univoco con basi fisiche disgiunte, decomposizione della rendita di accoppiamento (sinergia di costo vs. interazione fisica di rete) e guardia anti-double-counting con prova di fault-injection. L'Ondata 3 genera l'adattatore UMD in modo deterministico dal nucleo ESM e verifica la deriva in CI.

## 1. Tassonomia del modello: cosa è osservato, pianificato e ipotizzato

| Livello | Contenuto nel progetto | Solidità |
|---|---|---|
| **Observed State** | Lavori in corso/avvisi autostradali (`src_09`), snapshot Energy-Charts (`src_20`, `cbet` vs. `cbpf`, generazione in MW, scambio in GW, fallback su 503), PIL/PPS Eurostat (`src_10`), fonti `src_01`–`src_10` | osservato/misurato; API live con timestamp, unità e fallback |
| **Engineering Design** | Topologia a maglia / catena, posa congiunta 525 kV, linee di interconnessione 380 kV, siti di convertitori/batterie, FV sulla via di corsa, tracciato di contorno | scelte progettuali, non previsioni |
| **Scenario Heuristics** | Quote di trasferimento, flusso sul lato àncora, effetto imbuto, contropressione, rebound, pull NUTS-2, preset elettrici, parametri di costo/BCR | ipotesi trasparenti ([Ipotesi di modello]); nessuna pretesa di equilibrio o fisica di rete |

**Chiarimento:** il modello di traffico (`js/simulation.js`) è un'**euristica deterministica di scenario e comunicazione** – non un equilibrio utente di Wardrop, non un modello di coda (M/D/c) e non un modello stocastico della domanda. Il modello elettrico (`js/power_core.mjs` con strato di compatibilità UMD `js/power_simulation.js`) utilizza dal M2 un calcolo DC di rete basato su PTDF tramite `B_red`, LODF/ricostruzione N-1, protezione EENS/VoLL e quattro controfattuali; resta un modello deterministico di pianificazione, non un calcolo dei flussi di carico dei gestori di rete. L'attualizzazione all'1,8 % del calcolatore è una preferenza temporale reale volutamente bassa; il benchmark EC/CINEA del 3 % (economico) rispettivamente 4 % (finanziario) viene indicato come banda di sensibilità 1,8–3,0 % (`src_23`, `src_24`).

**Inquadramento M7:** `reliefRules` (`data/highways.json`) e `tsbShiftPct` sono **input esogeni di trasferimento modale (input di scenario)**, non un modello endogeno di domanda, scelta di percorso o elasticità; per questi input il modello verifica deterministicamente routing, aggregazione, capacità fisica degli archi (5.760 equiv. camion/giorno per doppio binario), colli di bottiglia e contropressione. L’inquadramento segue la letteratura sulle elasticità (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`).

**Unità NUTS pull & no_data:** 279 regioni NUTS-2, di cui 226 con valore PIL/PPS; 53 senza `gdp_pps` (UK 41, CH 7, PT 3, NL 2) sono esplicitamente `no_data`/`unclassified`, non impostate silenziosamente a `g = 100` ed escluse dalla statistica di classificazione (base n = 226). Delta è espresso esclusivamente in **punti indice PPS (effetto di livello)**, non tassi di crescita. La soglia dura di 250 km è sostituita da una rampa coseno continua 200–300 km; prove in `tests/simulation.test.mjs`.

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

## 3. Implementazione M2: rete DC PTDF, N-1, EENS/VoLL e rendita di accoppiamento

### 3.1 Nucleo PTDF in `js/power_core.mjs` (strato UMD `js/power_simulation.js`)

- **Nodi/immissioni:** 23 zone di rete; immissione netta `P_inj,i` da eolico/FV, generazione/carico convenzionale, saldo attivo di trasferimento HVDC e accoppiamento settoriale TSB (trazione, gru, caricatori MCS meno FV sulla via di corsa e batterie). Il nodo di riferimento (slack) viene ridotto.
- **Rete CA:** suscettanze `b_e = 1/x_e`; matrice di Laplace ridotta `B_red`; inversione tramite Gauss-Jordan/LU, in cache; `PTDF ∈ R^{E×(N−1)}`, `f_AC = PTDF · P_inj,red`.
- **HVDC:** HVDC di base (SuedLink 4 GW, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE) e vene TSB accoppiate a 525 kV agiscono come **coppie di immissione/trasferimento controllabili** ai nodi convertitore, limitate da `converter_gw`/`hvdc_capacity_gw`; il sovraccarico termico riduce iterativamente il trasferimento → curtailment/ridispacciamento.
- **Unità/segni:** internamente MW (coerente con Energy-Charts `public_power`), KPI di UI in GW; `cbet`/`cbpf`: import positivo, export negativo.

### 3.2 N-1, LODF, EENS/VoLL

- **LODF:** flussi post-contingenza in caso di guasto di un lato CA `k` tramite LODF o nuova soluzione di `B_red^{(-k)}`; isole/diramazioni a fondo cieco forniscono un flag pulito di isola/EENS invece di `NaN`.
- **Screening delle contingenze:** `max_e |f_e^{(c)}|/F_e^max` per guasto; > 100 % → fabbisogno di ridispacciamento (MW).
- **EENS:** `EENS = Σ_{s,c} w_s · p_c · ΔP_unserved(s,c) · Δt`; monetizzazione tramite VoLL (ipotesi di modello esplicita con banda di sensibilità) più costi di ridispacciamento evitati. Orientamento a TYNDP 2024: flusso di carico DC, PTDF, N-1, EENS/VoLL, tassi Monte-Carlo di clima/guasti (`src_25`).

### 3.3 Schema snapshot `cbet`/`cbpf` e fallback

`power_snapshot` separa `generated_at`, `source`, `api_version`, `status`, `units` (`generation: MW`, `exchange_cbet: GW`, `physical_flow_cbpf: GW`), `sign_convention` (`import_positive_export_negative`), `countries` (`wind_mw`, `solar_mw`, `cbet_net_gw`, `cbpf_net_gw`, `neighbors_cbpf_gw`) e `fallback_reason`. In caso di HTTP 503, timeout, deviazione di schema o unità scambiate: `status: "fallback"`, `fallback_reason` impostato, **nessun badge live**; i valori limite termici vengono calibrati primariamente su `cbpf`, `cbet` serve da riferimento commerciale (fonti `src_20`, `src_25`).

### 3.4 Quattro controfattuali e rendita di accoppiamento

| Esecuzione | Trasporto | Rete elettrica | Scopo |
|---|---|---|---|
| Baseline `W_0` | Esistente/riferimento | Esistente/baseline NEP | punto di confronto controfattuale |
| `W_TSB` | Fase di espansione attiva | senza nuove vene TSB-HVDC | effetto isolato di trasporto/settore |
| `W_HVDC` | senza trasferimento TSB | con corridoio HVDC | effetto isolato di rete/ridispacciamento/EENS |
| `W_joint` | Fase di espansione attiva | HVDC 525 kV accoppiato + FV | esecuzione congiunta del sistema |

`ΔW_TSB = W_TSB − W_0`, `ΔW_HVDC = W_HVDC − W_0`, `ΔW_joint = W_joint − W_0` e **`ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`**. `ΔW_syn > 0`: sinergia reale (tratta condivisa, costi fissi inferiori, doppi interventi evitati); `ΔW_syn < 0`: cannibalizzazione/rafforzamento della congestione. Orizzonte, tasso di sconto (1,8 % vs. 3,0 %) e seed sono identici in tutte e quattro le esecuzioni.

#### 3.4.1 Ledger dei costi univoco e anti-double-counting

Ciascuna delle quattro esecuzioni è registrata come ledger firmato al valore attuale (`cost_ledger`, Mio. €); la somma delle righe PV `transport_benefit`, `transport_opex`, `tsb_capex`, `grid_redispatch_cost`, `grid_eens_cost`, `pv_energy_value` e `shared_corridor_cost_synergy` corrisponde esattamente al benessere `W` (tolleranza `< 1e-3` Mio. €). La rendita di accoppiamento è decomposta come `ΔW_syn = ΔW_sinergia_costi + ΔW_interazione_fisica_rete + ΔW_residuo_trasporto_CAPEX`; il residuo deve essere nullo. La sinergia di costo da tracciato condiviso (`shared_corridor_cost_synergy`) sorge solo nell'esecuzione `joint`, mentre l'interazione fisica di rete deriva esclusivamente dalle interazioni di costi di ridispacciamento/EENS e valore energetico FV tra trasporto/accoppiamento settoriale e rete (nell'esecuzione di riferimento senza effetti trasporto/settore la rendita può quindi essere interamente sinergia di costo).

Basi contabili disgiunte impediscono il double counting: il ridispacciamento è valorizzato solo su `edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw`; le deviazioni di isola/bilancio (`island_imbalance_mw`) non sono valorizzate in aggiunta come ridispacciamento, mentre l'EENS deriva solo da energia non servita (`eens_volume_mwh`). Il valore energetico FV è una riga separata (`capacity_mwp × ore equivalenti × €/kWh`) e non viene aggiunto al beneficio trasporto; beneficio trasporto (CO₂ + costi esterni), OPEX e CAPEX restano separati. Una guardia deterministica (`double_counting_guard`) verifica tutte le identità ledger/decomposizione e le regole di base; i test di fault-injection (`options.ledgerFaultInjection`: `island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) verificano che le violazioni siano rilevate.

### 3.5 Interfaccia del modulo e suite di fixture (`node --test`)

Funzione pura `computePowerSimulation({ grid, costModel, trafficState, snapshot, preset, contingencies, options, regime, n1Mode })` senza accesso DOM; deterministica, disaccoppiata da locale (valori grezzi identici in `de-DE`/`en-US`/`cs-CZ`/`pl-PL`). Fixture:
1. **Mini-rombo (4 nodi, lato parallelo `AC_12A/B`):** KCL `|Δ| < 1e-6` GW; linearità PTDF `f(2P)=2f(P)` e sovrapposizione; LODF vs. nuova soluzione `max|Δf| < 1e-4` GW; `isFinite()` per flussi ed EENS.
2. **Rete completa (23 zone):** preset `wind_north`, `solar_south`, `dunkelflaute`, `fallback`; N-1 su `hvdc_suedlink` + guasto convertitore.
3. **Contratto snapshot/fallback:** 503/timeout/campi mancanti/unità scambiate → `status: "fallback"`, `show_live_badge: false`, `reference_flow_type: "cbpf"`, simulazione funzionante.
4. **Saturazione del convertitore:** afflusso > `converter_gw`/`hvdc_capacity_gw` → strozzamento, curtailment > 0, bilancio energetico esatto.
5. **Controfattuali:** identità della rendita di accoppiamento `< 1e-3` Mio. €; monotonia con tasso di sconto 1,8 % → 3,0 %.
6. **Ledger dei costi & fault injection:** identità ledger `< 1e-3` Mio. €, `double_counting_guard.ok === true`, decomposizione esatta della rendita di accoppiamento; fault injection (`island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) deve attivare la guardia.

Riproduzione CI: `COUPLING_DISCOUNT_RATE=0.018|0.030 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-*.json node --test tests/power_simulation.test.mjs`; `artifacts/` non è versionato, i JSON di audit vengono caricati come artefatto del workflow `coupling-rent-audits`.

Fonte unica di verità (Ondata 3): `js/power_simulation.js` è generato deterministicamente da `js/power_core.mjs` (`node scripts/build_power_umd.mjs`); il passo CI `node scripts/build_power_umd.mjs --check` fallisce in caso di deriva. `map.html` carica ancora l'adattatore in modo sincrono come `<script>` classico, senza bundler né fase di build del sito.

### 3.6 MAUP, snapshot e confini del modello (perimetro peer-review)

- **MAUP (Modifiable Areal Unit Problem):** Il modello DC/PTDF/LODF aggrega la rete europea in **23 zone di rete** (`data/power_grid.json`). Flussi assoluti di linea, classifiche di congestione e allocazioni dipendono da questa aggregazione zonale e dal clustering dei nodi e non sono trasferibili a una rete di trasmissione completamente risolta. **Robuste** restano le identità (KCL, somma del ledger, identità della rendita di accoppiamento `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, conservazione pool/fondi) e le **differenze relative tra regimi** dei quattro controfattuali, purché tutte le esecuzioni usino la stessa aggregazione. I confini zonali sono assunzioni di modello; la sensibilità sub-zone/nodi resta ricerca aperta.
- **Semantica snapshot vs annuale:** `power_snapshot` (Energy-Charts `public_power`/`cbet`, `src_20`) è un **singolo snapshot di flusso di carico a un istante** (ultimo timestamp valido per paese), non una serie temporale di 8760 h. La potenza FV live usa il valore solare dello snapshot; l'EENS è estrapolata con `eens_hours` espliciti (default 8760 h) e il costo di ridispacciamento con `redispatchHoursPerYear` (default 1200 h). Cronologia, rampe, dispatch di accumulo, anni meteorologici e mercati infragiornalieri non sono rappresentati; l'estrapolazione annuale è un indicatore scalato, non una simulazione cronologica.
- **Contratto fallback `cbet`/`cbpf`:** `cbpf` (flusso fisico di frontiera) è il riferimento primario per i limiti termici, `cbet` (flusso commerciale) serve come riferimento di mercato. In caso di HTTP 503, timeout, schema errato, campi mancanti o unità scambiate vale rigorosamente: `status = "fallback"`, `fallback_reason` impostato, `show_live_badge = false`, `reference_flow_type = "cbpf"`, simulazione operativa su valori fallback. I valori fallback sono `[Ipotesi di modello]`, **non osservazioni**.
- **Non-claims del modello di rete:** Il modello è un **calcolo di pianificazione DC/PTDF/LODF senza perdite**, non un flusso di carico AC né un OPF. Esplicitamente **non** rappresentati: potenza reattiva, limiti di tensione/reattiva, potenza di cortocircuito, protezioni, stabilità transitoria/angolare, dinamica sub-secondo di frequenza e bilanciamento, tariffe di rete/equilibri di mercato, ottimizzazione del ridispacciamento o rete TSO completa. EENS e VoLL sono assunzioni di pianificazione esplicite con banda di sensibilità; i valori assoluti del `cost_ledger` dipendono da esse, mentre le identità e decomposizioni testate valgono esattamente a prescindere.
- **Riproduzione & provenance:** Comandi esatti, ambienti di esecuzione, indicatori attesi e separazione fonti/assunzioni sono in `REPRODUCIBILITY.md`; `scripts/check_provenance.py` controlla automaticamente in CI fonti, marker di assunzione, separazione `pilot_only` del lotto 0 e geometrie.

## 4. Falsificabilità e limitazioni

- **I percorsi Monte-Carlo non sono una previsione frequentista:** le probabilità sono pesi condizionali di scenario sotto ipotesi; forme di distribuzione e correlazioni sono impostabili e dichiarate in `config/model_runs.json`.
- **Rischio di cantiere, rebound e autorizzazioni:** la modalità onesta del calcolatore riporta separatamente e combinati rebound (10 %), deduzioni fase 9 (13,36 %) e 3,5 anni di costruzione (combinato −8.426,4 Mio. €); sforamenti dinamici e ritardi autorizzativi restano aperti, il buffer 25 % non è una prova.
- **Cannibalizzazione della ferrovia:** il riferimento ferroviario resta fisso; effetti di spostamento, interazioni di capacità e perdite di cambio non sono endogenizzati.
- **Rebound:** l'evidenza DfT (elasticità di capacità ~0,2; 10 % di capacità → 1–4 % di traffico indotto; `src_26`) sostiene la banda 5–25 %, ma non sostituisce alcun modello comportamentale.
- **Modello di pianificazione invece di flusso di carico del gestore di rete:** il calcolo M2 PTDF/LODF utilizza capacità arrotondate e reattanze sintetiche ([Ipotesi di modello]); non sostituisce alcun calcolo operativo di flusso di carico o di sicurezza di rete dei gestori del sistema di trasmissione.
- **Qualità dei dati:** Energy-Charts può fornire 503; cbet/cbpf possono differire; rischi di monopolio/interfaccia e questioni di governance sono trattati qualitativamente nel documento 03.

## 5. Fonti della metodologia (integrazione)

- `src_23`: CINEA Guide on economic appraisal for CEF-T transport projects (analisi incrementale, controfattuale, ENPV/ERR)
- `src_24`: EC CBA Guide / Economic Appraisal Vademecum 2021–2027 (3 % tasso di riferimento economico, 4 % finanziario)
- `src_25`: ENTSO-E TYNDP 2024 CBA Implementation Guidelines & Scenarios Methodology (PTDF, N-1, EENS/VoLL, Monte-Carlo)
- `src_26`: DfT (2018), Latest Evidence on Induced Travel Demand (elasticità di capacità ~0,2)

Riproduzione: `python3 scripts/run_uncertainty.py` → `data/uncertainty_summary.json` (seed 20261225, N = 10.000, deterministicamente identico alla ripetizione).


## 6. Stato della ricerca, posizionamento scientifico & prospettiva europea RTE-T

**Stato della ricerca e posizionamento scientifico:** il progetto si colloca all’intersezione tra infrastrutture merci automatizzate, grandi progetti ferroviari classici, analisi costi-benefici standardizzata e modellazione open source dei sistemi energetici. La matrice posiziona il nostro approccio rispetto a quattro classi di riferimento `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_04`, `src_08`.

| Dimensione | TSB Europa-Backbone | Cargo Sous Terrain (CST) | NBS Dresda–Praga | BVWP 2030 / UBA MK 4.0 | PyPSA-Eur |
|---|---|---|---|---|---|
| Tipo di sistema e focus | Corridoio merci e CCHT automatizzato sopraelevato lungo autostrade, incl. lotto 0 | Sistema sotterraneo completamente automatizzato per merci pallettizzate/piccole | Nuova linea ferroviaria convenzionale con tunnel di base dei Monti Metalliferi | Quadro normativo di valutazione per infrastrutture federali (NKI, NKV/BCR) | Modello di ottimizzazione intersettoriale del sistema energetico europeo|
| Tracciato e superficie | Sopraelevato, aggregazione su A3/A6/RTE-T, costruzione dall’avanzamento, bassa occupazione | Completamente sotterraneo, alta quota tunnel, hub solo in superficie | Lungo tunnel di base, impatti ai portali, lunghi tempi di pianificazione/cantiere | Nessun tracciato proprio; confronta impatti, tempi e consumo di suolo | Modello nodi-archi basato su ENTSO-E/OSM|
| Benefici merci vs passeggeri | Solo merci (container/BDF), nessun servizio passeggeri | Solo merci (pallet/scatole, nessun container marittimo 40 piedi) | Traffico misto: passeggeri e merci (limite TCO centrale) | Valuta passeggeri e merci con moduli comuni | Nessun routing fisico trasporto/logistica|
| Accoppiamento settoriale ed energia | Integrato esplicitamente: CCHT, FV sulla via, cost_ledger separa sinergia di costo e interazione rete | Secondario (energia/calore locale), nessuna dorsale CCHT sovraregionale | Nessuna funzione CCHT accoppiata; alimentazione ferroviaria ordinaria | Costi climatici (CO₂), ma nessuna valutazione accoppiata delle congestioni | Punto di forza: accoppiamento settoriale su 8760 h (elettricità, calore, H₂, accumuli)|
| Metodologia economica | NKI/BCR separati, 1,8 %/3,0 %, MC N=10.000, deduzioni cantiere/rebound, TCO attualizzato | Business case privato (CAPEX/OPEX, tariffa), nessuna ACB aperta | ACB standard BVWP (NKV > 1,0), alta sensibilità cantiere/tunnel | Gold standard ACB infrastrutturale tedesca (tasso 1,7 %, costi esterni) | Minimizzazione costi sistema (CAPEX+OPEX, prezzi ombra), nessuna ACB trasporti|
| Finanziamento e governance | SCE: pool a due stadi, tranche T0/T1/T2, guardie anti-scalata eseguibili | SA privata (UGüTG), partecipazione classica | Finanziamento bilancio/UE CEF da Stato/DB/Repubblica Ceca | Nessuna architettura finanziaria o di proprietà | Nessuno strato finanziario, tranche o governance|
| Classe di modello e riproducibilità | 100 % open source, node:test, fault injection, REPRODUCIBILITY.md, 7 lingue | Perizie/studi di fattibilità proprietari, nessun codice aperto | Valutazioni pubbliche, ma non riproducibili come repo eseguibile | Manuali metodologici pubblici, modelli di traffico proprietari | Gold standard open science: codice Python e dati aperti|
| Limite principale | Input esogeni di trasferimento (nessun modello domanda); snapshot DC-PTDF invece di 8760 h; parametri TSB Cargo in parte non validati | CAPEX tunnel elevato, lunghi tempi, nessun container intermodale | Cantiere molto lungo, rischi di costo (optimism bias), nessuna sinergia energetica | Non modella accoppiamento settoriale o allocazione cooperativa del rischio | Nessuna modellazione di contropressione merci, terminal o autorizzazioni|

**Lacuna di ricerca e posizionamento:****Realismo di Flyvbjerg e rigore ACB standard:** il paper adotta il rigore dei quadri BVWP/UBA (separazione NKI/BCR, tempi di cantiere, rebound, incertezza) e mostra apertamente che il corridoio merci isolato diventa negativo nella mediana Monte Carlo (optimism bias di Flyvbjerg; ACB standard `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Corridoio sopraelevato e nucleo pilota lotto 0 vs CAPEX tunnel:** rispetto a Cargo Sous Terrain, l’aggregazione lungo autostrade evita CAPEX tunnel estremi e consente compatibilità container e un nucleo pilota avviabile senza previa espansione completa.**Identità contabile cost_ledger vs unit commitment 8760 h:** rispetto a PyPSA-Eur, il nucleo DC-PTDF/PTDF non pretende ottimizzazione cronologica 8760 h; il contributo è l’identità contabile esatta senza doppio conteggio che separa sinergia di costo e interazione fisica di rete `src_pypsa_eur_hoersch_2018`.**Governance Ostrom come codice eseguibile:** mentre la letteratura sulla governance policentrica descrive la partecipazione soprattutto qualitativamente, il modello traduce scala tranche, transfer reset, art. 59 SCE-VO e core cap 10 % in invarianti testabili deterministicamente e rafforzate contro fault injection `src_ostrom_1990_commons`.

**Posizionamento nel paesaggio infrastrutturale europeo RTE-T (stato 2026):** una dorsale europea merci e CCHT non deve essere pianificata contro grandi progetti già in cantiere, ma inserirsi rigorosamente in modo **complementare** nell’architettura RTE-T revisionata (regolamento (UE) 2024/1679). La ricognizione separa corridoi a cui solo collegarsi e colli di bottiglia strutturali dove un sistema TSB+CCHT sopraelevato e indipendente dallo scartamento offre un vero vantaggio sistemico `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

| Grande progetto / corridoio | Stato del progetto (fine 2026) | Posizionamento strategico per TSB Europa-Backbone |
|---|---|---|
| Canal Seine-Nord Europe (Francia) | Cantiere attivo (chiuse Montmacq/Oisy-le-Verger, ponte-canale della Somme aggiudicato); apertura 2033–2034 | Nessuna costruzione parallela, ma interfaccia: l’Europa occidentale rafforza il collegamento fluviale Parigi–porti del Mare del Nord; TSB completa nell’entroterra centroeuropeo come rapido collegamento trasversale resistente alla siccità.|
| Rail Baltica (Baltico–Polonia) | Oltre 40 % (~270 km) della linea principale fase 1 in costruzione/pronta a gara; obiettivo realistico di esercizio spostato a settembre 2026 nel quadro di bilancio UE 2028–2034 (termine UE formale 2030) | Nodo di raccordo e riferimento di costo: dimostra rischi di tempi e costi delle nuove linee classiche (optimism bias secondo Flyvbjerg). TSB non costruisce in parallelo ma si collega tramite nodi polacchi (Varsavia/Cracovia) alla rete a scartamento normale.|
| Lisbona–Madrid e stivale italiano | Focus su collegamenti nazionali alta velocità, traffico misto e scartamento | Basso valore aggiunto per le fasi nucleo: secondario per l’asse critico bavarese-centroeuropeo; in Italia resta rilevante solo l’attraversamento alpino verso i porti dell’Adriatico nord (Trieste/Capodistria).|
| Reno–Danubio e Baltico–Mar Nero–Egeo (Romania, Moldavia, Ucraina/Odessa) | Ufficialmente collegati dalla revisione RTE-T via Leopoli–Odessa e Bucarest–Chișinău–Odessa; Moldavia 98 % scartamento largo (1520 mm) e non elettrificata; JASPERS stima la dorsale 1435 mm Ucraina/Moldavia a 11,5–15 Mrd€; studio Ungheni–Chișinău solo inizio 2028 | Massima leva strategica di lungo periodo (prospettiva 2035+): chiude le fratture strutturali dove ferrovia convenzionale e navigazione interna falliscono per decenni (scartamento 1435/1520 mm + bassa acqua del Danubio).|

**Regola di complementarità: colmare lacune invece di costruire in parallelo:** **(1) Nucleo di breve periodo (lotto 0 Baviera):** alleggerimento immediato dei colli locali (Feucht/A6, bayernhafen Norimberga/GVZ) e superamento indipendente dal meteo del Danubio superiore soggetto a bassa acqua e chiuse fino a Ratisbona. **(2) Croce dell’Europa centrale (fasi 1–5):** aggregazione lungo autostrade RTE-T congestionate verso Praga, Vienna e Budapest con raccordo agli hub ferroviari e fluviali esistenti – senza costruzione parallela ridondante a Canal Seine-Nord Europe o Rail Baltica. **(3) Opzione di lungo periodo sud-est e Mar Nero (2035+):** verso il Mar Nero il Danubio compie un lungo giro attraverso le Porte di Ferro, soffre di bassa acqua climatica e termina nel delta ecologicamente sensibile. Un ramo sud-est successivo via Ratisbona → Vienna/Budapest → Romania (Costanza) o come scorciatoia diretta del Danubio via Moldavia verso Odessa offre tre vantaggi strutturali: **indipendenza dallo scartamento** (nessun collo miliardario di riconversione 1435/1520 mm, poiché TSB non usa ruota-rotaia convenzionale), **resilienza meteo-climatica** (throughput container pianificabile tutto l’anno indipendentemente da livelli e chiuse) e **accoppiamento energetico sincronizzato** (il CCHT co-posato rafforza la sincronizzazione Ucraina–Moldavia con ENTSO-E esistente dal 2022) `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

**Delimitazione metodologica dal business case:** il collegamento sud-est/Mar Nero (Romania, Moldavia, Odessa) **deliberatamente non fa parte del business case di breve periodo del lotto 0** e non entra negli indicatori deterministici NKI/BCR o Monte Carlo del nucleo pilota. Serve esclusivamente come **opzione di espansione strategica** documentata nel quadro della prospettiva europea RTE-T e ricostruzione, per la quale il lotto 0 fornisce il kit tecnicamente e cooperativamente collaudato.

### Quellen der Standardliteratur und Projektstände

`src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`. Reproduktion: `python3 scripts/run_uncertainty.py` und `node --test tests/simulation.test.mjs`.
