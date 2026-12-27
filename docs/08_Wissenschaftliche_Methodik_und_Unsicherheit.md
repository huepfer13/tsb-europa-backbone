# TSB Europa-Backbone – Wissenschaftliche Methodik, Unsicherheit und Falsifizierbarkeit

> **Status:** M1 (Methodik, Monte-Carlo-Unsicherheit, Quellen) und M2 (PTDF-/LODF-/EENS-Kern in `js/power_core.mjs`, UMD-Schicht `js/power_simulation.js`, Fixture-Suite `tests/power_simulation.test.mjs`, CI-Audit `coupling-rent-audits`) sind umgesetzt. Welle 2 ergänzt ein eindeutiges, signiertes Kosten-Ledger mit getrennten physischen Basen, Kopplungsrenten-Zerlegung (Kostensynergie vs. physische Netzinteraktion) und Double-Counting-Guard inkl. Fault-Injection-Nachweis. Welle 3 erzeugt den UMD-Adapter deterministisch aus dem ESM-Kern und prüft Drift im CI.

## 1. Modell-Taxonomie: was beobachtet, geplant und angenommen ist

| Ebene | Inhalt im Projekt | Belastbarkeit |
|---|---|---|
| **Observed State** | Autobahn-Baustellen/-Warnungen (`src_09`), Energy-Charts-Snapshot (`src_20`, `cbet` vs. `cbpf`, Erzeugung in MW, Austausch in GW, Fallback bei 503), Eurostat-BIP/KKS (`src_10`), Quellen `src_01`–`src_10` | beobachtet/gemessen; Live-APIs mit Zeitstempel, Einheiten und Fallback |
| **Engineering Design** | Kettenhemd-Topologie, 525-kV-Mitverlegung, 380-kV-Kuppelleitungen, Konverter-/Batteriestandorte, PV am Fahrweg, Kontur-Trassierung | Entwurfsentscheidungen, keine Prognosen |
| **Scenario Heuristics** | Verlagerungsquoten, Ankerkanten-Fluss, Trichter-Effekt, Backpressure, Rebound, NUTS-2-Pull, Strom-Presets, Kosten-/NKI-Parameter | transparente Annahmen (`[Modellannahme]`); keine Gleichgewichts- oder Netzphysikbehauptung |

**Klarstellung:** Das Verkehrsmodell (`js/simulation.js`) ist eine **deterministische Szenario- und Kommunikationsheuristik** – kein Wardrop-User-Equilibrium, kein Queuing-Modell (M/D/c) und kein stochastisches Nachfragemodell. Das Strommodell (`js/power_core.mjs` mit UMD-Kompatibilitätsschicht `js/power_simulation.js`) nutzt seit M2 eine PTDF-basierte DC-Netzberechnung über `B_red`, LODF-/Rebuild-N-1, EENS/VoLL-Schutz und vier Kontrafaktuale; es bleibt ein deterministisches Planungsmodell, keine Netzbetreiber-Lastflussrechnung. Die 1,8-%-Diskontierung des Rechners ist eine bewusst niedrige reale Zeitpräferenz; der EC/CINEA-Benchmark von 3 % (ökonomisch) bzw. 4 % (finanziell) wird als Sensitivitätsband 1,8–3,0 % ausgewiesen (`src_23`, `src_24`).

**M7-Framing:** `reliefRules` (`data/highways.json`) und `tsbShiftPct` sind **exogene Verlagerungsvorgaben (Szenario-Inputs)**, kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell; das Modell prüft für diese Vorgaben deterministisch Routing, Bündelung, physikalische Kantenkapazität (5.760 LKW-Äq./Tag je Doppelspur), Engpässe und Backpressure. Die Einordnung als Szenario-Envelope folgt der Elastizitätsliteratur (`src_uba_texte_50_2022`, `src_svr_jg_2024_25`).

**NUTS-Pull-Einheit & no_data:** 279 NUTS-2-Regionen, davon 226 mit BIP/KKS-Wert; 53 ohne `gdp_pps` (UK 41, CH 7, PT 3, NL 2) sind ausdrücklich `no_data`/`unclassified`, nicht still auf `g = 100` gesetzt und aus der Klassifikationsstatistik ausgeschlossen (Basis n = 226). Delta wird ausschließlich in **PPS-Indexpunkten (Niveau-Effekt)** ausgewiesen, nicht als Wachstumsrate. Die harte 250-km-Schwelle ist durch eine stetige Cosinus-Rampe über 200–300 km ersetzt; Nachweise in `tests/simulation.test.mjs`.

## 2. Monte-Carlo-Unsicherheitsanalyse (M1)

`scripts/run_uncertainty.py` (Python-Standardbibliothek) liest `config/model_runs.json` und `data/cost_model.json`, zieht **N = 10.000** Samples mit festem Seed `20261225` (Latin Hypercube + Gauß-Copula) und schreibt `data/uncertainty_summary.json`.

**Verteilungen und Korrelationen (Auszug):** CAPEX/km Dreieck (18; 22,5; 35) Mio. €; Verlagerungsquote Beta(14,8; 6,4) auf 20–85 %; CO₂-Preis Dreieck (150; 300; 400) €/t; Diskontsatz Uniform 1,8–3,0 %; Trassenpreis Dreieck (20; 26; 35) ct/km; OPEX-Satz Dreieck (1,6; 2,2; 3,0) %; Multi-Utility-Faktoren HGÜ (0,5–1,5), PV (0,8–1,2), Dark Fiber (0,625–1,75).

**Deterministischer Reproduktions-Check (bestanden):** Basis-CAPEX 3.675,0 Mio. €, OPEX 241,5 Mio. €/a (inkl. Strom 160,7), TCO diskontiert 13.758,3 Mio. €, NKI **−8.782,7 Mio. €** (BCR 0,297); ohne externe Kosten −10.107,4 Mio. € (BCR 0,191). All-on (PV + HGÜ + Fiber): Brutto-CAPEX 3.890,0, Netto 3.590,0 Mio. €, TCO 14.181,7 Mio. €, NKI **−9.170,3 Mio. €** (BCR 0,288). All-on + 25 % Risiko-Puffer: Brutto 4.808,75, Netto 4.508,75 Mio. €, OPEX 266,46 Mio. €/a, TCO 23.042,7 Mio. €, NKI **−10.827,0 Mio. €** (BCR 0,255). Basis + Risiko-Puffer: CAPEX 4.593,75 Mio. €, NKI −10.439,3 Mio. € (BCR 0,262). Ehrlicher Modus: Rebound 10 % und Stufe-9-Abzug 13,36 % bleiben kapazitätsbedingt bei −8.782,7 Mio. €; Bauzeit 3,5 J. −8.426,4 Mio. € (BCR 0,294; ohne externe Kosten −9.682,1 Mio. € / 0,189); Ramp-up −8.296,9 Mio. €. Diskontierter TCO (1,8 %): TSB 13.758,3 vs. Bahn 14.799,8 Mio. € = +1.041,4 Mio. €; symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = +2.537,0 Mio. € (Personenverkehr nicht enthalten).

