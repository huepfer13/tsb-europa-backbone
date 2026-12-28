# TSB Europa-Backbone (Güterverkehr)

Interaktives, statisches GitHub-Pages-Projekt zum Konzept **„TSB Europa-Backbone (Güterverkehr)“**: Portal-Startseite (`index.html`), wissenschaftliches Konzeptpapier (`paper.html`), interaktive Vollbild-Karte & Simulation (`map.html`), deterministisches Planungsspiel (`game.html`, 576 Pfade), offene Live-Verkehrs- und Stromdaten, Stromverbund-/HGÜ-Layer mit Sektor-Kopplung, Varianten- und Kostenmodell sowie NUTS-2-Wohlstandsanalyse. Kein Build-Step, kein Tailwind, keine API-Keys.

**GitHub-Pages-URL:** `https://huepfer13.github.io/tsb-europa-backbone/` · **Version:** `v1.7.1` (Branch `main`, Commit `65ce7df`) · **Zitierformat:** `CITATION.cff`

## Was die Anwendung bietet

- **Portal-Startseite (`index.html`):** 4 Zonen für den schnellen Einstieg – Hero mit Kernbotschaft, Sprachumschalter (7 Sprachen) und Direktlinks zu Karte/Arbeitspapier, Stakeholder-Kacheln (Politik, Bürger, Wirtschaft, Wissenschaft) mit Markdown-Reader für `EXECUTIVE_BRIEF_Baulos0.md`/`BUERGER_FAQ_Baulos0.md`/`REPRODUCIBILITY.md`, Presse-Kit mit kopierbarer Boilerplate und Changelog-basiertem News-Feed sowie Open-Source-Mitmachaufruf. Die ehrliche Modellierung weist für P1 einen Brutto-NKI von **−8.782,7 Mio. €** (BCR **0,297**) und einen MC-Median von **−11.381,5 Mio. €** aus; im ehrlichen P1-Referenzfall ist die Ausschüttung in **100 %** der Modellwelten gesperrt (Min-DSCR −1,772 Basis / −1,574 All-on), der Förderbedarf liegt bei **100 %** des PV-CAPEX.
- **Wissenschaftliches Paper (`paper.html`):** 8 Kapitel mit Abstract, Hypothesen, Methodik, Tabellen, Limitationen, Literaturverzeichnis, Dark-/Light-Mode, sticky Inhaltsverzeichnis, **7 lazy-geladenen Embedded-Karten** (`iframe` auf `map.html?embed=1&…`), interaktivem **TCO-/NKI-/BCR-Rechner** (ehrlicher Modus, diskontierter TCO, symmetrische OPEX-Sensitivität; `p1-tco-adv` bindet auf den diskontierten TCO-Unterschied **+1.041,4 Mio. €**) und getrenntem Bereich **Betriebswirtschaft & Finanzierbarkeit (4 %)**: FNPV(C), FIRR, Min-DSCR, DSCR-Status und Funding Gap (Mio. € / %), klar getrennt von ENPV/BCR (1,8 %/3,0 %); dazu das Kapitel **Stand der Forschung & Abgrenzung** und **14 deterministische, datengetriebene Diagramme** aus `data/chart_series.json` (Schema 1.3.1) inkl. Modell-Evolutions-/Ablations-Bridge, Strompreis-/Diskontsatz-/Traffic-Modulation, Monte-Carlo-Quantilen, EU-DEM-25m-Profilen und Autobahn-Dämpfungsledger.
- **Interaktive Karte (`map.html`):**
  - 41 reale Güterumschlagplätze (Seehäfen, KV-Bahnhöfe/GVZ, Binnenhäfen, Super-Knoten Bayernhafen Nürnberg/Feucht) mit eigenen SVG-Icons, skaliertem Druckpuls, TSB-Entlastung und Backpressure-Magenta.
  - 18 Transit-Autobahnen mit Vergleich „ohne TSB“ vs. „mit TSB“, LKW-Ersparnis, Live-Dämpfung und Trichter-/Rebound-/Backpressure-Ausweis. Das Coverage-Ledger unterscheidet **9 heuristisch API-zugeordnete** Korridore (Band ±10 %, nicht kalibriert) und **9 Modell-Extrapolationen** (Band ±15 %); MW4 ist korrekt als A3/A8/A9 ausgewiesen.
  - Bestandsnetze als Tabu-Layer: TEN-T-Schiene, 10 Binnenwasserstraßen/Kanäle, 3 Short-Sea-Autobahnen; TSB-Netztopologie mit 11 Pilottrassen, 10 Makro-Rauten, 8 Querstreben, 10 Ausbaustufen 2026–2055.
  - **Simulation „besser UND schlechter“:** Güterwachstum, TSB-Verlagerungsquote, Terminal-Umschlagleistung, Rebound-Elastizität, Live-Störungen, N-1-Störungstest, Reset; physikalische Kantenkapazität **5.760 LKW-Äq./Tag je Doppelspur** (180 Container/h·Richtung) mit Engpass-/Spill-Ausweis.
  - **Stromverbund & HGÜ (525 kV):** Baseline-HGÜ, 380-kV-Grenzkuppelstellen, TSB-gekoppelte 525-kV-Kanten, 4 Lastszenarien, Sektorkopplung, ehrliche Konverter-Sättigung/Curtailment und N-1-Click-to-Fail.
  - **Trassenvarianten A/B/C:** Variante B wurde mit **EU-DEM-25m-Profilen** geprüft; die Maximalsteigungen **27,247 % (P1-B, 162,955 km)**, **12,691 % (P2-B, 268,446 km)** und **15,037 % (P3-B, 165,577 km)** widerlegen die 10-%-Annahme. Variante B ist als `contradicted_by_dem_profile_requires_retracing` markiert; CAPEX/OPEX/NKI nutzen die DEM-Länge. H2 (`45 m / 10 % / 150 km/h`) bleibt `open_research_question`/`unvalidated`.
  - **Multi-Utility-Korridor:** PV am Fahrweg, HGÜ-Kofinanzierung (Finanzierungstransfer, NKI-/TCO-neutral; Brutto-CAPEX bleibt Ressourcenbasis), Dark-Fiber-Pacht, punktuelle Wärme/Anergienetze und SHM.
  - **SCE-Genossenschaftsmodell & Cashflow-Bridge:** Zwei-Stufen-Pool (65 % direkt / 35 % Netzausgleich), getrennte Energie-/Güter-Töpfe, Tranchen (`T0` 1,50 / `T1` 1,25 / `T2` 1,00) und Schutzregeln gegen Übernahmen (im Code getestet, satzungsrechtlich offen/counsel-vorbehalten). Verteilung ausschließlich realer Cashflows aus `cashflowLedger`; `transport_benefit` ist gesperrt, bei DSCR < 1,0 greift die Cash-Trap (alle Ausschüttungen 0); `no_welfare_shadow_payout`, `senior_debt_precedence`, `fcfe_conservation` und Fault-Injections getestet.
  - **Baulos 0 – Nukleus Bayern:** eigener Business Case (112,5 km = 38 + 6,5 + 68 km; 8.500 LKW/Tag; Pilot-Baulogistik `[-2,0; -0,5]` Mio. €/km; Flotte 72 Mio. €). Kanonisch: Brutto-ENPV −6.844,6 Mio. € (BCR 0,265), ehrlich **−6.882,7 Mio. € (BCR 0,227)**, FNPV(C) −5.021,471 Mio. €, Min-DSCR −1,469, Funding Gap **100,0 %**, strikt getrennt von P1.
  - **Bankability & Finanzkern (W1):** strikte Trennung Volkswirtschaft (ENPV/NKI/BCR) und Betriebswirtschaft (FNPV(C) @ 4 % real, FIRR, Min-DSCR, DSCR-Zonen, Cash-Trap, Funding Gap 0–100 %). OPEX = 2,2 % des Brutto-CAPEX **plus Betriebsstrom 160,665 Mio. €/a** (1.147,6 GWh/a × 0,14 €/kWh; Sensitivität 0,06–0,14 €/kWh = 68,9–160,7 Mio. €/a). Flottenkorrektur: genau 1× Initialflotte (t=0), 2× Ersatz (Jahre 20/40), 1× Stator (Jahr 30) = 3 Flottenkäufe. P1 Basis ehrlich: FNPV −7.627,311 Mio. €, Funding Gap 100,0 %, Min-DSCR −1,772; All-on ehrlich: FNPV −7.143,918 Mio. €, Funding Gap 100,0 %, Min-DSCR −1,574.
  - **TCO (diskontiert 1,8 %, inkl. einer Initialflotte und Re-CAPEX):** TSB **13.758,3 Mio. €** vs. Schiene (NBS-Basis 5.600 Mio. €) **14.799,8 Mio. €** = **+1.041,4 Mio. €**; undiskontiert 20.094,9 vs. 20.720,0 Mio. € = +625,1 Mio. €; symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = +2.537,0 Mio. € undiskontiert (+2.204,7 Mio. € diskontiert).
