# TSB Europa-Backbone – Topologia della rete e fasi di espansione

> **Sintesi:** 41 punti reali di trasbordo merci, 18 autostrade di transito, 10 macro-rombi non riempiti, 11 tratte pilota, 8 traverse/raccordi di adduzione e 10 fasi di espansione dal 2026 al 2055 – integrati da rete ferroviaria TEN-T, 10 vie navigabili interne/canali e 3 autostrade del mare (short sea) come patrimonio intangibile.

## 1. La topologia in una frase

Il TSB Europa-Backbone è una **cotta di maglia paneuropea**: dieci macro-rombi chiusi (Z1–Z10) formano le maglie, le tratte pilota (P1–P10, incl. P4a/P4b) e le traverse chiudono e infittiscono le maglie. Ogni rombo è costruito in modo che, in caso di guasto di un lato, resti possibile un percorso lungo gli altri lati (**Ridondanza N-1**). Sulla mappa i rombi sono **non riempiti** (`fillOpacity: 0`) e chiaramente distinguibili cromaticamente; indicano corridoi, non superfici.

## 2. Architettura nord: nessun anello del Fehmarn

Il tunnel del Fehmarn Belt resta **strettamente di competenza della rete ferroviaria TEN-T** e non viene attraversato da un anello TSB. Non nasce così concorrenza con la ferrovia e con i collegamenti marittimi del Mar Baltico. L'architettura nord TSB punta invece su tre elementi:

- **Raccordo TSB Lubecca-Travemünde (Skandinavienkai) – Amburgo CTA** (traversa B1, 75 km, fase 5): raccordo breve e performante tra Skandinavienkai e Amburgo.
- **P7: Lubecca-Travemünde – GVZ Berlin Süd (Großbeeren) – Poznań – Warszawa-Praga** (780 km, fase 5): asse continuo dal Mar Baltico attraverso Berlino e Poznań fino a Varsavia.
- **P6: Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga** (340 km, fase 5): ponte portuale diretto dal porto in acque profonde di Danzica verso l'entroterra polacco.

Il percorso P7 incrocia a Poznań l'asse est-ovest (ca. 52,40° N, 16,92° E) e corre quindi geograficamente sull'asse Berlino–Poznań–Varsavia, senza inventare un ulteriore punto di trasbordo.

## 3. Macro-rombi (cotta di maglia, non riempiti)

| ID | Macro-rombo | Fase | Perimetro | Nodi / percorso | Funzione |
|---|---|---|---|---|---|
| Z1 | Rombo boemo | 3 | 1.120 km | Norimberga/Feucht – Dresda – Praga – Vienna – Linz – Norimberga/Feucht | Cella centrale dell'Europa centrale; chiusura ad anello N-1 attorno ai Monti Metalliferi |
| Z3 | Porto–entroterra | 4 | 1.450 km | Duisburg Logport – Lehrte – Dresda – Francoforte Est – Duisburg Logport | Collega i porti del Mare del Nord/Reno con l'entroterra e gli assi orientali |
| Z10 | Danubio–Adriatico | 4 | 1.240 km | Vienna – Budapest – Trieste – Linz – Vienna | Accesso all'Adriatico e corridoio del Danubio; alternativa in caso di bassi livelli idrici |
| Z4 | Rombo nord-orientale (Berlino) | 6 | 1.320 km | GVZ Berlin Süd – Varsavia – Praga – Dresda – GVZ Berlin Süd | Collega il nord-est alla cotta di maglia |
| Z9 | Rombo polacco | 6 | 1.180 km | Varsavia – Sławków – Brno – Praga – Łódź – Varsavia | Apre la Polonia e il nodo a scartamento largo/KV più orientale, Sławków |
| Z2 | Reno–Rodano | 7 | 1.380 km | Norimberga/Feucht – Francoforte Est – Basilea – Lione – Stoccarda – Norimberga/Feucht | Asse Reno–Rodano con collegamento svizzero |
| Z5 | Alpi occidentali | 7 | 980 km | Basilea – Lione – Torino – Milano – Basilea | Chiusura ad anello delle Alpi occidentali (Lione–Torino) con collegamento all'Italia |
| Z6 | Francia | 8 | 2.150 km | Parigi – Lione – Marsiglia-Fos – Bordeaux – Parigi | Rombo nazionale francese con accesso all'Atlantico e al Mediterraneo |
| Z7 | Iberia | 8 | 1.650 km | Barcellona – Madrid – Algeciras – Valencia – Barcellona | Penisola iberica incl. ponte sugli scartamenti dei Pirenei (P5) |
| Z8 | Italia | 8 | 1.680 km | Milano – Verona – Trieste – Napoli – Genova – Milano | Rombo italiano con costa adriatica, tirrenica e ligure |

