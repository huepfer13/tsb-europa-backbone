# TSB Europa-Backbone (Güterverkehr)

Interaktives, statisches GitHub-Pages-Projekt zum Konzept **„TSB Europa-Backbone (Güterverkehr)“**: Portal-Startseite (`index.html`), wissenschaftliches Konzeptpapier (`paper.html`), interaktive Vollbild-Karte & Simulation (`map.html`), deterministisches Planungsspiel (`game.html`, 576 Pfade), offene Live-Verkehrs- und Stromdaten, Stromverbund-/HGÜ-Layer mit Sektor-Kopplung, Varianten- und Kostenmodell sowie NUTS-2-Wohlstandsanalyse. Kein Build-Step, kein Tailwind, keine API-Keys.

**GitHub-Pages-URL:** `https://huepfer13.github.io/tsb-europa-backbone/` · **Version:** `v1.7.1` (Branch `main`, Commit `589c835`; Kalibrierungsbranch `feat/v2.0-physics-calibration`) · **Zitierformat:** `CITATION.cff`

## Was die Anwendung bietet

- **Portal-Startseite (`index.html`):** 4 Zonen für den schnellen Einstieg – Hero mit Kernbotschaft, Sprachumschalter (7 Sprachen) und Direktlinks zu Karte/Arbeitspapier, Stakeholder-Kacheln (Politik, Bürger, Wirtschaft, Wissenschaft) mit Markdown-Reader für `EXECUTIVE_BRIEF_Baulos0.md`/`BUERGER_FAQ_Baulos0.md`/`REPRODUCIBILITY.md`, Presse-Kit mit kopierbarer Boilerplate und Changelog-basiertem News-Feed sowie Open-Source-Mitmachaufruf. Die ehrliche Modellierung weist für P1 einen Brutto-NKI von **−8.782,7 Mio. €** (BCR **0,297**) und einen MC-Median von **−11.381,5 Mio. €** aus; im ehrlichen P1-Referenzfall ist die Ausschüttung in **100 %** der Modellwelten gesperrt (Min-DSCR −1,772 Basis / −1,574 All-on), der Förderbedarf liegt bei **100 %** des PV-CAPEX.
- **Wissenschaftliches Paper (`paper.html`):** 9 Kapitel mit Abstract, Hypothesen, Methodik, Tabellen, Limitationen, Literaturverzeichnis, Kapitel 9 zu Nachhaltigkeit/LCA und Baulos 0, Dark-/Light-Mode, sticky Inhaltsverzeichnis, **7 lazy-geladene Embedded-Karten** (`iframe` auf `map.html?embed=1&…`), interaktivem **TCO-/NKI-/BCR-Rechner** (ehrlicher Modus, diskontierter TCO, symmetrische OPEX-Sensitivität; `p1-tco-adv` bindet auf den diskontierten TCO-Unterschied **+1.041,4 Mio. €**) und getrenntem Bereich **Betriebswirtschaft & Finanzierbarkeit (4 %)**: FNPV(C), FIRR, Min-DSCR, DSCR-Status und Funding Gap (Mio. € / %), klar getrennt von ENPV/BCR (1,8 %/3,0 %); dazu das Kapitel **Stand der Forschung & Abgrenzung** und **16 deterministische, datengetriebene Diagramme** aus `data/chart_series.json` (Schema 1.4.0) inkl. Modell-Evolutions-/Ablations-Bridge, Strompreis-/Diskontsatz-/Traffic-Modulation, Monte-Carlo-Quantilen, EU-DEM-25m-Profilen, Autobahn-Dämpfungsledger, Strategie-Pareto/rollout und LCA/Flächenvergleich.
> **Vorzeichenwechsel gegenüber v1.0:** Die frühen positiven v1.0-Zahlen sind durch Kapazitätsdeckel und Betriebsstrom-OPEX überholt; Working Paper 2.0 weist für P1 bewusst **NKI −8.782,7 Mio. € / BCR 0,297** aus (Details in `CHANGELOG.md`).

