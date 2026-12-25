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

## 2. Analisi di incertezza Monte-Carlo (M1)

`scripts/run_uncertainty.py` (libreria standard di Python) legge `config/model_runs.json` e `data/cost_model.json`, estrae **N = 10.000** campioni con seed fisso `20261225` (Latin Hypercube + Gauss copula, ranghi correlati Cholesky) e scrive `data/uncertainty_summary.json`.

**Distribuzioni e correlazioni (estratto):** CAPEX/km triangolare (18; 22,5; 35) Mio. €; quota di trasferimento Beta(14,8; 6,4) limitata a 20–85 % (media ≈ 0,70, P05/P95 ≈ 52,7/84,7 %); prezzo CO₂ triangolare (150; 300; 400) €/t; tasso di sconto uniforme 1,8–3,0 %; prezzo di tratta triangolare (20; 26; 35) ct/km; tasso OPEX triangolare (1,6; 2,2; 3,0) %; fattori multi-utility per co-finanziamento HVDC (0,5–1,5), FV (0,8–1,2) e dark fiber (0,625–1,75). Correlazioni tra cui CAPEX↔OPEX (+0,35), CAPEX↔fattore HVDC (+0,25), trasferimento↔prezzo di tratta (−0,35), prezzo CO₂↔prezzo di tratta (+0,20).

**Verifica deterministica di riproduzione (superata):** CAPEX base 3.675,0 Mio. €, ammortamento 54,6 anni, TCO 8.526,0 Mio. €, NKI +360,6 Mio. € (BCR 1,054); tutte e tre le opzioni multi-utility: CAPEX netto 3.375,0 Mio. €, ammortamento 33,8 anni, TCO 6.273,0 Mio. €, NKI +901,6 Mio. €; tutte e tre + buffer di rischio 25 % (uniforme su CAPEX base incl. nodi): CAPEX netto **4.293,75 Mio. €**, ammortamento 53,9 anni, TCO **8.404,5 Mio. €**, NKI **−755,1 Mio. €** (BCR 0,902); base + buffer: CAPEX 4.593,75 Mio. €, NKI −1.296,0 Mio. €. Modalità onesta: rebound 10 % −338 Mio. €, deduzioni fase 9 13,36 % −573 Mio. €, costruzione 3,5 anni +240,4 Mio. €, combinato −644,4 Mio. €. TCO attualizzato (1,8 %): TSB 6.627 vs ferrovia 17.971 Mio. € = +11,3 Mrd€; sensibilità OPEX simmetrica 2,2 % vs 2,2 % p.a. = +7,25 Mrd€ (traffico passeggeri NBS Dresda–Praga escluso).

### Risultati (valore attuale netto BCR 60 anni, Mio. €; P10 / P50 / P90)

| Scenario | P10 | P50 | P90 | P(BCR > 0) | Ammortamento P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Base (senza multi-utility, senza buffer) | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 66,6 anni | 9.456,3 |
| solo ricavi FV | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 50,0 anni | 8.257,6 |
| solo co-finanziamento HVDC | −2.714,9 | −617,0 | +1.318,0 | 34,7 % | 55,5 anni | 8.740,3 |
| solo canone dark fiber | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 60,0 anni | 9.058,8 |
| tutte e tre le opzioni multi-utility | −2.714,9 | −617,0 | +1.318,0 | 34,7 % | 39,6 anni | 7.142,0 |
| Base + 25 % buffer di rischio | −5.329,4 | −2.839,7 | −704,7 | 4,3 % | 132,7 anni | 11.820,3 |
| **tutte e tre le opzioni + 25 % buffer di rischio** | **−4.763,2** | **−2.338,0** | **−201,9** | **7,4 %** | **66,3 anni** | **9.505,1** |