**Perché non riempiti?** I rombi sono corridoi ad anello. Una colorazione piena coprirebbe autostrade, vie navigabili e ferrovie TEN-T e suggerirebbe erroneamente rivendicazioni di superficie. Il contorno (con `fillOpacity: 0`) e un'etichetta di cella centrata rendono la cella chiaramente identificabile.

## 4. Tratte pilota P1–P10

La numerazione segue il concetto di riferimento: P4 è indicata come **P4a** e **P4b**; ne derivano 11 segmenti di linea.

| ID | Fase | Lunghezza | Percorso | Scopo |
|---|---|---|---|---|
| P1 | 1 | 150 km | Dresda-Friedrichstadt – Praha-Uhříněves | Primo ponte portuale dei Monti Metalliferi; alleggerisce A17/D8 |
| P4a | 1 | 150 km | Amburgo CTA – MegaHub Lehrte | Ponte portuale del Mare del Nord verso l'entroterra |
| P4b | 1 | 205 km | Rotterdam Maasvlakte II – Duisburg Logport | Foce del Reno–Ruhr; alleggerisce A3/A12 |
| P2 | 2 | 280 km | GVZ Norimberga/Feucht – Pilsen-Nýřany – Praha-Uhříněves | Collegamento del super-nodo alla Boemia |
| P3 | 2 | 200 km | GVZ Norimberga/Feucht – DUSS Kornwestheim (Stoccarda) | Collegamento est-ovest della Germania meridionale |
| P9 | 4 | 245 km | WienCont – BILK Budapest | Raccordo Danubio–Adriatico |
| P6 | 5 | 340 km | Baltic Hub Gdańsk – Łódź-Olechów – Warszawa-Praga | Ponte portuale diretto Mar Baltico–Varsavia |
| P7 | 5 | 780 km | Skandinavienkai (Lubecca) – GVZ Berlin Süd – Poznań – Warszawa-Praga | Asse nord senza anello del Fehmarn |
| P8 | 7 | 290 km | Quadrante Europa (Verona) – Milano Melzo – SITO Orbassano (Torino) | Densificazione dell'Italia settentrionale |
| P10 | 7 | 310 km | Lyon Vénissieux – SITO Orbassano (Alpi occidentali) | Ponte diretto Lione–Torino |
| P5 | 8 | 420 km | Barcelona BEST – Marsiglia-Fos 2XL (Pirenei) | Ponte sugli scartamenti dei Pirenei (scartamento standard in esercizio TSB) |

## 4.1 Lotto 0 – nucleo bavarese: Norimberga ↔ loop Feucht ↔ Sengenthal ↔ Ratisbona (espansione bidirezionale)

Il lotto 0 è un pre-stadio di logistica di costruzione **prima della fase 1** e non modifica le 10 fasi, i 41 terminal e le 11 tratte pilota esistenti. Rende l'Europe Backbone fisicamente avviabile e funge da segmento di riferimento reale per il sistema a punti SCE (`docs/03` sezione 3.1, `docs/05` sezione 5.1, `data/cooperative_model.json#baulos0_reference`). Tutte le lunghezze, coordinate e parametri sono **[Ipotesi di modello]**; tracciato fisico e autorizzazioni restano aperti.

