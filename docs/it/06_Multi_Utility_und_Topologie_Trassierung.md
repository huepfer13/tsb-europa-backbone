# TSB Europa-Backbone – Corridoio multi-utility e tracciato di contorno geologico-topologico

> **Parte architetturale pubblica:** questo documento descrive esclusivamente componenti generali e pubblici di pianificazione e tecnica. Dati riferiti a persone, datori di lavoro o incarichi nonché documenti riservati di colloquio non fanno parte di questo repository.

## 1. Dalla tratta di trasporto alla piattaforma multi-utility

Una via di corsa TSB elevata è più di una linea di trasporto merci: supporto, piloni e trincea del tracciato offrono spazio protetto per condotte, energia e sensoristica. Se questi usi condivisi vengono pianificati fin dall'inizio, trasporto merci, gestori di rete di trasmissione, fornitori di telecomunicazioni e aziende di servizi comunali condividono i costi di scavo, autorizzazione e acquisizione dei terreni. La tratta diventa così una **piattaforma infrastrutturale rifinanziabile**.

Tutti gli indicatori seguenti sono **ipotesi di pianificazione [Ipotesi di modello]** (`src_18`) e variabili nel calcolatore dei costi del paper. Non sono offerte, impegni o contratti di gestori di rete, telco o comuni.

### 1.1 Fotovoltaico sulla via di corsa (sinergia 750 V DC)

- **Principio:** il sistema della via di corsa TSB opera con 750 V in corrente continua; il fotovoltaico fornisce anch'esso corrente continua. Moduli bifacciali sui fianchi laterali della via di corsa o una leggera copertura parziale immettono direttamente nelle sottostazioni tramite convertitori DC/DC locali e batterie di buffer – senza costose perdite di inverter e trasmissione di rete.
- **Potenziale:** con circa 5–6 m² di superficie di modulo per metro lineare di doppia tratta si ipotizzano **0,8–1,2 MWp/km** (`src_18`). Per il corridoio pilota P1 di 150 km, con 1,0 MWp/km e 950 ore a pieno carico, ciò dà circa **142,5 GWh/anno** – sufficienti a produrre sul posto una parte considerevole della corrente di base del cargo 24/7.
- **Effetto collaterale costruttivo:** la copertura protegge la via di corsa da neve, ghiaccio e caduta di foglie.
- **Prerequisiti:** carichi di vento più elevati devono essere previsti fin dall'inizio nella statica di piloni e fondazioni; lungo le autostrade il vetro antiriflesso è obbligatorio.

### 1.2 Elettrodotti HVDC (525 kV) – la maggiore leva di co-finanziamento

La posa congiunta di un **collegamento HVDC a 525 kV** risolve due colli di bottiglia in un'unica procedura autorizzativa: transito merci e trasporto di energia. Come co-finanziatori possono entrare in considerazione i gestori di rete di trasmissione **50Hertz, TenneT, Amprion e TransnetBW**.

| Opzione | Vantaggio | Punto critico |
|---|---|---|
| **Trincea condivisa con il pilone (preferita)** | Cavo interrato nella fascia di manutenzione e fondazione già garantita; evita problemi di peso e giunzioni sul ponte; risparmia acquisizione di terreni e verifiche ambientali | Separare rigorosamente accesso per gestore di rete e manutenzione TSB |
| **Trave a cassettone cavo (sopraelevata)** | Canale per cavi protetto, manutenzione/raffreddamento/localizzazione guasti senza scavo | Elevato peso dei cavi, dilatazione termica a ogni giunzione della trave, giunti pesanti ogni 1–2 km |

**Compatibilità elettromagnetica:** l'HVDC genera campi magnetici statici (nessun campo alternato a 50 Hz); l'influenza sulla tecnica di controllo TSB è quindi più facilmente gestibile rispetto alla corrente trifase. Accessi separati per esercizio e manutenzione restano obbligatori.

**Ipotesi di modello:** co-finanziamento da parte del gestore di trasmissione di **2,0 Mio. €/km** (intervallo 1,0–3,0 Mio. €/km, `src_18`) – per P1 (150 km) corrisponde a **300 Mio. €** o circa l'8,2 % del CAPEX base. Il CAPEX netto effettivo scende da 3.675 a 3.375 Mio. € (da 24,5 a 22,5 Mio. €/km incl. nodi).

