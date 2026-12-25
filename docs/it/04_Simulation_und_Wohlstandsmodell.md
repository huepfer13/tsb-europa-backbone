# TSB Europa-Backbone – Simulazione e modello di benessere

> **Idea guida:** Una pianificazione onesta non mostra solo barre verdi. Accanto all'alleggerimento, il modello rende visibili anche **effetti imbuto, contropressione del terminal, rebound e guasti N-1** e li integra con un modello gravitazionale degli effetti regionali sul benessere a livello NUTS-2.

## 1. Dall'alleggerimento lineare alla simulazione di flusso

Il modello di base (documento 02) calcola con quote statiche di alleggerimento per autostrada e fase di espansione. Il motore di simulazione `js/simulation.js` sostituisce questo calcolo con una simulazione deterministica di grafo sui 41 terminal, 18 autostrade e tutti i lati TSB attivi per fase (tratte pilota, traverse e singoli lati dei rombi). È completamente lato client, senza build-step e senza dipendenze runtime esterne.

**Input per esecuzione:** fase di espansione `s` (0–9), impostazioni di scenario, elenco guasti (lati/terminal) e opzionalmente `data/live_snapshot.json`.

**Controlli di scenario nella barra laterale:**

| Controllo | Intervallo | Standard | Effetto |
|---|---|---|---|
| Crescita merci | −20 % a +60 % | 0 % | Moltiplicatore sul volume di camion di tutti i corridoi |
| Quota di trasferimento TSB | 20 % a 85 % | 60 % | scala la regola di alleggerimento calibrata (`baseRelief × Quote / 60`) |
| Rendimento di trasbordo del terminal | 60 % a 150 % | 100 % | scala `max_teu_day` di tutti i terminal (gru, rampe, superfici) |
| Elasticità rebound | 0 % a 40 % | 10 % | quota del traffico trasferito che rientra sulla strada come traffico nuovo |
| Guasti live | Casella di controllo | attivo | include fattori di attenuazione da `live_snapshot.json` |
| Test guasto (N-1) | Toggle di modalità | disattivo | clic su lato TSB o terminal attiva/disattiva il guasto |
| Reset | Pulsante | – | ripristina valori standard e tutti i guasti |

## 2. Domanda e attenuazione live

Per ogni autostrada `h` e fase `s` con anno `Y(s)` vale:

1. `G = (1 + annualGrowth_h)^(Y(s) − 2026) × (1 + crescita_merci)`
2. `Camion_senza = round(baseLkw_h × G)`
3. `Carico_senza = round(baseLoad2026_h × G / liveFaktor_h)`
4. `Alleggerimento_base = min(0,75; Σ reliefRules_h con step ≤ s)`
5. `Quota_trasferimento_h = min(0,85; Alleggerimento_base × TSB-Quote / 60)`
6. `Domanda_flusso_h = round(Camion_senza × Quota_trasferimento_h)`

Il **fattore live** proviene da `live_snapshot.json` (modulo A): è compreso tra 0,70 e 1,00 e scala la capacità stradale disponibile. Un fattore di 0,88 significa che il 12 % della capacità è occupato da cantieri/messaggi di avviso; l'utilizzo senza e con TSB aumenta di conseguenza. I corridoi non tedeschi senza feed live restano a 1,00. Se la casella è disattivata, per tutti i corridoi si usa 1,00.

## 3. Costruzione del grafo e test di guasto N-1

