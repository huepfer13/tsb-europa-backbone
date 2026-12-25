# TSB Europa-Backbone – Concetto e architettura di sistema

> **Principio guida:** Merci prima di tutto – un sistema di trasporto elevato, automatizzato e accessibile senza discriminazioni per il trasporto merci a lunga distanza europeo. Il trasporto passeggeri viene considerato, ma non determina il tracciato.

## 1. Situazione di partenza e obiettivi

Il trasporto merci su strada in Europa continua a crescere, mentre già nel 2026 molte autostrade di transito principali superano la loro capacità nominale. Allo stesso tempo, la rete ferroviaria TEN-T, le vie navigabili interne e il cabotaggio marittimo (short sea) affrontano rischi propri di capacità, manutenzione e clima (ad es. piene, bassi livelli idrici, cantieri, carenza di personale qualificato). Un **backbone aggiuntivo, elevato e automatizzato** può togliere il traffico merci pesante a lunga percorrenza dalle autostrade senza competere con le reti esistenti.

Il **TSB Europa-Backbone** utilizza il **TSB (Transport System Bögl)** come tecnologia portante: vie di corsa snelle e sopraelevate in elementi prefabbricati di calcestruzzo, unità di trasporto a guida automatizzata e nodi di trasbordo compatti presso terminal intermodali (KV), porti marittimi e porti interni esistenti. L'impostazione di rete è una **Topologia a maglia / catena**, formata da anelli (macro-rombi) invece di una stella radiale. Ogni cella è progettata in modo che, in caso di guasto di un lato, rimanga possibile un percorso di aggiramento lungo i lati adiacenti (**Ridondanza N-1**).

**Obiettivi al 2055**

- Trasferimento di **90.202 viaggi di camion al giorno** (volume servito da TSB: 103.680 su 515.887 camion/giorno, −17,5 %) sul backbone TSB (valore simulato fase 9, 2055, capacità fisica degli archi 5.760 equiv. camion/giorno per doppio binario, incl. rebound 10 %; spill 222.385 camion/giorno).
- Collegamento di tutti i **41 punti reali di trasbordo merci** in 16 paesi.
- Realizzazione di **10 macro-rombi non riempiti**, **11 tratte pilota** (da P1 a P10, incl. P4a/P4b) e **8 traverse/raccordi di adduzione** con circa 21.800 km di lunghezza aggiuntiva di tratte e perimetri dei rombi.
- **Nessuna concorrenza** con la rete ferroviaria TEN-T, le vie navigabili e il cabotaggio marittimo: queste reti costituiscono il patrimonio intangibile e vengono utilizzate miratamente come raccordi.
- **Open Access** per tutti gli operatori e caricatori autorizzati.

## 2. Architettura di sistema

| Livello | Componente | Compito nel sistema complessivo |
|---|---|---|
| Via di corsa | Guida portante TSB elevata su piloni di calcestruzzo e travi prefabbricate | Tracciato privo di intersezioni a raso e indipendente; costruzione modulare; indipendente dal traffico stradale |
| Veicolo | Unità di trasporto automatizzate a trazione elettrica | Presa di container ISO (20'/40') e casse mobili BDF; nessun macchinista in esercizio ordinario |
| Energia | Via di corsa elettrificata, sottostazioni, recupero di energia, PPA con i fornitori di energia | Esercizio climaticamente neutro, bassi costi energetici, reimmissione in frenata |
| Nodo | Moduli di trasbordo TSB presso terminal esistenti (KV, porti, GVZ) | Trasbordo standardizzato di container/casse mobili, percorsi brevi verso ferrovia e via navigabile |
| Super-nodo | **Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht** | Piattaforma centrale per il rombo boemo e diverse tratte pilota; raggruppamento, buffer, prioritizzazione |
| Controllo | Centrale di controllo TSB, mercato di capacità e slot, interfacce aperte | Esercizio automatizzato, assegnazione trasparente delle tracce, gestione dei guasti e delle emergenze |
| Modello di business | Gestore di rete aperto, partner tecnologici, caricatori, mano pubblica | Accesso senza discriminazioni, finanziamento equo, scalabilità nelle fasi di espansione |

### 2.1 Merci prima di tutto, passeggeri considerati

La via di corsa, le frequenze e i nodi vengono dimensionati esclusivamente in base ai flussi merci, ai tempi di trasbordo e alla stabilità delle catene di approvvigionamento. Il trasporto passeggeri è un **uso secondario opzionale**: laddove la tecnologia dei veicoli e la via di corsa lo consentano, possono essere offerte capacità per passeggeri al di fuori degli orari principali merci o su tratti appositamente attrezzati. Non vengono costruiti deviazioni, fermate aggiuntive o tracce solo per il trasporto passeggeri. Il sistema resta così un backbone merci con un beneficio opzionale per i passeggeri – non una nuova rete passeggeri.

### 2.2 Super-nodo Norimberga-Feucht