**Lotto 0a (nucleo pilota, ~38 km asse + ~6,5 km loop):**
- **Partenza nello stabilimento Max Bögl Sengenthal:** produzione in serie di travi e piloni, **pista di prova TSB da 860 m (dal 2012)** e **raccordo ferroviario di stabilimento da Neumarkt (Alto Palatinato, dal 1992)**. Le materie prime (aggregati, cemento, acciaio da precompressione, tamburi cavi 525 kV) arrivano in treno; piloni e travi raggiungono il fronte di montaggio con **costruzione a testa avanzata** lungo la pista prolungata o navetta di cantiere — nessuna valanga di camion pesanti.
- **Asse principale / bypass transito:** stabilimento Sengenthal – A6/Südwesttangente – **bayernhafen Norimberga / GVZ & Feucht**; il transito resta a velocità di linea.
- **Loop offline parco industriale Feucht / A6:** scambio verso un anello chiuso a senso unico, servizio automatico delle stazioni degli stakeholder (scalo container/GVZ, hub distributivo del parco, trasferimento A6/A73), scambio d'ingresso con rampa di accelerazione e **slot merging** digitale verso il flusso di transito. Con stazioni piene l'unità compie un altro giro o usa un binario di buffer; il corridoio principale non viene mai bloccato.
- **Beneficio immediato:** il traffico pendolare container porto ↔ scalo container ↔ hub del parco alleggerisce Südwesttangente, A6 e A73; bayernhafen Norimberga diventa **Extended Gate Rotterdam** (hub interno automatizzato).
- **Espansione bidirezionale dal hub di costruzione centrale di Sengenthal:** la costruzione a testa avanzata cresce a nord-ovest (0a: Sengenthal → loop Feucht → Bayernhafen Norimberga/GVZ, ~38 km asse + ~6,5 km loop) e a sud-est (0b: Sengenthal → asse A3 → **bayernhafen Ratisbona**, ~65–70 km, obiettivo fisso). 0b aggira indipendentemente dal meteo il **Danubio superiore e le chiuse Main-Danubio** sensibili alla bassa portata e accoppia Norimberga + Ratisbona in un **doppio hub** bavarese altamente ridondante; non sostituisce la via d'acqua, ma è un ponte terrestre resiliente.
- **Materiali sfusi da entrambi i porti e consegna di elementi ai cantieri:** Tramite l'asse 0a/0b e il raccordo ferroviario di stabilimento, **entrambi i porti bavaresi (Norimberga/GVZ e Ratisbona)** riforniscono lo stabilimento di Sengenthal di materiali sfusi e materie prime (aggregati, cemento, acciaio da precompressione, tamburi cavi 525 kV); viceversa lo stabilimento consegna travi e piloni di serie ai cantieri del Backbone — ad es. per la **tratta verso Praga (P2: GVZ Norimberga/Feucht – Pilsen – Praha)**.