- **Nodi:** 41 terminal; singoli vertici dei rombi senza terminal (ad es. il punto intermedio atlantico del rombo Z7/Z6) sono gestiti come nodi sintetici.
- **Lati:** ogni linea pilota attiva, traversa e **ogni singolo lato del rombo** (tra coordinate consecutive) è un lato logico. Se più layer giacciono sulla stessa connessione fisica (ad es. P1 e il lato Z1 Dresda–Praga), vengono riuniti in **un unico lato fisico** con più riferimenti.
- **Capacità:** `cap_h = 15.000 + 52 × Lunghezza_km` camion equivalenti/giorno (ipotesi di modello `src_15`). La capacità è quindi stretta per raccordi corti e più generosa per lati lunghi dei rombi.
- **Lato àncora:** ogni autostrada con domanda di flusso viene assegnata al lato TSB attivo geometricamente più simile (distanza media simmetrica dei punti di supporto della polilinea). La scelta dell'àncora è indipendente dai guasti, affinché un guasto colpisca davvero lo stesso lato.
- **Instradamento del flusso:** il flusso viene posto sul lato àncora. Se questo o un terminal terminale è guasto, Dijkstra cerca un percorso alternativo tra i nodi terminali dell'àncora (deviazione N-1 lungo i lati adiacenti del rombo). Se non esiste un percorso, il flusso ricade sull'autostrada (`spilledLkw`).
- **Trabocco:** se la somma dei flussi supera la capacità di un lato, questa viene ridotta iterativamente in proporzione alla capacità; la quota non trasferibile viene nuovamente attribuita all'autostrada come `spilledLkw`. I lati sovraccarichi sono contrassegnati come `overloaded` e indicati nel popup/tooltip.

**Uso:** nella modalità «Test guasto (N-1)» un clic su una linea pilota o traversa disattiva il lato fisico. Un clic su un lato del rombo (contorno del poligono) seleziona il lato anulare più vicino. Un clic su un terminal commuta il suo guasto. I guasti sono mostrati in rosso tratteggiato; un nuovo clic o «Valori standard e rimuovi tutti i guasti» li azzera. Negli URL embed un guasto può essere preimpostato tramite `fail=e_dd_prg` (Dresda–Praga), `pilot:P2`, `cell:Z1:0`, `brace:B3` o `terminal:NUE`.

**N-1 predefinito (fase 5, `fail=e_dd_prg`):** con `tsbShiftPct = 60`, DRS|NUE (85,7 %) e NUE|PRG (91,4 %) deviano completamente il flusso (`spill = 0`, `saved = 140.126` camion/giorno). Solo da `tsbShiftPct = 70` NUE|PRG raggiunge il 100 % e si verifica uno spill di 1.952 camion/giorno.

## 4. Effetto imbuto, contropressione e rebound

### 4.1 Effetto imbuto in caso di espansione parziale

Un flusso TSB che termina in un nodo terminale con scarso collegamento alla rete deve essere distribuito lì sul territorio. La simulazione lo penalizza tramite **traffico di distribuzione sulle due autostrade più vicine** (60 % / 40 %, senza l'autostrada àncora, se esiste un'alternativa):

- Grado del nodo terminale ≤ 1 (foglia): **30 %** del flusso,
- Grado 2: **12 %** del flusso,
- Grado ≥ 3: 0 %.

Esempio fase 1: P1 termina a Praga, che a quel punto è collegata solo tramite P1. Il traffico di distribuzione colpisce la A6/D5 (MW1) e l'asse Praga–Brno–Vienna (MW15). MW15 nella fase 1 non aveva ancora un proprio alleggerimento e viene quindi **caricata ulteriormente** – un reale effetto imbuto che scompare solo con la chiusura ad anello del rombo boemo nella fase 3. Il bilancio mostra perciò anche, accanto alle «autostrade alleggerite», le «autostrade ulteriormente caricate».

### 4.2 Saturazione del terminale (contropressione)

Ogni terminal ha in `data/terminals.json` due valori di pianificazione:

- `baseline_teu_day`: volume giornaliero attuale (derivato dai valori annuali della mappa di riferimento, dove disponibili, altrimenti stima plausibile),
- `max_teu_day`: capacità giornaliera nominale del modulo di trasbordo TSB al 100 % di rendimento di trasbordo (ipotesi di pianificazione, **nessuna capacità ufficiale dei terminal**; `src_15`).

La capacità effettiva è `max_teu_day × Rendimento_trasbordo / 100`. Ogni flusso trasferito viene contabilizzato per il 50 % al nodo di partenza e per il 50 % al nodo di arrivo come trasbordo in TEU (`1 equivalente camion = 1,5 TEU`, `src_15`):

`Gesamt_TEU = baseline_teu_day + TSB_Zufluss_TEU`

