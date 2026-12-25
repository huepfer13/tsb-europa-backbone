# TSB Europa-Backbone – Rete elettrica integrata, strato HVDC e simulazione accoppiata dei settori

> **Parte di pianificazione pubblica:** questo documento descrive il modello deterministico di rete elettrica integrata e di accoppiamento settoriale della mappa (`map.html`) e del paper (`paper.html`). Tutti i parametri di rete, le reattanze, i bilanci di zona, le potenze dei convertitori, le batterie e le ipotesi di carico settoriale sono **ipotesi di modello [Ipotesi di modello]** (`src_18`, `src_20`, `src_21`, `src_22`) e non una riproduzione della rete dei gestori del sistema di trasmissione.

## 1. Scopo e architettura

La piattaforma estende la simulazione del trasporto merci con uno strato commutabile di **HVDC / trasmissione a corrente continua** – «Rete elettrica integrata e HVDC (525 kV)» – nonché una **simulazione accoppiata dei settori** tra flusso merci TSB e rete elettrica. L'idea guida resta **«meglio E peggio»**: accanto ad alleggerimento e autosufficienza vengono indicati apertamente saturazione dei convertitori, flussi ad anello (loop flows), sovraccarichi delle linee di interconnessione a 380 kV e taglio della produzione (curtailment) forzato.

L'implementazione resta completamente statica e senza build-step:

| Componente | File | Compito |
|---|---|---|
| Dati di rete | `data/power_grid.json` | Zone, convertitori, HVDC di base, linee di interconnessione 380 kV, lati TSB-HVDC (fase 1–9), scenari di carico, parametri di modello |
| Motore di simulazione | `js/power_simulation.js` | Flusso di potenza DC (B-theta), accoppiamento settoriale, saturazione/curtailment, alleggerimento da ridispacciamento, ridistribuzione N-1 |
| Collector live | `scripts/fetch_live_power.py` | Energy-Charts `public_power` e `cbet`, scrive `power_snapshot` in `data/live_snapshot.json` |
| UI della mappa | `map.html`, `js/app.js`, `css/style.css` | Layer, 4 preset, 4 KPI, popup, clic N-1, export GeoJSON, scheda 07 |
| Paper | `paper.html`, `i18n/*/paper.json`, `js/paper.js` | Fig. 7 nel sottocapitolo 5.1, 3 KPI live inline da `power_snapshot` |
| Testi | `i18n/de/ui.json`, `i18n/en/ui.json`, `i18n/glossary.json` | Tutti i nuovi testi di UI, popup, legende e preset in due lingue |

## 2. Modello dei dati `data/power_grid.json`

### 2.1 HVDC di base (esistente e pianificazione NEP/TYNDP)

La baseline rappresenta collegamenti esistenti e pianificati della trasmissione HVDC con potenze nominali arrotondate e punti di supporto (`src_21`, `src_22`). Ogni lato termina in propri nodi convertitore, accoppiati alla rispettiva zona di rete tramite un'interfaccia di convertitore.

| Lato | Potenza nominale | Stato | Ruolo nel modello |
|---|---:|---|---|
| SuedLink (Brunsbüttel – Bergrheinfeld/Grainau) | 4,0 GW | Pianificazione NEP | Spina dorsale nord-sud DE |
| SuedOstLink (Wolmirstedt – Landshut/Isar) | 4,0 GW  | Pianificazione NEP | Spina dorsale est-sud DE |
| A-Nord / Ultranet (Mare del Nord – Osterath – Philippsburg) | 2,0 GW | Pianificazione NEP | Eolico del Mare del Nord verso ovest/sud |
| NordLink (Büsum – Tonstad, NO) | 1,4 GW | Esistente | Compensazione Norvegia |
| NorNed (Eemshaven, NL – Fedafjord, NO) | 0,7 GW | Esistente | Interconnettore del Mare del Nord |
| Baltic Cable (Lubecca – Arrie, SE) | 0,6 GW | Esistente | Accoppiamento scandinavo |
| ALEGrO (Oberzier – Lixhe, BE) | 1,0 GW | Esistente | Accoppiamento ovest |
| INELFE (Baixas, FR – Santa Llogaia, ES) | 2,0 GW | Esistente | Accoppiamento pirenaico |