**Quadro giuridico e di pianificazione – corridoio di raggruppamento pre-caricato con rischio contenzioso ridotto (non un corridoio esente da autorizzazioni):** Il tracciato lungo **A3** (verso Ratisbona) e **A6 / A73 / Südwesttangente** (verso Feucht/Norimberga) utilizza il **principio di raggruppamento (Bündelungsgebot)** e aree già compromesse; diminuisce la nuova frammentazione paesaggistica e la VIA è facilitata ma resta obbligatoria. Quattro ostacoli concreti sono ancorati nel modello:
- **Zona di divieto di costruzione (§ 9 FStrG):** divieto di 40 m / restrizione edilizia di 100 m dal bordo della carreggiata; approvazione obbligatoria dell'**Autobahn GmbH des Bundes** (protezione da urto dei piloni, accessi di manutenzione, mantenimento di future opzioni di ampliamento corsie).
- **Diritto di pianificazione settoriale dedicato:** La levitazione magnetica non rientra nel diritto stradale né in quello ferroviario classico, ma nell'**Allgemeines Magnetschwebebahngesetz (AMbG)** e in una procedura dedicata di approvazione del piano con VIA – anche immediatamente accanto a un'autostrada.
- **Stato dell'omologazione (nov. 2025):** L'autorizzazione generale all'esercizio di linee pubbliche a levitazione magnetica ai sensi del § 5 AMbG è stata rilasciata (EBA, 19.11.2025, TSB Betrieb GmbH) – **non è un'autorizzazione in bianco del tracciato**. L'approvazione del tracciato (incl. VIA, § 9 FStrG, scambi/nodi) e il trasferimento dei parametri TSB Cargo (carichi, esercizio continuo, scambi/manipolazione, interfacce) ai lunghi corridoi restano nel percorso autorizzativo e di verifica.
- **Parametri cargo e governance:** L'autorizzazione generale AMbG è un forte punto di partenza; nell'esercizio merci sopraelevato la sopraelevazione riduce i conflitti con il traffico stradale ma non sostituisce né l'approvazione del tracciato né la prova dei parametri pesanti/cargo (carichi lineari e puntuali di via/appoggi, incl. baricentro del carico utile e amplificazioni dinamiche a 150 km/h, riserve di traferro e forza magnetica per container pesanti, casi di carico scambi/nodi/energia di frenata, vento, conseguenze di guasto) in servizio continuo. L'estensione di tipo e cargo è nell'interesse del costruttore, ma non va mescolata con la governance cooperativa sotto il profilo appalti e aiuti di Stato.
- **Aree protette lungo il corridoio:** **Nuremberg Reichswald** (status bannwald/area protetta) tra Sengenthal, Feucht e bayernhafen Norimberga e tratti sensibili di valli e boschi sull'asse A3 verso Ratisbona; restano obbligatori esame delle aree protette, del bannwald e delle compensazioni.
- **Nodi invece di linea libera:** La linea libera accanto all'autostrada è relativamente più semplice; il vero lavoro autorizzativo è negli svincoli autostradali (**AK Norimberga-Sud / AK Altdorf**), nel **loop del parco industriale Feucht** e negli accessi ai **porti bavaresi**.
**Autobahn GmbH des Bundes** è ancorata come partner infrastrutturale per fasce laterali/aree di raggruppamento e coordinamento § 9 FStrG contro quote backbone capped nella matrice di attori SCE (`docs/03` sezione 3.1, `data/cooperative_model.json`).

**Separazione dei costi (pilota vs rete regolare):** raccordo ferroviario di stabilimento, pista di prova da 860 m e costruzione a testa avanzata sono esclusivamente logistica del lotto 0 (`data/cost_model.json#baulos0_logistics`, `pilot_only: true`, `regular_network_capex_untouched: true`). I costi regolari al km (22,5 M€/km default) e il conteggio Europe Backbone restano invariati; nessuna generalizzazione dei vantaggi pilota a P1/P2/P3, rombi o pieno sviluppo UE.

**Ancoraggio nei dati:** topologia in `data/tsb_network.json#baulos0` e `data/route_variants.json#baulos0_route`; flag di ancoraggio sud sul terminal esistente `NUE` in `data/terminals.json` (numero terminal resta 41) e ancora 0b fissa `REGENSBURG_HAFEN` in `data/tsb_network.json#baulos0.anchors` (fuori dalla lista dei 41 terminal); parametri logistici in `data/cost_model.json#baulos0_logistics`; segmento di riferimento SCE in `data/cooperative_model.json#baulos0_reference`; verifica deterministica in `tests/cooperative_model.test.mjs`.

## 5. Traverse e raccordi di adduzione

| ID | Fase | Lunghezza | Percorso | Osservazione |
|---|---|---|---|---|
| B1 | 5 | 75 km | Lubecca-Travemünde (Skandinavienkai) – Amburgo CTA | Raccordo TSB **al posto** dell'anello del Fehmarn |
| B2 | 4 | 195 km | Anversa Deurganckdok – Duisburg Logport | Diramazione verso il rombo Porto–entroterra |
| B3 | 9 | 1.380 km | Budapest – Belgrado – Sofia – Pireo PCT | Asse Balcani–Egeo |
| B4 | 9 | 1.120 km | Budapest – Constanța CSCT – Sofia Ovest | Chiusura ad anello del Mar Nero |
| B5 | 9 | 430 km | Praha-Uhříněves – Brno Heršpice – Sławków | Traversa Boemia–Moravia–Polonia |
| B6 | 9 | 350 km | Francoforte Est – MegaHub Lehrte | Densificazione Reno-Meno–Bassa Sassonia |
| B7 | 9 | 170 km | GVZ Norimberga/Feucht – Monaco di Baviera-Riem | Accesso al Brennero e densificazione sud |
| B8 | 9 | 570 km | Gennevilliers (Parigi) – Francoforte Est | Collegamento Francia–Europa centrale |

