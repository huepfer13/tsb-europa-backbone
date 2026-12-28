# TSB Europa-Backbone – Pianificazione di dettaglio e modello dei costi

> **Scopo:** pianificazione di dettaglio trasparente dei tre corridoi principali P1, P2 e P3 con confronto di varianti (A: raggruppamento autostradale, B: scorciatoia ibrida attraverso i rilievi montuosi, C: riferimento convenzionale) nonché una stima CAPEX, OPEX, TCO e rapporto benefici-costi (BCR) tracciabile sulla base di dati di riferimento pubblici (stato 2026). Ogni cifra è collegata tramite `data/sources.json` a una fonte oppure esplicitamente contrassegnata come **[Ipotesi di modello]**.

## 1. Base di riferimento empirica e pubblica

| Riferimento | Valore chiave | ID fonte | Significato per il progetto |
|---|---|---|---|
| TSB e TSB Cargo (magnetbahn.de) | 150 km/h in esercizio ordinario, record 181 km/h (Chengdu 2024), pendenza 10 %, raggio minimo 45 m, 180 container/h per direzione con cadenza di 20 s, 3,3 vs. 4,2 kWh/km, manutenzione 0,27 vs. 0,87 €/km | `src_01` | Fattibilità tecnica delle varianti ibride B con fabbisogno di tunnel aperto (H2 non validato); vantaggio OPEX |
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
| **B · Attraversamento diretto dei Monti Metalliferi** | 162,955 km | 27,247 % | 45 m (Ziel) | offen | 4883.1 Mio. € (4308.1–5458.1) | 4,5 J. | Pendenza DEM > 10 % (ipotesi 10 % confutata); nuovo tracciato necessario |
| **C · NBS tunnel di base dei Monti Metalliferi** | 131 km | 2,5 % | 3.000 m | circa 30 km | 6.800 Mio. € (5.600–8.000) | 12 anni | Riferimento ferroviario, inizio lavori dal 2032, stato di pianificazione aperto |

Le varianti TSB A costano, nodi principali inclusi (150 Mio. €/nodo, `src_11`, `[Ipotesi di modello]`), 22,5 Mio. €/km (`src_12`, intervallo 20–25 Mio. €/km): 3.675–6.795 Mio. €. I profili EU-DEM 25 m confutano l’ipotesi del 10 % di pendenza delle varianti B; il loro CAPEX è calcolato sulla lunghezza DEM (P1-B 4.883,1; P2-B 8.000,0; P3-B 4.956,9 Mio. €) e i tracciati vanno rifatti. Con riserva di rischio 25 % (`src_13`), P1 A è 4.593,75 Mio. €.

### P2: Norimberga (Feucht/GVZ) – Pilsen – Praga

| Variante | Lunghezza | Pendenza max. | CAPEX base (intervallo) | Tempo di costruzione | Valutazione |
|---|---|---|---|---|---|
| **A · Raggruppamento A6/D5** | 282 km | 4,5 % | 6.795 Mio. € (6.000–7.590) | 5,0 anni | Tre nodi incl. Pilsen, raggruppamento robusto |
| **B · Scorciatoia Alta Baviera-Selva Boema** | 268,446 km | 12,691 % | 8000.0 Mio. € (7068.9–8931.0) | 4,5 J. | Pendenza DEM > 10 % (ipotesi 10 % confutata); nuovo tracciato necessario |
| **C · NBS/ABS Norimberga–Praga (ferrovia)** | 295 km | 2,0 % | 11.000 Mio. € (9.500–12.500) | 12 anni | Costosa e lenta; stato di pianificazione non garantito (`src_05`, `src_04`) |

### P3: Norimberga – Heilbronn – Stoccarda (Kornwestheim)

