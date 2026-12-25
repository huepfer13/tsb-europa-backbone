# TSB Europa-Backbone – Pianificazione di dettaglio e modello dei costi

> **Scopo:** pianificazione di dettaglio trasparente dei tre corridoi principali P1, P2 e P3 con confronto di varianti (A: raggruppamento autostradale, B: scorciatoia ibrida attraverso i rilievi montuosi, C: riferimento convenzionale) nonché una stima CAPEX, OPEX, TCO e rapporto benefici-costi (BCR) tracciabile sulla base di dati di riferimento pubblici (stato 2026). Ogni cifra è collegata tramite `data/sources.json` a una fonte oppure esplicitamente contrassegnata come **[Ipotesi di modello]**.

## 1. Base di riferimento empirica e pubblica

| Riferimento | Valore chiave | ID fonte | Significato per il progetto |
|---|---|---|---|
| TSB e TSB Cargo (magnetbahn.de) | 150 km/h in esercizio ordinario, record 181 km/h (Chengdu 2024), pendenza 10 %, raggio minimo 45 m, 180 container/h per direzione con cadenza di 20 s, 3,3 vs. 4,2 kWh/km, manutenzione 0,27 vs. 0,87 €/km | `src_01` | Fattibilità tecnica delle varianti ibride B senza tunnel di base; vantaggio OPEX |
| TSB Norimberga (Città di Norimberga) | Bauernfeindstraße–Klinikum Süd: 71,1 Mio. € caso evento o 63,8 Mio. € esercizio regolare vs. 68,1 Mio. € tram, LOI 2024, **rinuncia aprile 2026 per scarso beneficio** | `src_02` | Dimostra: TSB come sistema urbano isolato fallisce – tesi centrale «backbone intermodale per merci a lunga distanza» |
| TSB Spandau (Senatsverwaltung Berlin, accesso agli atti feb./ott. 2026) | stima dei costi 592,1–888,1 Mio. € in contesto denso, nessuno studio di fattibilità neutrale | `src_03` | Contrappeso critico: rischio di costo in contesto denso, 46–68 Mio. €/km (592,1–888,1 Mio. € su ~13 km; 19 Mio. €/km respinto) |
| NBS Dresda–Praga (relazione del Governo federale 12.05.2026; DIE GÜTERBAHNEN 21.05.2026) | 5,6 miliardi di € base, 8,0 miliardi di € previsione massima di rischio; circa 30 km tunnel di base dei Monti Metalliferi; inizio lavori dic. 2032, entrata in esercizio del tunnel dic. 2044 | `src_04`, `src_04b` | Riferimento ferroviario per P1 C: CAPEX elevato, ~12 anni di costruzione |
| Franken-Sachsen-Magistrale (IHK Oberfranken Bayreuth 07/2025; stato marzo 2026) | rivalutazione BMDV aprile 2025: BN 1,06; realizzazione con riserva di bilancio; nessun incarico di pianificazione continuativo; SFS Wendlingen–Ulm ~67 Mio. €/km (non comprovato da src_05; URL IHK senza contenuto articolo accessibile) | `src_05` | Lacuna ferroviaria strutturale Norimberga–Dresda–Praga |
| Autobahn GmbH FRP 2025–2029 (p. 13) | circa il **60 %** del fabbisogno complessivo riguarda pura manutenzione; il fabbisogno di manutenzione cresce rispetto al FRP 2021–2025 del **+69 %** | `src_06` | Arretrato di riqualificazione e pressione OPEX della strada; +69 % è l'incremento, non la quota complessiva |
| Pedaggio camion Germania 2026 (BFStrMG Allegato 1, Toll Collect) | 34,8 ct/km (5 assi, Euro 6, classe CO₂ 1): 15,5 infrastruttura, 15,8 CO₂, 2,3 aria, 1,2 rumore; 34.800 €/anno per 100.000 km; camion elettrici esentati fino al 30.06.2031 | `src_07` | Disponibilità a pagare e parametro concettuale per il prezzo di tratta TSB |
| Costi climatici UBA | 300 €₂₀₂₄/t CO₂ eq. (MK 3.2, conservativo); MK 4.0 (11.12.2026): 345 €₂₀₂₅/t o 880 €/t a 0 % PRTP come sensibilità | `src_08` | Valutazione BCR del risparmio di CO₂; sensibilità 150–400 €/t |
| API Open Data autostradale | `verkehr.autobahn.de` (lavori in corso/avvisi, nessuna chiave) | `src_09` | Snapshot live e attenuazione della capacità |
| Eurostat GISCO / `tgs00006` | NUTS-2 2021 (1:20 Mio.), PIL/PPS in % UE-27 | `src_10` | Modello di benessere e attrazione |

