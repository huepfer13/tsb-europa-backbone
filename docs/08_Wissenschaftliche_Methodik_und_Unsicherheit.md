# TSB Europa-Backbone – Wissenschaftliche Methodik, Unsicherheit und Falsifizierbarkeit

> **Stand:** v1.4.0 @ `1e7087c` (Branch `feat/v1.4.0-sim-game`). M1 (Methodik, Monte-Carlo-Unsicherheit, Quellen), M2 (PTDF-/LODF-/EENS-Kern in `js/power_core.mjs`, UMD-Schicht `js/power_simulation.js`, Fixture-Suite `tests/power_simulation.test.mjs`) und die 576-Pfad-Strategieanalyse (`data/game_runs.json`, `data/game_pareto.json`, Schema 1.4.0) sind umgesetzt. Welle 2 ergänzt das signierte Kosten-Ledger mit getrennten physischen Basen, Kopplungsrenten-Zerlegung und Double-Counting-Guard inkl. Fault-Injection; Welle 3 erzeugt den UMD-Adapter deterministisch und prüft Drift im CI.

Ein Infrastrukturpapier gewinnt Glaubwürdigkeit nicht dadurch, dass es besonders viele Zahlen nennt, sondern dadurch, dass es sauber trennt, was gemessen, was entworfen und was angenommen ist. Dieses Dokument legt diese Trennlinien offen, benennt die Grenzen des Rechenwerks und zeigt, welche Aussagen belastbar sind – auch dort, wo das Ergebnis unbequem ist. Alle Kennzahlen stammen aus dem kanonischen Rechenkern auf Datenstand v1.4.0 (`1e7087c`); die Quellen- und Annahmenbasis liegt in `data/sources.json` und `data/cost_model.json`.

## 1. Modell-Taxonomie: was beobachtet, entworfen und angenommen ist

Wer beurteilen will, ob eine Infrastrukturidee trägt, muss zuerst fragen, worauf die Zahlen beruhen. Beobachtete Daten, Entwurfsentscheidungen und Szenario-Annahmen haben unterschiedliche Beweiskraft; werden sie vermischt, entsteht der Eindruck von Präzision, den das Modell nicht einlösen kann. Das TSB-Modell trennt deshalb drei Ebenen und kennzeichnet jede eigene Annahme als `[Modellannahme]`, die im Rechner variiert werden kann.

| Ebene | Inhalt im Projekt | Belastbarkeit |
|---|---|---|
| **Observed State** | Autobahn-Baustellen und -Warnungen (Autobahn-API), Energy-Charts-Snapshot (Fraunhofer ISE; `cbet` vs. `cbpf`, Erzeugung in MW, Austausch in GW, Fallback bei 503), Eurostat-BIP/KKS (Eurostat), Projektquellen im Anhang | beobachtet/gemessen; Live-APIs mit Zeitstempel, Einheiten und Fallback |
| **Engineering Design** | Kettenhemd-Topologie, 525-kV-Mitverlegung, 380-kV-Kuppelleitungen, Konverter-/Batteriestandorte, PV am Fahrweg, Kontur-Trassierung | Entwurfsentscheidungen, keine Prognosen |
| **Scenario Heuristics** | Verlagerungsquoten, Ankerkanten-Fluss, Trichter-Effekt, Backpressure, Rebound, NUTS-2-Pull, Strom-Presets, Kosten-/NKI-Parameter | transparente Annahmen (`[Modellannahme]`); keine Gleichgewichts- oder Netzphysikbehauptung |

Das Verkehrsmodell (`js/simulation.js`) ist eine deterministische Szenario- und Kommunikationsheuristik – kein Wardrop-User-Equilibrium, kein Queuing-Modell (M/D/c) und kein stochastisches Nachfragemodell. Seine Stärke liegt in der Nachvollziehbarkeit: Für exogen vorgegebene Verlagerungsquoten (`reliefRules` in `data/highways.json`, `tsbShiftPct`) prüft es Routing, Bündelung, physikalische Kantenkapazität (5.760 LKW-Äq./Tag je Doppelspur), Engpässe und Backpressure. Die Einordnung als Szenario-Envelope folgt der Elastizitätsliteratur (UBA 2022, SVR 2024/25); eine endogene Nachfrage- oder Routenwahlreaktion behauptet das Modell nicht.

Das Strommodell (`js/power_core.mjs` mit UMD-Kompatibilitätsschicht `js/power_simulation.js`) arbeitet mit einer PTDF-basierten DC-Netzberechnung über `B_red`, LODF-/Rebuild-N-1, EENS/VoLL-Schutz und vier Kontrafaktuale. Es bleibt ein deterministisches Planungsmodell und ersetzt keine operative Netzbetreiber-Lastflussrechnung. Die 1,8-%-Diskontierung des Rechners ist eine bewusst niedrige reale Zeitpräferenz; der EC-/CINEA-Benchmark von 3 % (ökonomisch) bzw. 4 % (finanziell) wird als Sensitivitätsband 1,8–3,0 % ausgewiesen (CINEA 2022, EC DG REGIO 2021; zur Methodik der Nutzen-Kosten-Rechnung siehe außerdem BVWP 2030).

Die regionale Wohlstandsanalyse arbeitet mit 279 NUTS-2-Regionen, von denen 226 einen BIP/KKS-Wert besitzen. Die 53 Regionen ohne `gdp_pps` (UK 41, CH 7, PT 3, NL 2) bleiben ausdrücklich `no_data`/`unclassified`, werden nicht still auf `g = 100` gesetzt und sind aus der Klassifikationsstatistik ausgeschlossen (Basis n = 226). Das Delta wird ausschließlich in PPS-Indexpunkten als Niveau-Effekt ausgewiesen, nicht als Wachstumsrate. Die harte 250-km-Schwelle ist durch eine stetige Cosinus-Rampe über 200–300 km ersetzt; die Nachweise stehen in `tests/simulation.test.mjs`.

## 2. Unsicherheit statt Punktprognose: Monte Carlo und Optimism Bias

Der deterministische P1-Fall endet bei einem Brutto-NKI von **−8.782,7 Mio. €** und einem BCR von 0,297. Dieser Wert ist ein Referenzpunkt, keine Prognose. Die empirische Großprojektforschung zeigt, dass Kostenüberschreitungen, Nutzenverkürzungen und Terminverzögerungen bei Infrastrukturvorhaben die Regel und nicht die Ausnahme sind; Flyvbjerg fasst dies als „Iron Law of Megaprojects“ und empfiehlt Reference Class Forecasting statt einer optimistischen Einzelpunktschätzung (Flyvbjerg 2014, Flyvbjerg et al. 2003). Die Monte-Carlo-Rechnung überträgt diese Skepsis in ein offenes Unsicherheitsband: Der Median des Basisszenarios liegt mit **−11.381,5 Mio. €** rund 2,6 Mrd. € unter dem deterministischen Punktwert. Genau diese Abwärtsverschiebung ist der Grund, warum das Papier die negativen Kennzahlen nicht in Fußnoten versteckt.

`scripts/run_uncertainty.py` (Python-Standardbibliothek) liest `config/model_runs.json` und `data/cost_model.json`, zieht **N = 10.000** Samples mit festem Seed `20261225` (Latin Hypercube + Gauß-Copula) und schreibt `data/uncertainty_summary.json`. Die Verteilungen sind bewusst breit gewählt: CAPEX/km Dreieck (18; 22,5; 35) Mio. €; Verlagerungsquote Beta(14,8; 6,4) auf 20–85 %; CO₂-Preis Dreieck (150; 300; 400) €/t; Diskontsatz Uniform 1,8–3,0 %; Trassenpreis Dreieck (20; 26; 35) ct/km; OPEX-Satz Dreieck (1,6; 2,2; 3,0) %; Multi-Utility-Faktoren HGÜ (0,5–1,5), PV (0,8–1,2), Dark Fiber (0,625–1,75). Der deterministische Punkteingang (70 % Verlagerung, 22,5 Mio. €/km, 300 €/t, 1,8 %) liegt damit am oberen Rand der Verteilung; die P50-Werte sind bewusst pessimistischer und kein Erwartungswert.

Der deterministische Referenzlauf fixiert die zentralen Punktschätzungen und zeigt, wie weit die Bandbreite innerhalb des Modells reicht. Die exakten Reproduktionswerte sind in der folgenden Methodik-Box dokumentiert.