| Variante | Lunghezza | Pendenza max. | CAPEX base (intervallo) | Tempo di costruzione | Valutazione |
|---|---|---|---|---|---|
| **A · Raggruppamento A6/A81** | 205 km | 4,5 % | 4.913 Mio. € (4.340–5.485) | 4,0 anni | Pianificazione più semplice, sinergia con l'autostrada |
| **B · Tracciato diretto Frankenhöhe** | 165,577 km | 15,037 % | 4956.9 Mio. € (4382.0–5531.8) | 4,5 J. | Pendenza DEM > 10 % (ipotesi 10 % confutata); nuovo tracciato necessario |
| **C · Ampliamento autostradale a 6 corsie + potenziamento ferroviario** | 205 km | 4,5 % | 3.000 Mio. € (2.400–3.600) | 9 anni | Più conveniente nel CAPEX, ma cantieri permanenti, rebound e alti costi di manutenzione |

**Classificazione pianificatoria:** la variante A è la più rapida e meno conflittuale sul piano autorizzativo grazie al Principio di raggruppamento dei corridoi, ma costa lunghezza a causa delle deviazioni. La variante B sfrutta la pendenza del 10 % e il raggio di 45 m specifici di TSB per tracciati diretti con fabbisogno di tunnel aperto (H2 non validato), ma deve superare procedure di VIA e di tutela della natura in rilievi sensibili. La variante C è il riferimento convenzionale e serve da benchmark – non da alternativa TSB.

## 3. Stima CAPEX

**Formula:** `CAPEX = Lunghezza × Costo_costruzione/km × Fattore_terreno + Nodi × Costo_nodo`.

- Costi di costruzione TSB: 22,5 Mio. €/km base, intervallo 20–25 Mio. €/km (`src_12`, [Ipotesi di modello]; approccio di produttore/studio, contrappeso critico 46–68 Mio. €/km (592,1–888,1 Mio. € su ~13 km; 19 Mio. €/km respinto) in contesto denso secondo `src_03`).
- Fattore terreno: 1,0 con raggruppamento autostradale, 1,25 in media montagna (`src_12`, [Ipotesi di modello]).
- Nodi: 150 Mio. € per grande terminal/snodo di scambio completamente automatizzato, intervallo 120–180 Mio. € (`src_11`, [Ipotesi di modello]).
- Buffer di rischio: 25 % sul CAPEX base (`src_13`, [Ipotesi di modello]).
- Vita utile della via di corsa: 60–80 anni, servizio del capitale circa il 24 % inferiore rispetto a sistemi convenzionali (`src_01`, `src_12`).

| Corridoio | Lunghezza | Nodi | CAPEX base | Intervallo | incl. buffer di rischio 25 % | OPEX p. a. (2,2 % maintenance + energy) | TCO 60 anni |
|---|---|---|---|---|---|---|---|
| P1 Dresda–Praga (A) | 150 km | 2 | 3.675,0 Mio. € | 3.240–4.110 | 4.593,75 Mio. € | 241,5 Mio. € | 20.094,9 Mio. € |
| P2 Norimberga–Pilsen–Praga (A) | 282 km | 3 | 6.795,0 Mio. € | 6.000–7.590 | 8.493,8 Mio. € | 149,5 Mio. € | 15.764,4 Mio. € |
| P3 Norimberga–Stoccarda (A) | 205 km | 2 | 4.912,5 Mio. € | 4.340–5.485 | 6.140,6 Mio. € | 108,1 Mio. € | 11.397,0 Mio. € |
| Rombo boemo Z1 | 1.120 km | 5 | 29.730,0 Mio. € | 26.360–33.100 | 37.162,5 Mio. € | 654,1 Mio. € | 68.973,6 Mio. € |
| Espansione completa UE (limite superiore) | 21.810 km | 41 | 570.483,8 Mio. € | 506.550–634.418 | 713.104,7 Mio. € | 12.550,6 Mio. € | 1.323.522,3 Mio. € |

*Nota:* l'espansione completa UE somma tutte le tratte pilota, i perimetri dei rombi e le traverse (indicatore di rete 21.810 km) ed è quindi un **limite superiore**, non una lunghezza unica depurata delle tratte. Il rombo boemo contiene sovrapposizioni con P1/P2/P3. Tutti i valori in `data/cost_model.json` (`source_ids` per voce).

## 4. OPEX, TCO (60 years) and sensitivity