### 1.3 Fibra ottica ad alta velocità / Dark Fiber

Per il controllo TSB la fibra ottica è comunque già presente nella via di corsa. **Fasci di tubi vuoti aggiuntivi (Speedpipes/Dark Fiber)** nella trave a cassettone causano costi aggiuntivi marginali in costruzione, ma creano un **backbone ultra-low-latency, ad alta disponibilità e protetto dagli scavi** tra grandi aree economiche. Fornitori di telecomunicazioni e gestori di data center pagano canoni per tratte così protette.

**Ipotesi di modello:** canone **40.000 €/km/anno** (intervallo 25.000–70.000 €/km/anno, `src_18`) → per P1 **6,0 Mio. €/anno** di ricavi correnti.

### 1.4 Reti termiche locali / reti anergia (puntuali)

Il teleriscaldamento classico su 300 km in campo aperto non è economico per perdite di calore, peso dei tubi e dilatazione termica. Sono sensate **reti termiche fredde o reti anergia** esclusivamente su **tratti urbani e di parchi industriali lunghi 5–25 km** – ad esempio calore residuo da industria, termovalorizzatori, data center o geotermia direttamente in città e parchi logistici (ad es. Norimberga/Feucht). Tubi compositi leggeri possono essere posati nella trincea dei piloni o nella trave.

**Ipotesi di modello:** potenziale di beneficio di 0,8 Mio. €/km/anno su tratti idonei di 5–25 km (`src_18`). Per il corridoio di lunga percorrenza P1 di 150 km questo componente **non** è considerato; viene verificato specificamente per sito nella pianificazione dei nodi.

### 1.5 Monitoraggio strutturale (SHM)

Sensoristica integrata nei piloni (vibrazione, inclinazione, cedimento) garantisce in modo predittivo la **vita utile ipotizzata di 60–80 anni**: cedimenti delle fondazioni, variazioni di frequenza propria, tensioni termiche o variazioni di intercapedine vengono rilevati prima che si giunga a danni o perturbazioni di esercizio. I costi SHM sono inclusi nell'ipotesi OPEX (`src_18`); concetti di sensoristica o cooperazione più estesi non sono oggetto di questo documento pubblico.

### 1.6 Interaction in the cost and NKI calculator

The calculator offers three checkboxes: **PV revenues**, **HVDC co-financing** and **dark-fibre lease**. For P1 (150 km, 5,760 served trucks/day of 10,850 requested, 26 ct/km slot, €300/t CO₂; OPEX incl. electricity €160.7m/yr):

| Scenario | Net CAPEX | Net CAPEX/km incl. nodes | Annual revenue (toll + multi-utility) | Payback | 60-yr TCO discounted | 60-yr NKI NPV |
|---|---|---|---|---|---|---|
| Base without multi-utility | €3,675.0m | €24.5m/km | €78.6m | not amortisable | €13,758.3m | −€8,782.7m |
| PV revenues only | €3,885.0m | €25.9m/km | €98.6m | not amortisable | €20,640.9m | −€9,161.3m |
| HVDC co-financing only | €3,375.0m | €22.5m/km | €78.6m | not amortisable | €20,094.9m | −€8,782.7m |
| Dark-fibre lease only | €3,680.0m | €24.5m/km | €84.6m | not amortisable | €20,107.9m | −€8,791.7m |
| **all three options** | **€3,590.0m** | **€23.9m/km** | **€104.6m** | **not amortisable** | **€20,653.9m** | **−€9,170.3m** |

**Reading note:** PV and dark-fibre revenues are private revenues and improve payback/TCO; they are not added to NKI. HVDC co-financing is a financing transfer and thus NKI/TCO-neutral (gross CAPEX remains the resource basis). With the 25 % risk buffer economic viability remains sensitive.

### 1.7 Uniform risk buffer, honest mode and discounted TCO (Wave B)