**Confine Cargo (H2):** 10 % di pendenza, raggio 45 m, 3,3/4,2 kWh/km e 0,27/0,87 €/km sono valori di riferimento TSB passeggeri/tram; per TSB Cargo (150 km/h, 180 container/h, documentato fino a ~50 km) il trasferimento su corridoi da 150 km resta un bisogno aperto di validazione tecnica. – **Stato dell'omologazione (nov. 2025):** L'autorizzazione generale all'esercizio ai sensi del § 5 AMbG (EBA, 19.11.2025) esiste; l'approvazione del tracciato (VIA, § 9 FStrG) e il trasferimento dei parametri cargo ai lunghi corridoi restano nel percorso autorizzativo. **Parametri cargo e governance:** La sopraelevazione riduce i conflitti con il traffico stradale nell'esercizio merci, ma non sostituisce l'approvazione del tracciato né la prova dei parametri pesanti/cargo in servizio continuo; l'estensione tipo/cargo è nell'interesse del costruttore ma non va mescolata con la governance cooperativa.

## 2. Confronto varianti P1, P2 e P3

Tutte le varianti sono memorizzate in `data/route_variants.json` con coordinate, intervallo CAPEX, tempo di costruzione, stato di pianificazione e ID di fonte e attivabili sulla mappa come layer «Varianti di tracciato A/B/C».

### P1: Dresda – Praga

| Variante | Lunghezza | Pendenza max. | Raggio | Tunnel | CAPEX base (intervallo) | Tempo di costruzione | Valutazione pianificatoria |
|---|---|---|---|---|---|---|---|
| **A · Raggruppamento autostradale A17/D8** | 150 km | 4,0 % | 250 m | 0 km | 3.675 Mio. € (3.240–4.110) | 3,5 anni | Raggruppamento, minor rischio di interferenza, coordinamento DE/CZ |
| **B · Attraversamento diretto dei Monti Metalliferi** | 132 km | 9,8 % | 45 m | 0 km | 4.013 Mio. € (3.540–4.485) | 4,5 anni | Nuovo tracciato, VIA/tutela della natura, sfrutta la pendenza del 10 % |
| **C · NBS tunnel di base dei Monti Metalliferi** | 131 km | 2,5 % | 3.000 m | circa 30 km | 6.800 Mio. € (5.600–8.000) | 12 anni | Riferimento ferroviario, inizio lavori dal 2032, stato di pianificazione aperto |

Le varianti TSB A/B, incluse due grandi nodi (base 150 Mio. €/nodo, `src_11`, [Ipotesi di modello]) e 22,5 Mio. €/km (`src_12`, [Ipotesi di modello], intervallo 20–25 Mio. €/km), costano circa 3,7–4,0 miliardi di € – nettamente meno del riferimento ferroviario C (5,6–8,0 miliardi di €), ma con profili di rischio diversi. Con un buffer di rischio del 25 % (`src_13`, [Ipotesi di modello]) P1 A si colloca a 4.593,75 Mio. €.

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

- Costi di costruzione TSB: 22,5 Mio. €/km base, intervallo 20–25 Mio. €/km (`src_12`, [Ipotesi di modello]; approccio di produttore/studio, contrappeso critico 46–68 Mio. €/km (592,1–888,1 Mio. € su ~13 km; 19 Mio. €/km respinto) in contesto denso secondo `src_03`).
- Fattore terreno: 1,0 con raggruppamento autostradale, 1,25 in media montagna (`src_12`, [Ipotesi di modello]).
- Nodi: 150 Mio. € per grande terminal/snodo di scambio completamente automatizzato, intervallo 120–180 Mio. € (`src_11`, [Ipotesi di modello]).
- Buffer di rischio: 25 % sul CAPEX base (`src_13`, [Ipotesi di modello]).
- Vita utile della via di corsa: 60–80 anni, servizio del capitale circa il 24 % inferiore rispetto a sistemi convenzionali (`src_01`, `src_12`).