- **TSB OPEX:** 2.2 % of gross CAPEX p.a. for maintenance/operation/overhead (`src_14`, `[Model assumption]`) **plus operating electricity**. Annual demand is 1,147.6 GWh (traction 3.3 kWh/km + 15 % auxiliary) at €0.14/kWh = **€160.7m/year** (sensitivity €0.06/kWh: €68.9m/year). Total P1 base OPEX: **€241.5m/year**. PV revenues are private revenues and are not added to NKI as social benefit.
- **TCO 60 years (discounted at 1.8 %, incl. one initial fleet €300m and re-CAPEX years 20/40/30):** TSB base **€13,758.3m** vs. rail (NBS base €5,600m) **€14,799.8m** → discounted difference **+€1,041.4m** (≈ +€1.0bn; undiscounted €20,094.9 vs €20,720.0m = +€625.1m). Symmetric OPEX sensitivity (2.2 % vs 2.2 % p.a.): **+€2,537.0m** undiscounted (+€2,204.7m discounted). Passenger rail benefits are excluded.
- **Capital service:** Long service life (60–80 years) lowers annual capital service; urban cost risks (`src_03`) and the Nuremberg cancellation (`src_02`) limit viability to long-distance corridors.

**Sensitivity (P1 reference, paper calculator):**

| Parameter | Range | Effect (examples) |
|---|---|---|
| TSB construction cost | €18–35m/km | not amortisable at 26 ct/km slot (OPEX > revenue) |
| Modal shift | 20–85 % | NKI NPV −€7,787.0m (20 %) to −€8,782.7m (85 %, capacity cap) |
| CO₂ price | €150–400/t | NKI NPV −€9,974.9m (€150/t) to −€7,987.8m (€400/t) |
| Toll/route price | 15–50 ct/km | not amortisable (OPEX > revenue across 15–50 ct/km) |

## 5. Socio-economic assessment (NKI/BCR)

The paper calculator values P1 over 60 years at a 1.8 % discount rate (`src_17`, `[Model assumption]`):

- **Trips/year:** capacity cap 5,760 trucks/day × 350 days = 2,016,000 trips (requested 10,850; spill 5,090 trucks/day).
- **CO₂ savings:** 0.72 kg CO₂ per truck-km × 150 km × 2,016,000 = **217,728 t CO₂/year**; at €300/t (`src_08`) = €65.3m/year.
- **External costs (excl. CO₂):** €0.12/truck-km (`src_17`, `[Model assumption]`) → €36.3m/year.
- **Annual NKI benefit:** €101.6m; present value over 60 years (factor 36.51): €3,709.4m.
- **Present value of costs:** gross CAPEX €3,675m + OPEX €241.5m × 36.51 = €12,492.0m.
- **NKI NPV (separate from BCR):** **−€8,782.7m** in the base scenario; dimensionless **BCR 0.297**. Without external costs: −€10,107.4m / BCR 0.191. With 25 % risk buffer (€4,593.75m): −€10,439.3m / BCR 0.262. **Honest mode:** 10 % rebound and stage-9 deduction (13.36 %) remain at −€8,782.7m due to the capacity cap; construction 3.5 yrs → −€8,426.4m (BCR 0.294; without external costs −€9,682.1m / 0.189); ramp-up → −€8,296.9m.
- **FRP context:** about 60 % of 2025–2029 total needs are pure maintenance; maintenance needs grow by +69 % (`src_06`).

**Monte Carlo interpretation (M1, N = 10,000, seed 20261225):** base p10/p50/p90 **−€16,541.4 / −€11,381.5 / −€8,190.7m**, median BCR 0.208, P(NKI > 0) = **0.0 %**, distribution locked in 100 %; median CAPEX €36.17m/km. `honest_all_on` P50 **−€11,160.7m** (BCR 0.200; without external costs −€12,223.5m / 0.123), P(NKI > 0) = 0.0 %, distribution locked in 100 %. Viability depends on grants/de-risking, sector coupling, bundling and a staged pilot start (Package 0).