### Ergebnisse (NKI-Barwert 60 Jahre, Mio. €; P10 / P50 / P90)

| Szenario | P10 | P50 | P90 | P(NKI > 0) | Amortisation P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Basis (ohne Multi-Utility, ohne Puffer) | −16.541,4 | −11.381,5 | −8.190,7 | 0,0 % | > 60 J. | 24.849,6 |
| nur PV-Erträge | −16.915,2 | −11.744,0 | −8.541,7 | 0,0 % | > 60 J. | 25.399,7 |
| nur HGÜ-Kofinanzierung | −16.541,4 | −11.381,5 | −8.190,7 | 0,0 % | > 60 J. | 24.849,6 |
| nur Dark-Fiber-Pacht | −16.550,6 | −11.390,0 | −8.198,8 | 0,0 % | > 60 J. | 24.863,2 |
| alle drei Multi-Utility-Optionen | −16.923,6 | −11.752,1 | −8.550,2 | 0,0 % | > 60 J. | 25.413,5 |
| Basis + 25 % Risiko-Puffer | −20.167,2 | −13.697,2 | −9.757,3 | 0,0 % | > 60 J. | 28.427,0 |
| **alle drei Optionen + 25 % Risiko-Puffer** | **−20.538,5** | **−14.060,5** | **−10.118,3** | **0,0 %** | **> 60 J.** | **28.987,6** |

*Hinweis:* Der deterministische Punkteingang (70 % Verlagerung, 22,5 Mio. €/km, 300 €/t, 1,8 %) liegt am oberen Rand der Verteilung; die P50-Werte sind bewusst pessimistischer und kein Erwartungswert.

### Break-even-Schwellen (übrige Parameter auf Baseline)

| Schwellenwert | Basis | alle drei Optionen | alle drei + 25 % Puffer |
|---|---:|---:|---:|
| max. CAPEX/km für NKI = 0 | n/a (nicht erreichbar) | n/a | n/a |
| min. Verlagerungsquote für NKI = 0 | n/a (Kapazitätsdeckel) | n/a | n/a |
| min. CO₂-Preis für NKI = 0 | n/a | n/a | n/a |
| max. Diskontsatz für NKI = 0 | n/a | n/a | n/a |
| min. Trassenpreis für Amortisation ≤ 60 J. | 100,12 ct/km | 92,64 ct/km | 104,38 ct/km |

**Treiber (Spearman-Rangkorrelation mit NKI, Basis):** CAPEX/km −0,962; OPEX-Satz −0,462; HGÜ-Faktor −0,252; CO₂-Preis +0,115; externe Kosten +0,080; übrige < 0,07. Im Puffer-Szenario dominieren CAPEX/km und OPEX.

**Monte-Carlo-Einordnung (M1, N = 10.000, Seed 20261225):** Basis p10/p50/p90 **−16.541,4 / −11.381,5 / −8.190,7 Mio. €**; P(NKI > 0) = **0,0 %**; CAPEX-Median 36,17 Mio. €/km; Verteilung in **100 %** gesperrt. `honest_all_on` P50 **−11.160,7 Mio. €** (BCR 0,200; ohne externe Kosten −12.223,5 Mio. € / 0,123), P(NKI > 0) = 0,0 %, Verteilung in 100 % gesperrt. Die Tragfähigkeit hängt an Förderung/De-Risking, Sektorkopplung, Bündelung und Pilotstart (Baulos 0).

### 2.1 W3: Ehrliche MC-Szenarien, FNPV/DSCR und symmetrisch diskontierter TCO

`scripts/run_uncertainty.py` führt die ehrlichen Szenarien `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer` und `honest_all_on_rampup`: Stufe-9-Abzug 13,36 %, 4 diskrete Baujahre (S-Kurve `[0,20, 0,35, 0,30, 0,15]`), optionaler 3-Jahres-Ramp-up sowie derselbe Cashflow-Wasserfall wie `js/economics.js` (4 % real, Flotte, Re-CAPEX Jahre 20/30/40, 30 % Steuer, 0,15 % Rückbau-Rücklage, 40 % Fremdkapital, 10 % Zuschuss). Jedes Szenario weist FNPV bei 4 %, Min-DSCR, Funding Gap und `P(DSCR >= 1,2)` aus; der MC-TCO nutzt denselben je Pfad gezogenen Diskontsatz.

| Ehrliches MC-Szenario (N = 10.000) | NKI P10 / P50 / P90 (Mio. €) | P(NKI > 0) | FNPV @ 4 % P50 (Mio. €) | P(DSCR ≥ 1,2) | TCO-Vorteil diskontiert P50 (Mio. €) |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −15.700,6 / −10.800,2 / −7.769,1 | 0,0 % | −10.280,0 | 0,0 % | −1.409,0 |
| `honest_all_on` | −16.047,1 / −11.160,7 / −8.108,1 | 0,0 % | −9.791,1 | 0,0 % | −1.793,3 |
| `honest_all_on_risk_buffer` | −19.497,3 / −13.353,0 / −9.594,4 | 0,0 % | −11.852,2 | 0,0 % | −4.204,0 |
| `honest_all_on_rampup` | −19.212,2 / −13.151,8 / −9.452,3 | 0,0 % | −11.921,1 | 0,0 % | −3.919,5 |