| Corridoio | Lunghezza | Nodi | CAPEX base | Intervallo | incl. buffer di rischio 25 % | OPEX p. a. (2,2 %) | TCO 60 anni |
|---|---|---|---|---|---|---|---|
| P1 Dresda–Praga (A) | 150 km | 2 | 3.675,0 Mio. € | 3.240–4.110 | 4.593,75 Mio. € | 80,8 Mio. € | 8.526,0 Mio. € |
| P2 Norimberga–Pilsen–Praga (A) | 282 km | 3 | 6.795,0 Mio. € | 6.000–7.590 | 8.493,8 Mio. € | 149,5 Mio. € | 15.764,4 Mio. € |
| P3 Norimberga–Stoccarda (A) | 205 km | 2 | 4.912,5 Mio. € | 4.340–5.485 | 6.140,6 Mio. € | 108,1 Mio. € | 11.397,0 Mio. € |
| Rombo boemo Z1 | 1.120 km | 5 | 29.730,0 Mio. € | 26.360–33.100 | 37.162,5 Mio. € | 654,1 Mio. € | 68.973,6 Mio. € |
| Espansione completa UE (limite superiore) | 21.810 km | 41 | 570.483,8 Mio. € | 506.550–634.418 | 713.104,7 Mio. € | 12.550,6 Mio. € | 1.323.522,3 Mio. € |

*Nota:* l'espansione completa UE somma tutte le tratte pilota, i perimetri dei rombi e le traverse (indicatore di rete 21.810 km) ed è quindi un **limite superiore**, non una lunghezza unica depurata delle tratte. Il rombo boemo contiene sovrapposizioni con P1/P2/P3. Tutti i valori in `data/cost_model.json` (`source_ids` per voce).

## 4. OPEX, TCO (60 anni) e sensibilità

- **OPEX TSB:** 2,2 % del CAPEX p. a. (manutenzione 0,8 %, energia/esercizio 0,9 %, assicurazione/overhead 0,5 %; `src_14`, [Ipotesi di modello]). Per via della modalità di marcia senza contatto, dell'automazione e della lunga vita utile, l'onere corrente è nettamente inferiore ai riferimenti stradali/ferroviari (riferimento 4,5 % p. a., [Ipotesi di modello]).
- **TCO 60 anni (attualizzato all’1,8 %):** `CAPEX + OPEX × fattore VA 36,51`; P1 A: 3.675 + 80,85 × 36,51 = **6.627 Mio. €** vs ferrovia 6.800 + 306 × 36,51 = **17.971 Mio. €** → vantaggio TCO attualizzato **+11,3 Mrd€** (non attualizzato 8.526 vs 25.160 Mio. € = +16,6 Mrd€). Sensibilità OPEX simmetrica (2,2 % vs 2,2 % p.a., 60 anni): **+7,25 Mrd€** (attualizzato +5,63 Mrd€).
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
- **Valore attuale NKI (separato dal BCR):** **+360,6 Mio. €** nello scenario base; il **BCR** adimensionale è **1,054** (benefici/costi). Con buffer di rischio 25 % (uniforme su CAPEX base incl. nodi = 4.593,75 Mio. €) il NKI diventa negativo (−1.296,0 Mio. €, BCR 0,844). **Modalità onesta:** rebound 10 % → −338 Mio. €; deduzioni fase 9 incl. rebound (13,36 %) → −573 Mio. €; costruzione 3,5 anni → +240,4 Mio. €; combinato → −644,4 Mio. €.
- **Classificazione FRP:** la Autobahn GmbH pianifica per il 2025–2029 circa il 60 % del proprio fabbisogno complessivo per pura manutenzione; il fabbisogno di manutenzione cresce del +69 % rispetto al 2021–2025 (`src_06`). Il confronto con la strada deve quindi includere percorsi di manutenzione ed esternalità di lungo periodo, non solo gli investimenti iniziali.