- **Quartals- & Netzwerk-Kampagne (`game.html`):** Standardansicht mit freier Baulos-Wahl auf dem Korridor-Graphen (8 Ausbauschritte, **96 Quartale Q1 2027–Q4 2050**), parallelen Bau-Slots (2 Start, +2 durch Zweit-Hub), Projektkonto mit getrennten Eigen-Einnahmen/Förderung, Stakeholder-Payouts (Stützpfeiler-Pacht, Einleger, kommunale Gewerbesteuer), 25-%-Rückkauf sowie Lebenszyklus-/Rückbau-Rücklage und 1,8-%-Diskontierung über den gesamten Horizont; **Operative Steuerung** mit Slot-Tarif (20–35 ct/km), Bautempo (Normal/Eiltempo/Pause), Finanzierungsmix je Bauabschnitt (Standard/Bürger-SCE/Kredit/mehr Förderung) und optionaler deterministischer Ereigniswelt (`?dynamic=1&seed=2027`, `data/campaign_events.json`); **CO₂-Bilanz mit Ziel CO₂-neutral bis 2050** (Ausgangswert 0,42 Mio. t/Jahr, deterministisch abgeleitet aus 11.200 LKW/Tag × 150 km × 0,72 kg CO₂/LKW-km × 350 Tagen; keine freien Aktions-CO₂-Deltas, Netto-Emissionen ≤ 0 als Bedingung für das grüne Urteil; `[Modellannahme]`); das Strategie-Labor mit 576 Pfaden bleibt als zweiter Reiter erhalten.
- **Europa-Netz · 195 Hubs (`game.html`, dritter Reiter):** Datengetriebene Spielwelt aus 41 Kern-Hubs, 39 geografischen Erweiterungshubs (in 27 Ländern, davon 20 neu; insgesamt 36 Länder, ohne RU/BY), 20 kuratierten Speditionsumschlagplätzen (Dachser, DB Schenker, DHL, Kühne+Nagel, DSV, Rhenus, Hellmann, Gebrüder Weiss, GLS, Raben, FM Logistic, ID Logistics, Geodis), 59 neuen Hubs aus der **Top-100-Speditionsliste** (5 Cluster: Stückgut DE/international, multimodale Megaterminals, Seehäfen, Luftfracht; 41 weitere Standorte auf bestehenden Hubs), **25 regionalen Stützpunkten**, **11 Mega-/Bahn-/Hafenknoten** (u. a. Dachser-Eurohubs Lozorno/Combronde, DB-Cargo-Knoten Maschen, Kijfhoek, Mannheim, Hagen-Vorhalle, Köln-Gremberg, Seddin, Halle/Saale, Zeebrügge, Wilhelmshaven) sowie **8 Mega-Clustern** (ZARA-Häfen, Rhein-Ruhr, Deutsche Bucht, Rhein-Main, Süddeutschland, Norditalien, Ost-Mitteleuropa, Frankreich). Zusätzlich **26 Speditions-Campusse** (Mehrspeditions-Standorte/GVZ) und **50 Großlager-/Industrieanker** (18 Amazon-Fulfillment-/Sortierzentren, 8 Großlager/Retail-DCs, 24 Automotive-/Chemie-/Stahl-/Pharma-/Elektronik-/Luftfahrtstandorte) sowie **65 Kern-Hubs in 8 Logistik-Clustern** und **6 Lkw-Zwangs-Korridore** mit schwacher/fehlender Schiene- bzw. Binnenschiff-Alternative mit regionalen 60/40-Anschlüssen an je zwei Träger-Hubs. **275 Korridor-/Regionalanschluss-Hypothesen** (inkl. 11 Entlastungshypothesen für 6 kritische Lkw-Zwangs-Korridore: Iberien, Brenner, Böhmen/Polen, Paris, Balkan und deutsche Sanierungsachsen) sind frei wählbar; der deterministische Solver (`js/simulation.js`) bewertet alle Optionen nach Auslastung, öffentlicher Kostendeckung, Neuanschluss und Erlösdeckung, die Netzsimulation zeigt Backpressure, N-1-Redundanz und die regionale Anbindung der Großlager/Industrieanker. Datengrundlage: `data/game_world.json` (Generator `scripts/build_game_world.mjs --check`), `data/terminals_expansion.json`, `data/forwarder_hubs.json`, `data/logistics_top100.json`, `data/support_points.json`, `data/forwarder_campuses.json`, `data/mega_clusters.json`, `data/large_generators.json`, `data/europe_routes.json`; alle Standort-/Kapazitäts-/Mengenwerte sind `[Modellannahme]`.
- **Offline-Kalibrierung (v2.1/v2.2, Branches `feat/v2.1-pypsa-calibration`/`feat/v2.2-free-campaign`):** `calibration/pypsa/` enthält ein **23-Zonen-/8760-h-DC-Lopf-Overlay** (`power_grid_pypsa = calibrated`, `model_class = pypsa_23zone_overlay`, `scope = 23_zone_8760h_dc_lopf_not_full_pypsa_eur`, `artifact_sha256 = 2a466595…`) – ausdrücklich **kein vollständiger PyPSA-Eur-Stack** (`power_8760h` bleibt `pending_offline_run`). Die jährliche Redispatch-Entlastung von 2.677,996 Mio. €/a ist eine gesellschaftliche Sensitivität und in `data/canonical_metrics.json` als `unmodeled_non_claims` (`avoided_redispatch_and_grid_relief`) geführt; sie wird in der Quartals-Kampagne nur als nicht bilanzierter Info-Hinweis angezeigt und verändert weder `balance_mrd` noch `present_value_net_mio`. `calibration/sumo/` (Stufe B, Baulos 0a/0b, BASt-Anker 9753/9047/9005, vier Shift-Szenarien, Eclipse SUMO, Seed 20261227, OSM-Extrakt-SHA `42fe8dc9…`) ist `traffic_baulos0_sumo.status = calibrated` (Detektor 9753 = 43.205 Kfz/24 h vs. 43.676 Referenz; Shift-Kurven 25/55/75 % mit +0,26/+0,41/+0,46 km/h und 12.885/23.017,5/28.262,5 h/a Verzögerungsersparnis, Einfügestau 0; Provenance mit `artifact_sha256`). Der Surrogat-Validator `scripts/validate_calibration_surrogate.mjs --check` prüft beide Blöcke; die SUMO-Shift-Kurven sind Straßen-Entlastungssensitivitäten (keine TSB-Spurkapazitätsbehauptung; 55/75 % liegen über dem 5.760-LKW-Äq./Tag-Deckel).
- **Interaktive Karte (`map.html`):**
  - 41 reale Kern-Güterumschlagplätze (Seehäfen, KV-Bahnhöfe/GVZ, Binnenhäfen, Super-Knoten Bayernhafen Nürnberg/Feucht) mit eigenen SVG-Icons, skaliertem Druckpuls, TSB-Entlastung und Backpressure-Magenta; additiv 154 weitere Hubs (39 Erweiterung, 20 Speditionen, 59 Top-100, 25 Stützpunkte, 11 Mega/Bahn) = **195 Hubs gesamt**, kanonische 10 Ausbaustufen und Kern-KPIs bleiben unverändert.
  - 18 Transit-Autobahnen mit Vergleich „ohne TSB“ vs. „mit TSB“, LKW-Ersparnis, Live-Dämpfung und Trichter-/Rebound-/Backpressure-Ausweis. Das Coverage-Ledger unterscheidet **9 heuristisch API-zugeordnete** Korridore (Band ±10 %, nicht kalibriert) und **9 Modell-Extrapolationen** (Band ±15 %); MW4 ist korrekt als A3/A8/A9 ausgewiesen.
  - Bestandsnetze als Tabu-Layer: TEN-T-Schiene, 10 Binnenwasserstraßen/Kanäle, 3 Short-Sea-Autobahnen; TSB-Netztopologie mit 11 Pilottrassen, 10 Makro-Rauten, 8 Querstreben, 10 Ausbaustufen 2026–2055.
  - **Simulation „besser UND schlechter“:** Güterwachstum, TSB-Verlagerungsquote, Terminal-Umschlagleistung, Rebound-Elastizität, Live-Störungen, N-1-Störungstest, Reset; physikalische Kantenkapazität **5.760 LKW-Äq./Tag je Doppelspur** (180 Container/h·Richtung) mit Engpass-/Spill-Ausweis.
  - **Stromverbund & HGÜ (525 kV):** Baseline-HGÜ, 380-kV-Grenzkuppelstellen, TSB-gekoppelte 525-kV-Kanten, 4 Lastszenarien, Sektorkopplung, ehrliche Konverter-Sättigung/Curtailment und N-1-Click-to-Fail.
  - **Trassenvarianten A/B/C:** Variante B wurde mit **EU-DEM-25m-Profilen** geprüft; die Maximalsteigungen **27,247 % (P1-B, 162,955 km)**, **12,691 % (P2-B, 268,446 km)** und **15,037 % (P3-B, 165,577 km)** widerlegen die 10-%-Annahme. Variante B ist als `contradicted_by_dem_profile_requires_retracing` markiert; CAPEX/OPEX/NKI nutzen die DEM-Länge. H2 (`45 m / 10 % / 150 km/h`) bleibt `open_research_question`/`unvalidated`.
  - **Multi-Utility-Korridor:** PV am Fahrweg, HGÜ-Kofinanzierung (Finanzierungstransfer, NKI-/TCO-neutral; Brutto-CAPEX bleibt Ressourcenbasis), Dark-Fiber-Pacht, punktuelle Wärme/Anergienetze und SHM.
  - **SCE-Genossenschaftsmodell & Cashflow-Bridge:** Zwei-Stufen-Pool (65 % direkt / 35 % Netzausgleich), getrennte Energie-/Güter-Töpfe, Tranchen (`T0` 1,50 / `T1` 1,25 / `T2` 1,00) und Schutzregeln gegen Übernahmen (im Code getestet, satzungsrechtlich offen/counsel-vorbehalten). Verteilung ausschließlich realer Cashflows aus `cashflowLedger`; `transport_benefit` ist gesperrt, bei DSCR < 1,0 greift die Cash-Trap (alle Ausschüttungen 0); `no_welfare_shadow_payout`, `senior_debt_precedence`, `fcfe_conservation` und Fault-Injections getestet.
  - **Baulos 0 – Nukleus Bayern:** eigener Business Case (112,5 km = 38 + 6,5 + 68 km; Abschnittsflussbasis 402.050 LKW-km/Tag = 3.573,7778 volle Korridoräquivalente/Tag; die 8.500 LKW/Tag sind die Summe der Abschnittsflüsse, keine OD-Annahme; Pilot-Baulogistik `[-2,0; -0,5]` Mio. €/km; Flotte 72 Mio. €). Kanonisch: Brutto-ENPV −6.014,8 Mio. € (BCR 0,147), ehrlich **−5.915,4 Mio. € (BCR 0,126)**, FNPV(C) −4.305,133 Mio. €, Min-DSCR −0,928, Funding Gap **100,0 %**, strikt getrennt von P1. 25-%-Risikopuffer als separate Sensitivität (ehrlich NKI −7.148,7 Mio. €, BCR 0,106, FNPV(C) −5.371,012 Mio. €); PV-Erlöse bleiben privat und außerhalb des NKI.
  - **Bankability & Finanzkern (W1):** strikte Trennung Volkswirtschaft (ENPV/NKI/BCR) und Betriebswirtschaft (FNPV(C) @ 4 % real, FIRR, Min-DSCR, DSCR-Zonen, Cash-Trap, Funding Gap 0–100 %). OPEX = 2,2 % des Brutto-CAPEX **plus Betriebsstrom 160,665 Mio. €/a** (1.147,6 GWh/a × 0,14 €/kWh; Sensitivität 0,06–0,14 €/kWh = 68,9–160,7 Mio. €/a). Flottenkorrektur: genau 1× Initialflotte (t=0), 2× Ersatz (Jahre 20/40), 1× Stator (Jahr 30) = 3 Flottenkäufe. P1 Basis ehrlich: FNPV −7.627,311 Mio. €, Funding Gap 100,0 %, Min-DSCR −1,772; All-on ehrlich: FNPV −7.143,918 Mio. €, Funding Gap 100,0 %, Min-DSCR −1,574.
  - **TCO (diskontiert 1,8 %, inkl. einer Initialflotte und Re-CAPEX):** TSB **13.758,3 Mio. €** vs. Schiene (NBS-Basis 5.600 Mio. €) **14.799,8 Mio. €** = **+1.041,4 Mio. €**; undiskontiert 20.094,9 vs. 20.720,0 Mio. € = +625,1 Mio. €; symmetrische OPEX-Sensitivität 2,2 % vs. 2,2 % p.a. = +2.537,0 Mio. € undiskontiert (+2.204,7 Mio. € diskontiert).
