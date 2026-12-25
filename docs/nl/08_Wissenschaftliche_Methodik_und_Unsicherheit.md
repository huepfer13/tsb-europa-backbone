# TSB Europa-Backbone – Wetenschappelijke methodiek, onzekerheid en falsifieerbaarheid

> **Status:** M1 (methodiek, Monte-Carlo-onzekerheid, bronnen) en M2 (PTDF-/LODF-/EENS-kern in `js/power_core.mjs`, UMD-laag `js/power_simulation.js`, fixture-suite `tests/power_simulation.test.mjs`, CI-audit `coupling-rent-audits`) zijn geïmplementeerd. Golf 2 voegt een eenduidig ondertekend kosten-ledger toe met disjuncte fysieke bases, koppelingsrente-decompositie (kostensynergie vs. fysieke netinteractie) en een anti-double-counting-guard met fault-injection-bewijs. Golf 3 genereert de UMD-adapter deterministisch uit de ESM-kern en controleert drift in CI.

## 1. Modeltaxonomie: wat waargenomen, gepland en aangenomen is

| Niveau | Inhoud in het project | Onderbouwing |
|---|---|---|
| **Observed State** | Snelwegwerkzaamheden/-waarschuwingen (`src_09`), Energy-Charts-snapshot (`src_20`, `cbet` vs. `cbpf`, opwekking in MW, uitwisseling in GW, fallback bij 503), Eurostat-bbp/KKS (`src_10`), bronnen `src_01`–`src_10` | waargenomen/gemeten; live-API's met tijdstempel, eenheden en fallback |
| **Engineering Design** | Kettinghemel-topologie, 525-kV-meelegging, 380-kV-koppelleidingen, converter-/batterijlocaties, PV op de geleidingsbaan, contourtracé | ontwerpbeslissingen, geen prognoses |
| **Scenario Heuristics** | Verleggingsquotes, ankerrandstroom, trechtereffect, tegendruk, rebound, NUTS-2-pull, stroompresets, kosten-/BCR-parameters | transparante aannames ([Modelaanname]); geen evenwichts- of netwerkfysische bewering |

**Verduidelijking:** Het verkeersmodel (`js/simulation.js`) is een **deterministische scenario- en communicatieheuristiek** – geen Wardrop-user-equilibrium, geen queuingmodel (M/D/c) en geen stochastisch vraagmodel. Het stroommodel (`js/power_core.mjs` met UMD-compatibiliteitslaag `js/power_simulation.js`) gebruikt sinds M2 een PTDF-gebaseerde DC-netberekening via `B_red`, LODF-/rebuild-N-1, EENS/VoLL-beveiliging en vier contrafeitelijke scenario's; het blijft een deterministisch planningsmodel, geen load-flowberekening van netbeheerders. De 1,8 %-discontering van de rekenmachine is een bewust lage reële tijdsvoorkeur; de EC/CINEA-benchmark van 3 % (economisch) resp. 4 % (financieel) wordt als sensitiviteitsband 1,8–3,0 % weergegeven (`src_23`, `src_24`).

