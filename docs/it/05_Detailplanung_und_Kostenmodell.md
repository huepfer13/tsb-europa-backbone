# TSB Europa-Backbone – Pianificazione di dettaglio e modello dei costi

> **Scopo:** pianificazione di dettaglio trasparente dei tre corridoi principali P1, P2 e P3 con confronto di varianti (A: raggruppamento autostradale, B: scorciatoia ibrida attraverso i rilievi montuosi, C: riferimento convenzionale) nonché una stima CAPEX, OPEX, TCO e rapporto benefici-costi (BCR) tracciabile sulla base di dati di riferimento pubblici (stato 2026). Ogni cifra è collegata tramite `data/sources.json` a una fonte oppure esplicitamente contrassegnata come **[Ipotesi di modello]**.

## 1. Base di riferimento empirica e pubblica

| Riferimento | Valore chiave | ID fonte | Significato per il progetto |
|---|---|---|---|
| TSB e TSB Cargo (magnetbahn.de) | 150 km/h in esercizio ordinario, record 181 km/h (Chengdu 2024), pendenza 10 %, raggio minimo 45 m, 180 container/h per direzione con cadenza di 20 s, 3,3 vs. 4,2 kWh/km, manutenzione 0,27 vs. 0,87 €/km | `src_01` | Fattibilità tecnica delle varianti ibride B senza tunnel di base; vantaggio OPEX |
| TSB Norimberga (Città di Norimberga) | Bauernfeindstraße–Klinikum Süd: ~71,1 Mio. € vs. 68,1 Mio. € tram, LOI 2024, **rinuncia aprile 2026 per obbligo di cambio** | `src_02` | Dimostra: TSB come sistema urbano isolato fallisce – tesi centrale «backbone intermodale per merci a lunga distanza» |
| TSB Spandau (Senatsverwaltung Berlin, accesso agli atti feb./ott. 2026) | stima dei costi 592,1–888,1 Mio. € in contesto denso, nessuno studio di fattibilità neutrale | `src_03` | Contrappeso critico: rischio di costo in contesto denso, 20–30 Mio. €/km |
| NBS Dresda–Praga (relazione del Governo federale 12.05.2026; DIE GÜTERBAHNEN 21.05.2026) | 5,6 miliardi di € base, 8,0 miliardi di € previsione massima di rischio; 30,4 km tunnel di base dei Monti Metalliferi; inizio lavori dic. 2032, entrata in esercizio del tunnel dic. 2044 | `src_04`, `src_04b` | Riferimento ferroviario per P1 C: CAPEX elevato, ~12 anni di costruzione |
| Franken-Sachsen-Magistrale (IHK Oberfranken Bayreuth 07/2025; stato marzo 2026) | rivalutazione BMDV aprile 2025: BN 1,06; realizzazione con riserva di bilancio; nessun incarico di pianificazione continuativo; SFS Wendlingen–Ulm ~67 Mio. €/km | `src_05` | Lacuna ferroviaria strutturale Norimberga–Dresda–Praga |
| Autobahn GmbH FRP 2025–2029 (p. 13) | circa il **60 %** del fabbisogno complessivo riguarda pura manutenzione; il fabbisogno di manutenzione cresce rispetto al FRP 2021–2025 del **+69 %** | `src_06` | Arretrato di riqualificazione e pressione OPEX della strada; +69 % è l'incremento, non la quota complessiva |
| Pedaggio camion Germania 2026 (BFStrMG Allegato 1, Toll Collect) | 34,8 ct/km (5 assi, Euro 6, classe CO₂ 1): 15,5 infrastruttura, 15,8 CO₂, 2,3 aria, 1,2 rumore; 34.800 €/anno per 100.000 km; camion elettrici esentati fino al 30.06.2031 | `src_07` | Disponibilità a pagare e parametro concettuale per il prezzo di tratta TSB |
| Costi climatici UBA | 300 €2024/t CO₂ eq. (metodo convenzione 3.2); metodo convenzione 4.0 pubblicato l'11.12.2026 | `src_08` | Valutazione BCR del risparmio di CO₂; sensibilità 150–400 €/t |
| API Open Data autostradale | `verkehr.autobahn.de` (lavori in corso/avvisi, nessuna chiave) | `src_09` | Snapshot live e attenuazione della capacità |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20 Mio.), PIL/PPS in % UE-27 | `src_10` | Modello di benessere e attrazione |