Deterministischer Referenzpunkt: P1 Basis ehrlich (Bauzeit + 13,36 %) ENPV −8.426,4 Mio. € (BCR 0,294); All-on ehrlich ENPV −9.170,3 Mio. € (BCR 0,288), FNPV(C) @ 4 % −7.143,9 Mio. €, Min-DSCR −1,574 (`breach`, gesperrt), Funding Gap 100,0 % (7.143,9 Mio. €). `P(DSCR >= 1,2)` ist in allen ehrlichen Szenarien 0,0 %.

**W5-Bankability-Nachtrag:** Break-even für `Min-DSCR >= 1,20`: P1 All-on Zuschuss 100 % (Rand, schuldenfrei), HGÜ-Pacht 249,6515 Mio. €/a, Take-or-Pay nicht erreichbar (null); P1 Basis Zuschuss 100 %, Pacht 286,3253 Mio. €/a, Take-or-Pay null; Baulos 0 Zuschuss 100 %, Pacht 198,5426 Mio. €/a, Take-or-Pay null. Die W5-MC-Szenarien ergeben `P(DSCR >= 1,2) = 0,0 %` (`w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor`) und 100 % gesperrte Verteilung. Details in docs/05 Abschnitt 5.2a und `data/uncertainty_summary.json#w5_sensitivity`.

## 3. M2-Umsetzung: PTDF-DC-Netz, N-1, EENS/VoLL und Kopplungsrente

### 3.1 PTDF-Kern in `js/power_core.mjs` (UMD-Schicht `js/power_simulation.js`)

- **Knoten/Injektionen:** 23 Netzzonen; Netto-Injektion `P_inj,i` aus Wind/PV, konventioneller Erzeugung/Last, aktivem HGÜ-Transfer-saldo und TSB-Sektorkopplung (Traktion, Kräne, MCS-Lader minus Fahrweg-PV und Batterien). Bezugsknoten (Slack) wird reduziert.
- **AC-Netz:** Suszeptanzen `b_e = 1/x_e`; reduzierte Laplace-Matrix `B_red`; Invertierung per Gauß-Jordan/LU, gecacht; `PTDF ∈ R^{E×(N−1)}`, `f_AC = PTDF · P_inj,red`.
- **HGÜ:** Baseline-HGÜ (SuedLink 4 GW, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE) und TSB-gekoppelte 525-kV-Adern wirken als **steuerbare Injektions-/Transfer-Paare** an Konverterknoten, begrenzt durch `converter_gw`/`hvdc_capacity_gw`; thermische Überlast drosselt den Transfer iterativ → Curtailment/Redispatch.
- **Einheiten/Vorzeichen:** intern MW (passend zu Energy-Charts `public_power`), UI-KPIs in GW; `cbet`/`cbpf`: Import positiv, Export negativ.

### 3.2 N-1, LODF, EENS/VoLL

- **LODF:** Post-Contingency-Flüsse bei Ausfall einer AC-Kante `k` über LODF oder Neu-Lösen von `B_red^{(-k)}`; Inseln/Stichleitungen liefern ein sauberes Insel-/EENS-Flag statt `NaN`.
- **Contingency-Screening:** `max_e |f_e^{(c)}|/F_e^max` je Ausfall; > 100 % → Redispatch-Bedarf (MW).
- **EENS:** `EENS = Σ_{s,c} w_s · p_c · ΔP_unserved(s,c) · Δt`; Monetarisierung über VoLL (explizite Modellannahme mit Sensitivitätsband) plus vermiedene Redispatch-Kosten. Orientierung an TYNDP 2024: DC-Lastfluss, PTDF, N-1, EENS/VoLL, Monte-Carlo-Klima-/Ausfallsätze (`src_25`).

### 3.3 Snapshot-Schema `cbet`/`cbpf` und Fallback

`power_snapshot` trennt `generated_at`, `source`, `api_version`, `status`, `units` (`generation: MW`, `exchange_cbet: GW`, `physical_flow_cbpf: GW`), `sign_convention` (`import_positive_export_negative`), `countries` (`wind_mw`, `solar_mw`, `cbet_net_gw`, `cbpf_net_gw`, `neighbors_cbpf_gw`) und `fallback_reason`. Bei HTTP 503, Timeout, Schemaabweichung oder vertauschten Einheiten: `status: "fallback"`, `fallback_reason` gesetzt, **kein Live-Badge**; thermische Grenzwerte kalibrieren primär auf `cbpf`, `cbet` dient als Handelsreferenz (Quellen `src_20`, `src_25`).

### 3.4 Vier Kontrafaktuale und Kopplungsrente

| Lauf | Verkehr | Stromnetz | Zweck |
|---|---|---|---|
| Baseline `W_0` | Bestand/Referenz | Bestand/NEP-Baseline | kontrafaktischer Vergleichspunkt |
| `W_TSB` | Ausbaustufe aktiv | ohne neue TSB-HGÜ-Adern | isolierter Verkehrs-/Sektoreffekt |
| `W_HVDC` | ohne TSB-Verlagerung | mit HGÜ-Korridor | isolierter Netz-/Redispatch-/EENS-Effekt |
| `W_joint` | Ausbaustufe aktiv | gekoppelte 525-kV-HGÜ + PV | gemeinsamer Systemlauf |

`ΔW_TSB = W_TSB − W_0`, `ΔW_HVDC = W_HVDC − W_0`, `ΔW_joint = W_joint − W_0` und **`ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`**. `ΔW_syn > 0`: echte Synergie (geteilte Trasse, geringere Fixkosten, vermiedene Doppel-Eingriffe); `ΔW_syn < 0`: Kannibalisierung/Engpassverstärkung. Horizont, Diskontsatz (1,8 % vs. 3,0 %) und Seed sind in allen vier Läufen identisch.

#### 3.4.1 Eindeutiges Kosten-Ledger und Anti-Double-Counting

Jeder der vier Läufe wird als vorzeichenbehaftetes Barwert-Ledger (`cost_ledger`, Mio. €) geführt; die Summe der PV-Zeilen `transport_benefit`, `transport_opex`, `tsb_capex`, `grid_redispatch_cost`, `grid_eens_cost`, `pv_energy_value` und `shared_corridor_cost_synergy` entspricht exakt dem Wohlfahrtsbarwert `W` (Toleranz `< 1e-3` Mio. €). Die Kopplungsrente wird getrennt ausgewiesen als `ΔW_syn = ΔW_Kostensynergie + ΔW_physische_Netzinteraktion + ΔW_Transport_CAPEX_Residuum`; das Residuum muss null sein. Kostensynergie aus geteilter Trasse/Korridor (`shared_corridor_cost_synergy`) entsteht nur im `joint`-Lauf, während physische Netzinteraktion ausschließlich aus den Interaktionen von Redispatch-/EENS-Kosten und PV-Energiewert zwischen Verkehrs-/Sektorkopplung und Netz entsteht (im Referenzlauf ohne Verkehrs-/Sektoreffekt kann die Rente daher vollständig Kostensynergie sein).