### 2.2 Linee di interconnessione CA a 380 kV e loop flow

**Flusso ad anello (loop flow):** le principali interconnessioni di frontiera collegano le zone di rete e rendono visibile questo fenomeno:

- **DE–PL** (Eisenhüttenstadt – Plewiska, 1,6 GW), **DE–CZ** (Etzenricht – Hradec, 1,4 GW), **DE–AT** (Simbach – Pocking, 2,6 GW), **DE–NL** (Emmerich – Meeden, 3,6 GW), **DE–FR** (Kehl – Strasbourg, 3,0 GW).
- Interconnessioni di frontiera supplementari (tra cui DE–CH, CZ–PL, CZ–AT, AT–IT, AT–HU, CH–IT, CH–FR, FR–BE, BE–NL, BE–DE, DK–DE, DK–SE, SE–NO, ES–FR, HU–RO, HU–RS, RO–BG, RS–BG, BG–GR, RO–RS) nonché lati backbone nazionali a 380 kV (DE nord–est/ovest, DE ovest–sud, DE est–sud, PL nord–centro, IT nord–sud) chiudono la rete per deviazioni N-1 e percorsi di loop flow.
- Tutte le capacità sono **ipotesi di modello** arrotondate (`src_21`, `src_22`, `src_18`); le reattanze sono valori sintetici di pianificazione.

### 2.3 Lati HVDC 525 kV accoppiati a TSB (fase 1–9)

Lungo le fasi di espansione TSB nascono 33 lati accoppiati a 525 kV. Ogni lato riporta uniformemente:

- `hvdc_capacity_gw`: **2,0 GW** [Ipotesi di modello]
- `pv_mwp_per_km`: **1,0 MWp/km** [Ipotesi di modello] (FV sulla via di corsa 750 V DC, `src_18`)
- `stage`: 1–9 (attivazione con la rispettiva fase di espansione TSB)
- `network_ref`: riferimento a corridoi pilota/rombi/traverse (ad es. P1, P2, P4b, Z1, Z3, P7, P9, B3)

Esempi: fase 1 P1 Dresda–Praga (150 km) e P4b Rotterdam–Duisburg (205 km); fase 2 P2 Norimberga–Pilsen–Praga (282 km) e P3 Norimberga–Stoccarda (200 km); fase 3 rombo boemo (Norimberga–Dresda–Praga–Vienna–Norimberga, Linz–Monaco di Baviera); fase 4 Z3 Porto–entroterra e Z10 Danubio–Adriatico; fase 5 P7 Amburgo–Berlino–Varsavia e P6 Danzica–Varsavia; fase 6 Z4/Z9 Berlino–Brno–Katowice–Praga; fase 7 Z2/Z5/P10 Francoforte–Basilea–Lione–Torino, Basilea–Milano, Verona–Vienna; fase 8 P5 Barcellona–Marsiglia, Parigi–Francoforte, Milano–Napoli; fase 9 assi balcanici/Mar Nero e traverse (Budapest–Belgrado–Sofia–Pireo, Budapest–Constanța–Sofia, Brno–Katowice, Francoforte–Lehrte, Parigi–Duisburg).

### 2.4 Convertitore HVDC multi-terminale

I nodi del convertitore multi-terminale HVDC sono collegati a terminal TSB reali (tra cui Norimberga-Feucht, Dresda, Praga, Amburgo, Rotterdam, Danzica, Vienna, Lione, Milano nonché Lehrte, Duisburg, Stoccarda, Francoforte, Berlino, Varsavia, Katowice, Brno, Linz, Monaco di Baviera, Budapest, Basilea, Torino, Trieste, Verona, Parigi, Marsiglia, Barcellona, Napoli, Belgrado, Sofia, Pireo, Constanța). Ogni nodo possiede:

- `converter_gw`: potenza del convertitore (2,0–3,2 GW per sito TSB; 0,6–4,0 GW ai punti terminali della baseline)
- `battery_mwh`: buffer a batteria del terminal (200–600 MWh nei siti TSB, 0 MWh nei punti terminali della baseline)
- `zone`: zona di rete assegnata (ad es. `DE_S`, `CZ`, `AT`, `NL`, `PL_N`, `PL_C`, `FR`, `IT_N`)

### 2.5 Parametri di modello ([Ipotesi di modello])

| Parametro | Valore | Fonte / indicazione |
|---|---:|---|
| Capacità TSB-HVDC per lato | 2,0 GW | `src_18`, `src_21` |
| FV sulla via di corsa | 1,0 MWp/km | `src_18` |
| Trazione TSB | 3,3 kWh/km | `src_01` |
| Gru a portale | 1,8 kWh/TEU | `src_18` (ipotesi di modello) |
| Caricatore MCS (ricarica megawatt (MCS)) | 12 % dei camion trasferiti × 180 kWh | `src_18` (ipotesi di modello) |
| Buffer a batteria | 85 % utilizzabile su finestra di 4 h | `src_18` (ipotesi di modello) |
| Approccio costi di ridispacciamento | 120 €/MWh × 1.200 h/anno | `src_18` (ipotesi di modello) |
| Reattanza dell'interfaccia del convertitore | 0,02 p.u. | `src_21` (ipotesi di modello) |

## 3. Simulazione `js/power_simulation.js`

### 3.1 Approssimazione del flusso di potenza DC (B-theta)

La rete è modellata come grafo di 23 zone di rete e dei nodi convertitore attivi. Ogni lato possiede una capacità e una reattanza relativa; la suscettanza viene determinata ponderandola per la capacità (`b = Capacità / Reattanza`), affinché potenze nominali elevate sopportino anche quote di carico maggiori. Per ogni componente connessa si risolve l'equazione di Laplace ridotta `B·θ = P` con eliminazione di Gauss e pivotazione di colonna; un nodo slack fissa il livello di riferimento angolare. Flusso di lato e utilizzo risultano come:

- `f_ij = b_ij · (θ_i − θ_j)` in GW
- `load_pct = |f_ij| / capacity_gw · 100`

Le immissioni nei nodi sono positive per l'eccedenza e negative per il carico. L'effetto netto settoriale da FV sulla via di corsa e carico TSB viene distribuito sui convertitori TSB attivi (proporzionalmente a `converter_gw`), cosicché simulazione merci e simulazione elettrica sono accoppiate. Isole o sottoreti non bilanciabili vengono riconosciute e indicate come taglio della produzione/distacco del carico.

### 3.2 Accoppiamento settoriale: carico TSB ↔ FV sulla via di corsa

Dalla simulazione merci (`js/simulation.js`) vengono ripresi per fase di espansione e impostazione dei controlli:

- **Flusso merci:** somma `loadLkw × km` su tutti i lati TSB attivi → km-veicolo/giorno; da ciò `Trazione [MW] = Veicoli-km/giorno × 3,3 kWh/km / 1.000 / 24`.
- **Gru a portale:** `TEU/giorno` di tutti i terminal collegati e non guasti × 1,8 kWh/TEU / 1.000 / 24.
- **Sistema di ricarica a megawatt (MCS) regionale per camion elettrici:** `servedLkw/giorno × 12 % × 180 kWh / 1.000 / 24`.
- **FV sulla via di corsa:** `TSB-km × 1,0 MWp/km × Fattore_capacità` (750 V DC, moduli bifacciali).
- **Batterie dei terminal:** somma `battery_mwh` dei convertitori TSB attivi × 0,85 / 4 h come potenza di buffer.

Il **grado di autosufficienza** è:

`Autocopertura [%] = (min(Carico, PV) + min(Carico − min(Carico, PV), Potenza_batteria)) / Carico × 100`