- **W5 – DSCR-Pfad & Bankability-Szenarien:** `computeBankabilitySensitivity()` für P1 Basis/All-on und Baulos 0. Wegen negativen EBITDA nach Stromkosten erreicht kein Zuschuss im Band 10–85 % DSCR ≥ 1,20; Break-even-Zuschuss am Rand 100 % (schuldenfrei), HGÜ-Pacht-Break-even 249,6515 Mio. €/a (P1 All-on) / 198,5426 Mio. €/a (Baulos 0), Take-or-Pay nicht erreichbar (null). MC-W5-Szenarien: `P(DSCR >= 1,2) = 0,0 %`, Verteilung 100 % gesperrt.
- **W6 – Dreiteiliger Speditions-Container-Tarif & E-Lkw-Gegenprobe:** Slot/Maut 26 ct/km (20–35), Traktion/Leitbetrieb 18 ct/km (14–28), Terminal-Handling 35 €/Container (25–55), Take-or-Pay-Staffeln 0/5/10 % über `goods_pot_points`. Post-2031-Post-Window offen (`null`, `postWindowTollPending = true`).
- **Deterministische Diagramme & Chart-Schema:** `scripts/export_chart_series.mjs` erzeugt `data/chart_series.json` (Schema 1.3.1, Provenance, `model_evolution`-Ablation, `modulation_series` für Energiepreis, Diskontsatz, Traffic-Kopplung, Monte-Carlo, DEM-Profile und Highway-Dämpfung), `scripts/build_charts.mjs` rendert die SVGs in `assets/charts/`; `--check`-Gates in CI.
- **Internationalisierung:** 7 aktive Sprachen (`de`, `en`, `cs`, `pl`, `fr`, `it`, `nl`) in `i18n/<lang>/{ui,paper,data_overlay}.json`, Glossar, `docs/<lang>/01–09 (DE: 01–09; EN: 01–09; cs/pl/fr/it/nl: 01–08 übersetzt, 09 als EN-Fallback)`; `scripts/validate_i18n.py` prüft Key-Parität, Quellen, Dokumente, HTML-Coverage, Glossar und JS-Syntax.
- **Quellen- und Referenzpflicht:** `data/sources.json` (67 Quellen); Paper-Quellen [31] UBA Texte 50/2022 und [35] SCSNE sind mit den verifizierten URLs synchron.

