# TSB Europa-Backbone – Simulazione e modello di benessere

> **Idea guida:** Una simulazione di scenario trasparente non mostra solo barre verdi. Accanto all’alleggerimento il modello rende visibili **effetti imbuto, contropressione dei terminal, rebound e guasti N-1** e li completa con un modello gravitazionale degli effetti regionali di benessere a livello NUTS-2 (punti indice PPS, effetto di livello).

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

### 2.1 Inquadramento M7: input esogeni di trasferimento invece di simulazione della domanda

`reliefRules` (`data/highways.json`) e `tsbShiftPct` sono **input esogeni di trasferimento modale (input di scenario)** – non un modello endogeno di domanda, scelta di percorso o elasticità. Per questi input il modello verifica deterministicamente routing, aggregazione, capacità fisica degli archi, colli di bottiglia e contropressione. L’inquadramento segue la letteratura empirica su elasticità di prezzo e trasferimento (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`); la parte traffico non è un equilibrio di Wardrop o di elasticità.

## 3. Costruzione del grafo e test di guasto N-1

- **Nodi:** 41 terminal; singoli vertici dei rombi senza terminal (ad es. il punto intermedio atlantico del rombo Z7/Z6) sono gestiti come nodi sintetici.
- **Lati:** ogni linea pilota attiva, traversa e **ogni singolo lato del rombo** (tra coordinate consecutive) è un lato logico. Se più layer giacciono sulla stessa connessione fisica (ad es. P1 e il lato Z1 Dresda–Praga), vengono riuniti in **un unico lato fisico** con più riferimenti.
- **Capacità:** derivata fisicamente dalla prestazione documentata di TSB Cargo: `180 container/h · direzione × 24 h × 2 direzioni = 8.640 container/giorno`; con `1,5 TEU/equivalente camion` si ottengono **`5.760 equivalenti camion/giorno per doppio binario`** (`src_01`). Un fattore esplicito `tracks` agisce solo se un arco è modellato a più binari; non esiste più una dipendenza nascosta dalla lunghezza.
- **Lato àncora:** ogni autostrada con domanda di flusso viene assegnata al lato TSB attivo geometricamente più simile (distanza media simmetrica dei punti di supporto della polilinea). La scelta dell'àncora è indipendente dai guasti, affinché un guasto colpisca davvero lo stesso lato.
- **Instradamento del flusso:** il flusso viene posto sul lato àncora. Se questo o un terminal terminale è guasto, Dijkstra cerca un percorso alternativo tra i nodi terminali dell'àncora (deviazione N-1 lungo i lati adiacenti del rombo). Se non esiste un percorso, il flusso ricade sull'autostrada (`spilledLkw`).
- **Trabocco:** se la somma dei flussi supera la capacità di un lato, questa viene ridotta iterativamente in proporzione alla capacità; la quota non trasferibile viene nuovamente attribuita all'autostrada come `spilledLkw`. I lati sovraccarichi sono contrassegnati come `overloaded` e indicati nel popup/tooltip.

**Uso:** nella modalità «Test guasto (N-1)» un clic su una linea pilota o traversa disattiva il lato fisico. Un clic su un lato del rombo (contorno del poligono) seleziona il lato anulare più vicino. Un clic su un terminal commuta il suo guasto. I guasti sono mostrati in rosso tratteggiato; un nuovo clic o «Valori standard e rimuovi tutti i guasti» li azzera. Negli URL embed un guasto può essere preimpostato tramite `fail=e_dd_prg` (Dresda–Praga), `pilot:P2`, `cell:Z1:0`, `brace:B3` o `terminal:NUE`.

**N-1 predefinito (fase 5, `fail=e_dd_prg`):** con `tsbShiftPct = 60` il flusso MW2 viene deviato lungo il Rombo boemo (`routeType = rerouted`). Per la capacità fisica vincolante vengono serviti 627 camion/giorno e 11.881 camion/giorno spill (fase 5 totale: `saved = 48.049`, `spill = 109.923`; senza guasto `saved = 57.716`, `spill = 99.182`). Nella fase 9 l’alleggerimento sotto N-1 scende da 90.202 a 80.427 camion/giorno (spill 233.245). `pilot:P1` colpisce lo stesso arco fisico `DRS|PRG`.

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

Quando `Gesamt_TEU` supera la capacità effettiva si verifica la **saturazione del terminale (contropressione)**: il marcatore passa a magenta di avvertimento, il popup indica utilizzo, afflusso, capacità ed eccedenza. L'eccedenza `(TEU_totali − Capacità) / 1,5` viene reimmessa come traffico di distribuzione aggiuntivo di camion sulle due autostrade più vicine. Con rendimento di trasbordo basso (60 %) o crescita elevata (+60 %) molti terminal entrano in contropressione; con rendimento di trasbordo al 150 % si rilassano. Le capacità standard sono calibrate in modo che nell'espansione completa (fase 9, scenario standard) 0 terminal siano sovraccarichi, mentre 18 archi TSB a 5.760 equiv. camion/giorno e 222.385 camion/giorno di spill rendono visibile la capacità fisica.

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

**Calibrazione (valori standard, snapshot live attivo, capacità fisica 5.760 equiv. camion/giorno):** fase 1: 4 autostrade alleggerite / 3 ulteriormente caricate, `saved = 10.368`, `spill = 21.188`, imbuto 5.184, rebound 1.728 camion/giorno, 3 archi sovraccarichi. Fase 5: 12 / 2, `saved = 57.716`, `spill = 99.182`, imbuto 4.493, rebound 6.912, 12 archi sovraccarichi. Fase 9: 18 / 0, `saved = 90.202`, `spill = 222.385`, imbuto 3.110, rebound 10.368, 18 archi sovraccarichi, 0 terminal in contropressione (TSB serve 103.680 su 515.887 camion/giorno, −17,5 %). Valori deterministicamente riproducibili (test: `tests/simulation.test.mjs`).

## 5. Collector di dati live (modulo A)

`scripts/fetch_live_traffic.py` utilizza esclusivamente la libreria standard di Python e interroga l'API aperta delle autostrade (`src_09`) per 13 autostrade tedesche di transito (A1, A2, A3, A4, A5, A6, A7, A8, A9, A17, A24, A72, A81; lavori in corso e avvisi). Per autostrada:

`Attenuazione = max(0,70; 1 − min(0,22; 0,018·√Cantieri) − min(0,08; 0,03·√Avvisi))`

Il valore del corridoio è il minimo delle autostrade assegnate; i corridoi non tedeschi ricevono `status: "not_covered"` e fattore 1,00. In caso di timeout o errori HTTP il collector non si interrompe, ma scrive per la strada interessata `status: "fallback"` con fattore 1,00 e documenta l'errore. Il workflow GitHub Actions `.github/workflows/live-data.yml` parte ogni ora (cron `17 * * * *`) e tramite `workflow_dispatch`, valida il JSON e committa `data/live_snapshot.json` solo in caso di modifica. Il commit attiva automaticamente `pages.yml`; non nasce un loop infinito perché `live-data.yml` non reagisce a `push`.

## 6. Modello regionale di benessere e attrazione (NUTS-2)

Base dati: 279 regioni NUTS-2 dell’Europa continentale da Eurostat GISCO (1:20 Mio., 2021) con PIL per abitante in PPS (UE-27 = 100; Eurostat `tgs00006`, valore più recente disponibile, 2024; `src_10`). **226 regioni** hanno un valore; **53 regioni senza `gdp_pps`** (UK 41, CH 7, PT 3, NL 2) sono esplicitamente marcate `no_data` / `unclassified`, **non** vengono impostate silenziosamente a `g = 100` e sono escluse dalla statistica di classificazione (base n = 226 su 279). Sulla mappa restano grigie. Il layer è renderizzato come coropleta discreta (`fillOpacity` 0,26) **sotto** tratte e rombi.

**Modello (`src_16`):** per ogni regione `r` con indice PIL/PPS `g_r` e centroide si calcolano le distanze haversine verso tutti gli hub TSB attivi e non guasti `h`. `d1, d2` sono le distanze dal più vicino e dal secondo hub; massa economica raggiungibile `M_r = Σ(w_h · clamp(g_h/100; 0,4; 1,8) · e^(−d_h/600)) / Σ w_h` con peso hub `w_h = (super-nodo ? 1,75 : 1) · (0,6 + 0,4 · pressure/5)`; `massAmp = 0,45 + 0,55 · min(1; 1,9 · M_r)`; `catchup = clamp((130 − g_r)/50; 0,35; 1,6)`; `maturity = hub attivi / 41`; `stageScale = 0,40 + 0,60 · maturity`.

**Funzione di transizione morbida a 250 km:** invece di un salto netto a 250 km si usa una rampa coseno su 200–300 km: `w(d) = 1` per `d ≤ 200 km`, `w(d) = 0,5 · (1 + cos(π · (d − 200)/100))` per `200 < d < 300 km`, `w(d) = 0` per `d ≥ 300 km`. Il ramo pull positivo (`access = clamp(1 − 0,5 · d1/250; 0,35; 1,0)`, `localBonus = 1,0` fino a 75 km, altrimenti 0,85; `pull = 22 · access · localBonus · catchup · massAmp · stageScale`) e il ramo risucchio negativo (`sog = 20 · clamp((d1 − 250)/500; 0, 1) · maturity · gFactor · (0,55 + 0,45 · massAmp)`) sono ponderati con `w(d1)` e `1 − w(d1)`. La deduzione di transito tra due hub passa anch’essa per `1 − w(d2)`. Delta è limitato a [−25; +25] **punti indice PPS (effetto di livello)** e arrotondato a 0,1; `≥ +4` = recupero, `≤ −3` = risucchio, altrimenti neutro. Continuità attorno a 250 km ed esclusione `no_data` testate in `tests/simulation.test.mjs`.

**Unità e lettura:** tutti i valori delta sono **punti indice PPS (effetto di livello)**, non tassi di crescita o variazioni percentuali. Fase 0: tutte le 226 regioni con dati neutre (delta 0), 53 non classificate. Fase 9 (snapshot live): 163 recupero, 31 neutre, 32 risucchio; delta medio +6,06 punti indice PPS (base n = 226). Il modello è un ausilio di scenario e comunicazione euristico, non un modello di equilibrio generale o econometrico.

## 7. Collegamento dati e fonti

| File | Contenuto | Fonte |
|---|---|---|
| `data/live_snapshot.json` | Lavori in corso/avvisi live, fattori di attenuazione | `src_09` |
| `data/nuts2_prosperity.geojson` | 279 regioni NUTS-2, PIL/PPS, centroidi | `src_10` |
| `data/terminals.json` | 41 terminal incl. `baseline_teu_day`, `max_teu_day` | Mappa di riferimento + `src_15` (ipotesi di modello) |
| `data/sources.json` | Elenco centrale di fonti e riferimenti | tutte |
| `js/simulation.js` | Motore grafo, contropressione, rebound, gravitazionale | – |

Tutti i valori empirici nel paper e nei popup sono referenziati tramite `data/sources.json`; i parametri di modello sono marcati lì come `type: "model_assumption"` e variabili nel calcolatore di sensibilità.