**Lettura Monte Carlo (M1, N = 10.000, seed 20261225):** il valore puntuale +360,6 Mio. € (BCR 1,054) si trova al margine superiore della distribuzione propria. Base: NKI p10 −3.278, p50 −1.126, p90 +828 Mio. €; P(NKI > 0) = 23,4 %; payback mediano 66,6 anni; CAPEX mediano 24,69 Mio. €/km. Con buffer 25 %: P(NKI > 0) = 4,3 %; tutte le opzioni multi-utility: 34,7 % (con buffer 7,4 %). Come progetto merci isolato il NKI è negativo nella maggioranza dei mondi; la sostenibilità dipende da accoppiamento settoriale (paniere energia/CCHT), aggregazione e avvio pilota per fasi (lotto 0). TCO attualizzato (1,8 %): TSB 6.627 vs ferrovia 17.971 Mio. € = +11,3 Mrd€; sensibilità OPEX simmetrica 2,2 % vs 2,2 % p.a. = +7,25 Mrd€. I benefici passeggeri della NBS Dresda–Praga non sono inclusi.

### 5.2 Separazione NKI/BCR, modalità onesta e buffer di rischio (Ondata B)

| Indicatore (P1, base) | Riferimento lordo | Rebound 10 % | Deduzioni fase 9 13,36 % | Costruzione 3,5 anni | Combinato |
|---|---:|---:|---:|---:|---:|
| NKI (Mio. €) | +360,6 | −338,1 | −572,9 | +240,4 | −644,4 |
| BCR (benefici/costi) | 1,054 | 0,949 | 0,914 | 1,038 | 0,899 |

La modalità onesta è implementata deterministicamente in `js/economics.js` e coperta da `tests/simulation.test.mjs`. Il TCO usa valori attualizzati (1,8 %): TSB **6.627 Mio. €** vs ferrovia **17.971 Mio. €** = **+11,3 Mrd€** (non attualizzato +16,6 Mrd€). La sensibilità OPEX simmetrica (2,2 % vs 2,2 % p.a.) dà **+7,25 Mrd€**. I benefici passeggeri della NBS Dresda–Praga non sono valutati in questo calcolatore merci. Il buffer di rischio è uniformemente **4.593,75 Mio. €**.

## 5.1 Bancabilità economico-finanziaria (W1) & ponte cashflow SCE (W2)

**Strict separation of socio-economic and business-financial views:** the socio-economic view appraises ENPV/NKI and BCR at 1.8 % / 3.0 % with shadow prices (CO₂ + external costs); the business-financial view runs the real cashflow waterfall at **4.0 % real** (EC CBA Guide) including taxes, re-CAPEX, debt service, DSCR and funding gap. Capital basis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 units × €0.60m = €300.0m). `debtAmount = totalCapex × debt_share_pct/100` (default 40 %, 30-year annuity at 4.0 %), `grantAmount = totalCapex × grant_share_pct/100` (default 10 %) and `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. The 4 construction years follow `construction_curve = [0.20, 0.35, 0.30, 0.15]` (t = 0..3); OPEX, revenue, taxes, reserves and debt service start only in operating year 1 (t = 4); in the honest socio-economic mode OPEX PV is also discounted only from operating start. Re-CAPEX: fleet + control/power electronics (10 % of `grossInfraCapex`) in operating years 20 and 40, stator components (8 %) in year 30; tax 30 % with loss carryforward (straight-line depreciation infrastructure 60 yrs, fleet 20 yrs); decommissioning reserve 0.15 % of `grossInfraCapex` p.a. **DSCR zones:** < 1.00 `breach` (cash trap `distribution_locked = true`, FCFE = 0, `debtServiceShortfallMioEur > 0`); 1.00–1.19 `watch_below_covenant` (neither bankable nor locked); ≥ 1.20 `bankable`. `fundingGapPct` is always a percentage 0–100: `max(0, PV(CAPEX+ReCAPEX) − PV(EBITDA−tax−decommissioning)) / PV(CAPEX) × 100`.

| P1 metric (honest unless noted) | Base (no MU) | All-on (PV + HVDC co-financing + fibre) |
|---|---:|---:|
| `totalCapex` (€m) / of which fleet | 3,975.0 / 300.0 | 3,675.0 / 300.0 |
| `debtAmount` (40 % `totalCapex`, €m) | 1,590.0 | 1,470.0 |
| `grantAmount` (10 % `totalCapex`, €m) | 397.5 | 367.5 |
| `equityAndAnchorAmount` (remainder, €m) | 1,987.5 | 1,837.5 |
| Annuity 30 yrs / 4 % (€m/yr) | 91.95 | 85.01 |
| EBITDA operating year 1 (€m) | 47.466 | 80.016 |
| Min DSCR (status) | 0.516 (`breach`, locked) | 0.941 (`breach`, locked) |
| FNPV(C) @ 4 % (€m) | −3,396.566 | −2,457.738 |
| FIRR (%) | −3.395 | −0.754 |
| Funding gap (€m / %) | 3,396.566 / 80.101 % | 2,457.738 / 62.124 % |
| FCFE operating year 1 (€m) | 0 | 0 |

*Note:* Base gross (without 13.36 % deduction): min DSCR 0.731 (`breach`), FNPV −€2,998.616m, funding gap 70.716 %, FCFE Y1 = 0. All-on gross: min DSCR 1.174 (`watch_below_covenant`), FNPV −€2,084.861m, funding gap 52.699 %, FCFE Y1 = €9.280m. All values `[Model assumption]`, reproduced in `tests/simulation.test.mjs`.

### 5.1.1 SCE cashflow bridge (W2) and distribution rules

The SCE layer (governance: `docs/03` section 3.1; parameters: `data/cooperative_model.json`; engine: `js/cooperative_model.mjs`; tests: `tests/cooperative_model.test.mjs`) distributes **real cashflows only**, taken from `cashflowLedger` (`js/economics.js#buildCashflowLedger`). The Wave-2 `cost_ledger` (`js/power_core.mjs`) remains the welfare, PV/CAPEX reference and anti-double-counting audit; `transport_benefit` (CO₂/external shadow prices) is locked for any payout. Without `cashflowLedger` the function fails deterministically (no legacy welfare payout mode).