## 2. Confronto varianti P1, P2 e P3

Tutte le varianti sono memorizzate in `data/route_variants.json` con coordinate, intervallo CAPEX, tempo di costruzione, stato di pianificazione e ID di fonte e attivabili sulla mappa come layer «Varianti di tracciato A/B/C».

### P1: Dresda – Praga

| Variante | Lunghezza | Pendenza max. | Raggio | Tunnel | CAPEX base (intervallo) | Tempo di costruzione | Valutazione pianificatoria |
|---|---|---|---|---|---|---|---|
| **A · Raggruppamento autostradale A17/D8** | 150 km | 4,0 % | 250 m | 0 km | 3.675 Mio. € (3.240–4.110) | 3,5 anni | Raggruppamento, minor rischio di interferenza, coordinamento DE/CZ |
| **B · Attraversamento diretto dei Monti Metalliferi** | 132 km | 9,8 % | 45 m | 0 km | 4.013 Mio. € (3.540–4.485) | 4,5 anni | Nuovo tracciato, VIA/tutela della natura, sfrutta la pendenza del 10 % |
| **C · NBS tunnel di base dei Monti Metalliferi** | 131 km | 2,5 % | 3.000 m | 30,4 km | 6.800 Mio. € (5.600–8.000) | 12 anni | Riferimento ferroviario, inizio lavori dal 2032, stato di pianificazione aperto |

Le varianti TSB A/B, incluse due grandi nodi (base 150 Mio. €/nodo, `src_11`, [Ipotesi di modello]) e 22,5 Mio. €/km (`src_12`, [Ipotesi di modello], intervallo 20–25 Mio. €/km), costano circa 3,7–4,0 miliardi di € – nettamente meno del riferimento ferroviario C (5,6–8,0 miliardi di €), ma con profili di rischio diversi. Con un buffer di rischio del 25 % (`src_13`, [Ipotesi di modello]) P1 A si colloca a 4.594 Mio. €.

### P2: Norimberga (Feucht/GVZ) – Pilsen – Praga

| Variante | Lunghezza | Pendenza max. | CAPEX base (intervallo) | Tempo di costruzione | Valutazione |
|---|---|---|---|---|---|
| **A · Raggruppamento A6/D5** | 282 km | 4,5 % | 6.795 Mio. € (6.000–7.590) | 5,0 anni | Tre nodi incl. Pilsen, raggruppamento robusto |
| **B · Scorciatoia Alta Baviera-Selva Boema** | 254 km | 9,9 % | 7.594 Mio. € (6.710–8.478) | 5,5 anni | ~28 km più corta, ma rischio FFH/tutela della natura e +25 % CAPEX/km |
| **C · NBS/ABS Norimberga–Praga (ferrovia)** | 295 km | 2,0 % | 11.000 Mio. € (9.500–12.500) | 12 anni | Costosa e lenta; stato di pianificazione non garantito (`src_05`, `src_04`) |

### P3: Norimberga – Heilbronn – Stoccarda (Kornwestheim)

| Variante | Lunghezza | Pendenza max. | CAPEX base (intervallo) | Tempo di costruzione | Valutazione |
|---|---|---|---|---|---|
| **A · Raggruppamento A6/A81** | 205 km | 4,5 % | 4.913 Mio. € (4.340–5.485) | 4,0 anni | Pianificazione più semplice, sinergia con l'autostrada |
| **B · Tracciato diretto Frankenhöhe** | 184 km | 9,7 % | 5.475 Mio. € (4.840–6.110) | 4,5 anni | ~21 km più corto, nuovo tracciato in paesaggio sensibile |
| **C · Ampliamento autostradale a 6 corsie + potenziamento ferroviario** | 205 km | 4,5 % | 3.000 Mio. € (2.400–3.600) | 9 anni | Più conveniente nel CAPEX, ma cantieri permanenti, rebound e alti costi di manutenzione |