## 6. Infrastruttura esistente come strato intangibile

Le reti esistenti vengono gestite come **strato intangibile (tabù)**: il backbone TSB non crea concorrenza, ma alleggerisce, collega e garantisce resilienza.

### 6.1 Rete ferroviaria TEN-T (7 corridoi)

1. **Reno-Alpi / NEAT (Gottardo):** Rotterdam – Duisburg – Basilea – Milano – Genova.
2. **Scandinavia-Mediterraneo (Brennero):** Amburgo – Hannover – Monaco di Baviera – Verona.
3. **Ferrovia del tunnel del Fehmarn Belt (esistente / intangibile):** Amburgo – Lubecca – Fehmarn Belt – Copenaghen – Malmö. **Nessun anello TSB attraverso il Belt.**
4. **Ferrovia Mar Baltico–Adriatico:** Danzica – Sławków – Vienna – Trieste.
5. **Ferrovia Mare del Nord–Mar Baltico:** Rotterdam – Hannover – Berlino – Varsavia.
6. **Corridoio Mediterraneo (ferrovia):** Algeciras – Valencia – Barcellona – Lione – Milano – Budapest.
7. **Ferrovia Oriente / Mediterraneo orientale:** Vienna – Budapest – Belgrado – Pireo.

### 6.2 Vie navigabili interne e canali (10)

| N. | Via navigabile | Tipo | Indicazione |
|---|---|---|---|
| W1 | Reno | Fiume | Via navigabile interna più importante; limiti di capacità in caso di bassi livelli idrici |
| W2 | Danubio (fino a Constanța) | Fiume | **Rischio di bassi livelli idrici:** livelli stagionalmente variabili; TSB come ponte terrestre per tutto l'anno |
| W3 | Meno e canale Meno-Danubio | Canale | Collegamento Reno–Danubio; accesso a Norimberga/Feucht |
| W4 | Elba | Fiume | Raccordo Amburgo–Dresda–Praga; possibili fasi di bassi livelli idrici |
| W5 | Canale di Mittelland / DEK | Canale | Asse est-ovest con collegamento al canale Elba-Havel e a Berlino |
| W6 | Mosella | Fiume | Raccordo del Reno per la Lorena e il Lussemburgo |
| W7 | Rodano e Saona | Fiume | Asse della Francia meridionale fino a Marsiglia-Fos |
| W8 | Senna | Fiume | Parigi/Gennevilliers come snodo portuale interno |
| W9 | Po | Fiume | Via navigabile dell'Italia settentrionale verso l'Adriatico |
| W10 | Oder e canale di Gliwice | Fiume/Canale | Via navigabile verso la Slesia; integra il rombo polacco |

### 6.3 Short Sea Shipping (3 autostrade del mare)

- **Mare del Nord–La Manica–Gibilterra–Mediterraneo:** Rotterdam – Atlantico – Algeciras – Valencia – Barcellona – Marsiglia – Genova.
- **Mar Baltico (Lubecca–Danzica–Scandinavia):** Skandinavienkai – Copenaghen – Danzica.
- **Adriatico–Egeo (Trieste–Pireo):** Trieste – Adriatico – Pireo.

## 7. Le 10 fasi di espansione 2026–2055

Le fasi temporali da 0 a 9 sono le dieci fasi di espansione. I valori KPI provengono dal modello cartografico (arrotondati; utilizzo medio autostradale = media aritmetica su 18 corridoi).