### 5.2 NKI/BCR separation, honest mode and risk buffer (Wave B)

| Metric (P1, base) | Gross reference | Rebound 10 % | Stage-9 deductions 13.36 % | Construction 3.5 yrs | Combined (deduction + construction) |
|---|---:|---:|---:|---:|---:|
| NKI (€m) | −8,782.7 | −8,782.7 | −8,782.7 | −8,426.4 | −8,426.4 |
| BCR (benefit/cost) | 0.297 | 0.297 | 0.297 | 0.294 | 0.294 |

The honest mode is deterministic in `js/economics.js` and covered by `tests/simulation.test.mjs`. Discounted TCO (1.8 %): TSB **€13,758.3m** vs. rail **€14,799.8m** = **+€1,041.4m** (undiscounted +€625.1m); symmetric OPEX sensitivity (2.2 % vs 2.2 % p.a.) = **+€2,537.0m** undiscounted (+€2,204.7m discounted). The risk buffer is uniformly **€4,593.75m**.

## 5.1 Business-financial bankability (W1) & SCE cashflow bridge (W2)

**Strict separation of socio-economic and business-financial views:** the socio-economic view appraises ENPV/NKI and BCR at 1.8 % / 3.0 % with shadow prices; the business-financial view runs the real cashflow waterfall at **4.0 % real** (EC CBA Guide) with taxes, re-CAPEX, debt service, DSCR and funding gap. Capital basis: `netInfraCapex = grossInfraCapex − hvdcCofinancing`; `totalCapex = netInfraCapex + fleetCapex` (P1: 500 units × €0.60m = €300.0m). Financial OPEX = 2.2 % of gross CAPEX **plus electricity €160.665m/year**. `debtAmount = totalCapex × debt_share_pct/100` (default 40 %, 30-year annuity at 4.0 %), `grantAmount = totalCapex × grant_share_pct/100` (default 10 %), `equityAndAnchorAmount = totalCapex − debtAmount − grantAmount`. Four construction years follow `construction_curve = [0.20, 0.35, 0.30, 0.15]` (t = 0..3); OPEX, revenue, taxes, reserves and debt service start in operating year 1 (t = 4). Re-CAPEX: fleet + control/power electronics (10 % of `grossInfraCapex`) in operating years 20 and 40, stator components (8 %) in year 30; tax 30 % with loss carryforward; decommissioning reserve 0.15 % of `grossInfraCapex` p.a. **DSCR zones:** < 1.00 `breach` (cash trap `distribution_locked = true`, FCFE = 0); 1.00–1.19 `watch_below_covenant`; ≥ 1.20 `bankable`. `fundingGapPct` is bounded 0–100.

| P1 metric (honest unless noted) | Base (no MU) | All-on (PV + HVDC co-financing + fibre) |
|---|---:|---:|
| `totalCapex` (€m) / of which fleet | 3,975.0 / 300.0 | 3,890.0 / 300.0 |
| `debtAmount` (40 % `totalCapex`, €m) | 1,590.0 | 1,556.0 |
| `grantAmount` (10 % `totalCapex`, €m) | 397.5 | 389.0 |
| `equityAndAnchorAmount` (remainder, €m) | 1,987.5 | 1,945.0 |
| Annuity 30 yrs / 4 % (€m/yr) | 91.95 | 89.98 |
| OPEX operating year 1 (€m) | 241.515 | 246.245 |
| EBITDA operating year 1 (€m) | −162.891 | −141.671 |
| Min DSCR (status) | −1.772 (`breach`, locked) | −1.574 (`breach`, locked) |
| FNPV(C) @ 4 % (€m) | −7,627.311 | −7,143.918 |
| FIRR (%) | null (all cashflows negative) | null (all cashflows negative) |
| Funding gap (€m / %) | 7,627.311 / 100.0 % | 7,143.918 / 100.0 % |
| FCFE operating year 1 (€m) | 0 | 0 |

*Note:* Base and All-on share gross/honest DSCR/FNPV values because the capacity cap lies above demand and the financial model always applies the four-year construction curve. All values `[Model assumption]`, reproduced in `tests/simulation.test.mjs`.