**Classificazione pianificatoria:** la variante A è la più rapida e meno conflittuale sul piano autorizzativo grazie al Principio di raggruppamento dei corridoi, ma costa lunghezza a causa delle deviazioni. La variante B sfrutta la pendenza del 10 % e il raggio di 45 m specifici di TSB per tracciati diretti senza tunnel di base, ma deve superare procedure di VIA e di tutela della natura in rilievi sensibili. La variante C è il riferimento convenzionale e serve da benchmark – non da alternativa TSB.

## 3. Stima CAPEX

**Formula:** `CAPEX = Lunghezza × Costo_costruzione/km × Fattore_terreno + Nodi × Costo_nodo`.

- Costi di costruzione TSB: 22,5 Mio. €/km base, intervallo 20–25 Mio. €/km (`src_12`, [Ipotesi di modello]; approccio di produttore/studio, contrappeso critico 20–30 Mio. €/km in contesto denso secondo `src_03`).
- Fattore terreno: 1,0 con raggruppamento autostradale, 1,25 in media montagna (`src_12`, [Ipotesi di modello]).
- Nodi: 150 Mio. € per grande terminal/snodo di scambio completamente automatizzato, intervallo 120–180 Mio. € (`src_11`, [Ipotesi di modello]).
- Buffer di rischio: 25 % sul CAPEX base (`src_13`, [Ipotesi di modello]).
- Vita utile della via di corsa: 60–80 anni, servizio del capitale circa il 24 % inferiore rispetto a sistemi convenzionali (`src_01`, `src_12`).

| Corridoio | Lunghezza | Nodi | CAPEX base | Intervallo | incl. buffer di rischio 25 % | OPEX p. a. (2,2 %) | TCO 60 anni |
|---|---|---|---|---|---|---|---|
| P1 Dresda–Praga (A) | 150 km | 2 | 3.675,0 Mio. € | 3.240–4.110 | 4.593,8 Mio. € | 80,8 Mio. € | 8.526,0 Mio. € |
| P2 Norimberga–Pilsen–Praga (A) | 282 km | 3 | 6.795,0 Mio. € | 6.000–7.590 | 8.493,8 Mio. € | 149,5 Mio. € | 15.764,4 Mio. € |
| P3 Norimberga–Stoccarda (A) | 205 km | 2 | 4.912,5 Mio. € | 4.340–5.485 | 6.140,6 Mio. € | 108,1 Mio. € | 11.397,0 Mio. € |
| Rombo boemo Z1 | 1.120 km | 5 | 29.730,0 Mio. € | 26.360–33.100 | 37.162,5 Mio. € | 654,1 Mio. € | 68.973,6 Mio. € |
| Espansione completa UE (limite superiore) | 21.810 km | 41 | 570.483,8 Mio. € | 506.550–634.418 | 713.104,7 Mio. € | 12.550,6 Mio. € | 1.323.522,3 Mio. € |

*Nota:* l'espansione completa UE somma tutte le tratte pilota, i perimetri dei rombi e le traverse (indicatore di rete 21.810 km) ed è quindi un **limite superiore**, non una lunghezza unica depurata delle tratte. Il rombo boemo contiene sovrapposizioni con P1/P2/P3. Tutti i valori in `data/cost_model.json` (`source_ids` per voce).

## 4. OPEX, TCO (60 anni) e sensibilità

- **OPEX TSB:** 2,2 % del CAPEX p. a. (manutenzione 0,8 %, energia/esercizio 0,9 %, assicurazione/overhead 0,5 %; `src_14`, [Ipotesi di modello]). Per via della modalità di marcia senza contatto, dell'automazione e della lunga vita utile, l'onere corrente è nettamente inferiore ai riferimenti stradali/ferroviari (riferimento 4,5 % p. a., [Ipotesi di modello]).
- **TCO 60 anni:** `CAPEX + 60 × OPEX_anno`. Per P1 A: 3.675 + 60 × 80,85 = **8.526 Mio. €**. Il riferimento ferroviario convenzionale P1 C arriva a 6.800 + 60 × 306 = **25.160 Mio. €** – un vantaggio TCO di circa **16,6 miliardi di €** a favore del backbone TSB, con tempi di costruzione decisamente più brevi.
- **Servizio del capitale:** la lunga vita utile (60–80 anni) riduce il servizio annuo del capitale; la stima dei costi di Berlino (`src_03`) e il fallimento di Norimberga (`src_02`) mostrano tuttavia che questi vantaggi possono essere realizzati solo con una scelta di tracciato adeguata (corridoi di lunga percorrenza invece di linee urbane isolate) e un controllo dei costi solido.