Quando `Gesamt_TEU` supera la capacità effettiva si verifica la **saturazione del terminale (contropressione)**: il marcatore passa a magenta di avvertimento, il popup indica utilizzo, afflusso, capacità ed eccedenza. L'eccedenza `(TEU_totali − Capacità) / 1,5` viene reimmessa come traffico di distribuzione aggiuntivo di camion sulle due autostrade più vicine. Con rendimento di trasbordo basso (60 %) o crescita elevata (+60 %) molti terminal entrano in contropressione; con rendimento di trasbordo al 150 % si rilassano. Le capacità standard sono calibrate in modo che nell'espansione completa (fase 9, scenario standard) **due terminal** (Dresda e Budapest) siano leggermente sovraccarichi e costringano i gestori di rete ad ampliare la tecnica di trasbordo.

### 4.3 Effetto rebound

La diminuzione dei costi di trasporto genera nuovo volume di traffico. La simulazione imposta `Rebound = servedLkw × Elasticità_rebound` (standard 10 %, controllo 0–40 %) e somma questo traffico nuovo sull'autostrada originaria. Con rebound al 40 % l'alleggerimento netto diminuisce nettamente; con 0 % l'alleggerimento corrisponde al puro effetto di trasferimento.

### 4.4 Bilancio «meglio E peggio»

Per ogni autostrada vale:

`Camion_con = round(Camion_senza − servedLkw + Imbuto + Maggior_carico_contropressione + Rebound)`

`Carico_con = round(Carico_senza × Camion_con / Camion_senza)`

- **alleggerita:** `Carico_con ≤ Carico_senza − 1`
- **ulteriormente caricata:** `Carico_con ≥ Carico_senza + 1`
- **invariata:** tra le due

La story map e la dashboard riportano queste tre cifre nonché il numero di terminal sovraccarichi, di lati TSB sovraccarichi e la somma dei camion da imbuto/rebound/contropressione. L'export GeoJSON contiene tutti i valori di simulazione per feature (`sim_with_tsb_load_pct`, `sim_saved_lkw_per_day`, `backpressure`, `failed`, `load_lkw`, `utilization_pct` …).

**Calibrazione (valori standard, snapshot live attivo):** la fase 1 mostra 4 autostrade alleggerite e 3 ulteriormente caricate (imbuto); la fase 9 mostra 18 autostrade alleggerite, 0 ulteriormente caricate, 2 terminal con contropressione e circa 282.000 camion/giorno risparmiati (incl. 10 % rebound). Senza rebound e contropressione il valore modellistico è di circa 315.000 camion/giorno. Questi valori sono riproducibili in modo deterministico dai dati e dalle impostazioni.

## 5. Collector di dati live (modulo A)

`scripts/fetch_live_traffic.py` utilizza esclusivamente la libreria standard di Python e interroga l'API aperta delle autostrade (`src_09`) per 13 autostrade tedesche di transito (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81; lavori in corso e avvisi). Per autostrada:

`Attenuazione = max(0,70; 1 − min(0,22; 0,018·√Cantieri) − min(0,08; 0,03·√Avvisi))`

Il valore del corridoio è il minimo delle autostrade assegnate; i corridoi non tedeschi ricevono `status: "not_covered"` e fattore 1,00. In caso di timeout o errori HTTP il collector non si interrompe, ma scrive per la strada interessata `status: "fallback"` con fattore 1,00 e documenta l'errore. Il workflow GitHub Actions `.github/workflows/live-data.yml` parte ogni ora (cron `17 * * * *`) e tramite `workflow_dispatch`, valida il JSON e committa `data/live_snapshot.json` solo in caso di modifica. Il commit attiva automaticamente `pages.yml`; non nasce un loop infinito perché `live-data.yml` non reagisce a `push`.

## 6. Modello regionale di benessere e attrazione (NUTS-2)

Base dati sono 279 regioni NUTS-2 dell'Europa continentale da Eurostat GISCO (1:20 Mio., 2021) con PIL per abitante in PPS in % della media UE-27 (Eurostat `tgs00006`, valore più recente disponibile per regione, stato dati 2024; `src_10`). Le regioni fuori dall'UE-27 (UK, CH, NO, Balcani occidentali) non hanno in parte un valore comparativo UE-27; per il modello gravitazionale si assume quindi in via sostitutiva il 100 %. Il layer viene renderizzato come coropleta discreta (`fillOpacity` 0,26) **sotto** le tratte e i rombi.