The 25 % risk buffer applies uniformly to total base CAPEX incl. nodes: P1 = (150 km × €22.5m/km + 2 × €150m) × 1.25 = **€4,593.75m**; OPEX €261.73m/yr (incl. electricity), discounted 60-yr TCO €15,567.3m, NKI **−€10,439.3m** (BCR 0.262). All three multi-utility options + buffer: gross CAPEX €4,808.75m, net €4,508.75m, OPEX €266.46m/yr, TCO €23,042.7m, NKI **−€10,827.0m** (BCR 0.255).

The calculator separates **NKI (€m)** and **BCR** and shows the honest mode (10 % rebound, stage-9 deduction 13.36 %, 3.5 yrs construction, optional 3-year ramp-up). Discounted TCO (1.8 %): TSB **€13,758.3m** vs rail **€14,799.8m** = **+€1,041.4m** (undiscounted +€625.1m); symmetric OPEX sensitivity 2.2 % vs 2.2 % p.a. = **+€2,537.0m** undiscounted (+€2,204.7m discounted). Passenger benefits of the Dresden–Prague NBS are excluded.

## 2. Geological-topological contour alignment (variant B): DEM finding

### 2.1 Technical difference from conventional rail

Conventional new rail lines require **curve radii of 1,500–4,000 m** and **gradients of mostly 1.25–4 %**. TSB technology cites **45 m minimum radius** and **up to 10 % gradient** (`src_01`) as reference values; for TSB Cargo these are **not physically validated** (H2: 45 m / 10 % / 150 km/h = `open_research_question`/`unvalidated`). EU-DEM 25 m profiles of the three variants B show maximum gradients of **27.247 % (P1-B, 162.955 km)**, **12.691 % (P2-B, 268.446 km)** and **15.037 % (P3-B, 165.577 km)**, contradicting the 10 % design assumption. Variants B are therefore **contradicted and require retracing**; tunnel demand remains open. DEM lengths feed CAPEX/OPEX/NKI (P1-B €4,883.1m; P2-B €8,000.0m; P3-B €4,956.9m base CAPEX).

### 2.2 Variant B of the core corridors

| Corridor | Variant B (DEM finding) | Radius used | Tunnel demand | Status |
|---|---|---|---|---|
| P1 Dresden–Prague | DEM 162.955 km (nominal 132 km), max 27.247 % gradient, CAPEX €4,883.1m | 45 m design target (not proven); profile radius 4,843.7 m | open after retracing | contradicted, retrace required |
| P2 Nuremberg–Pilsen–Prague | DEM 268.446 km (nominal 254 km), max 12.691 % gradient, CAPEX €8,000.0m | 45 m design target (not proven); profile radius 9,568.4 m | open after retracing | contradicted, retrace required |
| P3 Nuremberg–Stuttgart | DEM 165.577 km (nominal 184 km), max 15.037 % gradient, CAPEX €4,956.9m | 45 m design target (not proven); profile radius 5,335.5 m | open after retracing | contradicted, retrace required |

**Planning assessment:** Variant A (motorway bundling) remains the simplest route but requires detours and bundling compromises. Variant B is not a proven low-tunnel route: DEM profiles contradict the 10 % gradient; retracing, ground investigation, EIA/FFH and DE/CZ coordination are required before planning. Map popups show `min_radius_used_m` (= profile radius), `design_min_radius_target_m` (45 m) and DEM status.

**Limits:** DEM elevations are an elevation model, not a ground-investigated alignment; horizontal geometry remains a sketch (`gis_used = false`). 45 m radius and 10 % gradient are unvalidated reference values, no guarantee for any terrain.

## 3. Data model and sources

| File / field | Content | Sources |
|---|---|---|
| `data/route_variants.json` | 9 variants; B with DEM profile, `dem_profile_length_km`, `max_gradient_pct`, `h2_status`, `min_radius_used_m`, `design_min_radius_target_m` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | PV, HVDC, dark-fibre, heat, SHM and geology parameters incl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | Scenarios (PV, HVDC, fibre, all three, with risk buffer) | `src_17`, `src_18` |
| `paper.html` | Subchapter “Multi-utility infrastructure corridor” and calculator checkboxes | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | This document | – |

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**