- **W5 – DSCR-Pfad & Bankability-Szenarien:** `computeBankabilitySensitivity()` für P1 Basis/All-on und Baulos 0. Wegen negativen EBITDA nach Stromkosten erreicht kein Zuschuss im Band 10–85 % DSCR ≥ 1,20; Break-even-Zuschuss am Rand 100 % (schuldenfrei), HGÜ-Pacht-Break-even 249,6515 Mio. €/a (P1 All-on) / 162,9256 Mio. €/a (Baulos 0), Take-or-Pay nicht erreichbar (null). MC-W5-Szenarien: `P(DSCR >= 1,2) = 0,0 %`, Verteilung 100 % gesperrt.
- **W6 – Dreiteiliger Speditions-Container-Tarif & E-Lkw-Gegenprobe:** Slot/Maut 26 ct/km (20–35), Traktion/Leitbetrieb 18 ct/km (14–28), Terminal-Handling 35 €/Container (25–55), Take-or-Pay-Staffeln 0/5/10 % über `goods_pot_points`. Post-2031-Post-Window offen (`null`, `postWindowTollPending = true`).
- **Deterministische Diagramme & Chart-Schema:** `scripts/export_chart_series.mjs` erzeugt `data/chart_series.json` (Schema 1.4.0, Provenance, `model_evolution`-Ablation, `modulation_series` für Energiepreis, Diskontsatz, Traffic-Kopplung, Monte-Carlo, DEM-Profile und Highway-Dämpfung), `scripts/build_charts.mjs` rendert die SVGs in `assets/charts/`; `--check`-Gates in CI.
- **Internationalisierung:** 7 aktive Sprachen (`de`, `en`, `cs`, `pl`, `fr`, `it`, `nl`) in `i18n/<lang>/{ui,paper,data_overlay}.json`, Glossar, `docs/01–09` (Deutsch) bzw. `docs/<lang>/01–08` (Übersetzungen); `scripts/validate_i18n.py` prüft Key-Parität, Quellen, Dokumente, HTML-Coverage, Glossar und JS-Syntax. **Übersetzungsstand:** DE und EN sind vollständig; cs/pl/fr/it/nl haben vollständige Key-Parität, nutzen aber in Teilen der neueren UI-/Chart-/Kampagnen- und Paper-Texte EN-Fallback (kein Anspruch auf vollständige Übersetzung).
- **Quellen- und Referenzpflicht:** `data/sources.json` (67 Quellen, 67/67 im Provenance-Gate referenziert); Paper-Quellen [1]–[67] sind mit dem Quellenverzeichnis synchron.