Disjunkte Rechnungsbasen verhindern Double-Counting: Redispatch wird nur auf `edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw` bepreist; Insel-/Bilanzabweichungen (`island_imbalance_mw`) werden nicht zusätzlich als Redispatch bepreist, während EENS ausschließlich aus unserved Energie (`eens_volume_mwh`) folgt. Der PV-Energiewert ist eine eigene Zeile (`capacity_mwp × Volllaststunden × €/kWh`) und wird nicht dem Verkehrsnutzen zugeschlagen; Verkehrsnutzen (CO₂ + externe Kosten), OPEX und CAPEX werden getrennt geführt. Ein deterministischer Guard (`double_counting_guard`) prüft alle Ledger- und Zerlegungsidentitäten sowie die Basisregeln; die Fault-Injection-Tests (`options.ledgerFaultInjection`: `island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) weisen nach, dass verletzte Regeln erkannt werden.

### 3.5 Modul-Schnittstelle und Fixture-Suite (`node --test`)

Reine Funktion `computePowerSimulation({ grid, costModel, trafficState, snapshot, preset, contingencies, options, regime, n1Mode })` ohne DOM-Zugriff; deterministisch, Locale-entkoppelt (Rohwerte identisch unter `de-DE`/`en-US`/`cs-CZ`/`pl-PL`). Fixtures:
1. **Mini-Raute (4 Knoten, parallele Kante `AC_12A/B`):** KCL `|Δ| < 1e-6` GW; PTDF-Linearität `f(2P)=2f(P)` und Superposition; LODF vs. Neu-Lösen `max|Δf| < 1e-4` GW; `isFinite()` für Flüsse und EENS.
2. **Vollnetz (23 Zonen):** Presets `wind_north`, `solar_south`, `dunkelflaute`, `fallback`; N-1 auf `hvdc_suedlink` + Konverterausfall.
3. **Snapshot-/Fallback-Vertrag:** 503/Timeout/fehlende Felder/vertauschte Einheiten → `status: "fallback"`, `show_live_badge: false`, `reference_flow_type: "cbpf"`, lauffähige Simulation.
4. **Konverter-Sättigung:** Zufluss > `converter_gw`/`hvdc_capacity_gw` → Drosselung, Curtailment > 0, Energiebilanz exakt.
5. **Kontrafaktuale:** Kopplungsrenten-Identität `< 1e-3` Mio. €; Monotonie bei Diskontsatz 1,8 % → 3,0 %.
6. **Kosten-Ledger & Fault-Injection:** Ledger-Identitäten `< 1e-3` Mio. €, `double_counting_guard.ok === true`, Kopplungsrenten-Zerlegung exakt; Fault-Injection (`island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) muss den Guard auslösen.

CI-Reproduktion: `COUPLING_DISCOUNT_RATE=0.018|0.030 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-*.json node --test tests/power_simulation.test.mjs`; `artifacts/` wird nicht versioniert, die Audit-JSONs werden als Workflow-Artefakt `coupling-rent-audits` hochgeladen.

Single Source of Truth (Welle 3): `js/power_simulation.js` wird deterministisch aus `js/power_core.mjs` erzeugt (`node scripts/build_power_umd.mjs`); der CI-Schritt `node scripts/build_power_umd.mjs --check` bricht bei Drift ab. `map.html` lädt den Adapter weiterhin synchron als klassisches `<script>`, ohne Bundler oder Build-Schritt für die Site.

### 3.6 MAUP-, Snapshot- und Modellgrenzen (Externe-Review-Abgrenzung)