## Verzeichnisstruktur (Auszug)

```
├── index.html / paper.html / map.html / game.html
├── js/ (simulation.js, economics.js, power_core.mjs, power_simulation.js, cooperative_model.mjs, game_engine.mjs, app.js, portal.js, paper.js, i18n.js)
├── i18n/{de,en,cs,pl,fr,it,nl}/{ui,paper,data_overlay}.json
├── docs/{,de,en,cs,pl,fr,it,nl}/01–08_*.md
├── data/ (cost_model.json, uncertainty_summary.json, chart_series.json, route_variants.json, dem_profiles/, highways.json, sources.json, ...)
├── assets/charts/*.svg
├── schemas/chart_series.v1.schema.json
├── scripts/ (run_uncertainty.py, export_chart_series.mjs, build_charts.mjs, build_power_umd.mjs, check_provenance.py, validate_i18n.py, check_semantic_consistency.py, solve_game.mjs, ...)
├── tests/ (simulation.test.mjs, cooperative_model.test.mjs, power_simulation.test.mjs, game_engine.test.mjs)
├── EXECUTIVE_BRIEF_Baulos0.md, BUERGER_FAQ_Baulos0.md, OUTREACH_ENTWUERFE_Baulos0.md
├── REPRODUCIBILITY.md, CHANGELOG.md, CITATION.cff, LICENSE (MIT)
```

## Lokaler Start

```bash
python3 -m http.server 8080
# Portal: http://localhost:8080/index.html · Paper: /paper.html · Karte: /map.html · Spiel: /game.html
```

## Gates

```bash
node scripts/build_power_umd.mjs --check
COUPLING_DISCOUNT_RATE=0.018 node --test tests/power_simulation.test.mjs
COUPLING_DISCOUNT_RATE=0.030 node --test tests/power_simulation.test.mjs
node --test tests/simulation.test.mjs tests/cooperative_model.test.mjs
python3 scripts/run_uncertainty.py && git diff --exit-code data/uncertainty_summary.json
node scripts/export_chart_series.mjs --check && node scripts/build_charts.mjs --check
python3 scripts/validate_i18n.py && python3 scripts/check_provenance.py
python3 scripts/check_semantic_consistency.py
node --test tests/game_engine.test.mjs
node scripts/check_cost_model_ledger.mjs   # Ledger in data/cost_model.json gegen js/economics.js
python3 scripts/check_links.py             # Quellen-Links (404/410 = fail, 403/000 = warn)
```

## Wichtige Hinweise

- **Kein Impressum-Touch:** `config/impressum.json`, `impressum.html` und `scripts/build_impressum.py` bleiben unverändert; bis zur Befüllung mit echten Anbieterdaten bleibt der Pages-Fail-Closed-Guard aktiv.
- **Fail-Closed:** Keine Fixtures/Stubs in produktiven JSONs; keine externen Mails; `artifacts/` und `_site/` werden nicht versioniert.
- **Kein externes Review-Verfahren:** `REPRODUCIBILITY.md` ist ein Selbsttest- und Reproduktionsnachweis; ein externes Review steht aus.
- **Spiel-Messreihen & Strategie-Diagramme:** `data/game_runs.json` (576 Pfade) und `data/game_pareto.json` (Schema 1.4.0, Top-Picks, No-Regret-Dominanz, Rollout-Bridge) speisen Abb. 12–14 (Pareto-Scatter, Hebel-Dominanz, Ausbaupfad) im Paper.

**Selbstständiges Planungsspiel:** `game.html` + `js/game_engine.mjs` + `scripts/solve_game.mjs` nutzen denselben deterministischen Rechenkern (5 Runden mit 4/4/4/3/3 Optionen = 576 Pfade, History-/Branch-Vergleich, Pareto-Solver).