Il fattore di capacità del FV nei preset è 0,10 per `wind_north`, 0,72 per `solar_south` e 0,03 per `dunkelflaute`; nel preset live viene derivato dalla produzione solare tedesca del `power_snapshot` (`0,10 + Solar_GW / 45`, limitato al 5–75 %). La differenza `PV − Carico` viene data ai convertitori TSB come immissione netta rispettivamente carico aggiuntivo.

### 3.3 Saturazione dei convertitori, curtailment e alleggerimento da ridispacciamento

- Se il throughput di un convertitore supera il suo `converter_gw` o un lato la sua potenza nominale (`load_pct > 100`), la rappresentazione passa a **magenta di avvertimento** (`#ff2d95`). L'eccedenza viene indicata in MW come **Riduzione della produzione (curtailment)**. Per evitare doppi conteggi, l'eccedenza di un lato HVDC/TSB collegato a un convertitore già saturo viene contata una sola volta.
- **Ridispacciamento (gestione delle congestioni):** l'alleggerimento tramite ridispacciamento (redispatch) viene calcolato con uno scenario controfattuale senza lati 525 kV accoppiati a TSB: `Alleggerimento [GW] = Volume_collo_di_bottiglia_senza_TSB − Volume_collo_di_bottiglia_con_TSB`. Alla monetizzazione è posto a base `120 €/MWh × 1.200 h/anno` ([Ipotesi di modello], `src_18`). I valori negativi vengono indicati apertamente come carico aggiuntivo.

### 3.4 Scenari di carico (preset)

| Preset | Descrizione | Effetto tipico |
|---|---|---|
| `live` | Caso di carico live da `power_snapshot` (Energy-Charts), valori fallback in caso di guasto API | Utilizzo moderato, KPI live nel pannello |
| `wind_north` | Forte vento da nord con stress nord-sud e flussi ad anello attraverso PL/CZ nelle fasi 0–3 | Elevato utilizzo HVDC/convertitori, curtailment, alleggerimento positivo da ridispacciamento con espansione TSB |
| `solar_south` | Mezzogiorno solare nel Sud con elevato FV sulla via di corsa | Elevato grado di autosufficienza (fino al 100 %), scarse congestioni di rete |
| `dunkelflaute` | Dunkelflaute europea (calma di vento e sole) con compensazione tramite interconnettori | Bassa autosufficienza, elevato carico di importazione su NordLink/NorNed/Baltic Cable, congestioni apertamente visibili |

### 3.5 Test di guasto N-1 (clic per guasto)

Nella modalità di guasto esistente è possibile inoltre disattivare con un clic lati HVDC/380 kV e convertitori. I lati guasti sono mostrati in rosso tratteggiato, i convertitori guasti marcati in rosso; la soluzione B-theta ridistribuisce il flusso in tempo reale lungo percorsi HVDC e 380 kV vicini. Tramite parametri URL i guasti sono riproducibili: `fail=power:hvdc_suedlink` o `fail=converter:cv_nue`.

## 4. Dati energetici live `scripts/fetch_live_power.py`

Il collector utilizza esclusivamente la libreria standard di Python (`urllib.request`, `json`, `datetime`) e interroga senza chiave API:

- `https://api.energy-charts.info/public_power?country=<cc>` per `de`, `cz`, `pl`, `fr`, `nl`, `at`, `ch` (produzione eolica e solare in GW, somma delle serie eoliche incl. offshore)
- `https://api.energy-charts.info/cbet?country=de` per flussi transfrontalieri (export netto per paese vicino)

Il risultato viene scritto come oggetto `power_snapshot` in `data/live_snapshot.json`, **senza** sovrascrivere i dati autostradali esistenti. Contiene `generated_at`, `status` (`"ok"` o `"fallback"`), `wind_gw`, `solar_gw`, `net_export_gw` per paese (sia sotto `countries.<cc>` sia come mappe per paese) nonché indicazioni di errore. In caso di timeout, errore HTTP o `--offline` vengono scritti valori fallback plausibili ([Ipotesi di modello]) e impostato `status: "fallback"`. Il workflow esistente `.github/workflows/live-data.yml` richiama il collector in aggiunta al collector del traffico; il trigger `gh workflow run pages.yml --ref main` resta invariato.