| Cashflow line (`cashflowLedger`) | Disposition | Use |
|---|---|---|
| `toll_revenue`, `dark_fiber_revenue`, `transport_opex` | `goods_pot_cash` | Goods pot (real net cashflow) |
| `pv_energy_value`, `hvdc_lease_revenue` | `energy_pot_cash` | Energy pot |
| `senior_debt_service`, `reserves_and_decomm` | `senior_waterfall_deduction` | Senior deduction before any payout |
| `transport_benefit` | `excluded_welfare_shadow` | Shadow price – locked for payouts |
| `grid_redispatch_cost`, `grid_eens_cost` | `excluded_system_cost` | Welfare/system cost, not distributed |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Cost synergy, not distributed |
| `tsb_capex` | `financing_reference_only` | Financing/collateral reference only |

**Waterfall:** `G_cash = toll_revenue + dark_fiber_revenue + transport_opex`, `E_cash = pv_energy_value + hvdc_lease_revenue`, `SD = senior_debt_service + reserves_and_decomm`, `DSCR = (G_cash + E_cash − tax) / senior_debt_service`. If `DSCR < 1.0` or `G_cash + E_cash <= SD`, `distribution_locked = true` and **all** participant payouts are exactly 0. Otherwise `fcfe_distributable = max(0, cfads − SD)` and the senior deduction is served `goods_first` from the goods pot by default (remainder incl. negative goods cash from the energy pot); alternatively `pro_rata` in proportion to positive pot shares (`debt_service_allocation`). Always `G_dist + E_dist = fcfe_distributable`. Two-stage pool (65 % direct / 35 % network pool), tranche schedule (`T0 1.50 / T1 1.25 / T2 1.00`), transfer reset, SCE voting cap and core cap (10 % T2 in direct energy pot) operate unchanged on `G_dist`/`E_dist`; 100 % FCFE/pool conservation holds. New invariants: `no_welfare_shadow_payout`, `senior_debt_precedence`, `fcfe_conservation`; fault injections `welfare_in_goods_pot` and `payout_under_dscr_breach` must yield `guard.ok = false`.

