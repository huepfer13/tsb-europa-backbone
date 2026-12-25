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

### 1.6 Interazione nel calcolatore dei costi e BCR

Il calcolatore in `paper.html` offre tre caselle di controllo: **ricavi FV**, **co-finanziamento HVDC** e **canone dark fiber**. Per il corridoio di riferimento P1 (150 km, 15.500 camion/giorno, 70 % di trasferimento, prezzo di tratta 26 ct/km, 300 €/t CO₂) nello scenario base (`src_17`, `src_18`) si ottiene:

| Scenario | CAPEX netto | CAPEX netto/km incl. nodi | Ricavi p. a. (pedaggio + multi-utility) | Ammortamento | TCO 60 anni | Valore attuale netto (BCR) 60 anni |
|---|---|---|---|---|---|---|
| Base senza multi-utility | 3.675,0 Mio. € | 24,5 Mio. €/km | 148,1 Mio. € | 54,6 anni | 8.526,0 Mio. € | +360,6 Mio. € |
| solo ricavi FV | 3.675,0 Mio. € | 24,5 Mio. €/km | 168,1 Mio. € | 42,1 anni | 7.329,0 Mio. € | +360,6 Mio. € |
| solo co-finanziamento HVDC | 3.375,0 Mio. € | 22,5 Mio. €/km | 148,1 Mio. € | 45,7 anni | 7.830,0 Mio. € | +901,6 Mio. € |
| solo canone dark fiber | 3.675,0 Mio. € | 24,5 Mio. €/km | 154,1 Mio. € | 50,2 anni | 8.166,0 Mio. € | +360,6 Mio. € |
| **tutte e tre le opzioni** | **3.375,0 Mio. €** | **22,5 Mio. €/km** | **174,1 Mio. €** | **33,8 anni** | **6.273,0 Mio. €** | **+901,6 Mio. €** |

**Guida alla lettura:** i ricavi da FV e dark fiber sono ricavi privati e migliorano ammortamento e TCO; non vengono contabilizzati aggiuntivamente nel BCR come beneficio sociale. Il co-finanziamento HVDC riduce invece il CAPEX netto a carico pubblico/operativo e migliora quindi anche il valore attuale netto (BCR). Con un buffer di rischio del 25 % l'economicità resta comunque sensibile (`computed_results.multi_utility.all_on_with_risk_buffer` in `data/cost_model.json`).

### 1.7 Buffer di rischio uniforme, modalità onesta e TCO attualizzato (Ondata B)

Il buffer di rischio del 25 % si applica uniformemente al **CAPEX di base totale incl. nodi**: P1 = (150 km × 22,5 Mio. €/km + 2 × 150 Mio. €) × 1,25 = **4.593,75 Mio. €** (netto dopo 300 Mio. € di co-finanziamento CCHT: 4.293,75 Mio. €; OPEX 94,46 Mio. €/anno; ammortamento 53,9 anni; TCO 60 anni 8.404,5 Mio. €; NKI −755,1 Mio. €).

Il calcolatore separa **NKI (Mio. €)** e **BCR (rapporto benefici/costi)** e accanto al riferimento lordo mostra la **modalità onesta** (rebound 10 %, deduzioni fase 9 incl. rebound 13,36 %, costruzione 3,5 anni, ramp-up opzionale 3 anni). TCO attualizzato (1,8 %): TSB **6.627 Mio. €** vs ferrovia **17.971 Mio. €** = **+11,3 Mrd€** (non attualizzato +16,6 Mrd€); sensibilità OPEX simmetrica 2,2 % vs 2,2 % p.a. = **+7,25 Mrd€**. I benefici passeggeri della NBS Dresda–Praga non sono inclusi (limite di confronto).

## 2. Tracciato di contorno geologico-topologico (variante B)

### 2.1 Differenza tecnica rispetto alla ferrovia convenzionale

Le nuove linee ferroviarie convenzionali impongono, per elevate velocità e guida ruota-rotaia, **raggi di curva di 1.500–4.000 m** e **pendenze per lo più del 1,25–4 %**. Quando il tracciato così quasi rettilineo incontra carsismo, falde idriche, versanti franosi, zone di piena o terreni edificabili costosi, spesso restano solo tunnel miliardari o lunghe deviazioni.

La tecnologia TSB consente **un raggio minimo di 45 m** e **pendenze fino al 10 %** (`src_01`). La variante B viene quindi pianificata coerentemente come **tracciato di contorno geologico-topologico**:

- segue **curve di livello e bordi del terreno portanti** e quindi condizioni favorevoli di sottosuolo e fondazione.
- **aggira localmente** zone di piena (ad es. valle dell'Elba), zone carsiche e di disturbo, versanti franosi, insediamenti e aree protette – invece di superarli con tunnel o lunghi ponti.
- **evita costose opere in tunnel** e riduce drasticamente il rischio geologico di costo rispetto alla ferrovia convenzionale.
- Il prezzo sono lunghezze di curva maggiori, ottimizzazione del tracciato più impegnativa e un CAPEX specifico per km più elevato (+25 % in media montagna, `src_12`).

### 2.2 Variante B dei corridoi principali

Le geometrie in `data/route_variants.json` sono approssimazioni curve adattate alla topografia (gli indicatori di pianificazione `length_km` e CAPEX restano valori di corridoio; `geometry_length_km` documenta la lunghezza della linea sulla mappa). Ogni variante B contiene i campi `geology_advantage`, `tunnel_avoided_km` e `min_radius_used_m` (`src_19`).

| Corridoio | Variante B | Raggio utilizzato | Tunnel evitato rispetto a C | Vantaggio geologico |
|---|---|---|---|---|
| P1 Dresda–Praga | Tracciato di contorno Monti Metalliferi, 132 km, fino al 9,8 % di pendenza, CAPEX 4.013 Mio. € | 45 m | **circa 30 km** (tunnel di base dei Monti Metalliferi) | Curve di livello/creste rocciose invece di linea NBS retta; zone di piena della valle dell'Elba, zone di disturbo, versanti franosi e aree protette vengono aggirati localmente |
| P2 Norimberga–Pilsen–Praga | Tracciato di contorno Alta Baviera–Selva Boema, 254 km, fino al 9,9 % di pendenza, CAPEX 7.594 Mio. € | 45 m | **35,0 km** | Andamento curvo lungo bordi del terreno e creste rocciose; aggira zone di disturbo della Selva Boema, versanti franosi e aree FFH |
| P3 Norimberga–Stoccarda | Tracciato di contorno Frankenhöhe, 184 km, fino al 9,7 % di pendenza, CAPEX 5.475 Mio. € | 45 m | 0 km (il riferimento C è un ampliamento stradale/ferroviario in superficie) | Segue i bordi del terreno della Frankenhöhe, aggira versanti franosi e aree protette; nessun tunnel e nessun cantiere autostradale pluriennale |

**Classificazione pianificatoria:** la variante A (raggruppamento autostradale) resta la via più semplice sul piano autorizzativo, ma lo paga con deviazioni e conflitti di raggruppamento. La variante B è l'ottimizzazione tecnico-geologica del vantaggio TSB; sostituisce la rigida linea retta del riferimento ferroviario C con un andamento curvo che rispetta sottosuolo, acqua e beni protetti. I popup della mappa mostrano direttamente `geology_advantage`, `tunnel_avoided_km` e `min_radius_used_m`.

**Limiti:** i contorni rappresentati sono approssimazioni di pianificazione, non progetti di tracciato basati sul sottosuolo. Prima di un'autorizzazione stanno indagini del sottosuolo, perizie idrogeologiche e geotecniche, verifica VIA/FFH nonché il coordinamento con Länder, comuni e stati confinanti. Il raggio di 45 m e la pendenza del 10 % sono limiti tecnici massimi, non una garanzia per ogni topografia.

## 3. Modello dei dati e fonti

| File / campo | Contenuto | Fonti |
|---|---|---|
| `data/route_variants.json` | 9 varianti; B con geometria di contorno, `geology_advantage`, `tunnel_avoided_km`, `min_radius_used_m`, `geometry_length_km` | `src_01`, `src_19` |
| `data/cost_model.json` → `multi_utility` | parametri FV, HVDC, dark fiber, calore, SHM e geologia incl. `source_ids` | `src_18`, `src_19` |
| `data/cost_model.json` → `computed_results.multi_utility` | scenari (FV, HVDC, fiber, tutti e tre, con buffer di rischio) | `src_17`, `src_18` |
| `paper.html` | sottocapitolo «Corridoio infrastrutturale multi-utility» e caselle del calcolatore | `src_18`, `src_19` |
| `docs/06_Multi_Utility_und_Topologie_Trassierung.md` | questo documento | – |

> **Inquadramento M7: `reliefRules` e `tsbShiftPct` sono input esogeni di trasferimento modale (scenario), non un modello endogeno di domanda, scelta di percorso o elasticità; il modello verifica deterministicamente routing, aggregazione, capacità fisica degli archi, colli di bottiglia e contropressione.**