> **Methodik-Box – Deterministischer Reproduktions-Check:**
> **Deterministischer Reproduktions-Check (bestanden):** Basis-CAPEX 3.675,0 Mio. €, OPEX 241,5 Mio. €/a (inkl. Strom 160,7), TCO diskontiert 13.758,3 Mio. €, NKI **−8.782,7 Mio. €** (BCR 0,297); ohne externe Kosten −10.107,4 Mio. € (BCR 0,191). All-on (PV + HGÜ + Fiber): Brutto-CAPEX 3.890,0, Netto 3.590,0 Mio. €, TCO 14.181,7 Mio. €, NKI **−9.170,3 Mio. €** (BCR 0,288). All-on + 25 % Risiko-Puffer: Brutto 4.808,75, Netto 4.508,75 Mio. €, OPEX 266,46 Mio. €/a, TCO 23.042,7 Mio. €, NKI **−10.827,0 Mio. €** (BCR 0,255). Basis + Risiko-Puffer: CAPEX 4.593,75 Mio. €, NKI −10.439,3 Mio. € (BCR 0,262). Ehrlicher Modus: Rebound 10 % und Stufe-9-Abzug 13,36 % bleiben kapazitätsbedingt bei −8.782,7 Mio. €; Bauzeit 3,5 J. −8.426,4 Mio. € (BCR 0,294; ohne externe Kosten −9.682,1 Mio. € / 0,189); Ramp-up −8.296,9 Mio. €. Diskontierter TCO (1,8 %): TSB 13.758,3 vs. Bahn 14.799,8 Mio. € = +1.041,4 Mio. €; symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = +2.537,0 Mio. € (Personenverkehr nicht enthalten).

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

### Break-even-Schwellen (übrige Parameter auf Baseline)

| Schwellenwert | Basis | alle drei Optionen | alle drei + 25 % Puffer |
|---|---:|---:|---:|
| max. CAPEX/km für NKI = 0 | n/a (nicht erreichbar) | n/a | n/a |
| min. Verlagerungsquote für NKI = 0 | n/a (Kapazitätsdeckel) | n/a | n/a |
| min. CO₂-Preis für NKI = 0 | n/a | n/a | n/a |
| max. Diskontsatz für NKI = 0 | n/a | n/a | n/a |
| min. Trassenpreis für Amortisation ≤ 60 J. | 100,12 ct/km | 92,64 ct/km | 104,38 ct/km |

Die Treiberanalyse (Spearman-Rangkorrelation mit NKI, Basis) macht die Dominanz der Investitionsseite sichtbar: CAPEX/km −0,962; OPEX-Satz −0,462; HGÜ-Faktor −0,252; CO₂-Preis +0,115; externe Kosten +0,080; alle übrigen Treiber liegen unter 0,07. Im Puffer-Szenario dominieren CAPEX/km und OPEX. Die Monte-Carlo-Einordnung (N = 10.000, Seed 20261225) bestätigt das: Basis p10/p50/p90 **−16.541,4 / −11.381,5 / −8.190,7 Mio. €**, P(NKI > 0) = **0,0 %**, CAPEX-Median 36,17 Mio. €/km, Verteilung in **100 %** gesperrt. `honest_all_on` erreicht P50 **−11.160,7 Mio. €** (BCR 0,200; ohne externe Kosten −12.223,5 Mio. € / 0,123), P(NKI > 0) = 0,0 %, Verteilung in 100 % gesperrt. Die Tragfähigkeit hängt damit an Förderung/De-Risking, Sektorkopplung, Bündelung und einem Pilotstart (Baulos 0) – nicht an einer optimistischen Nachfrageannahme.

### 2.1 W3: Ehrliche MC-Szenarien, FNPV/DSCR und symmetrisch diskontierter TCO

`scripts/run_uncertainty.py` führt zusätzlich die ehrlichen Szenarien `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer` und `honest_all_on_rampup`: Stufe-9-Abzug 13,36 %, vier diskrete Baujahre (S-Kurve `[0,20, 0,35, 0,30, 0,15]`), optionaler 3-Jahres-Ramp-up sowie derselbe Cashflow-Wasserfall wie `js/economics.js` (4 % real, Flotte, Re-CAPEX Jahre 20/30/40, 30 % Steuer, 0,15 % Rückbau-Rücklage, 40 % Fremdkapital, 10 % Zuschuss). Jedes Szenario weist FNPV bei 4 %, Min-DSCR, Funding Gap und `P(DSCR >= 1,2)` aus; der MC-TCO nutzt denselben je Pfad gezogenen Diskontsatz.

| Ehrliches MC-Szenario (N = 10.000) | NKI P10 / P50 / P90 (Mio. €) | P(NKI > 0) | FNPV @ 4 % P50 (Mio. €) | P(DSCR ≥ 1,2) | TCO-Vorteil diskontiert P50 (Mio. €) |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −15.700,6 / −10.800,2 / −7.769,1 | 0,0 % | −10.280,0 | 0,0 % | −1.409,0 |
| `honest_all_on` | −16.047,1 / −11.160,7 / −8.108,1 | 0,0 % | −9.791,1 | 0,0 % | −1.793,3 |
| `honest_all_on_risk_buffer` | −19.497,3 / −13.353,0 / −9.594,4 | 0,0 % | −11.852,2 | 0,0 % | −4.204,0 |
| `honest_all_on_rampup` | −19.212,2 / −13.151,8 / −9.452,3 | 0,0 % | −11.921,1 | 0,0 % | −3.919,5 |

Der deterministische Referenzpunkt P1 Basis ehrlich (Bauzeit + 13,36 %) liegt bei ENPV −8.426,4 Mio. € (BCR 0,294); All-on ehrlich bei ENPV −9.170,3 Mio. € (BCR 0,288), FNPV(C) @ 4 % −7.143,9 Mio. €, Min-DSCR −1,574 (`breach`, gesperrt), Funding Gap 100,0 % (7.143,9 Mio. €). `P(DSCR >= 1,2)` ist in allen ehrlichen Szenarien 0,0 %.

Die W5-Bankability-Rechnung zeigt, wie weit das Projekt von einer regulären Finanzierung entfernt ist: Für einen Min-DSCR von 1,20 benötigt selbst P1 All-on 100 % Zuschuss oder eine HGÜ-Pacht von rund 250 Mio. €/a; Take-or-Pay bleibt außer Reichweite. Die exakten Break-even-Werte stehen in der folgenden Methodik-Box.

> **Methodik-Box – W5-Bankability und Break-even-Werte:**
> Die W5-Bankability-Rechnung zeigt, wie weit das Projekt von einer regulären Finanzierung entfernt ist. Für `Min-DSCR >= 1,20` ergibt sich: P1 All-on benötigt 100 % Zuschuss (Rand, schuldenfrei), eine HGÜ-Pacht von 249,6515 Mio. €/a oder Take-or-Pay (nicht erreichbar); P1 Basis benötigt 100 % Zuschuss, eine Pacht von 286,3253 Mio. €/a oder Take-or-Pay (null); Baulos 0 benötigt 100 % Zuschuss, eine Pacht von 198,5426 Mio. €/a oder Take-or-Pay (null). Die W5-MC-Szenarien ergeben `P(DSCR >= 1,2) = 0,0 %` (`w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor`) und eine zu 100 % gesperrte Verteilung. Details stehen in `docs/05` Abschnitt 5.2a und `data/uncertainty_summary.json#w5_sensitivity`.

## 3. Das Stromnetz als Planungsmodell: warum DC-PTDF statt AC-OPF

Ein Netzmodell kann beeindruckend genau aussehen und dennoch die falsche Frage beantworten. Für die Bewertung von 576 Strategiepfaden braucht das Projekt ein Verfahren, das transparent, deterministisch und schnell genug für Sensitivitätsrechnungen ist. Die PTDF-basierte DC-Netzrechnung leistet genau das für Wirkleistungsflüsse – solange klar bleibt, was sie ausblendet. Die Fachliteratur beschreibt die DC-Näherung als belastbar für Wirkleistungsflüsse und Netzplanung, aber ausdrücklich nicht als vollständigen AC-Lastfluss: Blindleistung, Spannungsniveau, Verluste und nichtlineare Stabilitätsphänomene bleiben außen vor (Stott et al. 2009, Purchala et al. 2005). Die ENTSO-E-TYNDP-2024-Leitlinien lassen DC-Lastfluss mit PTDF-Sensitivitätsfaktoren zu, wenn eine vollständige AC-Rechnung zu komplex wäre (ENTSO-E/ENTSOG 2025); die Netzbetreiberplanung liefert die Referenz für Ausbaustufen und Übertragungskapazitäten (BNetzA NEP, ENTSO-E TYNDP). Für Multi-Terminal-HGÜ kommen zusätzlich Schutz-, Steuerungs- und Standardisierungsfragen hinzu, die in einem Planungsmodell nur vereinfacht als Transferkapazitäten erscheinen (Van Hertem & Ghandhari 2010).