**Deterministic evidence (P1 operating-year fixture, bankable):** `G_cash = 126.000`, `E_cash = 29.950`, `SD = 90.000`, DSCR `1.949` (`bankable`), `goods_first`: `G_dist = 36.000`, `E_dist = 29.950`, `fcfe_distributable = €65.950m`; network pool `€23.0825m`; P1 total `44.140104` / ALPS `21.809896` €m, solidarity transfer P1 `−1.722396` / ALPS `+1.722396` €m; 5 % core cap binds in ALPS (excess `0.188667`), 10 %/15 % do not. Counter-check honest all-on cashflow: DSCR 0.941 < 1.0 → `distribution_locked = true`, all payouts 0; gross all-on (watch zone 1.174): `fcfe = €9.279754m` entirely from the energy pot. Mutating `transport_benefit` changes no payout; `pv_energy_value` and `transport_opex` act exactly once in their pot.

## 5.2 Business case autonomo del lotto 0 (W4, rigorosamente separato da P1)

`data/cost_model.json#baulos0_business_case` is a standalone business case for the Bavarian nucleus (**112.5 km** = 38.0 km 0a north-west + 6.5 km Feucht loop + 68.0 km 0b Regensburg) and does not enter P1 metrics or `computed_results`. Own traffic basis: 8,500 trucks/day (3,200 / 1,300 / 4,000 per section), 350 days, 60 % shift; pilot construction-logistics range `[-2.0; -0.5]` €m/km (mean −1.25 → €21.25m/km), 3 nodes at €150m, fleet 120 × €0.60m = €72.0m; multi-utility: HVDC co-financing €2.0m/km and lease €0.10m/km/yr, PV 1 MWp/km, dark fibre €40,000/km/yr. Deterministic values (`computed`): gross ENPV −€2,253.1m (BCR 0.522), honest (13.36 % + construction) −€2,519.8m (BCR 0.445); honest `totalCapex` €2,687.625m (fleet €72.0m), `debtAmount` €1,075.05m, annuity €62.17m/yr, EBITDA Y1 €18.405m, min DSCR 0.296 (`breach`, locked), FNPV(C) @ 4 % −€2,534.089m, FIRR −5.967 %, funding gap €2,534.089m / 89.908 %; construction-logistics range (€20.5–22.0m/km): honest ENPV −€2,373.3m to −€2,666.4m. **Package 0 is therefore not bankable without grants/de-risking** – exactly what the two-phase refinancing cascade (`data/cooperative_model.json#financing_layer.refinancing_cascade`, `docs/03` section 4) is designed for.

### 5.2a W5-Bankability-Szenarien (DSCR-Pfad & T2-Reife)

W5 adds an explicit sensitivity layer on top of W1–W4. The **W1 reference formula remains unchanged** (`debtAmount = 40 % × totalCapex`; grant share alone changes neither DSCR nor FNPV). For the grant sensitivity, the separate mode `financing_mode = "debt_reducing_grant"` reduces the debt base first (`debtBase = max(0, totalCapex − grantAmount)`, `debtAmount = 40 % × debtBase`); the grant does not change the pre-financing project FNPV/funding gap. **T2 refinancing readiness** is flagged only when `minDscr >= 1.20` and `distribution_locked === false`; the pension-fund target band is `minDscr >= 1.25`.

| W5 scenario (P1 All-on honest unless noted) | Min-DSCR (Year 1) | DSCR status | T2 ready | FNPV @ 4 % (Mio. €) | Funding Gap (%) |
|---|---:|---|---:|---:|---:|
| Reference (grant 10 %, HFÜ lease 0, Take-or-Pay 0 %) | 0,941 (0,941) | `breach`, locked | no | −2.457,7 | 62,1 % |
| `grant_share` 10–85 % in W1 mode `contract_base` | 0,941 (unchanged) | `breach`, locked | no | −2.457,7 | 62,1 % |
| `debt_reducing_grant` 30 % / 50 % / 70 % | 1,345 / 1,883 / 3,138 | `bankable` | yes | −2.457,7 | 62,1 % |
| HGÜ lease 30 Mio. €/a | 1,169 (1,294) | `watch_below_covenant` | no | −1.916,5 | 48,3 % |
| HGÜ lease 60 Mio. €/a | 1,416 (1,612) | `bankable` | yes | −1.475,5 | 37,3 % |
| Take-or-Pay uplift 15 % / 20 % | 1,168 / 1,243 | `watch` / `bankable` | no / yes | −2.094,0 / −1.986,8 | 53,0 % / 50,2 % |
| Combined: HGÜ lease 30 + Take-or-Pay 15 % | 1,327 | `bankable` | yes | −1.626,9 | 41,1 % |
| Combined: `debt_reducing_grant` 50 % + lease 30 + Take-or-Pay 15 % | 2,643 | `bankable` | yes | −1.722,1 | 43,5 % |