| Fase | Periodo | Focus | Novità in questa fase | Terminal | km TSB | Camion/giorno risparmiati | Utilizzo medio senza → con TSB |
|---|---|---|---|---|---|---|---|
| 0 | 2026 | Stato attuale senza TSB | – | 0 / 41 | 0 | 0 | 116 % → 116 % |
| 1 | 2028–2030 | Primi piloti | P1, P4a, P4b | 6 / 41 | 505 | 38.468 | 119 % → 107 % |
| 2 | 2030–2033 | Super-nodo Norimberga/Feucht | P2, P3 | 9 / 41 | 985 | 61.947 | 121 % → 103 % |
| 3 | 2033–2036 | Rombo boemo | Z1 | 13 / 41 | 2.105 | 97.064 | 125 % → 96 % |
| 4 | 2036–2039 | Porto–entroterra e Danubio–Adriatico | Z3, Z10, P9, B2 | 17 / 41 | 5.235 | 139.462 | 129 % → 87 % |
| 5 | 2039–2042 | Raccordi nord e ponte portuale del Mar Baltico | P6, P7, B1 | 22 / 41 | 6.430 | 168.301 | 134 % → 83 % |
| 6 | 2042–2045 | Rombo nord-orientale e polacco | Z4, Z9 | 24 / 41 | 8.930 | 193.312 | 138 % → 80 % |
| 7 | 2045–2048 | Reno–Rodano e Alpi occidentali | Z2, Z5, P8, P10 | 30 / 41 | 11.890 | 243.049 | 144 % → 70 % |
| 8 | 2048–2052 | Francia, Iberia e Italia | Z6, Z7, Z8, P5 | 37 / 41 | 17.790 | 293.338 | 150 % → 61 % |
| 9 | 2052–2055 | Espansione completa della cotta di maglia | B3–B8 (Balcani–Egeo, Mar Nero, traverse) | 41 / 41 | 21.810 | 90.202 (TSB: 103.680 / 515.887; spill 222.385) | 171 % → 140 % |

*Nota fase 9:* valore simulato con attenuazione live e capacità fisica degli archi (5.760 equiv. camion/giorno per doppio binario): volume servito da TSB **103.680 camion/giorno** su 515.887 totali; risparmiati **90.202 camion/giorno (−17,5 %)**, carico medio 171 % → 140 %, 18 archi sovraccarichi, spill **222.385 camion/giorno**; incl. 10 % rebound e 3.110 camion/giorno di imbuto. La precedente formula lineare della lunghezza senza capacità fisica è sostituita; `reliefRules` e `tsbShiftPct` sono input di scenario esogeni (M7).

**Guida alla lettura:** le fasi 4 e 9 contengono traverse aggiuntive (B2 rispettivamente B3–B8), non sempre citate nel titolo breve. La fase 5 comprende con P7 e B1 l'architettura nord senza anello del Fehmarn. Nella fase 9, 17 dei 18 corridoi autostradali sono verdi (< 70 %), MW7 (Rotterdam–Duisburg) si trova con il 70 % nella fascia gialla.

## 8. Modello di impatto delle 18 autostrade di transito

Senza TSB, tutti i 18 corridoi salgono al 2055 a un utilizzo del 139–178 % (tutti > 115 %, quindi area di collasso). Con TSB l'utilizzo diminuisce in funzione delle regole di alleggerimento attivate e del tetto massimo di alleggerimento pari al 75 %.

**Formule per ciascuna autostrada `h` e fase `s` con anno `Y(s)`:**

1. Fattore di crescita: `G = (1 + annualGrowth_h)^(Y(s) − 2026)`
2. Senza TSB: `Camion_senza = round(baseLkw_h × G)` e `Carico_senza = round(baseLoad2026_h × G)`
3. Alleggerimento: `r = min(0,75; Σ pct per tutte le regole con step ≤ s)`
4. Con TSB: `Camion_con = round(Camion_senza × (1 − r))` e `Carico_con = round(Carico_senza × (1 − r))`
5. Risparmiati: `Camion_risparmiati = Camion_senza − Camion_con`

**Logica dei colori e di stato dell'utilizzo (con TSB):**

| Utilizzo | Colore | Stato |
|---|---|---|
| > 115 % | Magenta `#ff0055` | Collasso |
| 100–115 % | Rosso `#ef4444` | Sovraccarico |
| 85–99 % | Arancione `#f59e0b` | Elevato carico |
| 70–84 % | Giallo `#eab308` | Normalizzato |
| < 70 % | Verde `#10b981` | Scorrevole / alleggerito |

**Ipotesi e limiti:** i valori di base 2026 (104–128 % di utilizzo, 12.000–29.500 camion/giorno) e i tassi di crescita annui (1,0–1,3 %) sono ipotesi di pianificazione del concetto di riferimento. Il modello non rappresenta cantieri, profili giornalieri, effetti di trasferimento tra corridoi, traffico indotto o limiti di capacità dei singoli terminal. È un'euristica deterministica e trasparente per la comunicazione e il confronto di scenari – non una perizia ufficiale. Le regole di alleggerimento sono calibrate in modo da rendere plausibile l'espansione delle rispettive tratte TSB e traverse.