*Nota:* l'input puntuale deterministico (70 % di trasferimento, 22,5 Mio. €/km, 300 €/t, 1,8 %) si trova al margine superiore della distribuzione; per questo i valori P50 risultano più pessimistici del valore puntuale. È voluto: i valori puntuali non sono un valore atteso.

### Soglie di break-even (altri parametri alla baseline)

| Soglia | Base | tutte e tre le opzioni | tutte e tre + 25 % buffer |
|---|---:|---:|---:|
| max. CAPEX/km per BCR = 0 | 23,83 Mio. € | 25,83 Mio. € | 20,27 Mio. € |
| min. quota di trasferimento per BCR = 0 | 66,39 % | 60,97 % | 77,56 % |
| min. prezzo CO₂ per BCR = 0 | 275,91 €/t | 239,78 €/t | 350,43 €/t |
| max. tasso di sconto per BCR = 0 | 2,19 % | 2,81 % | 1,05 % |
| min. prezzo di tratta per ammortamento ≤ 60 anni | 24,95 ct/km | 18,35 ct/km | 24,59 ct/km |

**Driver (correlazione di rango di Spearman con BCR, base):** CAPEX/km −0,66; quota di trasferimento +0,52; prezzo CO₂ +0,45; tasso OPEX −0,41. Nello scenario con buffer dominano CAPEX/km (−0,73), trasferimento (+0,47) e OPEX (−0,44).

**Lettura Monte Carlo (M1, N = 10.000, seed 20261225):** il valore puntuale +360,6 Mio. € (BCR 1,054) si trova al margine superiore della distribuzione propria. Base: NKI p10 −3.278, p50 −1.126, p90 +828 Mio. €; P(NKI > 0) = 23,4 %; payback mediano 66,6 anni; CAPEX mediano 24,69 Mio. €/km. Con buffer 25 %: P(NKI > 0) = **4,3 %**; tutte le opzioni multi-utility: 34,7 % (con buffer **7,4 %**). Come progetto merci isolato il NKI è negativo nella maggioranza dei mondi; la sostenibilità dipende da accoppiamento settoriale (paniere energia/CCHT), aggregazione e avvio pilota per fasi (lotto 0).

### 2.1 W3: Scenari MC onesti, FNPV/DSCR e TCO attualizzato simmetricamente

`scripts/run_uncertainty.py` estende l'analisi M1 con gli scenari onesti `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer` e `honest_all_on_rampup`: deduzione fase 9 del 13,36 % (rebound 10 % + imbuto/backpressure 3,36 %), 4 anni di cantiere discreti (curva a S), ramp-up opzionale di 3 anni e lo stesso waterfall di cassa di `js/economics.js` (4 % reale, flotta, re-CAPEX negli anni 20/30/40, imposta del 30 % con riporto perdite, riserva di smantellamento 0,15 %, debito 40 % come annualità trentennale, contributo 10 % su `totalCapex`). Ogni scenario riporta inoltre FNPV al 4 %, DSCR min, funding gap e `P(DSCR >= 1,2)`. Il TCO MC confronta TSB e riferimento ferroviario con **lo stesso** tasso di sconto estratto per percorso (attualizzazione simmetrica); in modalità onesta il TCO TSB segue la curva di cantiere e l'avvio differito degli OPEX.

| Scenario MC onesto (N = 10.000) | NKI P10 / P50 / P90 (M€) | P(NKI > 0) | FNPV @ 4 % P50 (M€) | P(DSCR ≥ 1,2) | Vantaggio TCO attualizzato P50 (M€) |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −3.832,3 / −1.904,9 / −222,4 | 7,0 % | −3.885,1 | 0,3 % | +9.898,4 |
| `honest_all_on` | −3.284,4 / −1.424,7 / +250,3 | 14,4 % | −2.928,4 | 10,4 % | +11.168,9 |
| `honest_all_on_risk_buffer` | −5.257,6 / −3.065,1 / −1.196,4 | 1,5 % | −4.440,7 | 0,3 % | +9.539,7 |
| `honest_all_on_rampup` | −5.265,4 / −3.110,9 / −1.278,7 | 1,2 % | −4.551,4 | 0,0 % | +9.612,3 |