### 5.1.1 SCE cashflow bridge (W2) and distribution rules

The SCE layer distributes **real cashflows only** from `cashflowLedger` (`js/economics.js#buildCashflowLedger`). The Wave-2 `cost_ledger` remains a welfare/CAPEX reference; `transport_benefit` (CO₂/external shadow prices) is locked for any payout. Without `cashflowLedger` the function fails deterministically.

| Cashflow line (`cashflowLedger`) | Disposition | Use |
|---|---|---|
| `toll_revenue`, `dark_fiber_revenue`, `transport_opex` | `goods_pot_cash` | Goods pot (real net cashflow, OPEX incl. electricity) |
| `pv_energy_value`, `hvdc_lease_revenue` | `energy_pot_cash` | Energy pot |
| `senior_debt_service`, `reserves_and_decomm` | `senior_waterfall_deduction` | Senior deduction before any payout |
| `transport_benefit` | `excluded_welfare_shadow` | Shadow price – locked for payouts |
| `grid_redispatch_cost`, `grid_eens_cost` | `excluded_system_cost` | Welfare/system cost, not distributed |
| `shared_corridor_cost_synergy` | `excluded_cost_synergy` | Cost synergy, not distributed |
| `tsb_capex` | `financing_reference_only` | Financing/collateral reference only |

**Waterfall:** `G_cash = toll_revenue + dark_fiber_revenue + transport_opex`, `E_cash = pv_energy_value + hvdc_lease_revenue`, `SD = senior_debt_service + reserves_and_decomm`, `DSCR = (G_cash + E_cash − tax) / senior_debt_service`. If `DSCR < 1.0` or `G_cash + E_cash <= SD`, `distribution_locked = true` and all payouts are 0. Two-stage pool (65 % direct / 35 % network pool), tranches (`T0 1.50 / T1 1.25 / T2 1.00`), transfer reset, SCE voting cap and core cap operate unchanged.

**Deterministic evidence (P1 operating-year fixture, bankable):** `G_cash = 126.000`, `E_cash = 29.950`, `SD = 90.000`, DSCR `1.949` (`bankable`), `G_dist = 36.000`, `E_dist = 29.950`, `fcfe_distributable = €65.950m`; network pool `€23.0825m`; P1 total `44.140104` / ALPS `21.809896`. Counter-check honest all-on cashflow: DSCR −1.832 < 1.0 → `distribution_locked = true`, all payouts 0; gross all-on at 106 ct/km (watch zone 1.114): `fcfe = €4.430246m` entirely from the energy pot. Mutating `transport_benefit` changes no payout.

## 5.2 Standalone Package 0 business case (W4, strictly separated from P1)

`data/cost_model.json#baulos0_business_case` is a standalone business case for the Bavarian nucleus (**112.5 km** = 38.0 km 0a north-west + 6.5 km Feucht loop + 68.0 km 0b Regensburg) and does not enter P1 metrics or `computed_results`. Traffic basis as section flows: 3,200 trucks/day × 38 km + 1,300 × 6.5 km + 4,000 × 68 km = 402,050 truck-km/day (8,500 trucks/day is the sum of section flows, not an OD assumption over the full length); converted to 3,573.7778 full-length corridor equivalents/day, 350 days, 60 % shift; pilot construction-logistics range `[-2.0; -0.5]` €m/km (mean −1.25 → €21.25m/km), 3 nodes at €150m, fleet 120 × €0.60m = €72.0m; multi-utility: HVDC co-financing €2.0m/km and lease €0.10m/km/yr, PV 1 MWp/km, dark fibre €40,000/km/yr. Deterministic values (`computed`): gross ENPV **−€6,014.8m** (BCR 0.147), honest (13.36 % + construction) **−€5,915.4m** (BCR 0.126); honest `totalCapex` €2,848.875m (fleet €72.0m), `debtAmount` €1,139.55m, annuity €65.90m/yr, OPEX €110.90m/yr, EBITDA Y1 −€61.168m, min DSCR **−0.928** (`breach`, locked), FNPV(C) @ 4 % **−€4,305.133m**, FIRR null, funding gap €4,305.133m / **100.0 %**; construction-logistics range (€20.5–22.0m/km): honest ENPV −€5,768.8m to −€6,061.9m. The 25 % risk buffer is not included in the base but reported as `risk_buffer_sensitivity` (honest NKI −€7,148.7m, BCR 0.106, FNPV(C) −€5,371.012m); PV revenues remain private revenues outside NKI; a financing surplus from grant + debt > 100 % CAPEX is booked explicitly as `financingSurplusMio`. **Package 0 is not bankable without grants/de-risking** – the refinancing cascade (`docs/03` section 4) is designed for this.