**Break-even thresholds for `Min-DSCR >= 1.20` (bisection):** P1 All-on: grant 21,5624 % (`debt_reducing_grant`), HGÜ lease 33,7789 Mio. €/a, Take-or-Pay uplift 17,1423 %. P1 Basis: grant 56,9820 %, lease 75,9681 Mio. €/a, Take-or-Pay 59,2040 %. **Baulos 0 (112,5 km, honest):** reference Min-DSCR 0,296; `contract_base` grants 10–85 % remain 0,296; `debt_reducing_grant` 70 % = 0,987 (not ready), 85 % = 1,974 (ready), break-even grant 75,3305 %; default HGÜ lease 11,25 Mio. €/a; break-even lease 78,1724 Mio. €/a; break-even Take-or-Pay 147,941 % (not realistic alone); combined `debt_reducing_grant` 70 % + lease 30 + Take-or-Pay 15 % reaches Min-DSCR 2,356 (T2 ready).

**MC results (N = 10.000, P1 All-on honest basis variables):** `w5_grant_reduces_debt` (50 %) `P(DSCR >= 1.2) = 70,3 %`, FNPV-P50 −2.929,2 Mio. €; `w5_hvdc_lease_path` (40 Mio. €/a) `P(DSCR >= 1.2) = 44,8 %`, FNPV-P50 −2.174,3 Mio. €; `w5_take_or_pay_floor` (+20 %) `P(DSCR >= 1.2) = 32,0 %`, FNPV-P50 −2.422,1 Mio. €. **Consequence:** Baulos 0 remains a grant/pilot corridor without a T2 bond case; P1 All-on becomes a T2 refinancing candidate only in scenarios with verified `Min-DSCR >= 1.20`, no distribution lock and ideally in the pension-fund target band ≥ 1.25. Data: `data/cost_model.json#bankability_sensitivity`, `data/uncertainty_summary.json#w5_sensitivity`, `scripts/run_uncertainty.py`, tests in `tests/simulation.test.mjs`.

### 5.2b Dreiteiliger Container-Tarif für Speditionen (W6)

`data/cost_model.json#calculator.shipper_tariff` explicitly separates the shipper tariff into three components: **infrastructure slot/toll** (default 26 ct/km, range 20–35 ct/km, goods pot), **traction & control** (default 18 ct/km, range 14–28 ct/km, excluding driver labour) and **terminal handling** (default €35/container, range €25–55, allocated over corridor length). The calculator value `routePriceCtPerKm = 26` is therefore explicitly only the slot, not the all-in price. Take-or-pay tiers: `spot` 0 %, `anchor_commit` from 30 % base commitment 5 % slot discount, `multi_year_take_or_pay` from 60 % 10 % slot discount; rebates run exclusively via goods points without a parallel expense.

| Metric | P1 (150 km) | Package 0 (112.5 km) |
|---|---:|---:|
| Slot / traction / handling share (ct/km) | 26.0 / 18.0 / 23.3 | 26.0 / 18.0 / 31.1 |
| All-in spot (ct/container-km) | 67.33 | 75.11 |
| All-in anchor 30 % (−5 % slot) | 66.03 | 73.81 |
| All-in take-or-pay 60 % (−10 % slot) | 64.73 | 72.51 |
| Total spot cost per container (€) | 101.00 | 84.50 |
| Break-even distance vs diesel truck (spot range; distance-independent) | 36.5–38.5 km | 36.5–38.5 km |
| Break-even distance vs toll-exempt e-truck until 2031 (spot) | 57.2–62.3 km | 57.2–62.3 km |