**M7-kadering:** `reliefRules` (`data/highways.json`) en `tsbShiftPct` zijn **exogene verleggingsinvoer (scenario-inputs)**, geen endogeen vraag-, routekeuze- of elasticiteitsmodel; voor deze invoer toetst het model deterministisch routing, bundeling, fysieke randcapaciteit (5.760 vrachtwagenequiv./dag per dubbelspoor), knelpunten en backpressure. De kadering volgt de elasticiteitsliteratuur (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`).

**Eenheid NUTS pull & no_data:** 279 NUTS-2-regio’s, waarvan 226 met bbp/PPS-waarde; 53 zonder `gdp_pps` (UK 41, CH 7, PT 3, NL 2) zijn expliciet `no_data`/`unclassified`, niet stil op `g = 100` gezet en uitgesloten van de classificatiestatistiek (basis n = 226). Delta wordt uitsluitend in **PPS-indexpunten (niveaueffect)** gerapporteerd, niet als groeivoet. De harde 250 km-drempel is vervangen door een vloeiende cosinusramp over 200–300 km; bewijs in `tests/simulation.test.mjs`.

## 2. Monte-Carlo-onzekerheidsanalyse (M1)

`scripts/run_uncertainty.py` (Python-standaardbibliotheek) leest `config/model_runs.json` en `data/cost_model.json`, trekt **N = 10.000** samples met vaste seed `20261225` (Latin Hypercube + Gauss-copula, Cholesky-gecorreleerde rangen) en schrijft `data/uncertainty_summary.json`.

**Verdelingen en correlaties (selectie):** CAPEX/km driehoek (18; 22,5; 35) mln. €; verleggingsquote Beta(14,8; 6,4) begrensd op 20–85 % (gemiddelde ≈ 0,70, P05/P95 ≈ 52,7/84,7 %); CO₂-prijs driehoek (150; 300; 400) €/t; disconteringsvoet uniform 1,8–3,0 %; tracéprijs driehoek (20; 26; 35) ct/km; OPEX-percentage driehoek (1,6; 2,2; 3,0) %; multi-utility-factoren voor HVDC-cofinanciering (0,5–1,5), PV (0,8–1,2) en dark fiber (0,625–1,75). Correlaties o.a. CAPEX↔OPEX (+0,35), CAPEX↔HVDC-factor (+0,25), verlegging↔tracéprijs (−0,35), CO₂-prijs↔tracéprijs (+0,20).

**Deterministische reproductiecontrole (geslaagd):** basis-CAPEX 3.675,0 mln. €, terugverdientijd 54,6 jr., TCO 8.526,0 mln. €, NKI +360,6 mln. € (BCR 1,054); alle drie multi-utility-opties: netto-CAPEX 3.375,0 mln. €, terugverdientijd 33,8 jr., TCO 6.273,0 mln. €, NKI +901,6 mln. €; alle drie + 25 % risicobuffer (uniform op basis-CAPEX incl. knooppunten): netto-CAPEX **4.293,75 mln. €**, terugverdientijd 53,9 jr., TCO **8.404,5 mln. €**, NKI **−755,1 mln. €** (BCR 0,902); basis + buffer: CAPEX 4.593,75 mln. €, NKI −1.296,0 mln. €. Eerlijke modus: rebound 10 % −338 mln. €, fase-9-aftrek 13,36 % −573 mln. €, bouwtijd 3,5 jr +240,4 mln. €, gecombineerd −644,4 mln. €. Verdisconteerde TCO (1,8 %): TSB 6.627 vs spoor 17.971 mln. € = +11,3 mld. €; symmetrische OPEX-gevoeligheid 2,2 % vs 2,2 % p.a. = +7,25 mld. € (reizigersvervoer NBS Dresden–Praag niet inbegrepen).

### Resultaten (netto contante waarde (BCR) 60 jaar, mln. €; P10 / P50 / P90)

| Scenario | P10 | P50 | P90 | P(BCR > 0) | Terugverdientijd P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Basis (zonder multi-utility, zonder buffer) | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 66,6 jr. | 9.456,3 |
| alleen PV-opbrengsten | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 50,0 jr. | 8.257,6 |
| alleen HVDC-cofinanciering | −2.714,9 | −617,0 | +1.318,0 | 34,7 % | 55,5 jr. | 8.740,3 |
| alleen dark-fiber-pacht | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 60,0 jr. | 9.058,8 |
| alle drie multi-utility-opties | −2.714,9 | −617,0 | +1.318,0 | 34,7 % | 39,6 jr. | 7.142,0 |
| basis + 25 % risicobuffer | −5.329,4 | −2.839,7 | −704,7 | 4,3 % | 132,7 jr. | 11.820,3 |
| **alle drie opties + 25 % risicobuffer** | **−4.763,2** | **−2.338,0** | **−201,9** | **7,4 %** | **66,3 jr.** | **9.505,1** |

*Opmerking:* De deterministische puntinvoer (70 % verlegging, 22,5 mln. €/km, 300 €/t, 1,8 %) ligt aan de bovenrand van de verdeling; daarom vallen de P50-waarden pessimistischer uit dan de puntwaarde. Dat is gewild: de puntwaarden zijn geen verwachtingswaarde.

### Break-even-drempels (overige parameters op baseline)

| Drempelwaarde | Basis | alle drie opties | alle drie + 25 % buffer |
|---|---:|---:|---:|
| max. CAPEX/km voor BCR = 0 | 23,83 mln. € | 25,83 mln. € | 20,27 mln. € |
| min. verleggingsquote voor BCR = 0 | 66,39 % | 60,97 % | 77,56 % |
| min. CO₂-prijs voor BCR = 0 | 275,91 €/t | 239,78 €/t | 350,43 €/t |
| max. disconteringsvoet voor BCR = 0 | 2,19 % | 2,81 % | 1,05 % |
| min. tracéprijs voor terugverdientijd ≤ 60 jr. | 24,95 ct/km | 18,35 ct/km | 24,59 ct/km |

**Drijvende factoren (Spearman-rangcorrelatie met BCR, basis):** CAPEX/km −0,66; verleggingsquote +0,52; CO₂-prijs +0,45; OPEX-percentage −0,41. In het bufferscenario domineren CAPEX/km (−0,73), verlegging (+0,47) en OPEX (−0,44).

**Monte-Carlo-duiding (M1, N = 10.000, seed 20261225):** De puntwaarde +360,6 mln. € (BCR 1,054) ligt aan de bovenrand van de eigen verdeling. Basis: NKI p10 −3.278, p50 −1.126, p90 +828 mln. €; P(NKI > 0) = 23,4 %; mediane terugverdientijd 66,6 jaar; mediane CAPEX 24,69 mln. €/km. Met 25 % risicobuffer: P(NKI > 0) = **4,3 %**; alle multi-utility-opties: 34,7 % (met buffer **7,4 %**). Als geïsoleerd goederenproject is NKI negatief in de meeste modelwerelden; haalbaarheid hangt af van sectorkoppeling (energiepot/HVDC), bundeling en gefaseerde pilotstart (Pakket 0).

### 2.1 W3: Eerlijke MC-scenario's, FNPV/DSCR en symmetrisch verdisconteerde TCO

`scripts/run_uncertainty.py` breidt de M1-analyse uit met de eerlijke scenario's `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer` en `honest_all_on_rampup`: fase-9-aftrek 13,36 % (10 % rebound + 3,36 % trechter/backpressure), 4 discrete bouwjaren (S-curve), optionele 3-jarige ramp-up en dezelfde cashflowwaterfall als `js/economics.js` (4 % reëel, vloot, re-CAPEX in jaren 20/30/40, 30 % belasting met verliesverrekening, 0,15 % ontmantelingsreserve, 40 % schuld als 30-jarige annuïteit, 10 % subsidie op `totalCapex`). Elk scenario toont daarnaast FNPV bij 4 %, min DSCR, funding gap en `P(DSCR >= 1,2)`. MC-TCO vergelijkt TSB en de spoorreferentie met **dezelfde** per pad getrokken disconteringsvoet (symmetrisch verdisconteerd); in eerlijke modus volgt de TSB-TCO de bouwcurve en de uitgestelde OPEX-start.

| Eerlijk MC-scenario (N = 10.000) | NKI P10 / P50 / P90 (mln €) | P(NKI > 0) | FNPV @ 4 % P50 (mln €) | P(DSCR ≥ 1,2) | Verdisconteerd TCO-voordeel P50 (mln €) |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −3.832,3 / −1.904,9 / −222,4 | 7,0 % | −3.885,1 | 0,3 % | +9.898,4 |
| `honest_all_on` | −3.284,4 / −1.424,7 / +250,3 | 14,4 % | −2.928,4 | 10,4 % | +11.168,9 |
| `honest_all_on_risk_buffer` | −5.257,6 / −3.065,1 / −1.196,4 | 1,5 % | −4.440,7 | 0,3 % | +9.539,7 |
| `honest_all_on_rampup` | −5.265,4 / −3.110,9 / −1.278,7 | 1,2 % | −4.551,4 | 0,0 % | +9.612,3 |

Deterministisch referentiepunt: P1 eerlijke basis (bouw + 13,36 %) ENPV −644,4 mln. € (BCR 0,899); all-on eerlijk ENPV −123,4 mln. € (BCR 0,979), FNPV(C) @ 4 % −2.457,7 mln. €, min DSCR 0,941 (breach, verdeling vergrendeld), funding gap 62,124 % (2.457,7 mln. €). Funding-gap-percentages zijn begrensd tot 0–100; `P(DSCR >= 1,2)` is in alle eerlijke scenario's klein (< 11 %).

**W5 bankability addendum:** P1 All-on honest break-even thresholds for `Min-DSCR >= 1.20` are 21.56 % grant in the separate `debt_reducing_grant` mode, 33.78 Mio. €/a HGÜ lease and 17.14 % Take-or-Pay uplift; the W1 `contract_base` grant share alone leaves DSCR unchanged at 0.941. Baulos 0 needs 75.33 % grant (`debt_reducing_grant`), 78.17 Mio. €/a lease or 147.94 % Take-or-Pay uplift for the 1.20 threshold, so it remains a grant/pilot corridor without a T2 bond case. MC W5 scenarios yield `P(DSCR >= 1.2)` of 70.3 % (`w5_grant_reduces_debt`), 44.8 % (`w5_hvdc_lease_path`, 40 Mio. €/a) and 32.0 % (`w5_take_or_pay_floor`, +20 %). Details in docs/05 section 5.2a and `data/uncertainty_summary.json#w5_sensitivity`.

## 3. M2-implementatie: PTDF-DC-net, N-1, EENS/VoLL en koppelingsrente

### 3.1 PTDF-kern in `js/power_core.mjs` (UMD-laag `js/power_simulation.js`)

- **Knooppunten/injecties:** 23 netzones; netto-injectie `P_inj,i` uit wind/PV, conventionele opwekking/belasting, actief HVDC-transfersaldo en TSB-sectorkoppeling (tractie, kranen, MCS-laadpunten minus geleidingsbaan-PV en batterijen). Referentieknooppunt (slack) wordt gereduceerd.
- **AC-net:** susceptanties `b_e = 1/x_e`; gereduceerde Laplace-matrix `B_red`; inversie via Gauss-Jordan/LU, gecacht; `PTDF ∈ R^{E×(N−1)}`, `f_AC = PTDF · P_inj,red`.
- **HVDC:** baseline-HVDC (SuedLink 4 GW, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE) en TSB-gekoppelde 525-kV-aders werken als **stuurbare injectie-/transferparen** aan converterknooppunten, begrensd door `converter_gw`/`hvdc_capacity_gw`; thermische overbelasting tempert de transfer iteratief → curtailment/Redispatch.
- **Eenheden/tekens:** intern MW (passend bij Energy-Charts `public_power`), UI-KPI's in GW; `cbet`/`cbpf`: import positief, export negatief.

### 3.2 N-1, LODF, EENS/VoLL

- **LODF:** post-contingency-stromen bij uitval van een AC-rand `k` via LODF of het opnieuw oplossen van `B_red^{(-k)}`; eilanden/aftakkingen geven een schone eiland-/EENS-vlag in plaats van `NaN`.
- **Contingency-screening:** `max_e |f_e^{(c)}|/F_e^max` per uitval; > 100 % → Redispatch-behoefte (MW).
- **EENS:** `EENS = Σ_{s,c} w_s · p_c · ΔP_unserved(s,c) · Δt`; monetarisering via VoLL (expliciete modelaanname met sensitiviteitsband) plus vermeden Redispatch-kosten. Oriëntatie op TYNDP 2024: DC-loadflow, PTDF, N-1, EENS/VoLL, Monte-Carlo-klimaat-/uitvalscenario's (`src_25`).

### 3.3 Snapshot-schema `cbet`/`cbpf` en fallback

`power_snapshot` scheidt `generated_at`, `source`, `api_version`, `status`, `units` (`generation: MW`, `exchange_cbet: GW`, `physical_flow_cbpf: GW`), `sign_convention` (`import_positive_export_negative`), `countries` (`wind_mw`, `solar_mw`, `cbet_net_gw`, `cbpf_net_gw`, `neighbors_cbpf_gw`) en `fallback_reason`. Bij HTTP 503, timeout, schema-afwijking of verwisselde eenheden: `status: "fallback"`, `fallback_reason` gezet, **geen live-badge**; thermische grenswaarden kalibreren primair op `cbpf`, `cbet` dient als handelsreferentie (bronnen `src_20`, `src_25`).

### 3.4 Vier contrafeitelijke scenario's en koppelingsrente

| Run | Verkeer | Stroomnet | Doel |
|---|---|---|---|
| Baseline `W_0` | bestaand/referentie | bestaand/NEP-baseline | contrafeitelijk vergelijkingspunt |
| `W_TSB` | uitbouwfase actief | zonder nieuwe TSB-HVDC-aders | geïsoleerd verkeers-/sectoreffect |
| `W_HVDC` | zonder TSB-verlegging | met HVDC-corridor | geïsoleerd net-/Redispatch-/EENS-effect |
| `W_joint` | uitbouwfase actief | gekoppelde 525-kV-HVDC + PV | gezamenlijke systeemrun |

`ΔW_TSB = W_TSB − W_0`, `ΔW_HVDC = W_HVDC − W_0`, `ΔW_joint = W_joint − W_0` en **`ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`**. `ΔW_syn > 0`: echte synergie (gedeeld tracé, lagere vaste kosten, vermeden dubbele ingrepen); `ΔW_syn < 0`: kannibalisering/knelpuntversterking. Horizont, disconteringsvoet (1,8 % vs. 3,0 %) en seed zijn in alle vier runs identiek.

#### 3.4.1 Eenduidig kosten-ledger en anti-double-counting

Elk van de vier runs wordt gevoerd als een ondertekend contante-waarde-ledger (`cost_ledger`, mln. €); de som van de PV-regels `transport_benefit`, `transport_opex`, `tsb_capex`, `grid_redispatch_cost`, `grid_eens_cost`, `pv_energy_value` en `shared_corridor_cost_synergy` komt exact overeen met de welvaart `W` (tolerantie `< 1e-3` mln. €). De koppelingsrente wordt ontleed als `ΔW_syn = ΔW_kostensynergie + ΔW_fysieke_netinteractie + ΔW_transport_CAPEX_residu`; het residu moet nul zijn. Kostensynergie uit gedeeld tracé/de gedeelde corridor (`shared_corridor_cost_synergy`) ontstaat alleen in de `joint`-run, terwijl fysieke netinteractie uitsluitend voortkomt uit interacties van redispatch-/EENS-kosten en PV-energiewaarde tussen verkeer/sectorale koppeling en net (in de referentierun zonder verkeers-/sectoreffecten kan de rente daarom volledig kostensynergie zijn).

Disjuncte boekhoudkundige bases voorkomen double counting: redispatch wordt alleen geprijsd op `edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw`; eiland-/balansafwijkingen (`island_imbalance_mw`) worden niet aanvullend als redispatch geprijsd, terwijl EENS alleen volgt uit niet-geleverde energie (`eens_volume_mwh`). De PV-energiewaarde is een aparte regel (`capacity_mwp × vollasturen × €/kWh`) en wordt niet bij het verkeersnut opgeteld; verkeersnut (CO₂ + externe kosten), OPEX en CAPEX blijven gescheiden. Een deterministische guard (`double_counting_guard`) controleert alle ledger-/decompositie-identiteiten en basisregels; de fault-injection-tests (`options.ledgerFaultInjection`: `island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) tonen aan dat geschonden regels worden gedetecteerd.

### 3.5 Module-interface en fixture-suite (`node --test`)

Pure functie `computePowerSimulation({ grid, costModel, trafficState, snapshot, preset, contingencies, options, regime, n1Mode })` zonder DOM-toegang; deterministisch, locale-ontkoppeld (ruwe waarden identiek onder `de-DE`/`en-US`/`cs-CZ`/`pl-PL`). Fixtures:
1. **Mini-ruit (4 knooppunten, parallelle rand `AC_12A/B`):** KCL `|Δ| < 1e-6` GW; PTDF-lineariteit `f(2P)=2f(P)` en superpositie; LODF vs. opnieuw oplossen `max|Δf| < 1e-4` GW; `isFinite()` voor stromen en EENS.
2. **Volledig net (23 zones):** presets `wind_north`, `solar_south`, `dunkelflaute`, `fallback`; N-1 op `hvdc_suedlink` + converteruitval.
3. **Snapshot-/fallback-contract:** 503/timeout/ontbrekende velden/verwisselde eenheden → `status: "fallback"`, `show_live_badge: false`, `reference_flow_type: "cbpf"`, draaiende simulatie.
4. **Convertersaturatie:** toestroom > `converter_gw`/`hvdc_capacity_gw` → tempering, curtailment > 0, energiebalans exact.
5. **Contrafeitelijke scenario's:** koppelingsrente-identiteit `< 1e-3` mln. €; monotoniciteit bij disconteringsvoet 1,8 % → 3,0 %.
6. **Kosten-ledger & fault injection:** ledger-identiteiten `< 1e-3` mln. €, `double_counting_guard.ok === true`, exacte koppelingsrente-decompositie; fault injection (`island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) moet de guard doen afgaan.

CI-reproductie: `COUPLING_DISCOUNT_RATE=0.018|0.030 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-*.json node --test tests/power_simulation.test.mjs`; `artifacts/` wordt niet geversioneerd, de audit-JSON's worden als workflow-artefact `coupling-rent-audits` geüpload.

Single source of truth (Golf 3): `js/power_simulation.js` wordt deterministisch gegenereerd uit `js/power_core.mjs` (`node scripts/build_power_umd.mjs`); de CI-stap `node scripts/build_power_umd.mjs --check` faalt bij drift. `map.html` laadt de adapter nog steeds synchroon als klassiek `<script>`, zonder bundler of buildstap voor de site.

### 3.6 MAUP, snapshot en modelgrenzen (peer-review-afbakening)

- **MAUP (Modifiable Areal Unit Problem):** Het DC/PTDF/LODF-model aggregeert het Europese net tot **23 netzones** (`data/power_grid.json`). Absolute lijnstromen, congestieranglijsten en allocaties hangen af van deze zonale aggregatie en knooppuntclustering en zijn niet overdraagbaar naar een volledig opgelost transmissienet. **Robuust** blijven identiteiten (KCL, ledger-som, koppelingsrente-identiteit `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, pool-/potconservering) en **relatieve regimedifferenties** tussen de vier contrafeitelijke runs, mits alle runs dezelfde aggregatie gebruiken. Zonale grenzen zijn modelaannames; subzone-/knooppuntgevoeligheid blijft open onderzoek.
- **Snapshot- vs. jaarsemantiek:** `power_snapshot` (Energy-Charts `public_power`/`cbet`, `src_20`) is een **enkele momentopname van de loadflow** (laatste geldige tijdstempel per land), geen 8760-uurs tijdreeks. Live PV-vermogen gebruikt de snapshot-zonnewaarde; EENS wordt expliciet geëxtrapoleerd met `eens_hours` (standaard 8760 u) en redispatchkosten met `redispatchHoursPerYear` (standaard 1200 u). Chronologie, rampen, opslagdispatch, weersjaren en intradaymarkten worden niet weergegeven; jaarlijkse extrapolatie is een geschaalde indicator, geen chronologische simulatie.
- **`cbet`/`cbpf`-fallbackcontract:** `cbpf` (fysieke grenszstroom) is de primaire referentie voor thermische grenzen, `cbet` (handelsstroom) dient als marktreferentie. Bij HTTP 503, timeout, schema-afwijking, ontbrekende velden of verwisselde eenheden geldt strikt: `status = "fallback"`, `fallback_reason` gezet, `show_live_badge = false`, `reference_flow_type = "cbpf"`, simulatie operationeel op fallbackwaarden. Fallbackwaarden zijn `[Modelaanname]`, **geen waarnemingen**.
- **Non-claims van het netmodel:** Het model is een verliesvrije **DC/PTDF/LODF-planningsberekening**, geen AC-loadflow of OPF. Expliciet **niet** weergegeven: blindvermogen, spannings-/blindvermogensgrenzen, kortsluitvermogen, beveiligingssystemen, transiënte/hoeksstabiliteit, subseconde frequentie- en balanceringsdynamiek, nettarieven/marktevenwichten, redispatch-optimalisatie of een volledig TSO-net. EENS en VoLL zijn expliciete planningsaannames met sensitiviteitsband; absolute `cost_ledger`-waarden hangen daarvan af, terwijl de geteste identiteiten en decomposities er exact los van gelden.
- **Reproductie & provenance:** Exacte commando's, runtime-omgevingen, verwachte indicatoren en scheiding van bronnen en aannames staan in `REPRODUCIBILITY.md`; `scripts/check_provenance.py` controleert automatisch in CI bronnen, aannamemarkers, `pilot_only`-scheiding van bouwdeel 0 en geometrieën.

## 4. Falsifieerbaarheid en beperkingen

- **Monte-Carlo-paden zijn geen frequentistische prognose:** waarschijnlijkheden zijn conditionele scenariogewichten onder aannames; verdelingsvormen en correlaties zijn instelbaar en in `config/model_runs.json` openbaar gemaakt.
- **Bouw-, rebound- en vergunningsrisico:** de eerlijke modus van de rekenmachine toont rebound (10 %), fase-9-aftrek (13,36 %) en 3,5 jaar bouwtijd apart en gecombineerd (gecombineerd −644,4 mln. €); dynamische kostenoverschrijdingen en vergunningsvertraging blijven open, de 25 % buffer is geen bewijs.
- **Spoor-kannibalisering:** De spoorreferentie blijft vast; verdringingseffecten, capaciteitswisselwerkingen en overstapverliezen zijn niet geëndogeniseerd.
- **Rebound:** De DfT-evidentie (capaciteitselasticiteit ~0,2; 10 % capaciteit → 1–4 % geïnduceerd verkeer; `src_26`) ondersteunt de band 5–25 %, maar vervangt geen gedragsmodel.
- **Planningsmodel in plaats van netbeheerder-loadflow:** De M2-PTDF-/LODF-berekening gebruikt afgeronde capaciteiten en synthetische reactanties ([Modelaanname]); zij vervangt geen operationele load-flow- of netveiligheidsberekening van de transmissienetbeheerders.
- **Datakwaliteit:** Energy-Charts kan 503 leveren; cbet/cbpf kunnen afwijken; monopolie-/interface-risico's en governancevragen worden kwalitatief behandeld in document 03.

## 5. Bronnen van de methodiek (aanvulling)

- `src_23`: CINEA Guide on economic appraisal for CEF-T transport projects (incrementele analyse, contrafeitelijk, ENPV/ERR)
- `src_24`: EC CBA Guide / Economic Appraisal Vademecum 2021–2027 (3 % economische, 4 % financiële referentievoet)
- `src_25`: ENTSO-E TYNDP 2024 CBA Implementation Guidelines & Scenarios Methodology (PTDF, N-1, EENS/VoLL, Monte-Carlo)
- `src_26`: DfT (2018), Latest Evidence on Induced Travel Demand (capaciteitselasticiteit ~0,2)

Reproductie: `python3 scripts/run_uncertainty.py` → `data/uncertainty_summary.json` (seed 20261225, N = 10.000, deterministisch identiek bij herhaling).


## 6. Stand van het onderzoek, wetenschappelijke afbakening & Europees TEN-T-perspectief

**Stand van het onderzoek & wetenschappelijke afbakening:** het project ligt op het snijvlak van geautomatiseerde goedereninfrastructuur, klassieke grote spoorprojecten, gestandaardiseerde maatschappelijke kosten-batenanalyse en open-source energiemodellering. De matrix positioneert onze aanpak tegenover vier referentieklassen `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_04`, `src_08`.

| Dimensie | TSB Europa-Backbone | Cargo Sous Terrain (CST) | NBS Dresden–Praag | BVWP 2030 / UBA MK 4.0 | PyPSA-Eur |
|---|---|---|---|---|---|
| Systeemtype & focus | Verhoogde geautomatiseerde goederen- en HVDC-corridor langs snelwegen incl. Pakket 0 | Volledig geautomatiseerd ondergronds tunnelsysteem voor gepalletiseerde/kleine goederen | Conventionele nieuwe spoorlijn incl. Ertsgebergte-basistunnel | Normatief MKBA-kader voor federale wegen (NKI, NKV/BCR) | Cross-sectoraal optimalisatiemodel voor het Europese energiesysteem|
| Tracé & ruimte | Verhoogd, bundeling op A3/A6/TEN-T, voor-kop-bouw, weinig verharding | Volledig ondergronds, hoog tunneladeel, bovengronds alleen hubs | Lange basistunnel, ingrepen bij portals, lange planning/bouw | Geen eigen tracé; vergelijkt ingrepen, bouwtijd en ruimtebeslag | Knooppunt-rand-netwerkmodel op ENTSO-E/OSM-basis|
| Goederen- vs reizigersbaat | Alleen goederen (containers/BDF), geen reizigersvervoer | Alleen goederen (pallets/dozen, geen 40-ft zeecontainers) | Gemengd verkeer: reizigers en goederen (centrale TCO-grens) | Beoordeelt reizigers en goederen via gemeenschappelijke modules | Geen fysieke transport- of logistiekroutering|
| Sectorkoppeling & energie | Expliciet geïntegreerd: HVDC, PV op baan, cost_ledger scheidt kostensynergie en netinteractie | Secundair (lokale energie/warmte), geen bovenregionale HVDC-backbone | Geen gekoppelde HVDC-functie; reguliere spoorvoeding | Klimaatkosten (CO₂), maar geen gekoppelde netcongestiebeoordeling | Kernkracht: sectorkoppeling over 8760 u (stroom, warmte, H₂, opslag)|
| Economische methodiek | NKI/BCR gescheiden, 1,8 %/3,0 %, MC N=10.000, bouw-/reboundaftrek, verdisconteerde TCO | Privé-businesscase (CAPEX/OPEX, tarief), geen open MKBA | Gestandaardiseerde BVWP-MKBA (NKV > 1,0), hoge bouw-/tunnelkostengevoeligheid | Gouden standaard Duitse infra-MKBA (disconto 1,7 %, externe kosten) | Systeemkostenminimalisatie (CAPEX+OPEX, schaduwprijzen), geen vervoers-MKBA|
| Financiering & governance | SCE: tweetrapspool, tranches T0/T1/T2, uitvoerbare anti-overname-guards | Private AG (UGüTG), klassieke kapitaaldeelname | Begrotings-/EU-CEF-financiering door bond/DB/Tsjechië | Geen financierings- of eigendomsarchitectuur | Geen financierings-, tranche- of governancelaag|
| Modelklasse & reproduceerbaarheid | 100 % open source, node:test, fault injection, REPRODUCIBILITY.md, 7 talen | Propriëtaire studies/haalbaarheidsonderzoeken, geen open code | Publieke beoordelingen, maar niet reproduceerbaar als uitvoerbare repo | Publieke methodenhandboeken, propriëtaire verkeersmodellen | Open-science-gouden standaard: open Python-code en data|
| Belangrijkste beperking | Exogene verleggingsinvoer (geen vraagmodel); DC-OPF-snapshot i.p.v. 8760 u; TSB Cargo-parameters deels niet gevalideerd | Hoge tunnel-CAPEX, lange aanlooptijd, geen intermodale containers | Zeer lange bouw, kostenrisico’s (optimism bias), geen energiesynergie | Modelleert geen sectorkoppeling of coöperatieve risicoverdeling | Geen goederen-backpressure-, terminal- of vergunningsmodellering|

**Onderzoekslacune & positionering:****Flyvbjerg-realisme & standaard-MKBA-striktheid:** het paper volgt de methodische striktheid van BVWP/UBA-kaders (NKI/BCR-scheiding, bouwtijd, rebound, onzekerheid) en toont openlijk dat de geïsoleerde goederencorridor in de Monte-Carlo-mediane negatief wordt (Flyvbjerg optimism bias; standaard-MKBA `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Verhoogde corridor & Pakket 0-pilotkern vs tunnel-CAPEX:** vergeleken met Cargo Sous Terrain vermijdt bundeling langs snelwegen extreme tunnel-CAPEX en maakt containercompatibiliteit en een startbare pilotkern zonder voorafgaande volledige uitbouw mogelijk.**cost_ledger-boekhoudidentiteit vs 8760-u unit commitment:** tegenover PyPSA-Eur claimt de DC-OPF/PTDF-kern geen chronologische 8760-u-optimalisatie; de bijdrage is de exacte dubbeltellingvrije boekhoudidentiteit die kostensynergie en fysieke netinteractie scheidt `src_pypsa_eur_hoersch_2018`.**Ostrom-governance als uitvoerbare code:** terwijl polycentrische governance-literatuur participatie vooral kwalitatief beschrijft, vertaalt het model tranchestaffel, transfer reset, art. 59 SCE-verordening en 10 %-core-cap naar deterministisch testbare invarianten, gehard tegen fault injection `src_ostrom_1990_commons`.

**Positionering in het Europese TEN-T-infrastructuurlandschap (stand 2026):** een Europese goederen- en HVDC-backbone mag niet worden gepland tegen grote projecten die al in aanbouw zijn, maar moet strikt **complementair** passen in de herziene TEN-T-architectuur (verordening (EU) 2024/1679). De inventarisatie scheidt corridors waaraan alleen wordt aangesloten van structurele knelpunten waar een verhoogd, spoorwijdte-onafhankelijk TSB+HVDC-systeem een echt systeemvoordeel levert `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

| Groot project / corridor | Projectstand (eind 2026) | Strategische positionering voor TSB Europa-Backbone |
|---|---|---|
| Canal Seine-Nord Europe (Frankrijk) | Bouw actief (sluizen Montmacq/Oisy-le-Verger, Somme-kanaalbrug gegund); ingebruikname 2033–2034 | Geen parallelle bouw, maar interface: West-Europa versterkt de waterweg Parijs–Noordzeehavens; TSB vult aan in het Midden-Europese binnenland als snelle, droogtebestendige dwarsverbinding.|
| Rail Baltica (Baltisch–Polen) | Meer dan 40 % (~270 km) van de fase-1-hoofdlijn in aanbouw/aanbestedingsrijp; realistisch exploitatie doel in sept. 2026 verschoven naar EU-begrotingskader 2028–2034 (formele EU-deadline 2030) | Aansluitknooppunt & kostenreferentie: toont tijd- en kostenrisico’s van klassieke nieuwe lijnen (optimism bias volgens Flyvbjerg). TSB bouwt niet parallel maar sluit via Poolse knooppunten (bijv. Warschau/Krakau) aan op het normaalspoornet.|
| Lissabon–Madrid & Italiaanse laars | Focus op nationale hogesnelheids-, gemengd verkeer- en spoorwijdtelacunes | Beperkte meerwaarde voor kernfasen: ondergeschikt voor de Beiers–Midden-Europese knelpuntas; in Italië blijft vooral de Alpenovergang naar Noord-Adriatische havens (Triëst/Koper) relevant.|
| Rijn–Donau & Oostzee–Zwarte Zee–Egeïsche Zee (Roemenië, Moldavië, Oekraïne/Odessa) | Sinds TEN-T-herziening officieel aangesloten via Lviv–Odessa en Boekarest–Chișinău–Odessa; Moldavië 98 % breedspoor (1520 mm) en niet geëlektrificeerd; JASPERS schat 1435 mm-backbone voor Oekraïne/Moldavië op € 11,5–15 mld; haalbaarheidsstudie Ungheni–Chișinău pas begin 2028 | Grootste strategische langetermijnhefboom (perspectief 2035+): sluit de structurele breuken waar conventioneel spoor en binnenvaart decennia falen (spoorwijdtesprong 1435/1520 mm + laagwater Donau).|

**Complementariteitsregel: gaten dichten in plaats van parallel bouwen:** **(1) Kortetermijnkern (Pakket 0 Beieren):** onmiddellijke ontlasting lokale knelpunten (Feucht/A6, bayernhafen Neurenberg/GVZ) en weeronafhankelijke overbrugging van de laagwater- en sluisgevoelige boven-Donau tot Regensburg. **(2) Midden-Europees kruis (fasen 1–5):** bundeling langs overbelaste TEN-T-snelwegen richting Praag, Wenen en Boedapest met aansluiting op bestaande spoor- en waterweghubs – zonder redundante parallelle bouw naast Canal Seine-Nord Europe of Rail Baltica. **(3) Langetermijnoptie zuidoost & Zwarte Zee (2035+):** richting Zwarte Zee maakt de Donau een lange omweg via de IJzeren Poort, lijdt onder klimaatgestuurde laagwater en eindigt in de ecologisch gevoelige Donau-delta. Een latere zuidoostelijke tak via Regensburg → Wenen/Boedapest → Roemenië (Constanța) of als directe Donau-shortcut via Moldavië naar Odessa biedt drie structurele voordelen: **spoorwijdte-onafhankelijkheid** (geen miljardenknelpunt ombouw 1435/1520 mm, omdat TSB geen conventioneel wiel-rail gebruikt), **weer- en klimaatbestendigheid** (jaarrond planbare containerdoorvoer onafhankelijk van waterstanden en sluizen) en **gesynchroniseerde energiesectorkoppeling** (meegelegde HVDC versterkt de sinds 2022 bestaande synchronisatie van Oekraïne–Moldavië met ENTSO-E) `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

**Methodologische afbakening van de businesscase:** de zuidoost/Zwarte Zee-verbinding (Roemenië, Moldavië, Odessa) is **bewust geen deel van de kortetermijn-businesscase van Pakket 0** en gaat niet in de deterministische NKI/BCR- of Monte-Carlo-cijfers van de pilotkern. Zij dient uitsluitend als gedocumenteerde **strategische uitbouwoptie** binnen het Europese TEN-T- en wederopbouwperspectief, waarvoor Pakket 0 de technisch en coöperatief beproefde toolkit levert.

### Quellen der Standardliteratur und Projektstände

`src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`. Reproduktion: `python3 scripts/run_uncertainty.py` und `node --test tests/simulation.test.mjs`.