### 5.2a W5 bankability scenarios (DSCR path & T2 readiness)

W5 adds a sensitivity layer on W1–W4. The W1 reference formula remains unchanged (`debtAmount = 40 % × totalCapex`). In the separate mode `financing_mode = "debt_reducing_grant"`, the grant reduces the debt base first (`debtBase = max(0, totalCapex − grantAmount)`) but does not change FNPV/funding gap. **T2 refinancing readiness** requires `minDscr >= 1.20` and `distribution_locked === false`; pension-fund target band is `minDscr >= 1.25`. With negative EBITDA after electricity costs, no grant/uplift in the tested band reaches DSCR ≥ 1.20; break-even grant is at the 100 % boundary (then debt-free), HVDC lease break-even is €249.6515m/yr (P1 All-on) or €162.9256m/yr (Package 0), Take-or-Pay stays > 300 % (unreachable).

| W5 scenario (P1 All-on honest) | Min DSCR | Status | T2 ready | FNPV @ 4 % (€m) | Funding gap (%) |
|---|---:|---|---:|---:|---:|
| Reference (grant 10 %, HVDC lease 0, ToP 0 %) | −1.574 | `breach`, locked | no | −7,143.9 | 100.0 % |
| `grant_share` 10–85 % (`contract_base`) | −1.574 (unchanged) | `breach`, locked | no | −7,143.9 | 100.0 % |
| `debt_reducing_grant` 30 % / 50 % / 70 % | −2.249 / −3.149 / −5.248 | `breach`, locked | no | −7,143.9 | 100.0 % |
| HVDC lease 30 / 60 €m/yr | −1.241 / −0.908 | `breach`, locked | no | −6,540.6 / −5,620.9 | 100.0 % |
| Take-or-Pay uplift 15 % / 20 % | −1.443 / −1.400 | `breach`, locked | no | −6,906.7 / −6,827.7 | 100.0 % |
| Combined: lease 30 + ToP 15 % | −1.110 | `breach`, locked | no | −6,303.4 | 100.0 % |
| Combined: grant 50 % + lease 30 + ToP 15 % | −2.220 | `breach`, locked | no | −6,303.4 | 100.0 % |

**Break-even thresholds for `Min-DSCR >= 1.20`:** P1 All-on: grant 100 % (boundary, debt-free), HVDC lease €249.6515m/yr, Take-or-Pay unreachable (null). P1 base: grant 100 %, HVDC lease €286.3253m/yr, Take-or-Pay null. Package 0: reference min DSCR −0.928; `debt_reducing_grant` 70 % = −3.094 (not ready), 85 % = −6.188; break-even grant 100 %, lease €162.9256m/yr, Take-or-Pay null. **MC (N = 10,000):** `P(DSCR >= 1.2) = 0.0 %` in all W5 scenarios, distribution locked in 100 %; FNPV P50: `w5_grant_reduces_debt` −€9,791.1m, `w5_hvdc_lease_path` −€8,986.6m, `w5_take_or_pay_floor` −€9,469.7m. **Consequence:** Package 0 remains a grant/pilot corridor; T2 refinancing is not reached without grants/de-risking in any model world.

### 5.2b Three-part container tariff for freight forwarders (W6)