## Verzeichnisstruktur (Auszug)

```
├── index.html / paper.html / map.html / game.html
├── js/ (simulation.js, economics.js, power_core.mjs, power_simulation.js, cooperative_model.mjs, game_engine.mjs, game_campaign.mjs, game_ui.js, game_director.mjs, app.js, portal.js, paper.js, i18n.js)
├── i18n/{de,en,cs,pl,fr,it,nl}/{ui,paper,data_overlay}.json
├── docs/{,de,en,cs,pl,fr,it,nl}/01–08_*.md (+ docs/09_… nur auf Deutsch)
├── data/ (cost_model.json, uncertainty_summary.json, chart_series.json, route_variants.json, game_world.json, terminals_expansion.json, forwarder_hubs.json, logistics_top100.json, support_points.json, forwarder_campuses.json, mega_clusters.json, large_generators.json, europe_routes.json, dem_profiles/, highways.json, sources.json, ...)
├── assets/charts/*.svg
├── schemas/chart_series.v1.schema.json
├── scripts/ (run_uncertainty.py, build_cost_model.mjs, export_chart_series.mjs, build_charts.mjs, build_power_umd.mjs, build_game_world.mjs, solve_game.mjs, check_provenance.py, validate_i18n.py, check_semantic_consistency.py, ...)
├── tests/ (simulation.test.mjs, europe_world.test.mjs, cooperative_model.test.mjs, power_simulation.test.mjs, game_engine.test.mjs, calibration_surrogate.test.mjs, campaign_smoke.mjs, game_smoke.mjs, director_smoke.mjs, paper_layout_smoke.mjs)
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
# Node 22 (siehe .nvmrc); Abhängigkeiten für Smoke-Tests (Playwright) deklariert installieren:
npm ci --ignore-scripts
npx playwright install chromium   # einmalig für die Browser-Smoke-Tests

# alle Node-Tests bzw. alle deterministischen Gates:
npm test
npm run check
npm run test:smokes

node scripts/build_power_umd.mjs --check
COUPLING_DISCOUNT_RATE=0.018 node --test tests/power_simulation.test.mjs
COUPLING_DISCOUNT_RATE=0.030 node --test tests/power_simulation.test.mjs
node --test tests/simulation.test.mjs tests/europe_world.test.mjs tests/cooperative_model.test.mjs
python3 scripts/run_uncertainty.py && git diff --exit-code data/uncertainty_summary.json
node scripts/export_chart_series.mjs --check && node scripts/build_charts.mjs --check
node scripts/build_cost_model.mjs --check
node scripts/check_cost_model_ledger.mjs   # Ledger in data/cost_model.json gegen js/economics.js
python3 scripts/check_links.py             # Quellen-Links (404/410 = fail, 403/000 = warn)
python3 scripts/validate_i18n.py && python3 scripts/check_provenance.py
node scripts/build_game_world.mjs --check
python3 scripts/check_semantic_consistency.py
node --test tests/game_engine.test.mjs tests/calibration_surrogate.test.mjs
node scripts/validate_calibration_surrogate.mjs --check
node tests/game_smoke.mjs && node tests/director_smoke.mjs && node tests/paper_layout_smoke.mjs && node tests/campaign_smoke.mjs
```