**Modello (deterministico, `src_16`):** per ogni regione `r` con indice PIL/PPS `g_r` e baricentro `c_r` vengono calcolate le distanze haversine verso tutti gli hub TSB attivi e non guasti `h` (terminal collegati).

- `d1, d2`: distanza dal hub più vicino e dal secondo più vicino.
- Massa economica raggiungibile: `M_r = Σ (w_h · clamp(g_h/100; 0,4; 1,8) · e^(−d_h/600)) / Σ w_h`, con peso dell'hub `w_h = (Super-nodo ? 1,75 : 1) · (0,6 + 0,4 · pressure/5)` e `g_h` = PIL/PPS della regione NUTS-2 più vicina all'hub.
- Ampiezza di massa: `massAmp = 0,45 + 0,55 · min(1; 1,9 · M_r)`.
- Fattore di recupero: `catchup = clamp((130 − g_r)/50; 0,35; 1,6)` – le regioni strutturalmente più deboli ne traggono maggior vantaggio.
- Maturità di rete: `maturity = aktive Hubs / 41`; `stageScale = 0,40 + 0,60 · maturity`.

**All'interno del raggio di 250 km** (`d1 ≤ 250 km`, `<250-km-E-LKW-Regel`):

`Zugang = 1 − 0,5 · d1/250` (1,0 all'hub → 0,5 a 250 km), `LocalBonus = 1,0` fino a 75 km, altrimenti 0,85.

`Pull = 22 · Zugang · LocalBonus · catchup · massAmp · stageScale`

Per le regioni **tra due hub senza un proprio hub vicino** (`d1 > 90 km` e `d2 ≤ 250 km`) viene sottratto uno sconto di transito `4,5 · maturity · (1 − (d2 − d1)/250)` (effetto cannuccia nell'intervallo).

**Fuori dai 250 km:**

`Sog = 20 · min(1; (d1 − 250)/500) · maturity · (0,65 + 0,35 · min(1,5; g_r/110)) · (0,55 + 0,45 · massAmp)`

`Delta = clamp(positiver Impuls − Abschlag − Sog; −25; +25)`, arrotondato a 0,1.

**Classificazione:** `Delta ≥ +4` → impulso di recupero (verde/turchese), `Delta ≤ −3` → pressione di emigrazione/cannuccia (rosso/arancione), tra i due neutrale. Nella fase 0 non ci sono hub attivi, tutte le regioni sono neutrali (Delta 0). Con ogni fase di espansione cresce il numero di regioni nel raggio di recupero; aree periferiche senza collegamento TSB (ad es. Scandinavia, Isole britanniche, parti dell'Europa sud-orientale) ricadono sempre più sotto il richiamo. La modalità può essere commutata nella barra laterale tra **«Benessere attuale (PIL/PPS)»** (coropleta secondo `g_r`) e **«Effetto attrazione TSB (Delta)»**; il popup della regione mostra nome, paese, PIL/PPS, anno, distanza dal hub più vicino, delta di attrazione, classificazione e massa economica raggiungibile.

**Limiti:** il modello gravitazionale è un ausilio euristico di scenario e comunicazione. Non rappresenta né effetti di equilibrio generale né di trasferimento né sui prezzi dei terreni; i centroidi sono baricentri di superficie, non centri ponderati per popolazione; i coefficienti sono ipotesi di modello impostabili (`src_16`), non elasticità stimate econometricamente.

## 7. Collegamento dati e fonti

| File | Contenuto | Fonte |
|---|---|---|
| `data/live_snapshot.json` | Lavori in corso/avvisi live, fattori di attenuazione | `src_09` |
| `data/nuts2_prosperity.geojson` | 279 regioni NUTS-2, PIL/PPS, centroidi | `src_10` |
| `data/terminals.json` | 41 terminal incl. `baseline_teu_day`, `max_teu_day` | Mappa di riferimento + `src_15` (ipotesi di modello) |
| `data/sources.json` | Elenco centrale di fonti e riferimenti | tutte |
| `js/simulation.js` | Motore grafo, contropressione, rebound, gravitazionale | – |

Tutti i valori empirici nel paper e nei popup sono referenziati tramite `data/sources.json`; i parametri di modello sono marcati lì come `type: "model_assumption"` e variabili nel calcolatore di sensibilità.