### 3.1 PTDF-Kern in `js/power_core.mjs` (UMD-Schicht `js/power_simulation.js`)

Der Netzrechenkern arbeitet auf 23 Netzzonen und linearisiert den Wirkleistungsfluss um einen Bezugsknoten. Für die 576 Pfade zählt vor allem, dass dieselbe Rechnung für jeden Pfad bit-identisch wiederholbar ist; die Matrixdetails stehen in der Methodik-Box.

> **Methodik-Box – PTDF-Kern in `js/power_core.mjs`:**
> Das Modell führt 23 Netzzonen mit Netto-Injektionen `P_inj,i` aus Wind/PV, konventioneller Erzeugung/Last, aktivem HGÜ-Transfer-saldo und TSB-Sektorkopplung (Traktion, Kräne, MCS-Lader minus Fahrweg-PV und Batterien); der Bezugsknoten (Slack) wird reduziert. Die AC-Suszeptanzen `b_e = 1/x_e` bilden die reduzierte Laplace-Matrix `B_red`, die per Gauß-Jordan/LU invertiert und gecacht wird. Daraus entstehen die PTDF-Matrix `PTDF ∈ R^{E×(N−1)}` und die Wirkleistungsflüsse `f_AC = PTDF · P_inj,red`. Baseline-HGÜ-Verbindungen (SuedLink 4 GW, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE) und TSB-gekoppelte 525-kV-Adern wirken als steuerbare Injektions-/Transfer-Paare an Konverterknoten, begrenzt durch `converter_gw`/`hvdc_capacity_gw`; thermische Überlast drosselt den Transfer iterativ und erzeugt Curtailment/Redispatch. Intern wird in MW gerechnet (passend zu Energy-Charts `public_power`), die UI-KPIs erscheinen in GW; für `cbet`/`cbpf` gilt Import positiv, Export negativ.

### 3.2 N-1, LODF, EENS/VoLL

Für Ausfälle prüft das Modell topologische N-1-Kriterien und bewertet nicht gelieferte Energie sowie Redispatch-Bedarf. Die technische Herleitung steht in der Methodik-Box.

> **Methodik-Box – N-1, LODF, EENS/VoLL:**
> Bei Ausfall einer AC-Kante `k` werden die Post-Contingency-Flüsse über LODF oder durch Neu-Lösen von `B_red^{(-k)}` bestimmt; Inseln und Stichleitungen liefern ein sauberes Insel-/EENS-Flag statt `NaN`. Das Contingency-Screening prüft `max_e |f_e^{(c)}|/F_e^max` je Ausfall; Werte über 100 % markieren Redispatch-Bedarf in MW. Die erwartete nicht gelieferte Energie folgt als `EENS = Σ_{s,c} w_s · p_c · ΔP_unserved(s,c) · Δt` und wird über VoLL (explizite Modellannahme mit Sensitivitätsband) plus vermiedene Redispatch-Kosten monetarisiert. Die Orientierung an den TYNDP-2024-Leitlinien umfasst DC-Lastfluss, PTDF, N-1, EENS/VoLL sowie Monte-Carlo-Klima- und Ausfallsätze (ENTSO-E/ENTSOG 2025).

### 3.3 Snapshot-Schema `cbet`/`cbpf` und Fallback

Der Live-Snapshot ist strikt versioniert; fällt die Datenquelle aus, wechselt das Modell transparent auf Fallback-Werte. Die Schema- und Fallback-Details stehen in der Methodik-Box.

> **Methodik-Box – Snapshot-Schema `cbet`/`cbpf`:**
> `power_snapshot` trennt `generated_at`, `source`, `api_version`, `status`, `units` (`generation: MW`, `exchange_cbet: GW`, `physical_flow_cbpf: GW`), `sign_convention` (`import_positive_export_negative`), `countries` (`wind_mw`, `solar_mw`, `cbet_net_gw`, `cbpf_net_gw`, `neighbors_cbpf_gw`) und `fallback_reason`. Bei HTTP 503, Timeout, Schemaabweichung oder vertauschten Einheiten greift strikt der Fallback: `status: "fallback"`, `fallback_reason` gesetzt, **kein Live-Badge**; thermische Grenzwerte kalibrieren primär auf `cbpf`, `cbet` dient als Handelsreferenz (Quellen Fraunhofer ISE Energy-Charts, ENTSO-E/ENTSOG 2025).

### 3.4 Vier Kontrafaktuale und Kopplungsrente

| Lauf | Verkehr | Stromnetz | Zweck |
|---|---|---|---|
| Baseline `W_0` | Bestand/Referenz | Bestand/NEP-Baseline | kontrafaktischer Vergleichspunkt |
| `W_TSB` | Ausbaustufe aktiv | ohne neue TSB-HGÜ-Adern | isolierter Verkehrs-/Sektoreffekt |
| `W_HVDC` | ohne TSB-Verlagerung | mit HGÜ-Korridor | isolierter Netz-/Redispatch-/EENS-Effekt |
| `W_joint` | Ausbaustufe aktiv | gekoppelte 525-kV-HGÜ + PV | gemeinsamer Systemlauf |

Die Kopplungsrente wird aus den Differenzen der vier Läufe gebildet: `ΔW_TSB = W_TSB − W_0`, `ΔW_HVDC = W_HVDC − W_0`, `ΔW_joint = W_joint − W_0` und **`ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`**. Ein positives `ΔW_syn` zeigt eine echte Synergie (geteilte Trasse, geringere Fixkosten, vermiedene Doppel-Eingriffe); ein negatives Vorzeichen markiert Kannibalisierung oder Engpassverstärkung. Horizont, Diskontsatz (1,8 % vs. 3,0 %) und Seed sind in allen vier Läufen identisch.

#### 3.4.1 Eindeutiges Kosten-Ledger und Anti-Double-Counting

Das Kosten-Ledger macht sichtbar, wie sich Kostensynergie und physische Netzinteraktion auseinanderhalten lassen, ohne Positionen doppelt zu zählen. Die buchhalterische Detailregel steht in der Methodik-Box.