**E-truck counter-check (toll exemption until 30 June 2031):** in a pure toll comparison the TSB slot at 26 ct/km is 8.8 ct/km below diesel toll class 1 (34.8 ct/km) and 0.9 ct/km below class 4 (26.9 ct/km), but 26 ct/km above the toll-exempt e-truck (0 ct/km). Assuming the toll exemption passes 1:1 into total truck costs (`[model assumption]`), the break-even distance rises from about 37 km to about 60 km; on the 150-km reference the TSB all-in tariff at ~67 ct/km remains well below the diesel truck (~€1.38/km) and below the derived toll-exempt e-truck all-in (~€1.03/km). Across handling, traction and road ranges (all tiers) the break-even envelope spans about 24–68 km (diesel) and 37–119 km (toll-exempt e-truck) – tariff assumptions must therefore remain transparent in outreach and the sensitivity curve. Reproduced by `computeShipperTariff()` in `js/economics.js`, fixture in `tests/simulation.test.mjs`.

**Time slice instead of a permanent discount (bank/investor review):** the toll exemption until 30 June 2031 is modelled exclusively as a temporary ramp-up sensitivity in years 1–5 (`horizon_treatment`, `affects_fcfe = false`, `affects_dscr = false`, no blanket deduction from `route_price_ct_per_km`). After 30 June 2031 the post-window rate is deliberately open (`e_truck_toll_after_window_ct_per_km = null`): `deltaVsETruckTollCtPerKm` and the e-truck break-even then stay `null` (`postWindowTollPending = true`) instead of silently computing against `0.0`; sensitivities are e.g. 26.9 ct/km (CO₂ class 4) or the full toll anchor of 34.8 ct/km. For the T2 pension-fund case, the exemption is a short-term ramp-up risk mitigated by take-or-pay contracts, HVDC lease and grants, while the 30–60-year return depends on structural drivers: throughput, OPEX, HVDC lease and debt service.

## 5.1a Strato cooperativo di distribuzione e finanziamento (riferimento breve)

The former Wave-2 netting table (`goods_pot_netting`/`energy_pot`) is replaced by the cashflow bridge in section 5.1.1. The financing layer (`financing_layer.instruments`) remains indicative: SCE shares/in-kind contributions 35 %, preferred shares/green infrastructure bonds without voting control 40 %, subordinated/capped public anchor shares 15 %, CEF/TEN-T grants 10 %; CAPEX remains a pure collateral and financing reference. Legal and state-aid checkpoints (SCE Regulation, Art. 107 TFEU/GBER/DAFI, CEF/TEN-T open access, valuation of in-kind contributions) are documented in `docs/03` section 3.1 and `data/cooperative_model.json`; this is a structural concept, not legal advice.

## 6. Limiti e punti aperti

- Tutti i valori CAPEX sono ipotesi di pianificazione; risultati di gara e verifiche specifiche di sottosuolo/tutela della natura possono discostarsi considerevolmente. L'ampiezza 20–35 Mio. €/km nel calcolatore rende visibile questo rischio.
- Il calcolatore BCR è un calcolo sintetico, trasparente e semplificato di costi-benefici, non una valutazione BVWP completa (nessun effetto di tempo di viaggio, accessibilità o indotti, nessun prezzo ombra per lavoro/terra).
- L'effetto rebound non è sottratto nel calcolatore BCR come perdita di benessere; la simulazione lo mostra separatamente.
- L'espansione completa UE va letta come limite superiore (somma di tutti i segmenti di rete) e non come programma singolo finanziabile.
- La critica ai costi urbani (`src_03`) e la sospensione del progetto di Norimberga (`src_02`) sono documentate volutamente come posizioni contrarie; rafforzano la focalizzazione sui corridoi intermodali di lunga percorrenza invece di sistemi urbani isolati.

> **Inquadramento M7: `reliefRules` e `tsbShiftPct` sono input esogeni di trasferimento modale (scenario), non un modello endogeno di domanda, scelta di percorso o elasticità; il modello verifica deterministicamente routing, aggregazione, capacità fisica degli archi, colli di bottiglia e contropressione.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX so HVDC co-financing (a financing/transfer item, `is_welfare_resource_saving: false`) does not reduce maintenance. `calculator.multi_utility_capex` explicitly lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m) for the P1 reference; `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15%), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time-series/battery profile is reported only as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger, `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