Norimberga/Feucht, in quanto unico super-nodo, raggruppa le funzioni di **Bayernhafen Nürnberg** (via navigabile interno Meno-Danubio), **GVZ Nürnberg** e **Gewerbepark Feucht** all'intersezione di A3, A6 e A9. La posizione al centro del rombo boemo pianificato (Norimberga–Dresda–Praga–Vienna–Linz–Norimberga) rende il nodo il naturale punto di prioritizzazione e buffer:

- confluenza delle tratte pilota P2 (direzione Pilsen/Praga) e P3 (direzione Stoccarda/Kornwestheim),
- collegamento con la rete ferroviaria TEN-T e con il canale Meno-Danubio,
- brevi pre- e post-trasporti con camion elettrici nella regione metropolitana di Norimberga e in tutta la Germania meridionale,
- possibilità di raggruppare spedizioni di diversi caricatori a orari cadenzati fissi.

## 3. Linee guida tecniche ed economico-aziendali

### 3.1 La regola `<250-km-E-LKW-Regel`

*Come linea guida di pianificazione per la divisione del lavoro tra strada e backbone.*

I camion elettrici a batteria rappresentano già oggi la soluzione più efficiente sulle distanze brevi e medie, a condizione che il tour possa essere organizzato con ricarica presso il deposito o occasionale. Come linea guida di pianificazione vale la **Regola dei camion elettrici sotto i 250 km**:

- **Fino a circa 250 km di autonomia giornaliera** il camion elettrico assume il pre- e post-trasporto nonché il traffico diretto. Ricarica al terminal, nel deposito o durante il tempo di trasbordo.
- **Oltre circa 250 km** i tempi di ricarica, il maggior peso del veicolo e la dipendenza dalle infrastrutture aumentano così tanto che un backbone TSB con trasporto automatizzato e continuo può risultare più economico e robusto.
- TSB e camion elettrico sono quindi **complementari**: il camion elettrico serve l'area e l'ultimo miglio, TSB gli assi lunghi tra i punti di trasbordo. Dove il camion elettrico è conveniente, non nasce un'offerta TSB parallela.

### 3.2 Container ISO e Cassa mobile BDF

TSB trasporta **container ISO standard (20', 40')** e **Cassa mobile BDF** – cioè esattamente le unità di carico che oggi dominano il trasporto combinato e il trasporto merci su strada. Si eliminano così contenitori speciali, nuovi standard di imballaggio o una riconfigurazione dei caricatori. Presupposto è un modulo di trasbordo uniforme nei nodi (concetto di gru/portale, punti di presa, twist-lock, interfacce di pesatura e doganali). La compatibilità con i terminal intermodali, i porti marittimi e i porti interni esistenti è parte centrale dell'architettura.

### 3.3 Pendenza del 10 %

La tecnologia TSB è progettata per **pendenze fino al 10 %**. Ciò consente:

- rampe e adattamenti altimetrici presso terminal, porti e valli fluviali senza lunghi tunnel o opere d'arte impegnative,
- collegamento di porti interni e GVZ in posizione collinare,
- accessi e attraversamenti alpini con movimenti di terra decisamente inferiori rispetto a tracciati ferroviari o stradali convenzionali.

In discesa l'energia viene recuperata (recupero energetico) e immessa nella rete o nella batteria del veicolo.

### 3.4 Nessuna usura della via di corsa

A differenza di strada e ferrovia classica, con TSB **non si verifica la classica usura ruota-rotaia o dell'asfalto** dovuta ai carichi rotanti. La via di corsa è progettata per una lunga durata e una scarsa manutenzione; le parti soggette a usura si concentrano su veicoli, trasmissione di energia e tecnica di trasbordo. Ciò riduce i costi correnti di manutenzione e aumenta la disponibilità – a condizione che via di corsa e veicoli siano sottoposti a manutenzione sistematica e la qualità costruttiva sia adeguata.

### 3.5 OPEX vs. CAPEX

| Blocco di costo | Backbone TSB | Alternative convenzionali |
|---|---|---|
| Investimento (CAPEX) | Alto: via di corsa, piloni, nodi, veicoli, sottostazioni | Strada: medio-alto (ampliamento/nuova costruzione); ferrovia: alto (nuova costruzione, elettrificazione) |
| Esercizio (OPEX) | Basso: automatizzato, poco personale, nessuna usura della via di corsa, energia con recupero | Strada: personale di guida, carburante/pedaggio, usura della pavimentazione; ferrovia: costi di tratta/manutenzione |
| Scalabilità | Modulare in sezioni e fasi di espansione | Lunghi tempi di pianificazione e costruzione, elevata dipendenza dalla rete |
| Ciclo di vita | Lunga vita utile, bassi costi successivi – ma elevato onere iniziale | Investimento iniziale più basso, costi di mantenimento e personale in continuo aumento |

La sfida centrale non è quindi l'esercizio, bensì il **finanziamento del CAPEX iniziale**. Per questo il progetto punta su piloti modulari, finanziamento pubblico di avvio (UE/TEN-T/CEF, Stato federale, Länder), co-finanziamento privato da parte di caricatori e operatori logistici nonché una logica di espansione graduale con verifiche solide di costi e domanda (vedi documento 03).

