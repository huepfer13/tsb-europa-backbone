# TSB Europa-Backbone – Wissenschaftliche Methodik, Unsicherheit und Falsifizierbarkeit

> **Status:** M1 (Methodik, Monte-Carlo-Unsicherheit, Quellen) und M2 (PTDF-/LODF-/EENS-Kern in `js/power_core.mjs`, UMD-Schicht `js/power_simulation.js`, Fixture-Suite `tests/power_simulation.test.mjs`, CI-Audit `coupling-rent-audits`) sind umgesetzt. Welle 2 ergänzt ein eindeutiges, signiertes Kosten-Ledger mit getrennten physischen Basen, Kopplungsrenten-Zerlegung (Kostensynergie vs. physische Netzinteraktion) und Double-Counting-Guard inkl. Fault-Injection-Nachweis. Welle 3 erzeugt den UMD-Adapter deterministisch aus dem ESM-Kern und prüft Drift im CI.

## 1. Modell-Taxonomie: was beobachtet, geplant und angenommen ist

| Ebene | Inhalt im Projekt | Belastbarkeit |
|---|---|---|
| **Observed State** | Autobahn-Baustellen/-Warnungen (`src_09`), Energy-Charts-Snapshot (`src_20`, `cbet` vs. `cbpf`, Erzeugung in MW, Austausch in GW, Fallback bei 503), Eurostat-BIP/KKS (`src_10`), Quellen `src_01`–`src_10` | beobachtet/gemessen; Live-APIs mit Zeitstempel, Einheiten und Fallback |
| **Engineering Design** | Kettenhemd-Topologie, 525-kV-Mitverlegung, 380-kV-Kuppelleitungen, Konverter-/Batteriestandorte, PV am Fahrweg, Kontur-Trassierung | Entwurfsentscheidungen, keine Prognosen |
| **Scenario Heuristics** | Verlagerungsquoten, Ankerkanten-Fluss, Trichter-Effekt, Backpressure, Rebound, NUTS-2-Pull, Strom-Presets, Kosten-/NKI-Parameter | transparente Annahmen (`[Modellannahme]`); keine Gleichgewichts- oder Netzphysikbehauptung |

**Klarstellung:** Das Verkehrsmodell (`js/simulation.js`) ist eine **deterministische Szenario- und Kommunikationsheuristik** – kein Wardrop-User-Equilibrium, kein Queuing-Modell (M/D/c) und kein stochastisches Nachfragemodell. Das Strommodell (`js/power_core.mjs` mit UMD-Kompatibilitätsschicht `js/power_simulation.js`) nutzt seit M2 eine PTDF-basierte DC-Netzberechnung über `B_red`, LODF-/Rebuild-N-1, EENS/VoLL-Schutz und vier Kontrafaktuale; es bleibt ein deterministisches Planungsmodell, keine Netzbetreiber-Lastflussrechnung. Die 1,8-%-Diskontierung des Rechners ist eine bewusst niedrige reale Zeitpräferenz; der EC/CINEA-Benchmark von 3 % (ökonomisch) bzw. 4 % (finanziell) wird als Sensitivitätsband 1,8–3,0 % ausgewiesen (`src_23`, `src_24`).

## 2. Monte-Carlo-Unsicherheitsanalyse (M1)

`scripts/run_uncertainty.py` (Python-Standardbibliothek) liest `config/model_runs.json` und `data/cost_model.json`, zieht **N = 10.000** Samples mit festem Seed `20261225` (Latin Hypercube + Gauß-Copula, Cholesky-korrelierte Ränge) und schreibt `data/uncertainty_summary.json`.

**Verteilungen und Korrelationen (Auszug):** CAPEX/km Dreieck (18; 22,5; 35) Mio. €; Verlagerungsquote Beta(14,8; 6,4) auf 20–85 % begrenzt (Mittel ≈ 0,70, P05/P95 ≈ 52,7/84,7 %); CO₂-Preis Dreieck (150; 300; 400) €/t; Diskontsatz Uniform 1,8–3,0 %; Trassenpreis Dreieck (20; 26; 35) ct/km; OPEX-Satz Dreieck (1,6; 2,2; 3,0) %; Multi-Utility-Faktoren für HGÜ-Kofinanzierung (0,5–1,5), PV (0,8–1,2) und Dark Fiber (0,625–1,75). Korrelationen u. a. CAPEX↔OPEX (+0,35), CAPEX↔HGÜ-Faktor (+0,25), Verlagerung↔Trassenpreis (−0,35), CO₂-Preis↔Trassenpreis (+0,20).