## Wichtige Hinweise

- **Kein Impressum-Touch:** `config/impressum.json`, `impressum.html` und `scripts/build_impressum.py` bleiben unverändert; bis zur Befüllung mit echten Anbieterdaten bleibt der Pages-Fail-Closed-Guard aktiv.
- **Fail-Closed:** Keine Fixtures/Stubs in produktiven JSONs; keine externen Mails; `artifacts/` und `_site/` werden nicht versioniert.
- **Kein externes Review-Verfahren:** `REPRODUCIBILITY.md` ist ein Selbsttest- und Reproduktionsnachweis; ein externes Review steht aus.
- **Spiel-Messreihen & Strategie-Diagramme:** `data/game_runs.json` (576 Pfade) und `data/game_pareto.json` (Schema 1.4.0, Top-Picks, No-Regret-Dominanz, Rollout-Bridge) speisen Abb. 12–14 (Pareto-Scatter, Hebel-Dominanz, Ausbaupfad) im Paper.

**Selbstständiges Planungsspiel:** `game.html` + `js/game_engine.mjs` + `scripts/solve_game.mjs` nutzen denselben deterministischen Rechenkern (5 Runden mit 4/4/4/3/3 Optionen = 576 Pfade, History-/Branch-Vergleich, Pareto-Solver).