`data/cost_model.json#calculator.shipper_tariff` separates **infrastructure slot/toll** (26 ct/km, range 20–35 ct/km), **traction & control** (18 ct/km, range 14–28 ct/km) and **terminal handling** (€35/container, range €25–55). `routePriceCtPerKm = 26` is only the slot. Take-or-pay tiers: `spot` 0 %, `anchor_commit` from 30 % 5 % slot discount, `multi_year_take_or_pay` from 60 % 10 %; rebates run exclusively via goods points.

| Metric | P1 (150 km) | Package 0 (112.5 km) |
|---|---:|---:|
| Slot / traction / handling share (ct/km) | 26.0 / 18.0 / 23.3 | 26.0 / 18.0 / 31.1 |
| All-in spot (ct/container-km) | 67.33 | 75.11 |
| All-in anchor 30 % (−5 % slot) | 66.03 | 73.81 |
| All-in take-or-pay 60 % (−10 % slot) | 64.73 | 72.51 |
| Total spot cost per container (€) | 101.00 | 84.50 |
| Break-even distance vs diesel truck (spot) | 36.5–38.5 km | 36.5–38.5 km |
| Break-even distance vs toll-exempt e-truck until 2031 | 57.2–62.3 km | 57.2–62.3 km |

**E-truck counter-check:** the TSB slot (26 ct/km) is 8.8 ct/km below diesel toll class 1 (34.8), 0.9 ct/km below class 4 (26.9), but 26 ct/km above toll-exempt e-trucks (0 ct/km until 30 June 2031). From 1 July 2031 the post-window rate is deliberately open (`null`, `postWindowTollPending = true`); sensitivities are 26.9 or 34.8 ct/km.

## 5.1a Cooperative distribution and financing layer (short reference)

The former Wave-2 netting table is replaced by the cashflow bridge in section 5.1.1. The financing layer remains indicative: SCE shares/in-kind contributions 35 %, preferred shares/green infrastructure bonds without voting control 40 %, subordinated/capped public anchor shares 15 %, CEF/TEN-T grants 10 %. Legal checkpoints in `docs/03` section 3.1 and `data/cooperative_model.json`; not legal advice.

## 6. Limits and open points

- All CAPEX values are planning assumptions; tenders and site-specific ground/nature assessments may differ.
- The BCR calculator is a transparent screening estimate, not a full BVWP appraisal.
- Rebound, construction time and deductions are shown separately and combined; simulation shows funnel, backpressure and physical edge capacity (5,760 truck equivalents/day) separately.
- EU-DEM 25 m profiles contradict the 10 % gradient assumption of variants B (max. 27.25 / 12.69 / 15.04 %); H2 (45 m / 10 % / 150 km/h) remains `open_research_question`/`unvalidated`.
- EU full build-out is an upper bound, not a fundable programme.
- Urban cost criticism (`src_03`) and the Nuremberg cancellation (`src_02`) support focusing on intermodal long-distance corridors.

> **M7 framing: `reliefRules` and `tsbShiftPct` are exogenous modal-shift scenario inputs, not an endogenous demand, route-choice or elasticity model; the model deterministically tests routing, bundling, physical edge capacity, bottlenecks and backpressure.**

### P0-2 energy balance, gross-basis OPEX & ledger separation

`calculator.financial.opex_base = "gross_capex"`: OPEX is calculated on gross CAPEX (HVDC co-financing is a financing transfer, `is_welfare_resource_saving: false`) and since v1.3.1 includes operating electricity (€160.665m/year at €0.14/kWh; sensitivity €0.06–0.14/kWh = €68.9–160.7m/year). `calculator.multi_utility_capex` lists PV modules (€75m), battery storage (€120m), grid connection (€15m) and fibre conduits (€5m); `calculator.energy_balance_params` balances traction energy (3.3 kWh/km), auxiliary loads (15 %), electricity price (€0.14/kWh) and PV yield (950 kWh/kWp·yr). Annual coverage without a time series is reported as `unverified_annual_ratio` (`self_consumption_mode: "time_resolved_pending"`). In the welfare ledger `pv_energy_value` is isolated as `private_revenue_or_transfer` and excluded from `W`.