**Sensibilità (riferimento P1, calcolatore nel paper):**

| Variabile | Intervallo | Effetto (esempi) |
|---|---|---|
| Costi di costruzione TSB | 18–35 Mio. €/km | Ammortamento 36,5 anni (18 €/km) fino a 213,4 anni (35 €/km) con prezzo di tratta 26 ct/km |
| Quota di trasferimento | 20–85 % | Valore attuale netto (BCR) −4.630 Mio. € (20 %) fino a +1.858 Mio. € (85 %) |
| Prezzo CO₂ | 150–400 €/t | Valore attuale netto (BCR) −1.885 Mio. € (150 €/t) fino a +1.858 Mio. € (400 €/t) |
| Pedaggio/prezzo di tratta | 15–50 ct/km | Ammortamento 800 anni (15 ct/km) fino a 18 anni (50 ct/km) |

## 5. Valutazione economica – Rapporto benefici-costi (BCR)

Il calcolatore nel paper valuta il corridoio di riferimento P1 su 60 anni con un tasso di sconto dell'1,8 % (`src_17`, [Ipotesi di modello]):

- **Corse/anno:** 15.500 camion/giorno × 350 giorni × 70 % di trasferimento = 3.797.500 corse.
- **Risparmio di CO₂:** 0,72 kg CO₂ per km-camion × 150 km × 3.797.500 = **410.130 t CO₂/anno**; a 300 €/t (`src_08`) corrisponde a 123,0 Mio. €/anno.
- **Costi esterni (senza CO₂):** 0,12 €/km-camion per costi di incidenti, congestione, rumore e usura (`src_17`, [Ipotesi di modello]) → 68,4 Mio. €/anno.
- **Beneficio BCR annuo:** 191,4 Mio. €; valore attuale su 60 anni (fattore 36,51): 6.986 Mio. €.
- **Valore attuale dei costi:** CAPEX 3.675 + OPEX 80,85 × 36,51 = 6.626 Mio. €.
- **Valore attuale netto (BCR):** **+360,6 Mio. €** nello scenario base. Con buffer di rischio del 25 % il valore attuale netto (BCR) diventa negativo (−1.160,8 Mio. €); il progetto è quindi sensibile a CAPEX, quota di trasferimento e prezzo CO₂. Proprio questo rende il calcolo di sensibilità solido e attaccabile.
- **Classificazione FRP:** la Autobahn GmbH pianifica per il 2025–2029 circa il 60 % del proprio fabbisogno complessivo per pura manutenzione; il fabbisogno di manutenzione cresce del +69 % rispetto al 2021–2025 (`src_06`). Il confronto con la strada deve quindi includere percorsi di manutenzione ed esternalità di lungo periodo, non solo gli investimenti iniziali.

## 6. Limiti e punti aperti

- Tutti i valori CAPEX sono ipotesi di pianificazione; risultati di gara e verifiche specifiche di sottosuolo/tutela della natura possono discostarsi considerevolmente. L'ampiezza 20–35 Mio. €/km nel calcolatore rende visibile questo rischio.
- Il calcolatore BCR è un calcolo sintetico, trasparente e semplificato di costi-benefici, non una valutazione BVWP completa (nessun effetto di tempo di viaggio, accessibilità o indotti, nessun prezzo ombra per lavoro/terra).
- L'effetto rebound non è sottratto nel calcolatore BCR come perdita di benessere; la simulazione lo mostra separatamente.
- L'espansione completa UE va letta come limite superiore (somma di tutti i segmenti di rete) e non come programma singolo finanziabile.
- La critica ai costi urbani (`src_03`) e la sospensione del progetto di Norimberga (`src_02`) sono documentate volutamente come posizioni contrarie; rafforzano la focalizzazione sui corridoi intermodali di lunga percorrenza invece di sistemi urbani isolati.