## 9. Categorie di terminal e scala di pressione

| Categoria | Numero | Esempi | Simbolo |
|---|---|---|---|
| Terminal portuale marittimo | 14 | Rotterdam Maasvlakte II, Anversa Deurganckdok, Amburgo CTA, Gdańsk Baltic Hub, Trieste, Genova, Marsiglia-Fos, Pireo | Ancora |
| Stazione KV / GVZ | 21 | Praha-Uhříněves, MegaHub Lehrte, Kornwestheim, Warszawa-Praga, Quadrante Europa (Verona), Madrid Vicálvaro | Container + binario |
| Terminal portuale interno | 5 | Duisburg Logport, WienCont, Lyon Vénissieux, Gennevilliers, Linz-Stadthafen | Chiatta + onde |
| Super-nodo GVZ / hub autostradale | 1 | Bayernhafen Nürnberg / GVZ & Gewerbepark Feucht | Stella hub |

**Pressione merci (`pressure` 1–5):** l'anello pulsante scala con la pressione da 14 px (fase 1) attraverso 24 px, 36 px e 52 px fino a 72 px (fase 5). I terminal non collegati pulsano in rosso/arancione di avvertimento (pressione 4–5 rossa, 3 arancione, 1–2 ambra). Non appena un terminal è collegato nella fase corrente, il pulsante passa a verde smeraldo/ciano e si riduce al 65 % del diametro originale (–35 %).

## 10. Modello cartografico e dei dati

| File | Contenuto |
|---|---|
| `data/terminals.json` | 41 punti reali di trasbordo merci con tipo, pressione, fase di collegamento, testo breve, paese e coordinate |
| `data/highways.json` | 18 autostrade di transito con camion/giorno di base, utilizzo base 2026, crescita, regole di alleggerimento, coordinate |
| `data/baseline_infra.json` | Rete ferroviaria TEN-T (7), vie navigabili interne/canali (10), short sea (3) e regola di intangibilità |
| `data/tsb_network.json` | Tratte pilota (11), macro-rombi (10, non riempiti), traverse (8), fasi di espansione (10) |

L'**export GeoJSON** (`tsb_europa_backbone.geojson`) contiene tutti i layer attivi nella barra laterale per la fase corrente – inclusi i parametri di alleggerimento per autostrada, lo stato di collegamento per terminal e `fill-opacity: 0` per i macro-rombi. I layer non attivi o i livelli deselezionati non vengono esportati.

**Basemap:** esclusivamente tile Esri ArcGIS MapServer senza chiave API: Dark Gray Canvas (standard, con etichette di riferimento), Light Gray Canvas, World Topo Map e World Street Map. Nessun Carto, nessun tile server OSM.

## 11. Punti aperti dello sviluppo della rete

- **Dimostrazione di capacità ai nodi:** capacità di trasbordo, superfici di buffer e accessibilità (camion elettrico, ferrovia, via navigabile interna) devono essere verificate specificamente per ogni terminal.
- **Pianificazione di dettaglio delle tratte:** le linee sulla mappa sono corridoi tra nodi reali; la progettazione fisica (posizione dei piloni, tutela della natura, vicinanza agli insediamenti, intersezioni) avviene nelle fasi di pianificazione successive.
- **Autorizzazioni transfrontaliere:** in particolare gli attraversamenti alpini, il ponte sugli scartamenti dei Pirenei e l'asse Balcani–Egeo richiedono procedure e standard bilaterali o multilaterali.
- **Resilienza in caso di bassi livelli idrici:** il Danubio resta nonostante TSB un pilastro portante; TSB crea un'opzione aggiuntiva meno dipendente dalle condizioni meteorologiche, ma non sostituisce la via navigabile.
- **Monitoraggio:** ogni fase di espansione è accompagnata da un monitoraggio prima-dopo (conteggi di camion, quote di trasferimento, CO₂, disponibilità, costi); la mappa viene aggiornata con valori misurati reali.