## 5. Integrazione in mappa, paper ed export

- **Layer:** casella «Rete elettrica integrata e HVDC (525 kV)» (standard spento) o URL `?layers=tsb,power,terminals&power_preset=wind_north`.
- **Pannello:** 4 pulsanti preset e 4 KPI: utilizzo HVDC medio, autosufficienza FV via di corsa, curtailment (MW), convertitori/linee di interconnessione sovraccarichi; sotto ripartizione del carico e alleggerimento da ridispacciamento (GW / Mio. €) nonché stato dello snapshot.
- **Popup:** clic su lato HVDC, linea di interconnessione 380 kV o convertitore mostra tipo, flusso/potenza nominale, utilizzo, lunghezza, eventualmente FV sulla via di corsa, contributo curtailment, batteria e fonti. Tutti i testi passano attraverso `tr()` e `Intl.NumberFormat`.
- **Paper:** il sottocapitolo 5.1 aggiunge la **Fig. 7** (`map.html?embed=1&stage=5&focus=europe&layers=tsb,power,terminals&power_preset=wind_north`) nonché tre KPI live inline da `power_snapshot` (eolico DE, solare DE, export netto DE) tramite `i18n/*/paper.json`.
- **Export GeoJSON:** feature elettriche attive (`power_edge`, `power_converter`) con flusso, utilizzo, saturazione, curtailment e fonti nonché `power_kpis`/`power_sector` al livello superiore.
- **Documentazione:** la scheda 07 nel modal del concetto carica `docs/<lang>/07_Stromverbund_und_HGUE_Simulation.md`.

## 6. Esempi di risultati del modello

Con l'attuale snapshot fallback e i controlli standard (fase 5, vento forte da nord) il modello mostra circa il 49 % di utilizzo medio HVDC, ca. il 26 % di autosufficienza e circa 2.300 MW di curtailment con convertitori sovraccarichi; nello scenario `solar_south` l'autosufficienza nelle fasi 7–9 sale al 100 %, mentre `dunkelflaute` rivela apertamente la dipendenza dalle importazioni tramite NordLink, NorNed e Baltic Cable con congestioni. Un guasto N-1 di SuedLink aumenta visibilmente il volume di curtailment e carica i percorsi nord-sud rimanenti – il rombo HVDC non è quindi automaticamente ridondante. I valori sono risultati deterministici del modello, non previsioni.

## 7. Limiti e fonti

Il modello è un'**approssimazione del flusso di potenza DC** con capacità arrotondate e reattanze sintetiche; non sostituisce né il calcolo dei flussi di carico né l'analisi di sicurezza di rete dei gestori del sistema di trasmissione. Le batterie sono modellate come buffer di 4 h, non come dispatch di accumulo risolto nel tempo. L'API Energy-Charts può essere temporaneamente non raggiungibile; in tal caso interviene il fallback documentato.

| File / campo | Contenuto | Fonti |
|---|---|---|
| `data/power_grid.json` | Zone, 48 convertitori, 8 HVDC di base, 31 lati CA, 33 lati TSB-HVDC, 3 preset + modello live | `src_18`, `src_20`, `src_21`, `src_22` |
| `scripts/fetch_live_power.py` | `power_snapshot` in `data/live_snapshot.json` incl. fallback | `src_20` |
| `js/power_simulation.js` | Flusso B-theta, accoppiamento settoriale, curtailment, ridispacciamento, N-1 | `src_01`, `src_18`, `src_20`, `src_21`, `src_22` |
| `docs/07_Stromverbund_und_HGUE_Simulation.md` | questo documento | – |

> **Inquadramento M7: `reliefRules` e `tsbShiftPct` sono input esogeni di trasferimento modale (scenario), non un modello endogeno di domanda, scelta di percorso o elasticità; il modello verifica deterministicamente routing, aggregazione, capacità fisica degli archi, colli di bottiglia e contropressione.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