Riferimento deterministico: P1 base onesto (cantiere + 13,36 %) ENPV −644,4 M€ (BCR 0,899); all-on onesto ENPV −123,4 M€ (BCR 0,979), FNPV(C) @ 4 % −2.457,7 M€, DSCR min 0,941 (breach, distribuzione bloccata), funding gap 62,124 % (2.457,7 M€). Le percentuali di funding gap sono limitate a 0–100; `P(DSCR >= 1,2)` è bassa in tutti gli scenari onesti (< 11 %).

**W5 bankability addendum:** P1 All-on honest break-even thresholds for `Min-DSCR >= 1.20` are 21.56 % grant in the separate `debt_reducing_grant` mode, 33.78 Mio. €/a HGÜ lease and 17.14 % Take-or-Pay uplift; the W1 `contract_base` grant share alone leaves DSCR unchanged at 0.941. Baulos 0 needs 75.33 % grant (`debt_reducing_grant`), 78.17 Mio. €/a lease or 147.94 % Take-or-Pay uplift for the 1.20 threshold, so it remains a grant/pilot corridor without a T2 bond case. MC W5 scenarios yield `P(DSCR >= 1.2)` of 70.3 % (`w5_grant_reduces_debt`), 44.8 % (`w5_hvdc_lease_path`, 40 Mio. €/a) and 32.0 % (`w5_take_or_pay_floor`, +20 %). Details in docs/05 section 5.2a and `data/uncertainty_summary.json#w5_sensitivity`.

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
- **Rischio di cantiere, rebound e autorizzazioni:** la modalità onesta del calcolatore riporta separatamente e combinati rebound (10 %), deduzioni fase 9 (13,36 %) e 3,5 anni di costruzione (combinato −644,4 Mio. €); sforamenti dinamici e ritardi autorizzativi restano aperti, il buffer 25 % non è una prova.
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
| Limite principale | Input esogeni di trasferimento (nessun modello domanda); snapshot DC-OPF invece di 8760 h; parametri TSB Cargo in parte non validati | CAPEX tunnel elevato, lunghi tempi, nessun container intermodale | Cantiere molto lungo, rischi di costo (optimism bias), nessuna sinergia energetica | Non modella accoppiamento settoriale o allocazione cooperativa del rischio | Nessuna modellazione di contropressione merci, terminal o autorizzazioni|

**Lacuna di ricerca e posizionamento:****Realismo di Flyvbjerg e rigore ACB standard:** il paper adotta il rigore dei quadri BVWP/UBA (separazione NKI/BCR, tempi di cantiere, rebound, incertezza) e mostra apertamente che il corridoio merci isolato diventa negativo nella mediana Monte Carlo (optimism bias di Flyvbjerg; ACB standard `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Corridoio sopraelevato e nucleo pilota lotto 0 vs CAPEX tunnel:** rispetto a Cargo Sous Terrain, l’aggregazione lungo autostrade evita CAPEX tunnel estremi e consente compatibilità container e un nucleo pilota avviabile senza previa espansione completa.**Identità contabile cost_ledger vs unit commitment 8760 h:** rispetto a PyPSA-Eur, il nucleo DC-OPF/PTDF non pretende ottimizzazione cronologica 8760 h; il contributo è l’identità contabile esatta senza doppio conteggio che separa sinergia di costo e interazione fisica di rete `src_pypsa_eur_hoersch_2018`.**Governance Ostrom come codice eseguibile:** mentre la letteratura sulla governance policentrica descrive la partecipazione soprattutto qualitativamente, il modello traduce scala tranche, transfer reset, art. 59 SCE-VO e core cap 10 % in invarianti testabili deterministicamente e rafforzate contro fault injection `src_ostrom_1990_commons`.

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