**Deterministischer Reproduktions-Check (bestanden):** Basis-CAPEX 3.675,0 Mio. €, Amortisation 54,6 J., TCO 8.526,0 Mio. €, NKI +360,6 Mio. €; alle drei Multi-Utility-Optionen: Netto-CAPEX 3.375,0 Mio. €, Amortisation 33,8 J., TCO 6.273,0 Mio. €, NKI +901,6 Mio. €; alle drei Optionen + 25 % Risiko-Puffer: Netto-CAPEX 4.218,75 Mio. €, Amortisation 51,9 J., TCO 8.230,5 Mio. €, **NKI −619,8 Mio. €**.

### Ergebnisse (NKI-Barwert 60 Jahre, Mio. €; P10 / P50 / P90)

| Szenario | P10 | P50 | P90 | P(NKI > 0) | Amortisation P50 | TCO P50 |
|---|---:|---:|---:|---:|---:|---:|
| Basis (ohne Multi-Utility, ohne Puffer) | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 66,6 J. | 9.456,3 |
| nur PV-Erträge | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 50,0 J. | 8.409,3 |
| nur HGÜ-Kofinanzierung | −2.714,9 | −617,0 | +1.318,0 | 34,7 % | 55,5 J. | 8.760,3 |
| nur Dark-Fiber-Pacht | −3.278,2 | −1.125,9 | +828,3 | 23,4 % | 60,0 J. | 9.096,3 |
| alle drei Multi-Utility-Optionen | −2.714,9 | −617,0 | +1.318,0 | 34,7 % | 39,6 J. | 7.142,0 |
| Basis + 25 % Risiko-Puffer | −5.201,0 | −2.711,4 | −578,1 | 5,0 % | 125,0 J. | 11.711,4 |
| **alle drei Optionen + 25 % Risiko-Puffer** | **−4.626,3** | **−2.209,0** | **−76,9** | **8,9 %** | **63,7 J.** | **9.327,4** |

*Hinweis:* Der deterministische Punkteingang (70 % Verlagerung, 22,5 Mio. €/km, 300 €/t, 1,8 %) liegt am oberen Rand der Verteilung; deshalb fallen die P50-Werte pessimistischer aus als der Punktwert. Das ist gewollt: Die Punktwerte sind kein Erwartungswert.

### Break-even-Schwellen (übrige Parameter auf Baseline)

| Schwellenwert | Basis | alle drei Optionen | alle drei + 25 % Puffer |
|---|---:|---:|---:|
| max. CAPEX/km für NKI = 0 | 23,83 Mio. € | 25,83 Mio. € | 20,67 Mio. € |
| min. Verlagerungsquote für NKI = 0 | 66,39 % | 60,97 % | 76,21 % |
| min. CO₂-Preis für NKI = 0 | 275,91 €/t | 239,78 €/t | 341,40 €/t |
| max. Diskontsatz für NKI = 0 | 2,19 % | 2,81 % | 1,18 % |
| min. Trassenpreis für Amortisation ≤ 60 J. | 24,95 ct/km | 18,35 ct/km | 24,08 ct/km |

**Treiber (Spearman-Rangkorrelation mit NKI, Basis):** CAPEX/km −0,66; Verlagerungsquote +0,52; CO₂-Preis +0,45; OPEX-Satz −0,41. Im Puffer-Szenario dominieren CAPEX/km (−0,73), Verlagerung (+0,47) und OPEX (−0,44).

**Monte-Carlo-Einordnung (M1, N = 10.000, Seed 20261225):** Der Punktwert +360,6 Mio. € (BCR 1,054) liegt am oberen Rand der eigenen Verteilung. Basis: NKI p10 −3.278, p50 −1.126, p90 +828 Mio. €; P(NKI > 0) = 23,4 %; Payback-Median 66,6 Jahre (> 60 Jahre Nutzungsdauer); CAPEX-Median 24,69 Mio. €/km. Mit 25 % Risikopuffer: P(NKI > 0) = 5,0 %; alle Multi-Utility-Optionen: 34,7 % (mit Puffer 8,9 %). Als isoliertes Güterprojekt ist der NKI in der Mehrzahl der Modellwelten negativ; die wirtschaftliche Tragfähigkeit hängt zentral an Sektorkopplung (Energie-Topf/HGÜ), Bündelung und dem stufenweisen Pilotstart (Baulos 0).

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