### 3.6 Energia ed esercizio

La via di corsa è elettrificata; le sottostazioni alimentano i veicoli, l'energia di frenatura viene recuperata. I fornitori di energia vengono coinvolti precocemente nella pianificazione di rete, affinché potenze di allacciamento, cabine di trasformazione e PPA da fonti rinnovabili siano sincronizzati con il ritmo di espansione. L'esercizio è automatizzato da una centrale di controllo; concetto di sicurezza, cybersicurezza e un mercato di slot senza discriminazioni fanno parte dell'architettura di sistema.

## 4. Principio di rete: maglia invece di stella

La rete TSB è composta da **10 macro-rombi** (Z1–Z10) che si estendono sull'Europa come una cotta di maglia. Ogni rombo è un anello chiuso di terminal reali e punti intermedi. Se un lato cade, il traffico può essere deviato lungo i lati rimanenti dell'anello (N-1). **Traverse** collegano rombi adiacenti e aumentano ulteriormente la ridondanza. Sulla mappa i rombi sono volutamente rappresentati **non riempiti**: sono corridoi, non rivendicazioni di superficie, e lasciano visibili le reti esistenti e gli assi autostradali.

La topologia di dettaglio con tutti i rombi, le tratte pilota, le traverse e le fasi di espansione è descritta nel documento 02.

## 5. Delimitazione del riparto modale (modal split)

| Tipo di traffico / distanza | Rete primaria | Ruolo del backbone TSB |
|---|---|---|
| Breve distanza fino a ca. 250 km | Camion elettrico (ricarica in deposito/terminal) | **Nessuno** – TSB integra solo il trasbordo in prossimità del terminal |
| Lunga distanza merci varie/container, > 250 km | Backbone TSB + pre-/post-trasporto con camion elettrico | **Ruolo centrale**: ponte terrestre automatizzato e affidabile |
| Traffico di treni completi/merci alla rinfusa | Rete ferroviaria TEN-T (DB Cargo, altri EVU) | Nessuna concorrenza; TSB fornisce raccordi e alleggerimento |
| Merci pesanti, sfuse, pericolose (ove adatte alla ferrovia) | Ferrovia / via navigabile | Nessun trasferimento; eventuale collegamento integrativo al terminal |
| Via navigabile interna | Reno, Danubio, canali ecc. | Nessuna concorrenza; ponte terrestre in caso di bassi livelli idrici e perturbazioni |
| Traffico marittimo/cabotaggio | Short Sea e porti | Traffico dell'hinterland portuale tramite TSB, nessuna concorrenza alla navigazione marittima |
| Trasporto passeggeri | Reti ferroviarie e stradali esistenti | Uso secondario opzionale su tratte TSB, mai prioritario rispetto alle merci |

## 6. Modello di impatto e indicatori

Il modello interattivo collega 41 punti reali di trasbordo, 18 autostrade di transito e le fasi di espansione TSB da 0 a 9 (2026–2055). Per ogni autostrada vengono confrontati **l'utilizzo senza TSB** (base 2026 più crescita annua) e **l'utilizzo con TSB** (al netto delle quote di alleggerimento attivate nella rispettiva fase). Da ciò derivano i KPI live della mappa:

- **km TSB**: lunghezza sommata delle tratte pilota attive, dei perimetri dei rombi e delle traverse,
- **camion/giorno risparmiati**: differenza tra previsione senza TSB e previsione con TSB,
- **terminal collegati**: punti di trasbordo il cui stadio di collegamento è raggiunto,
- **utilizzo medio autostradale**: media aritmetica su tutti i 18 corridoi, rispettivamente senza e con TSB.

Il modello è uno strumento trasparente di pianificazione e comunicazione, non una previsione ufficiale del traffico. Ipotesi, formule e limiti sono illustrati nel documento 02.

## 7. Linee guida di sviluppo

1. **Nodi reali invece di città generiche:** ogni tratta termina presso un terminal, un porto o un GVZ reale.
2. **Utilizzare prima l'esistente:** i terminal intermodali, i porti e le aree produttive esistenti vengono collegati, non duplicati.
3. **Ridondanza prima della velocità:** un fitto sistema di anelli con capacità N-1 è più robusto di un singolo asse veloce.
4. **Accesso aperto:** via di corsa e mercato degli slot sono aperti a tutti gli operatori autorizzati.
5. **Dimostrazione prima della scalatura:** ogni fase di espansione prevede criteri misurabili di interruzione e proseguimento (alleggerimento dei camion, disponibilità, costo per km-container, sicurezza, accettazione).
6. **Apertura tecnologica verso i partner:** TSB è la tecnologia portante; le interfacce con ferrovia, acqua, strada e rete energetica restano standardizzate e aperte.

> **M7 framing:** `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; for these inputs the model deterministically tests routing, bundling, physical edge capacity (5,760 truck equiv./day per double track), bottlenecks and backpressure.