> **Methodik-Box – Kosten-Ledger und Anti-Double-Counting:**
> Jeder der vier Läufe wird als vorzeichenbehaftetes Barwert-Ledger (`cost_ledger`, Mio. €) geführt; die Summe der PV-Zeilen `transport_benefit`, `transport_opex`, `tsb_capex`, `grid_redispatch_cost`, `grid_eens_cost`, `pv_energy_value` und `shared_corridor_cost_synergy` entspricht exakt dem Wohlfahrtsbarwert `W` (Toleranz `< 1e-3` Mio. €). Die Kopplungsrente wird getrennt ausgewiesen als `ΔW_syn = ΔW_Kostensynergie + ΔW_physische_Netzinteraktion + ΔW_Transport_CAPEX_Residuum`; das Residuum muss null sein. Kostensynergie aus geteilter Trasse/Korridor (`shared_corridor_cost_synergy`) entsteht nur im `joint`-Lauf, während physische Netzinteraktion ausschließlich aus den Interaktionen von Redispatch-/EENS-Kosten und PV-Energiewert zwischen Verkehrs-/Sektorkopplung und Netz entsteht. Im Referenzlauf ohne Verkehrs-/Sektoreffekt kann die Rente daher vollständig Kostensynergie sein.
>
> Disjunkte Rechnungsbasen verhindern Double-Counting: Redispatch wird nur auf `edge_curtailment_mw + converter_curtailment_mw + sector_uncoupled_mw` bepreist; Insel-/Bilanzabweichungen (`island_imbalance_mw`) werden nicht zusätzlich als Redispatch bepreist, während EENS ausschließlich aus unserved Energie (`eens_volume_mwh`) folgt. Der PV-Energiewert ist eine eigene Zeile (`capacity_mwp × Volllaststunden × €/kWh`) und wird nicht dem Verkehrsnutzen zugeschlagen; Verkehrsnutzen (CO₂ + externe Kosten), OPEX und CAPEX werden getrennt geführt. Ein deterministischer Guard (`double_counting_guard`) prüft alle Ledger- und Zerlegungsidentitäten sowie die Basisregeln; die Fault-Injection-Tests (`options.ledgerFaultInjection`: `island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) weisen nach, dass verletzte Regeln erkannt werden.


### 3.5 Modul-Schnittstelle und Fixture-Suite (`node --test`)

Der Netzrechenkern ist eine reine Funktion ohne DOM-Zugriff und liefert unter allen Locales identische Rohwerte. Die sechs Fixture-Bereiche und die CI-Kommandos sind in der Methodik-Box dokumentiert.

> **Methodik-Box – Modul-Schnittstelle und Fixture-Suite:**
> Der Kern ist eine reine Funktion `computePowerSimulation({ grid, costModel, trafficState, snapshot, preset, contingencies, options, regime, n1Mode })` ohne DOM-Zugriff. Sie arbeitet deterministisch und Locale-entkoppelt (Rohwerte identisch unter `de-DE`/`en-US`/`cs-CZ`/`pl-PL`). Die Fixture-Suite deckt sechs Bereiche ab:
>
> 1. **Mini-Raute (4 Knoten, parallele Kante `AC_12A/B`):** KCL `|Δ| < 1e-6` GW; PTDF-Linearität `f(2P)=2f(P)` und Superposition; LODF vs. Neu-Lösen `max|Δf| < 1e-4` GW; `isFinite()` für Flüsse und EENS.
> 2. **Vollnetz (23 Zonen):** Presets `wind_north`, `solar_south`, `dunkelflaute`, `fallback`; N-1 auf `hvdc_suedlink` + Konverterausfall.
> 3. **Snapshot-/Fallback-Vertrag:** 503/Timeout/fehlende Felder/vertauschte Einheiten → `status: "fallback"`, `show_live_badge: false`, `reference_flow_type: "cbpf"`, lauffähige Simulation.
> 4. **Konverter-Sättigung:** Zufluss > `converter_gw`/`hvdc_capacity_gw` → Drosselung, Curtailment > 0, Energiebilanz exakt.
> 5. **Kontrafaktuale:** Kopplungsrenten-Identität `< 1e-3` Mio. €; Monotonie bei Diskontsatz 1,8 % → 3,0 %.
> 6. **Kosten-Ledger & Fault-Injection:** Ledger-Identitäten `< 1e-3` Mio. €, `double_counting_guard.ok === true`, Kopplungsrenten-Zerlegung exakt; Fault-Injection (`island_double_count`, `shared_corridor_all_runs`, `pv_in_traffic`) muss den Guard auslösen.
>
> CI-Reproduktion: `COUPLING_DISCOUNT_RATE=0.018|0.030 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-*.json node --test tests/power_simulation.test.mjs`; `artifacts/` wird nicht versioniert, die Audit-JSONs werden als Workflow-Artefakt `coupling-rent-audits` hochgeladen. Single Source of Truth ist `js/power_simulation.js`, das deterministisch aus `js/power_core.mjs` erzeugt wird (`node scripts/build_power_umd.mjs`); der CI-Schritt `node scripts/build_power_umd.mjs --check` bricht bei Drift ab. `map.html` lädt den Adapter weiterhin synchron als klassisches `<script>`, ohne Bundler oder Build-Schritt für die Site.



### 3.6 MAUP-, Snapshot- und Modellgrenzen (Externe-Review-Abgrenzung)

Die Aggregation auf **23 Netzzonen** (`data/power_grid.json`) erzeugt ein Modifiable Areal Unit Problem (MAUP): Absolute Kantenflüsse, Engpass-Ränge und Allokationen hängen von der zonalen Aggregation und dem Knoten-Clustering ab und sind nicht auf ein voll aufgelöstes Höchstspannungsnetz übertragbar. Robust bleiben die Identitäten (KCL, Ledger-Summe, Kopplungsrenten-Identität `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`, Pool-/Topf-Konservierung) sowie relative Regimedifferenzen zwischen den vier Kontrafaktualen, sofern alle Läufe dieselbe Aggregation verwenden. Zonale Grenzen sind Modellannahmen; eine Sub-Zonen-/Knoten-Sensitivität bleibt offener Forschungsbedarf.

Der `power_snapshot` von Energy-Charts (Fraunhofer ISE; `public_power`/`cbet`) ist ein **einzelner zeitpunktbezogener Lastfluss-Snapshot** (letzter gültiger Zeitpunkt je Land), keine 8760-h-Zeitreihe. Die Live-PV-Leistung nutzt den Snapshot-Solarwert; EENS wird explizit mit `eens_hours` (Default 8760 h) und Redispatch-Kosten mit `redispatchHoursPerYear` (Default 1200 h) hochgerechnet. Chronologie, Rampen, Speicherdispatch, Wetterjahre und Inner-Day-Märkte werden nicht abgebildet; die Jahreshochechnung ist eine skalierte Kennzahl, keine zeitaufgelöste Simulation.

Für `cbpf`/`cbet` gilt ein klarer Fallback-Vertrag: `cbpf` (physikalischer Grenzfluss) ist die primäre Referenz für thermische Grenzwerte, `cbet` (Handelsfluss) dient als Marktreferenz. Bei HTTP 503, Timeout, Schemaabweichung, fehlenden Feldern oder vertauschten Einheiten gilt strikt `status = "fallback"`, `fallback_reason` gesetzt, `show_live_badge = false`, `reference_flow_type = "cbpf"` und eine lauffähige Simulation auf Fallback-Werten. Fallback-Werte sind `[Modellannahme]` und **keine Beobachtung**.

Das Modell ist eine verlustfreie **DC-/PTDF-/LODF-Planungsrechnung**, kein AC-Lastfluss und kein optimierter Lastfluss (OPF). Ausdrücklich nicht abgebildet sind Blindleistung, Spannungs- und Blindleistungsgrenzen, Kurzschlussleistung, Schutzsysteme, Transienten-/Winkelstabilität, sub-sekündliche Frequenz- und Regelleistungsdynamik, Netzentgelt-/Marktgleichgewichte, Redispatch-Optimierung und ein vollständiges TSO-Netz. EENS und VoLL sind explizite Planungsannahmen mit Sensitivitätsband; `cost_ledger`-Absolutwerte hängen von ihnen ab, während die geprüften Identitäten und Zerlegungen davon unabhängig exakt gelten. Die exakten Kommandos, Laufzeitumgebungen und erwarteten Kennzahlen stehen in `REPRODUCIBILITY.md`; `scripts/check_provenance.py` prüft Quellen, Annahmenmarker, Baulos-0-`pilot_only`-Trennung und Geometrien automatisiert im CI.

## 4. Falsifizierbarkeit und Limitationen

Die belastbarsten Aussagen dieses Papiers betreffen seine eigenen Grenzen. Wer sie verschweigt, verkauft ein Modell als Prognose; wer sie offenlegt, macht die verbleibenden Ergebnisse angreifbar und damit wissenschaftlich prüfbar. Die wichtigsten Grenzen sind:

- **Monte-Carlo-Pfade sind keine frequentistische Prognose.** Wahrscheinlichkeiten sind bedingte Szenario-Gewichte unter Annahmen; Verteilungsformen und Korrelationen sind setzbar und in `config/model_runs.json` offengelegt.
- **Bauzeit-, Rebound- und Genehmigungsrisiko.** Der ehrliche Modus weist Rebound (10 %), Stufe-9-Abzüge (13,36 %) und 3,5 Jahre Bauzeit separat aus (kombiniert −8.426,4 Mio. €); dynamische Nachfinanzierung und Genehmigungsverzögerungen bleiben offener Prüfbedarf. Ein 25-%-Risiko-Puffer ist kein Nachweis, sondern eine Sensitivität.
- **Schienen-Kannibalisierung.** Die Bahnreferenz bleibt fix; Verdrängungseffekte, Kapazitätswechselwirkungen und Umstiegsverluste sind nicht endogenisiert.
- **Rebound.** Die DfT-Evidenz (Kapazitätselastizität ~0,2; 10 % Kapazität → 1–4 % induzierter Verkehr; DfT 2018) stützt das Band 5–25 %, ersetzt aber kein Verhaltensmodell.
- **Planungsmodell statt Netzbetreiber-Lastfluss.** Die PTDF-/LODF-Rechnung nutzt gerundete Kapazitäten und synthetische Reaktanzen (`[Modellannahme]`); sie ersetzt keine operative Lastfluss- oder Netzsicherheitsrechnung der Übertragungsnetzbetreiber.
- **Datenqualität.** Energy-Charts kann 503 liefern; `cbet`/`cbpf` können abweichen; Monopol-, Schnittstellen- und Governance-Fragen sind qualitativ in Dokument 03 behandelt.
- **Partielle Nutzen-Kosten-Rechnung.** Die NKI/BCR-Werte sind eine Screening-Rechnung auf Basis einer Teilmenge an Nutzen und Kosten; Personenverkehrsnutzen, vermiedener Redispatch und Versorgungssicherheit sind nicht vollständig monetarisiert. Die Reverse-CBA-Rechnung in Abschnitt 7.4 macht die Größe dieser Lücke explizit, statt sie zu verschleiern.
- **Strategische Pfadgrenzen.** Das 576-Pfad-Raster ist diskret und vollfaktoriell; Umweg-, Verzögerungs- und Stranded-Asset-Kosten bei politischen Blockaden sowie Akzeptanz- und Genehmigungsrisiken als monetarisierte Größen fehlen (Abschnitt 7.3).

## 5. Quellen der Methodik und Literaturverankerung

Die Literaturbasis ist kein Dekor, sondern Teil der Modellarchitektur: Jede Methode, jede Datenquelle und jede Abgrenzung muss an einer nachprüfbaren Referenz hängen. Die folgende Übersicht nennt die zentralen Quellen, die 2026 ergänzt wurden; vollständige Metadaten, Geltungsansprüche und Prüfvermerke stehen in `data/sources.json`. Alle neuen DOIs wurden am 27.12.2026 über OpenAlex/Crossref und, wo möglich, über den DOI-Resolver oder offizielle ELI-/Behörden-URLs verifiziert; erfundene Titel oder Autoren sind ausgeschlossen.

| ID | Quelle (Kurzform) | Verankerung in diesem Dokument |
|---|---|---|
| `src_flyvbjerg_2003_megaprojects` | Flyvbjerg, Bruzelius & Rothengatter (2003), *Megaprojects and Risk*, DOI `10.1017/CBO9781107050891` | Optimism Bias, Referenzklassen-Prognose, Abschnitt 2 und 6 |
| `src_flyvbjerg_2014_megaprojects` | Flyvbjerg (2014), *What You Should Know About Megaprojects and Why*, DOI `10.1002/pmj.21409` | Iron Law of Megaprojects, Abwärtsverschiebung MC-P50, Abschnitt 2 und 6 |
| `src_haasnoot_2013_dapp` | Haasnoot et al. (2013), *Dynamic adaptive policy pathways*, DOI `10.1016/j.gloenvcha.2012.12.006` | DAPP-Grundlage der 576-Pfad-Analyse, Abschnitt 7 |
| `src_kwakkel_2016_rdm_dapp` | Kwakkel, Haasnoot & Walker (2016), *Comparing RDM and DAPP*, DOI `10.1016/j.envsoft.2016.09.017` | Einordnung von RDM und DAPP, Abschnitt 7 |
| `src_lempert_2002_decision_science` | Lempert (2002), *A new decision sciences for complex systems*, DOI `10.1073/pnas.082081699` | Robustheit unter tiefer Unsicherheit, Abschnitt 7 |
| `src_lempert_2003_rdm` | Lempert, Popper & Bankes (2003), *Shaping the Next One Hundred Years*, DOI `10.7249/MR1626` | RDM-Monografie, Abschnitt 7 |
| `src_stott_2009_dc_power_flow` | Stott, Jardim & Alsaç (2009), *DC Power Flow Revisited*, DOI `10.1109/TPWRS.2009.2021235` | Wirkleistungsnäherung und Nicht-Claims, Abschnitt 3 |
| `src_purchala_2005_dc_power_flow` | Purchala et al. (2005), *Usefulness of DC power flow*, DOI `10.1109/PES.2005.1489581` | Genauigkeitsgrenzen der DC-Näherung, Abschnitt 3 |
| `src_van_hertem_2010_hvdc` | Van Hertem & Ghandhari (2010), *Multi-terminal VSC HVDC for the European supergrid*, DOI `10.1016/j.rser.2010.07.068` | HGÜ-Schnittstellen und -Hürden, Abschnitt 3 und 6 |
| `src_hunt_2014_multi_utility_tunnels` | Hunt, Nash & Rogers (2014), *Sustainable utility placement via Multi-Utility Tunnels*, DOI `10.1016/j.tust.2012.02.001` | Bündelung von Infrastrukturen, Abschnitt 6 |
| `src_sce_reg_2003_1435` | Rat der EU (2003), *Verordnung (EG) Nr. 1435/2003 über die SCE*, EUR-Lex `eli/reg/2003/1435/oj` | Rechtsrahmen der Europäischen Genossenschaft, Abschnitt 6 |
| `src_yildiz_2014_citizen_financing` | Yildiz (2014), *Financing renewable energy infrastructures via financial citizen participation*, DOI `10.1016/j.renene.2014.02.038` | Bürgerbeteiligung und Genossenschaftsfinanzierung, Abschnitt 6 und 7 |
| `src_bauwens_2016_community_energy` | Bauwens, Gotchev & Holstenkamp (2016), *What drives the development of community energy in Europe?*, DOI `10.1016/j.erss.2015.12.016` | Empirie zu Energiegenossenschaften, Abschnitt 6 |
| `src_sainati_2020_spv` | Sainati et al. (2020), *Types and functions of special purpose vehicles in infrastructure megaprojects*, DOI `10.1016/j.ijproman.2020.05.002` | Asset-Splitting und SPV-Strukturen, Abschnitt 6 und 7 |
| `src_bvwp2030_methodenhandbuch` | Methodenhandbuch BVWP 2030 (BMDV) | NKI/NKV-Referenz, Diskontsatz, Abschnitt 1, 2 und 6 |
| `src_23` | CINEA Guide on economic appraisal for CEF-T transport projects | Inkrementelle Analyse, ENPV/ERR, Abschnitt 1 und 2 |
| `src_24` | EC Guide to Cost-Benefit Analysis / Vademecum 2021–2027 | 3 % ökonomischer / 4 % finanzieller Diskontsatz, Abschnitt 1 und 6 |
| `src_25` | ENTSO-E TYNDP 2024 CBA Implementation Guidelines | PTDF, N-1, EENS/VoLL, Monte-Carlo, Abschnitt 3 |
| `src_26` | DfT (2018), Latest Evidence on Induced Travel Demand | Rebound-Band, Abschnitt 4 |
| `src_21`, `src_22` | BNetzA NEP Strom; ENTSO-E TYNDP | Netzausbau- und Interkonnektor-Referenz, Abschnitt 3 und 6 |
| `src_pypsa_eur_hoersch_2018` | Hörsch et al. (2018), *PyPSA-Eur*, DOI `10.1016/j.esr.2018.08.012` | Abgrenzung zur 8760-h-Sektorkopplung, Abschnitt 6 |
| `src_ostrom_1990_commons` | Ostrom (1990), *Governing the Commons*, DOI `10.1017/CBO9780511807763` | Polyzentrische Governance, Abschnitt 6 |
| `src_uba_texte_50_2022`, `src_svr_jg_2024_25` | UBA Texte 50/2022; SVR-Jahresgutachten 2024/25 | Elastizitäts- und Engpass-Einordnung, Abschnitt 1 und 6 |
| `src_tent_reg_2024_1679` | Verordnung (EU) 2024/1679 (TEN-T) | Europäische Korridor- und Komplementärperspektive, Abschnitt 6 |

Reproduktion: `python3 scripts/run_uncertainty.py` → `data/uncertainty_summary.json` (Seed 20261225, N = 10.000, deterministisch identisch bei Wiederholung). Die Prüfung der Quellen- und Annahmenbasis erfolgt über `python3 scripts/check_provenance.py`.

## 6. Stand der Forschung, wissenschaftliche Abgrenzung & europäische TEN-V-Perspektive

Ein Projekt wie dieses steht nicht im leeren Raum. Es beansprucht Aufmerksamkeit an einer Schnittstelle, an der vier Forschungsstränge zusammenlaufen: die empirische Großprojektforschung, die Entscheidungstheorie unter tiefer Unsicherheit, die Energiesystem- und Netzmodellierung sowie die Governance- und Finanzierungsforschung. Der eigene Beitrag liegt nicht darin, diese Stränge zu wiederholen, sondern sie in einem offenen, deterministisch prüfbaren Werkzeug zu verbinden – und dabei die Grenzen jeder einzelnen Methode sichtbar zu lassen.

**Großprojekte und Nutzen-Kosten-Rechnung.** Die empirische Literatur zu Megaprojekten zeigt systematische Kostenüberschreitungen und Nutzenverkürzungen (Flyvbjerg et al. 2003, Flyvbjerg 2014). Standardisierte Nutzen-Kosten-Rahmenwerke wie das BVWP-2030-Methodenhandbuch und der EU-CBA-Leitfaden verlangen deshalb klare Kontrafaktuale, Sensitivitäten und die Offenlegung getroffener Annahmen (BVWP 2030, EC DG REGIO 2021, CINEA 2022). Das Papier orientiert sich an diesen Rahmenwerken, bleibt aber eine partielle Screening-Rechnung: Die NKI/BCR-Werte trennen Nutzen und Kosten, Bauzeit, Rebound und Unsicherheit, weisen jedoch keinen Personenverkehrsnutzen aus. Dass der isolierte Güterkorridor im Monte-Carlo-Median negativ kippt, ist daher kein Gegenargument, sondern das erwartete Ergebnis eines ehrlichen Stresstests.

**Robustheit unter tiefer Unsicherheit.** Eine einzelne Wirtschaftlichkeitsrechnung beantwortet die Frage, ob ein Projekt unter einer Zukunft rechnet; sie beantwortet nicht, welche Entscheidung trägt, wenn sich Rahmenbedingungen ändern. Die Dynamic-Adaptive-Policy-Pathways-Methode (DAPP) systematisiert adaptive Handlungspfade mit Abzweigen, Signposts und Trigger-Punkten (Haasnoot et al. 2013); Robust Decision Making (RDM) sucht Strategien, die über viele plausible Zukünfte statt über eine Punktschätzung hinweg stabil bleiben (Lempert 2002, Lempert et al. 2003). Beide Ansätze teilen die Abkehr vom „einen Optimum“; Kwakkel et al. arbeiten die Unterschiede in der expliziten Abfolge adaptiver Pfade und der Signpost-Logik heraus (Kwakkel et al. 2016). Die 576-Pfad-Rechnung in Abschnitt 7 übersetzt diese Logik in ein endliches, vollständig ausgewertetes Entscheidungsraster – mit dem bewussten Preis, dass zwischen den diskreten Stufen nicht interpoliert wird.

**Energienetze, HGÜ und Trassenbündelung.** Die Netzplanung stützt sich auf die europäische TYNDP- und deutsche NEP-Systematik (BNetzA NEP, ENTSO-E TYNDP, ENTSO-E/ENTSOG 2025). Für die Wirkleistungsflüsse der 576 Pfade nutzt das Modell die DC-PTDF-Näherung, deren Stärken und Grenzen in der Fachliteratur klar beschrieben sind (Stott et al. 2009, Purchala et al. 2005). Multi-Terminal-HGÜ bringt zusätzliche technische und regulatorische Hürden mit sich (Van Hertem & Ghandhari 2010); die Bündelung verschiedener Infrastrukturen in einem gemeinsamen Korridor kann Synergien erschließen, verlangt aber abgestimmte Planung und Betriebsführung (Hunt et al. 2014). Gegenüber PyPSA-Eur, das die europäische Strom- und Sektorkopplung über 8760 Stunden optimiert (Hörsch et al. 2018), erhebt der DC-PTDF-Kern keinen Anspruch auf chronologische Optimierung. Sein Beitrag ist die exakte, doppelzählungsfreie Accounting-Identität, die Kostensynergie und physische Netzinteraktion trennt.

**Governance, Genossenschaft und Asset-Splitting.** Die Europäische Genossenschaft (SCE) ist durch die Verordnung (EG) Nr. 1435/2003 rechtlich gerahmt (VO (EG) 1435/2003); Ostrom liefert die theoretische Grundlage für polyzentrische Governance und kollektive Eigentumsregeln (Ostrom 1990). Empirische Arbeiten zu Bürgerbeteiligung und Energiegenossenschaften zeigen, welche Finanzierungspotenziale, aber auch welche Skalierungs- und Governance-Grenzen bürgerschaftliche Modelle haben (Yildiz 2014, Bauwens et al. 2016). Für Infrastrukturgroßprojekte ist zudem bekannt, dass Special Purpose Vehicles (SPV) Risiken, Finanzierungsansprüche und Haftung trennen und damit Asset-Splitting erst bankfähig machen können (Sainati et al. 2020). Genau daraus folgt die in Abschnitt 7 und im Executive Brief gezogene Konsequenz: Eine SCE kann regulierte, cashflow-stabile Teil-Assets tragen, aber nicht die gesamte operativ defizitäre Trasse.

**Vergleich mit Referenzklassen.** Die Matrix verortet das Vorhaben gegenüber vier Referenzklassen (BVWP 2030, Flyvbjerg 2014, Ostrom 1990, UBA 2022, SVR 2024/25, Hörsch et al. 2018, NBS Dresden–Prag, UBA MK 4.0).

| Bewertungsdimension | TSB Europa-Backbone | Cargo Sous Terrain (CST) | NBS Dresden–Prag | BVWP 2030 / UBA MK 4.0 | PyPSA-Eur |
|---|---|---|---|---|---|
| Systemtyp & Fokus | Aufgeständerter automatisierter Güter- und HGÜ-Korridor entlang Autobahnen inkl. Baulos 0 | Vollautomatisiertes unterirdisches Tunnelsystem für palettierte/kleinteilige Güter | Konventionelle Schienen-Neubaustrecke inkl. Erzgebirgsbasistunnel | Normatives NKA-Rahmenwerk für Bundesverkehrswege (NKI, NKV/BCR) | Sektorübergreifendes Optimierungsmodell für das europäische Energiesystem |
| Trassierung & Fläche | Aufgeständert, Bündelung an A3/A6/TEN-V, Vor-Kopf-Bau, geringe Versiegelung | Vollständig unterirdisch, hoher Tunnelanteil, oberirdisch nur Hubs | Langer Basistunnel, Eingriffe an Portalen, lange Planungs-/Bauzeiten | Keine eigene Trasse; bewertet Eingriffe, Bauzeit und Flächenverbrauch | Knoten-Kanten-Netzmodell auf ENTSO-E/OSM-Basis |
| Güter- vs. Personen-Nutzen | Reiner Güterverkehr (Container/BDF), kein Personenverkehr | Reiner Güterverkehr (Paletten/Behälter, keine 40-ft-Seecontainer) | Mischverkehr: Personen- und Güterverkehr (zentrale TCO-Grenze) | Bewertet Personen- und Güterverkehr über gemeinsame Module | Kein physisches Verkehrs- oder Logistik-Routing |
| Sektorkopplung & Energie | Explizit integriert: HGÜ, Fahrweg-PV, cost_ledger mit Kostensynergie vs. Netzinteraktion | Sekundär (lokale Energie/Abwärme), kein überregionales HGÜ-Backbone | Keine gekoppelte HGÜ-Funktion; reguläre Bahnstromversorgung | Klimakosten (CO₂), aber keine gekoppelte Netzengpassbewertung | Kernkompetenz: Sektorkopplung über 8760 h (Strom, Wärme, H₂, Speicher) |
| Ökonomische Methodik | NKI/BCR getrennt, 1,8 %/3,0 %, MC N=10.000, Bauzeit-/Rebound-Abzüge, diskontierter TCO | Privatwirtschaftlicher Business Case (CAPEX/OPEX, Tarif), keine offene NKA | Standardisierte BVWP-NKA (NKV > 1,0), hohe Bauzeit-/Tunnelkostensensitivität | Goldstandard deutscher Infrastruktur-NKA (Diskontsatz 1,7 %, externe Kosten) | Systemkostenminimierung (CAPEX+OPEX, Schattenpreise), keine Verkehrs-NKA |
| Finanzierung & Governance | SCE: Zwei-Stufen-Pool, Tranchen T0/T1/T2, ausführbare Anti-Übernahme-Guards | Privatwirtschaftliche AG (UGüTG), klassische Kapitalbeteiligung | Haushalts-/EU-CEF-Finanzierung durch Bund/DB/Tschechien | Keine Finanzierungs- oder Eigentumsarchitektur | Keine Finanzierungs-, Tranchen- oder Governance-Schicht |
| Modellklasse & Reproduzierbarkeit | 100 % Open Source, node:test, Fault-Injection, REPRODUCIBILITY.md, 7 Sprachen | Proprietäre Gutachten/Machbarkeitsstudien, kein offener Code | Öffentliche Bewertungen, aber nicht als ausführbares Repo reproduzierbar | Öffentliche Methodenhandbücher, proprietäre Verkehrsmodelle | Open-Science-Goldstandard: offener Python-Code, offene Daten |
| Zentrale Limitation | Exogene Verlagerungsvorgaben (kein Nachfragemodell); DC-PTDF-Snapshot statt 8760 h; TSB-Cargo-Parameter teils unvalidiert | Hohe Tunnel-CAPEX, lange Vorlaufzeit, keine Intermodal-Container | Sehr lange Bauzeit, Kostenrisiken (Optimism Bias), keine Energienetz-Synergie | Bildet Sektorkopplung und genossenschaftliche Risikoallokation nicht ab | Keine Güterverkehrs-Backpressure-, Terminal- oder Planungsrechtmodellierung |

Gegenüber Cargo Sous Terrain vermeidet die Bündelung entlang bestehender Autobahnen extremen Tunnel-CAPEX und ermöglicht Container-Kompatibilität sowie einen startfähigen Pilot-Nukleus, ohne vorherigen Vollausbau. Gegenüber PyPSA-Eur bleibt der Beitrag auf die doppelzählungsfreie Accounting-Identität und die integrierte Verkehrs-/Netz-Szenariorechnung begrenzt. Und gegenüber einer rein qualitativen Governance-Literatur übersetzt das Modell Tranchen-Staffel, Transfer-Reset, Art. 59 SCE-VO und 10-%-Core-Cap in deterministisch testbare, gegen Fault-Injection gehärtete Invarianten – unter dem ausdrücklichen Vorbehalt, dass die rechtliche Ausgestaltung noch der Counsel-Prüfung bedarf.

**Einordnung in die europäische TEN-V-Infrastrukturlandschaft (Stand 2026).** Ein europäisches Güter- und HGÜ-Backbone darf nicht gegen bereits im Bau befindliche Großprojekte geplant werden, sondern muss sich komplementär in die revidierte TEN-V-Architektur (Verordnung (EU) 2024/1679) einfügen (VO (EU) 2024/1679). Die Bestandsaufnahme trennt zwischen Korridoren, an die lediglich angedockt wird, und strukturellen Engpässen, in denen ein aufgeständertes, spurweitenunabhängiges System einen Systemvorteil liefern kann (SCSNE 2026, Rail Baltica 2026, JASPERS/EIB 2023).

| Großprojekt / Korridor | Projektstand (Ende 2026) | Strategische Einordnung für TSB Europa-Backbone |
|---|---|---|
| Canal Seine-Nord Europe (Frankreich) | Im aktiven Bau (Schleusen Montmacq/Oisy-le-Verger, Somme-Kanalbrücke vergeben); Inbetriebnahme 2033–2034 | Kein Parallelbau, sondern Schnittstelle: Westeuropa stärkt die Wasserstraßenanbindung Paris–Nordseehäfen; TSB ergänzt im mitteleuropäischen Binnenland als schnelle, trockenheitsresistente Querverbindung. |
| Rail Baltica (Baltikum–Polen) | Über 40 % (~270 km) der Phase-1-Hauptstrecke im Bau/baureif; realistisches Betriebsziel im Sept. 2026 in den EU-Haushaltsrahmen 2028–2034 verschoben (formale EU-Frist 2030) | Andock-Knoten und Kostenreferenz: Belegt Zeit- und Kostenrisiken klassischer Neubaustrecken (Optimism Bias nach Flyvbjerg). TSB baut nicht parallel, sondern dockt über polnische Knoten (z. B. Warschau/Krakau) an das Normalspurnetz an. |
| Lissabon–Madrid & italienischer Stiefel | Fokus auf nationale Hochgeschwindigkeits-, Mischverkehrs- und Spurweiten-Lückenschlüsse | Geringer Zusatznutzen für Kernstufen: Für die bayerisch-mitteleuropäische Engpassachse nachrangig; in Italien bleibt primär die Alpenquerung zu den Nordadria-Häfen (Triest/Koper) relevant. |
| Rhein–Donau & Ostsee–Schwarzes Meer–Ägäis (Rumänien, Moldau, Ukraine/Odessa) | Seit TEN-V-Revision offiziell über Lwiw–Odessa und Bukarest–Chișinău–Odessa angebunden; Moldau 98 % Breitspur (1520 mm) und nicht elektrifiziert; JASPERS schätzt 1435-mm-Backbone für Ukraine/Moldau auf 11,5–15 Mrd. €; Machbarkeit Ungheni–Chișinău erst Anfang 2028 | Größter strategischer Langfrist-Hebel (Perspektive 2035+): Schließt die Strukturbrüche, an denen konventionelle Bahn und Binnenschifffahrt über Jahrzehnte scheitern (Spurweitenwechsel 1435/1520 mm + Donau-Niedrigwasser). |

Die Komplementaritätsregel folgt aus dieser Bestandsaufnahme: Zuerst entlastet der kurzfristige Nukleus Baulos 0 Bayern lokale Engpässe (Feucht/A6, bayernhafen Nürnberg/GVZ) und überbrückt wetterunabhängig den niedrigwasser- und schleusenanfälligen Donau-Oberstrom bis Regensburg. Danach kann ein mitteleuropäisches Kreuz (Stufen 1–5) entlang überlasteter TEN-V-Autobahnen Richtung Prag, Wien und Budapest andocken, ohne zu Canal Seine-Nord Europe oder Rail Baltica in Parallelkonkurrenz zu treten. Langfristig (Perspektive 2035+) bietet ein Südost-Ast über Regensburg → Wien/Budapest → Rumänien (Constanța) bzw. als Donau-Abkürzung über Moldau nach Odessa drei strukturelle Vorteile: Spurweitenunabhängigkeit ohne milliardenschweren Umspurungs-Engpass, Wetter- und Klimaresilienz sowie synchronisierte Energie-Sektorkopplung. Diese Option ist bewusst nicht Teil des kurzfristigen Business Case von Baulos 0 und geht nicht in die deterministischen NKI-/BCR- oder Monte-Carlo-Kennzahlen ein; sie bleibt eine dokumentierte strategische Ausbauoption.

## 7. Strategische Pfadanalyse: von 576 Pfaden zu robusten Entscheidungen (v1.4.0)

Eine einzelne Wirtschaftlichkeitsrechnung beantwortet die Frage, ob ein Projekt unter einer Zukunft rechnet; sie beantwortet nicht, was zu tun ist, wenn sich Strompreise, Kapazitäten oder politische Mehrheiten ändern. Genau dafür liefert die Entscheidungstheorie unter tiefer Unsicherheit zwei Werkzeuge: DAPP denkt Handlungen als Abfolge adaptiver Pfade mit Abzweigen und Triggern (Haasnoot et al. 2013), RDM sucht nach Strategien, die über viele plausible Zukünfte hinweg robust abschneiden (Lempert 2002, Lempert et al. 2003). Die 576-Pfad-Rechnung überträgt beide Ideen auf das Planungsspiel: In fünf Runden zu Trasse, Energie, Kapazität, Netzkopplung und Finanzierung werden alle $4 \times 4 \times 4 \times 3 \times 3 = 576$ Pfade deterministisch auf demselben Rechenkern (`js/economics.js`) ausgewertet (`scripts/solve_game.mjs`, `data/game_runs.json`, `data/game_pareto.json`, Schema 1.4.0, Provenance mit UMD-SHA-256 und Commit). Bei gleichen Primärwerten gilt ein deterministischer Tie-Breaker: NKI (Toleranz $10^{-6}$) → Pareto-Optimalität → Min-DSCR (N/A zuletzt) → geringerer Förderbedarf → weniger Risiko-Flags → lexikografischer Pfad. Dadurch werden scheinbare Gleichstände nicht mehr zufällig lexikografisch aufgelöst; `top_nki[0]` und `best_h2_free` sind identisch der Pareto-Punkt `C,C,C,B,C` (NKI −4.213,9 Mio. €, BCR 0,468, Min-DSCR +0,243, Förderbedarf 92,38 %).

### 7.1 Klassifikation: High-Confidence Core Levers vs. Contingency Levers

Als strenges No-Regret-Kriterium gilt ein Anteil von $\ge 95\,\%$ im obersten NKI-Dezil (`is_no_regret`). Keine Einzeloption erreicht aktuell diese Schwelle. Das ist kein Schönheitsfehler, sondern ein zentraler Befund: Das Projekt besitzt keine bedingungslos dominante Einheitslösung. Zur operativen Priorisierung wird die Dominanz deshalb zweistufig differenziert:

- **High-Confidence Core Levers ($\ge 70\,\%$ Top-Dezil-Anteil):** Runde 1 = `C` (79,3 %) und Runde 2 = `C` (74,1 %). Beide Entscheidungen liefern gemeinsam **+4.568,8 Mio. € NKI** gegenüber der v1.3.1-Baseline und bilden den robusten Kern für Baulos 0.
- **Context-Dependent / Contingency Levers (Runden 3–5):** Die Top-10-%-Anteile liegen zwischen 31,0 % und 44,8 %. In diesen Runden sind die NKI-Beiträge der besten Optionen identisch (Runde 3: `A`/`C`/`D` jeweils +480,4 Mio. €; Runde 4: `A`/`B` jeweils +63,1 Mio. €; Runde 5: `A`/`C` jeweils +66,1 Mio. €). Die Wahl steuert primär Finanzierungs- und Risikostruktur (Min-DSCR, Förderlücke, Netzkopplung) und bleibt politisch anpassbarer Handlungsspielraum.

Diese Zweiteilung macht die strategische Logik für Politik und Laien lesbar: Runde 1 und 2 entscheiden über die volkswirtschaftliche Substanz, Runde 3 bis 5 über die finanzielle und politische Überlebensfähigkeit. Sie ist zugleich eine Absage an die Vorstellung, ein einzelner Hebel könne das gesamte Projekt retten.

### 7.2 Pareto-Dimensionen, Skalen-Trade-off und N/A-Semantik

Die 6 nicht-dominierten Pfade (Abb. 12) spannen einen fünfdimensionalen Zielraum auf: **NKI, BCR, Min-DSCR, öffentlicher Förderbedarf und diskontierte TCO-Differenz**. Zwei strukturelle Effekte sind bei der Interpretation zu beachten. Erstens erzeugt die Kombination aus absolutem NKI und relativem BCR bei negativem NKI ($\text{NKI} = B - C < 0$) einen Skalen-Trade-off: Ein höheres Nutzen-Kosten-Verhältnis kann bei größerem Investitionsvolumen mit einem höheren absoluten Verlust einhergehen. Deshalb stehen das absolute NKI-Optimum `C,C,C,B,C` (−4.213,9 Mio. €, BCR 0,468) und das relative BCR-Optimum `D,C,B,A,C` (−6.132,5 Mio. €, BCR 0,533, inkl. H2-Forschungsrisiko) nebeneinander; in der klassischen Wohlfahrtsökonomie dominiert bei Budgetrestriktion das BCR, bei freiem Budget der NKI. Zweitens bleiben politische Akzeptanz-, Genehmigungs- und Preisdeckelrisiken (`political_price_cap_dependency`, `uncoupled_stub`, `h2_open_research_question`, `high_public_funding_gap`) diskrete Risk-Flags und werden nicht als eigene Optimierungsdimension oder Strafkosten eingepreist. Alle sechs Pareto-Punkte weisen eine Abhängigkeit von politischen Preisdeckeln auf; H2-freie Pfade sind explizit über `best_h2_free` gekennzeichnet.

Schuldenfreie Pfade (Min-DSCR = N/A) verlangen eine eigene Semantik. Bei Runde 5 = `A` (100 % Zuschuss) entfällt der Schuldendienst; `min_dscr` wird deshalb als `null` (N/A) und nicht als 0 geführt. In `lever_dominance` wird `mean_delta_dscr` ausschließlich über Pfade mit definiertem DSCR gemittelt; für R5 = `A` ist der Wert `null`, für R5 = `C` +0,596. Dies verhindert eine künstliche DSCR-Verzerrung durch einen 0-Sentinel und macht transparent, dass ein schuldenfreier Pfad keine Schuldendienstdeckung braucht.

### 7.3 Grenzen der diskreten Rollout-Brücke (Abb. 14)

Das 576-Pfad-Raster ist vollfaktoriell über diskrete Hebelstufen definiert; nichtlineare Kipppunkte zwischen den Stufen (z. B. kritische Netzlast- oder Finanzierungsschwellen) werden nicht interpoliert. Die `rollout_bridge` (Abb. 14) endet auf dem NKI-optimalen Pareto-Punkt `C,C,C,B,C` (nicht auf einem dominierten modalen Pfad); Schritte 1–2 liefern die NKI-Substanz, Schritte 3–5 sind NKI-neutral und steuern Min-DSCR/Förderbedarf. Sie modelliert derzeit **keine Umweg-, Verzögerungs- oder Stranded-Asset-Kosten**, falls politische Blockaden eine temporäre Ausweichroute erzwingen; Akzeptanz- und Genehmigungsrisiken bleiben Risk-Flags. Die ausgewiesenen Schrittgewinne sind daher komparativ-statische Potenziale, keine voll dynamischen Pfadabhängigkeitskosten. Für die Governance heißt das: Die SCE kann regulierte, cashflow-stabile Teil-Assets (z. B. HGÜ-Netzentgelte, lokale Energie-/Terminal-Module) tragen, nicht aber die gesamte Trasse; die empirische SPV- und Genossenschaftsliteratur stützt diese Trennung von Risiko, Finanzierung und Haftung (Sainati et al. 2020, Yildiz 2014, Bauwens et al. 2016).

### 7.4 Reverse-CBA: Break-even der ausgeklammerten Non-Claims

Die folgende Rechnung beantwortet ausschließlich die Frage, welcher zusätzliche Barwertnutzen nötig wäre, um die politische Förderschwelle $\text{BCR} = 1{,}0$ zu erreichen. Sie unterstellt **keine** Aufteilung auf einzelne Non-Claims und keine zusätzlichen Annahmen. Der heute angesetzte Jahresnutzen enthält den CO₂-Schattenpreis (65,3 Mio. €/a bei 300 €/t) und weitere externe Kosteneinsparungen (36,3 Mio. €/a); zusätzlich zu erschließen sind u. a. Personenverkehrs-Reisezeitgewinne, vermiedener Redispatch/Netzentlastung und Versorgungssicherheit.

| Auslegung (honest) | PV-Kosten (Mio. €) | PV-Nutzen (Mio. €) | NKI (Mio. €) | BCR | ΔPV bis BCR 1,0 (Mio. €) | Δ pro Jahr (Mio. €/a) | Ziel-Jahresnutzen (Mio. €/a) |
|---|---:|---:|---:|---:|---:|---:|---:|
| P1-Baseline | 12.492,0 | 3.709,4 | −8.782,7 | 0,297 | 8.782,7 | +240,6 | 342,2 |
| `C,C,C,B,C` (bester H2-freier Pareto-Punkt) | 7.923,2 | 3.709,4 | −4.213,9 | 0,468 | 4.213,9 | **+115,4** | 217,0 |
| `C,C,C,C,C` (Finanzierungs-Punkt) | 8.301,9 | 3.709,4 | −4.592,5 | 0,447 | 4.592,5 | +125,8 | 227,4 |
| Baulos 0 (ehrlich, 112,5 km) | 8.905,6 | 2.022,9 | −6.882,7 | 0,227 | 6.882,7 | +198,9 | 257,4 |

*Berechnung:* ΔPV = PV-Kosten − PV-Nutzen = −NKI; Δ pro Jahr = ΔPV / PV-Faktor (60 Jahre, 1,8 % real: 36,5071 für P1-Pfade; 34,6046 für Baulos 0 mit 3,5 Jahren Bauzeit). Quelle: `js/economics.js` (`computeProjectEconomics`, `computeBaulos0BusinessCase`) auf `data/cost_model.json`; alle Werte deterministisch ohne Zusatzannahmen. Der beste H2-freie Pareto-Pfad müsste demnach zusätzlich **115,4 Mio. €/a** an heute nicht bewerteten Nutzen erschließen (Jahresnutzen 101,6 → 217,0 Mio. €/a); ob dies durch Personenverkehr, Redispatch-/Netzentlastung und Versorgungssicherheit erreichbar ist, bleibt offene Forschungs- und Politikfrage.

### 7.5 Kalibrierungs-Overlay: 23 Zonen, 8760 h, ausdrücklich kein Vollstack

`data/calibration_surrogate.json` führt `power_grid_pypsa` als **kalibriertes 23-Zonen-/8760-h-DC-Lopf-Overlay** (`pypsa_23zone_overlay`, `23_zone_8760h_dc_lopf_not_full_pypsa_eur`; `artifact_sha256 = 2a466595…`). Der vollständige PyPSA-Eur-Stack bleibt unter `power_8760h` mit Status `pending_offline_run` offen. Die Overlay-Metrik `redispatch_relief_mio_a = 2.677,996` ist eine gesellschaftliche Sensitivität (120 €/MWh × 1/2·Σ|Δp|); `data/canonical_metrics.json` führt `avoided_redispatch_and_grid_relief` ausdrücklich unter `unmodeled_non_claims`. Deshalb wird der Wert in der Quartals-Kampagne nur als Info-Hinweis „nicht bilanziert“ gezeigt und nicht mit einem 60-Jahres-Barwertfaktor in `balance_mrd` oder `present_value_net_mio` eingerechnet.