### 3.6 MAUP-, Snapshot- und Modellgrenzen (Peer-Review-Abgrenzung)

- **MAUP (Modifiable Areal Unit Problem):** Das DC-/PTDF-/LODF-Modell aggregiert das europäische Netz auf **23 Netzzonen** (`data/power_grid.json`). Absolute Kantenflüsse, Engpass-Ränge und Allokationen sind von dieser zonalen Aggregation und dem Knoten-Clustering abhängig und nicht auf ein voll aufgelöstes Höchstspannungsnetz übertragbar. **Robust** bleiben Identitäten (KCL, Ledger-Summe, Kopplungsrenten-Identität `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, Pool-/Topf-Konservierung) sowie **relative Regimedifferenzen** zwischen den vier Kontrafaktualen, sofern alle Läufe dieselbe Aggregation verwenden. Zonale Grenzen sind Modellannahmen; eine Sub-Zonen-/Knoten-Sensitivität ist offener Forschungsbedarf.
- **Snapshot- vs. Jahressemantik:** `power_snapshot` (Energy-Charts `public_power`/`cbet`, `src_20`) ist ein **einzelner zeitpunktbezogener Lastfluss-Snapshot** (letzter gültiger Zeitpunkt je Land), keine 8760-h-Zeitreihe. Die Live-PV-Leistung nutzt den Snapshot-Solarwert; EENS wird explizit mit `eens_hours` (Default 8760 h) und Redispatch-Kosten mit `redispatchHoursPerYear` (Default 1200 h) hochgerechnet. Chronologie, Rampen, Speicherdispatch, Wetterjahre und Inner-Day-Märkte werden nicht abgebildet; die Jahreshochechnung ist eine skalierte Kennzahl, keine zeitaufgelöste Simulation.
- **`cbet`/`cbpf`-Fallback-Vertrag:** `cbpf` (physikalischer Grenzfluss) ist die primäre Referenz für thermische Grenzwerte, `cbet` (Handelsfluss) dient als Marktreferenz. Bei HTTP 503, Timeout, Schemaabweichung, fehlenden Feldern oder vertauschten Einheiten gilt strikt: `status = "fallback"`, `fallback_reason` gesetzt, `show_live_badge = false`, `reference_flow_type = "cbpf"`, lauffähige Simulation auf Fallback-Werten. Fallback-Werte sind `[Modellannahme]` und **keine Beobachtung**.
- **Non-Claims des Netzmodells:** Das Modell ist eine verlustfreie **DC-/PTDF-/LODF-Planungsrechnung**, kein AC-Lastfluss und kein OPF. Ausdrücklich **nicht** abgebildet: Blindleistung, Spannungs- und Blindleistungsgrenzen, Kurzschlussleistung, Schutzsysteme, Transienten-/Winkelstabilität, sub-sekündliche Frequenz- und Regelleistungsdynamik, Netzentgelt-/Marktgleichgewichte, Redispatch-Optimierung oder ein vollständiges TSO-Netz. EENS und VoLL sind explizite Planungsannahmen mit Sensitivitätsband; `cost_ledger`-Absolutwerte hängen von diesen Annahmen ab, während die geprüften Identitäten und Zerlegungen davon unabhängig exakt gelten.
- **Reproduktion & Provenance:** Die exakten Kommandos, Laufzeitumgebungen, erwarteten Kennzahlen und die Trennung von Quellen und Annahmen stehen in `REPRODUCIBILITY.md`; `scripts/check_provenance.py` prüft Quellen, Annahmenmarker, Baulos-0-`pilot_only`-Trennung und Geometrien automatisiert im CI.

## 4. Falsifizierbarkeit und Limitationen

- **Monte-Carlo-Pfade sind keine frequentistische Prognose:** Wahrscheinlichkeiten sind bedingte Szenario-Gewichte unter Annahmen; Verteilungsformen und Korrelationen sind setzbar und in `config/model_runs.json` offengelegt.
- **Bauzeit- und Genehmigungsrisiko:** Der Rechner modelliert keine Bauzeitverzögerungen oder Nachfinanzierung; 25 % Puffer ist eine Größenordnung, kein Nachweis.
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