- **MAUP (Modifiable Areal Unit Problem):** Das DC-/PTDF-/LODF-Modell aggregiert das europäische Netz auf **23 Netzzonen** (`data/power_grid.json`). Absolute Kantenflüsse, Engpass-Ränge und Allokationen sind von dieser zonalen Aggregation und dem Knoten-Clustering abhängig und nicht auf ein voll aufgelöstes Höchstspannungsnetz übertragbar. **Robust** bleiben Identitäten (KCL, Ledger-Summe, Kopplungsrenten-Identität `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, Pool-/Topf-Konservierung) sowie **relative Regimedifferenzen** zwischen den vier Kontrafaktualen, sofern alle Läufe dieselbe Aggregation verwenden. Zonale Grenzen sind Modellannahmen; eine Sub-Zonen-/Knoten-Sensitivität ist offener Forschungsbedarf.
- **Snapshot- vs. Jahressemantik:** `power_snapshot` (Energy-Charts `public_power`/`cbet`, `src_20`) ist ein **einzelner zeitpunktbezogener Lastfluss-Snapshot** (letzter gültiger Zeitpunkt je Land), keine 8760-h-Zeitreihe. Die Live-PV-Leistung nutzt den Snapshot-Solarwert; EENS wird explizit mit `eens_hours` (Default 8760 h) und Redispatch-Kosten mit `redispatchHoursPerYear` (Default 1200 h) hochgerechnet. Chronologie, Rampen, Speicherdispatch, Wetterjahre und Inner-Day-Märkte werden nicht abgebildet; die Jahreshochechnung ist eine skalierte Kennzahl, keine zeitaufgelöste Simulation.
- **`cbet`/`cbpf`-Fallback-Vertrag:** `cbpf` (physikalischer Grenzfluss) ist die primäre Referenz für thermische Grenzwerte, `cbet` (Handelsfluss) dient als Marktreferenz. Bei HTTP 503, Timeout, Schemaabweichung, fehlenden Feldern oder vertauschten Einheiten gilt strikt: `status = "fallback"`, `fallback_reason` gesetzt, `show_live_badge = false`, `reference_flow_type = "cbpf"`, lauffähige Simulation auf Fallback-Werten. Fallback-Werte sind `[Modellannahme]` und **keine Beobachtung**.
- **Non-Claims des Netzmodells:** Das Modell ist eine verlustfreie **DC-/PTDF-/LODF-Planungsrechnung**, kein AC-Lastfluss und kein OPF. Ausdrücklich **nicht** abgebildet: Blindleistung, Spannungs- und Blindleistungsgrenzen, Kurzschlussleistung, Schutzsysteme, Transienten-/Winkelstabilität, sub-sekündliche Frequenz- und Regelleistungsdynamik, Netzentgelt-/Marktgleichgewichte, Redispatch-Optimierung oder ein vollständiges TSO-Netz. EENS und VoLL sind explizite Planungsannahmen mit Sensitivitätsband; `cost_ledger`-Absolutwerte hängen von diesen Annahmen ab, während die geprüften Identitäten und Zerlegungen davon unabhängig exakt gelten.
- **Reproduktion & Provenance:** Die exakten Kommandos, Laufzeitumgebungen, erwarteten Kennzahlen und die Trennung von Quellen und Annahmen stehen in `REPRODUCIBILITY.md`; `scripts/check_provenance.py` prüft Quellen, Annahmenmarker, Baulos-0-`pilot_only`-Trennung und Geometrien automatisiert im CI.

## 4. Falsifizierbarkeit und Limitationen

- **Monte-Carlo-Pfade sind keine frequentistische Prognose:** Wahrscheinlichkeiten sind bedingte Szenario-Gewichte unter Annahmen; Verteilungsformen und Korrelationen sind setzbar und in `config/model_runs.json` offengelegt.
- **Bauzeit-, Rebound- und Genehmigungsrisiko:** Der ehrliche Modus des Rechners weist Rebound (10 %), Stufe-9-Abzüge (13,36 %) und 3,5 Jahre Bauzeit separat und kombiniert aus (kombiniert −8.426,4 Mio. €); dynamische Nachfinanzierung und Genehmigungsverzögerungen bleiben offener Prüfbedarf, 25 % Risiko-Puffer ist kein Nachweis.
- **Schienen-Kannibalisierung:** Die Bahnreferenz bleibt fix; Verdrängungseffekte, Kapazitätswechselwirkungen und Umstiegsverluste sind nicht endogenisiert.
- **Rebound:** Die DfT-Evidenz (Kapazitätselastizität ~0,2; 10 % Kapazität → 1–4 % induzierter Verkehr; `src_26`) stützt das Band 5–25 %, ersetzt aber kein Verhaltensmodell.
- **Planungsmodell statt Netzbetreiber-Lastfluss:** Die M2-PTDF-/LODF-Rechnung nutzt gerundete Kapazitäten und synthetische Reaktanzen (`[Modellannahme]`); sie ersetzt keine operative Lastfluss- oder Netzsicherheitsrechnung der Übertragungsnetzbetreiber.
- **Datenqualität:** Energy-Charts kann 503 liefern; cbet/cbpf können abweichen; Monopol-/Schnittstellenrisiken und Governance-Fragen sind qualitativ in Dokument 03 behandelt.

## 5. Quellen der Methodik (Ergänzung)

- `src_23`: CINEA Guide on economic appraisal for CEF-T transport projects (inkrementelle Analyse, Kontrafaktual, ENPV/ERR)
- `src_24`: EC CBA Guide / Economic Appraisal Vademecum 2021–2027 (3 % ökonomischer, 4 % finanzieller Referenzsatz)
- `src_25`: ENTSO-E TYNDP 2024 CBA Implementation Guidelines & Scenarios Methodology (PTDF, N-1, EENS/VoLL, Monte-Carlo)
- `src_26`: DfT (2018), Latest Evidence on Induced Travel Demand (Kapazitätselastizität ~0,2)

Reproduktion: `python3 scripts/run_uncertainty.py` → `data/uncertainty_summary.json` (Seed 20261225, N = 10.000, deterministisch identisch bei Wiederholung).


## 6. Stand der Forschung, wissenschaftliche Abgrenzung & europäische TEN-V-Perspektive

**Stand der Forschung & wissenschaftliche Abgrenzung:** Das Vorhaben liegt an der Schnittstelle von automatisierten Güter-Systeminfrastrukturen, klassischen Schienen-Großprojekten, standardisierten volkswirtschaftlichen Nutzen-Kosten-Analysen und Open-Source-Energiesystemmodellierung. Die Matrix verortet den eigenen Ansatz gegenüber vier Referenzklassen `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_04`, `src_08`.

| Bewertungsdimension | TSB Europa-Backbone | Cargo Sous Terrain (CST) | NBS Dresden–Prag | BVWP 2030 / UBA MK 4.0 | PyPSA-Eur |
|---|---|---|---|---|---|
| Systemtyp & Fokus | Aufgeständerter automatisierter Güter- und HGÜ-Korridor entlang Autobahnen inkl. Baulos 0 | Vollautomatisiertes unterirdisches Tunnelsystem für palettierte/kleinteilige Güter | Konventionelle Schienen-Neubaustrecke inkl. Erzgebirgsbasistunnel | Normatives NKA-Rahmenwerk für Bundesverkehrswege (NKI, NKV/BCR) | Sektorübergreifendes Optimierungsmodell für das europäische Energiesystem|
| Trassierung & Fläche | Aufgeständert, Bündelung an A3/A6/TEN-V, Vor-Kopf-Bau, geringe Versiegelung | Vollständig unterirdisch, hoher Tunnelanteil, oberirdisch nur Hubs | Langer Basistunnel, Eingriffe an Portalen, lange Planungs-/Bauzeiten | Keine eigene Trasse; bewertet Eingriffe, Bauzeit und Flächenverbrauch | Knoten-Kanten-Netzmodell auf ENTSO-E/OSM-Basis|
| Güter- vs. Personen-Nutzen | Reiner Güterverkehr (Container/BDF), kein Personenverkehr | Reiner Güterverkehr (Paletten/Behälter, keine 40-ft-Seecontainer) | Mischverkehr: Personen- und Güterverkehr (zentrale TCO-Grenze) | Bewertet Personen- und Güterverkehr über gemeinsame Module | Kein physisches Verkehrs- oder Logistik-Routing|
| Sektorkopplung & Energie | Explizit integriert: HGÜ, Fahrweg-PV, cost_ledger mit Kostensynergie vs. Netzinteraktion | Sekundär (lokale Energie/Abwärme), kein überregionales HGÜ-Backbone | Keine gekoppelte HGÜ-Funktion; reguläre Bahnstromversorgung | Klimakosten (CO₂), aber keine gekoppelte Netzengpassbewertung | Kernkompetenz: Sektorkopplung über 8760 h (Strom, Wärme, H₂, Speicher)|
| Ökonomische Methodik | NKI/BCR getrennt, 1,8 %/3,0 %, MC N=10.000, Bauzeit-/Rebound-Abzüge, diskontierter TCO | Privatwirtschaftlicher Business Case (CAPEX/OPEX, Tarif), keine offene NKA | Standardisierte BVWP-NKA (NKV > 1,0), hohe Bauzeit-/Tunnelkostensensitivität | Goldstandard deutscher Infrastruktur-NKA (Diskontsatz 1,7 %, externe Kosten) | Systemkostenminimierung (CAPEX+OPEX, Schattenpreise), keine Verkehrs-NKA|
| Finanzierung & Governance | SCE: Zwei-Stufen-Pool, Tranchen T0/T1/T2, ausführbare Anti-Übernahme-Guards | Privatwirtschaftliche AG (UGüTG), klassische Kapitalbeteiligung | Haushalts-/EU-CEF-Finanzierung durch Bund/DB/Tschechien | Keine Finanzierungs- oder Eigentumsarchitektur | Keine Finanzierungs-, Tranchen- oder Governance-Schicht|
| Modellklasse & Reproduzierbarkeit | 100 % Open Source, node:test, Fault-Injection, REPRODUCIBILITY.md, 7 Sprachen | Proprietäre Gutachten/Machbarkeitsstudien, kein offener Code | Öffentliche Bewertungen, aber nicht als ausführbares Repo reproduzierbar | Öffentliche Methodenhandbücher, proprietäre Verkehrsmodelle | Open-Science-Goldstandard: offener Python-Code, offene Daten|
| Zentrale Limitation | Exogene Verlagerungsvorgaben (kein Nachfragemodell); DC-PTDF-Snapshot statt 8760 h; TSB-Cargo-Parameter teils unvalidiert | Hohe Tunnel-CAPEX, lange Vorlaufzeit, keine Intermodal-Container | Sehr lange Bauzeit, Kostenrisiken (Optimism Bias), keine Energienetz-Synergie | Bildet Sektorkopplung und genossenschaftliche Risikoallokation nicht ab | Keine Güterverkehrs-Backpressure-, Terminal- oder Planungsrechtmodellierung|

**Wissenschaftliche Forschungslücke & Positionierung:****Flyvbjerg-Realismus & partielle Screening-Rechnung (keine vollständige BVWP-CBA):** Das Papier orientiert sich an BVWP-/UBA-Rahmenwerken, bleibt aber eine partielle Screening-Rechnung (NKI/BCR-Trennung, Bauzeit, Rebound, Unsicherheit) und weist offen aus, dass der isolierte Güterkorridor im Monte-Carlo-Median negativ kippt (Flyvbjerg Optimism Bias; Standard-NKA `src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`).**Aufgeständerter Korridor & Pilot-Nukleus Baulos 0 vs. Tunnel-CAPEX:** Gegenüber Cargo Sous Terrain vermeidet die Bündelung entlang bestehender Autobahnen extremen Tunnel-CAPEX und ermöglicht Container-Kompatibilität sowie einen startfähigen Pilot-Nukleus ohne vorherigen Vollausbau.**cost_ledger-Accounting-Identität vs. 8760-h-Unit-Commitment:** Gegenüber PyPSA-Eur erhebt der DC-PTDF-/PTDF-Kern keinen Anspruch auf chronologische 8760-h-Optimierung; sein Beitrag ist die exakte, doppelzählungsfreie Accounting-Identität, die Kostensynergie und physische Netzinteraktion trennt `src_pypsa_eur_hoersch_2018`.**Ostrom-Governance als ausführbarer Code:** Während die Literatur zu polyzentrischer Governance Beteiligung überwiegend qualitativ beschreibt, übersetzt das Modell Tranchen-Staffel, Transfer-Reset, Art. 59 SCE-VO und 10-%-Core-Cap in deterministisch testbare, gegen Fault-Injection gehärtete Invarianten `src_ostrom_1990_commons`.

**Einordnung in die europäische TEN-V-Infrastrukturlandschaft (Stand 2026):** Ein europäisches Güter- und HGÜ-Backbone darf nicht gegen bereits im Bau befindliche Großprojekte geplant werden, sondern muss sich strikt **komplementär** in die revidierte TEN-V-Architektur (Verordnung (EU) 2024/1679) einfügen. Die Bestandsaufnahme trennt zwischen Korridoren, an die lediglich angedockt wird, und strukturellen Engpässen, in denen ein aufgeständertes, spurweitenunabhängiges TSB+HGÜ-System einen echten Systemvorteil liefert `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

| Großprojekt / Korridor | Projektstand (Ende 2026) | Strategische Einordnung für TSB Europa-Backbone |
|---|---|---|
| Canal Seine-Nord Europe (Frankreich) | Im aktiven Bau (Schleusen Montmacq/Oisy-le-Verger, Somme-Kanalbrücke vergeben); Inbetriebnahme 2033–2034 | Kein Parallelbau, sondern Schnittstelle: Westeuropa stärkt die Wasserstraßen-Anbindung Paris–Nordseehäfen; TSB ergänzt im mitteleuropäischen Binnenland als schnelle, trockenheitsresistente Querverbindung.|
| Rail Baltica (Baltikum–Polen) | Über 40 % (~270 km) der Phase-1-Hauptstrecke im Bau/baureif; realistisches Betriebsziel im Sept. 2026 in den EU-Haushaltsrahmen 2028–2034 verschoben (formale EU-Frist 2030) | Andock-Knoten & Kosten-Referenz: Belegt Zeit- und Kostenrisiken klassischer Neubaustrecken (Optimism Bias nach Flyvbjerg). TSB baut nicht parallel, sondern dockt über polnische Knoten (z. B. Warschau/Krakau) an das Normalspurnetz an.|
| Lissabon–Madrid & italienischer Stiefel | Fokus auf nationale Hochgeschwindigkeits-, Mischverkehrs- und Spurweiten-Lückenschlüsse | Geringer Zusatznutzen für Kernstufen: Für die bayerisch-mitteleuropäische Engpassachse nachrangig; in Italien bleibt primär die Alpenquerung zu den Nordadria-Häfen (Triest/Koper) relevant.|
| Rhein–Donau & Ostsee–Schwarzes Meer–Ägäis (Rumänien, Moldau, Ukraine/Odessa) | Seit TEN-V-Revision offiziell über Lwiw–Odessa und Bukarest–Chișinău–Odessa angebunden; Moldau 98 % Breitspur (1520 mm) und nicht elektrifiziert; JASPERS schätzt 1435-mm-Backbone für Ukraine/Moldau auf 11,5–15 Mrd. €; Machbarkeit Ungheni–Chișinău erst Anfang 2028 | Größter strategischer Langfrist-Hebel (Perspektive 2035+): Schließt die Strukturbrüche, an denen konventionelle Bahn und Binnenschifffahrt über Jahrzehnte scheitern (Spurweitenwechsel 1435/1520 mm + Donau-Niedrigwasser).|

**Komplementaritäts-Regel: Lücken schließen statt Parallelbau:** **(1) Kurzfristiger Nukleus (Baulos 0 Bayern):** sofortige Entlastung lokaler Engpässe (Feucht/A6, bayernhafen Nürnberg/GVZ) und wetterunabhängige Überbrückung des niedrigwasser- und schleusenanfälligen Donau-Oberstroms bis Regensburg. **(2) Mitteleuropäisches Kreuz (Stufen 1–5):** Bündelung entlang überlasteter TEN-V-Autobahnen Richtung Prag, Wien und Budapest mit Andockung an bestehende Schienen- und Wasserstraßen-Hubs – ohne redundanten Parallelbau zu Canal Seine-Nord Europe oder Rail Baltica. **(3) Langfristige Südost- und Schwarzmeer-Option (Perspektive 2035+):** Die Donau beschreibt Richtung Schwarzes Meer einen langen Umweg über das Eiserne Tor, leidet unter klimabedingtem Niedrigwasser und endet im ökologisch sensiblen Donaudelta. Ein späterer Südost-Ast über Regensburg → Wien/Budapest → Rumänien (Constanța) bzw. als direkte Donau-Abkürzung über Moldau nach Odessa bietet drei strukturelle Vorteile: **Spurweitenunabhängigkeit** (kein milliardenschwerer Umspurungs-Engpass 1435/1520 mm, da TSB kein konventionelles Rad-Schiene-System nutzt), **Wetter- und Klimaresilienz** (ganzjährig planbarer Containerdurchsatz unabhängig von Pegelständen und Schleusen) und **synchronisierte Energie-Sektorkopplung** (mitgeführte HGÜ stärkt die seit 2022 bestehende Synchronisierung des ukrainisch-moldauischen Stromnetzes mit ENTSO-E) `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`.

**Methodische Abgrenzung zum Business Case:** Die Südost-/Schwarzmeer-Anbindung (Rumänien, Moldau, Odessa) ist **bewusst nicht Bestandteil des kurzfristigen Business Case von Baulos 0** und geht nicht in die deterministischen NKI-/BCR- oder Monte-Carlo-Kennzahlen des Pilot-Nukleus ein. Sie dient ausschließlich als dokumentierte **strategische Ausbauoption** im Rahmen der europäischen TEN-V- und Wiederaufbau-Perspektive, für die Baulos 0 den technisch und genossenschaftlich erprobten Baukasten liefert.

### Quellen der Standardliteratur und Projektstände

`src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`, `src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`. Reproduktion: `python3 scripts/run_uncertainty.py` und `node --test tests/simulation.test.mjs`.


## 7. Strategische Pfadanalyse, Pareto-Front und methodische Grenzen (v1.4.0)

Zur systematischen Untersuchung adaptiver Ausbaustrategien („Baulos für Baulos“) wurde das vollständige diskrete Entscheidungsraster über fünf Runden ($4 \times 4 \times 4 \times 3 \times 3 = 576$ Pfade) deterministisch auf dem kanonischen Rechenkern (`js/economics.js`) evaluiert (`scripts/solve_game.mjs`, `data/game_runs.json`, `data/game_pareto.json`, Schema 1.4.0, Provenance mit UMD-SHA-256 und Commit). Bei gleichen Primärwerten gilt ein deterministischer Tie-Breaker: NKI (Toleranz $10^{-6}$) → Pareto-Optimalität → Min-DSCR (N/A zuletzt) → geringerer Förderbedarf → weniger Risiko-Flags → lexikografischer Pfad. Dadurch werden scheinbare Gleichstände nicht mehr zufällig lexikografisch aufgelöst; `top_nki[0]` und `best_h2_free` sind identisch der Pareto-Punkt `C,C,C,B,C` (NKI −4.213,9 Mio. €, BCR 0,468, Min-DSCR +0,243, Förderbedarf 92,38 %).

### 7.1 Klassifikation: High-Confidence Core Levers vs. Contingency Levers

Als strenges No-Regret-Kriterium gilt ein Anteil von $\ge 95\,\%$ im obersten NKI-Dezil (`is_no_regret`). **Keine Einzeloption erreicht aktuell diese 95-%-Schwelle.** Das Projekt besitzt damit keine bedingungslos dominante Einheitslösung. Zur operativen Priorisierung wird die Dominanz zweistufig differenziert:

- **High-Confidence Core Levers ($\ge 70\,\%$ Top-Dezil-Anteil):** Runde 1 = `C` (79,3 %) und Runde 2 = `C` (74,1 %). Beide Entscheidungen liefern gemeinsam **+4.568,8 Mio. € NKI** gegenüber der v1.3.1-Baseline und bilden den robusten Kern für Baulos 0.
- **Context-Dependent / Contingency Levers (Runden 3–5):** Die Top-10-%-Anteile liegen zwischen 31,0 % und 44,8 %. In diesen Runden sind die NKI-Beiträge der besten Optionen identisch (Runde 3: `A`/`C`/`D` jeweils +480,4 Mio. €; Runde 4: `A`/`B` jeweils +63,1 Mio. €; Runde 5: `A`/`C` jeweils +66,1 Mio. €). Die Wahl steuert daher primär Finanzierungs- und Risikostruktur (Min-DSCR, Förderlücke, Netzkopplung) und bleibt politisch anpassbarer Handlungsspielraum.

### 7.2 Pareto-Dimensionen, Skalen-Trade-off und N/A-Semantik

Die 6 nicht-dominierten Pfade (Abb. 12) spannen einen fünfdimensionalen Zielraum auf: **NKI, BCR, Min-DSCR, öffentlicher Förderbedarf und diskontierte TCO-Differenz**. Zwei strukturelle Effekte sind bei der Interpretation zu beachten:

- **NKI-BCR-Skaleneffekt:** Da bei negativem NKI ($\text{NKI} = B - C < 0$) ein höheres Nutzen-Kosten-Verhältnis ($\text{BCR} = B/C$) bei größerem Investitionsvolumen dennoch zu einem höheren absoluten Verlust führt, entsteht ein Zielkonflikt zwischen absolutem NKI-Optimum (`C,C,C,B,C`: −4.213,9 Mio. €, BCR 0,468) und relativem BCR-Optimum (`D,C,B,A,C`: −6.132,5 Mio. €, BCR 0,533, inkl. H2-Forschungsrisiko). In der klassischen Wohlfahrtsökonomie dominiert bei Budgetrestriktion das BCR, bei freiem Budget der NKI; beide Dimensionen werden daher parallel ausgewiesen.
- **Risiko-Flags als nicht-monetarisierte Nebenbedingungen:** Politische Akzeptanz-, Genehmigungs- und Preisdeckel-Risiken (`political_price_cap_dependency`, `uncoupled_stub`, `h2_open_research_question`, `high_public_funding_gap`) werden als diskrete Risk-Flags ausgewiesen und nicht als eigene Optimierungsdimension oder Strafkosten eingepreist. Alle sechs Pareto-Punkte weisen eine Abhängigkeit von politischen Preisdeckeln auf; H2-freie Pfade sind explizit über `best_h2_free` gekennzeichnet.
- **Schuldenfreie Pfade (Min-DSCR = N/A):** Bei Runde 5 = `A` (100 % Zuschuss) entfällt der Schuldendienst; `min_dscr` wird deshalb als `null` (N/A) und nicht als 0 geführt. In `lever_dominance` wird `mean_delta_dscr` ausschließlich über Pfade mit definiertem DSCR gemittelt; für R5 = `A` ist der Wert `null`, für R5 = `C` +0,596. Dies verhindert eine künstliche DSCR-Verzerrung durch einen 0-Sentinel.

### 7.3 Grenzen der diskreten Rollout-Brücke (Abb. 14)

Das 576-Pfad-Raster ist vollfaktoriell über diskrete Hebelstufen definiert; nichtlineare Kipppunkte zwischen den Stufen (z. B. kritische Netzlast- oder Finanzierungsschwellen) werden nicht interpoliert. Die `rollout_bridge` (Abb. 14) endet auf dem NKI-optimalen Pareto-Punkt `C,C,C,B,C` (nicht auf einem dominierten modalen Pfad); Schritte 1–2 liefern die NKI-Substanz, Schritte 3–5 sind NKI-neutral und steuern Min-DSCR/Förderbedarf. Sie modelliert derzeit **keine Umweg-, Verzögerungs- oder Stranded-Asset-Kosten**, falls politische Blockaden eine temporäre Ausweichroute erzwingen; Akzeptanz- und Genehmigungsrisiken bleiben Risk-Flags. Die ausgewiesenen Schrittgewinne stellen daher komparativ-statische Potenziale dar, keine voll dynamischen Pfadabhängigkeitskosten.

### 7.4 Reverse-CBA: Break-even der ausgeklammerten Non-Claims

Die folgende Rechnung beantwortet ausschließlich die Frage, welcher zusätzliche Barwertnutzen nötig wäre, um die politische Förderschwelle $\text{BCR} = 1{,}0$ zu erreichen. Sie unterstellt **keine** Aufteilung auf einzelne Non-Claims und keine zusätzlichen Annahmen. Der heute angesetzte Jahresnutzen enthält den CO₂-Schattenpreis (65,3 Mio. €/a bei 300 €/t) und weitere externe Kosteneinsparungen (36,3 Mio. €/a); zusätzlich zu erschließen sind u. a. Personenverkehrs-Reisezeitgewinne, vermiedener Redispatch/Netzentlastung und Versorgungssicherheit.

| Auslegung (honest) | PV-Kosten (Mio. €) | PV-Nutzen (Mio. €) | NKI (Mio. €) | BCR | ΔPV bis BCR 1,0 (Mio. €) | Δ pro Jahr (Mio. €/a) | Ziel-Jahresnutzen (Mio. €/a) |
|---|---:|---:|---:|---:|---:|---:|---:|
| P1-Baseline | 12.492,0 | 3.709,4 | −8.782,7 | 0,297 | 8.782,7 | +240,6 | 342,2 |
| `C,C,C,B,C` (bester H2-freier Pareto-Punkt) | 7.923,2 | 3.709,4 | −4.213,9 | 0,468 | 4.213,9 | **+115,4** | 217,0 |
| `C,C,C,C,C` (Finanzierungs-Punkt) | 8.301,9 | 3.709,4 | −4.592,5 | 0,447 | 4.592,5 | +125,8 | 227,4 |
| Baulos 0 (ehrlich, 112,5 km) | 8.905,6 | 2.022,9 | −6.882,7 | 0,227 | 6.882,7 | +198,9 | 257,4 |

*Berechnung:* ΔPV = PV-Kosten − PV-Nutzen = −NKI; Δ pro Jahr = ΔPV / PV-Faktor (60 Jahre, 1,8 % real: 36,5071 für P1-Pfade; 34,6046 für Baulos 0 mit 3,5 Jahren Bauzeit). Quelle: `js/economics.js` (`computeProjectEconomics`, `computeBaulos0BusinessCase`) auf `data/cost_model.json`; alle Werte deterministisch ohne Zusatzannahmen. Der beste H2-freie Pareto-Pfad müsste demnach zusätzlich **115,4 Mio. €/a** an heute nicht bewerteten Nutzen erschließen (Jahresnutzen 101,6 → 217,0 Mio. €/a); ob dies durch Personenverkehr, Redispatch-/Netzentlastung und Versorgungssicherheit erreichbar ist, bleibt offene Forschungs- und Politikfrage.
