# TSB Europa-Backbone (Güterverkehr)

Interaktives, statisches GitHub-Pages-Projekt zum Konzept **„TSB Europa-Backbone (Güterverkehr)“**: Portal-Startseite (`index.html`), wissenschaftliches Konzeptpapier (`paper.html`), interaktive Vollbild-Karte & Simulation (`map.html`), offene Live-Verkehrs- und Stromdaten, Stromverbund-/HGÜ-Layer mit Sektor-Kopplung, Varianten- und Kostenmodell sowie NUTS-2-Wohlstandsanalyse. Kein Build-Step, kein Tailwind, keine API-Keys.

**GitHub-Pages-URL:** `https://huepfer13.github.io/tsb-europa-backbone/` · **Release:** `v1.2.0` · **Zitierformat:** `CITATION.cff`

## Was die Anwendung bietet

- **Portal-Startseite (`index.html`):** 4 Zonen für den schnellen Einstieg – Hero mit Kernbotschaft, Sprachumschalter (7 Sprachen) und Direktlinks zu Karte/Arbeitspapier, Stakeholder-Kacheln (Politik, Bürger, Wirtschaft, Wissenschaft) mit Markdown-Reader für `EXECUTIVE_BRIEF_Baulos0.md`/`BUERGER_FAQ_Baulos0.md`/`REPRODUCIBILITY.md`, Presse-Kit mit kopierbarer Boilerplate und Changelog-basiertem News-Feed sowie Open-Source-Mitmachaufruf. Alte Paper-Anker (`index.html#kapitel-…`, `?doc=…`) leiten rückwärtskompatibel auf `paper.html` um.
- **Wissenschaftliches Paper (`paper.html`):** 8 Kapitel mit Abstract, Hypothesen, Methodik, Tabellen, Limitationen, Literaturverzeichnis, Dark-/Light-Mode, sticky Inhaltsverzeichnis, **7 lazy-geladenen Embedded-Karten** (`iframe` auf `map.html?embed=1&…`) und interaktivem **TCO-/NKI-/BCR-Rechner** (ehrlicher Modus, diskontierter TCO, symmetrische OPEX-Sensitivität) sowie dem getrennten Bereich **Betriebswirtschaft & Finanzierbarkeit (4 %)**: FNPV(C), FIRR, Min-DSCR, DSCR-Status und Funding Gap (Mio. € / %), klar getrennt von ENPV/BCR (1,8 %/3,0 %); dazu das Kapitel **Stand der Forschung & Abgrenzung** (Abschnitt 2.1).
- **Interaktive Karte (`map.html`):**
  - 41 reale Güterumschlagplätze (Seehäfen, KV-Bahnhöfe/GVZ, Binnenhäfen, Super-Knoten Bayernhafen Nürnberg/Feucht) mit eigenen SVG-Icons, skaliertem Druckpuls (14–72 px), TSB-Entlastung (−35 %, grün/cyan) und Backpressure-Magenta.
  - 18 Transit-Autobahnen mit Vergleich „ohne TSB“ vs. „mit TSB“, LKW-Ersparnis, Live-Dämpfung und Trichter-/Rebound-/Backpressure-Ausweis.
  - Bestandsnetze als Tabu-Layer: TEN-T-Schiene (inkl. Fehmarnbelttunnel – kein TSB-Ring), 10 Binnenwasserstraßen/Kanäle (Donau mit Niedrigwasser-Hinweis), 3 Short-Sea-Autobahnen.
  - TSB-Netztopologie: 11 Pilottrassen, 10 ungefüllte Makro-Rauten (Kettenhemd, N-1), 8 Querstreben/Zubringer, 10 Ausbaustufen 2026–2055.
  - Slideshow-Zeitstrahl mit Slider, 10 Meilenstein-Buttons, Play/Pause (6 s + Fortschrittsbalken), Tastatur (`←`, `→`, `Space`) und Auto-Kamera.
  - **Simulation „besser UND schlechter“:** Güterwachstum, TSB-Verlagerungsquote, Terminal-Umschlagleistung, Rebound-Elastizität, Live-Störungen, N-1-Störungstest per Klick auf TSB-Kante, Terminal, HGÜ-Kante oder Konverter, Reset.
  - **Stromverbund & HGÜ (525 kV):** zuschaltbarer Layer mit Baseline-HGÜ (SuedLink, SuedOstLink, A-Nord/Ultranet, NordLink, NorNed, Baltic Cable, ALEGrO, INELFE), 380-kV-Grenzkuppelstellen, TSB-gekoppelten 525-kV-Kanten (2,0 GW/Kante, 1,0 MWp/km Fahrweg-PV) und Multi-Terminal-Konvertern; DC-Leistungsfluss (B-theta), 4 Lastszenarien (`live`, `wind_north`, `solar_south`, `dunkelflaute`), Sektorkopplung (TSB-Traktion, Portalkräne, MCS-Lader ↔ Fahrweg-PV + Terminal-Batterien), ehrliche Konverter-Sättigung/Curtailment (Warn-Magenta) und N-1-Click-to-Fail mit Live-Umverteilung.
  - **Trassenvarianten A/B/C** für P1, P2, P3 (Klick-Popups mit Länge, Steigung, CAPEX, Bauzeit, Planungsrecht, Quellen); Variante B ist als **geologisch-topologische Kontur-Trasse** mit `geology_advantage`, `tunnel_avoided_km` und `min_radius_used_m` ausgeprägt.
  - **Multi-Utility-Korridor:** PV am Fahrweg, HGÜ-Kofinanzierung (525 kV), Dark-Fiber-Pacht, punktuelle lokale Wärme/Anergienetze und neutrales Structural Health Monitoring – im Paper als Unterkapitel 5.1 und als zuschaltbare Rechner-Optionen.
  - **SCE-Genossenschaftsmodell & Säulen-Punktesystem (Welle 4 / W2):** Sacheinlagen (Dienstbarkeit/Erbbaurecht, Kapazitätsabnahmen, Netzanschluss, Trassenrechte, Bau-Liquidität), Zwei-Stufen-Pool gegen Cherry-Picking (65 % direkt / 35 % Netzausgleich), getrennte Energie-/Güter-Töpfe, Schnellausbau-Bonus, risikogerechte Tranchen-Staffel (`T0` 1,50 / `T1` 1,25 / `T2` 1,00) mit Anti-Finanzhai-Schutzregeln (Transfer-Reset, SCE-Stimmrechtsdeckel, Cashflow-Vorrang/Core-Cap), „Eigene-Säule“-Prinzip, Open Access sowie EU-Beihilfe-/SCE-Prüfvorbehalt. **Cash-basierte Bridge (W2):** Die Verteilung speist sich ausschließlich aus realen Cashflows nach Betriebskosten, vorrangigem Schuldendienst und Rücklagen (`cashflowLedger` aus `js/economics.js#buildCashflowLedger`); `transport_benefit` (Wohlfahrts-Schattenpreis) ist für Ausschüttungen gesperrt, bei DSCR < 1,0 greift die Cash-Trap (alle Ausschüttungen 0), und `no_welfare_shadow_payout`/`senior_debt_precedence`/`fcfe_conservation` werden per Fault-Injection geprüft – deterministisch in `data/cooperative_model.json`, `js/cooperative_model.mjs` und `tests/cooperative_model.test.mjs`, dokumentiert in `docs/03` und `docs/05` (alle 7 Sprachen). Das SCE-Dashboard zeigt DSCR-Status, Cash-Trap und verteilbares FCFE.
  - **Baulos 0 – Nukleus Bayern (Welle 5):** Zentraler Bau-Hub Max Bögl Werk Sengenthal (Werk-Gleisanschluss seit 1992, 860-m-Teststrecke seit 2012, Vor-Kopf-Bau) mit Zwei-Richtungs-Ausbau nach Nordwesten (0a: A6/Südwesttangente → Offline-Loop Gewerbepark Feucht/A6 → bayernhafen Nürnberg/GVZ, sofortiger Container-Pendelverkehr + Extended Gate Rotterdam) und Südosten (0b: A3-Achse → bayernhafen Regensburg, ~65–70 km, wetterunabhängige Umgehung Donau-Oberstrom/Main-Donau-Kanal, gekoppelter Doppel-Hub Nürnberg + Regensburg). Baulogistik strikt `pilot_only` getrennt von den Regel-Kilometerkosten; Topologie in `data/tsb_network.json`, `data/route_variants.json`, `data/cost_model.json`, `data/terminals.json` und als SCE-Referenzsegment in `data/cooperative_model.json`. Additiver Kartenlayer in `map.html`/`js/app.js` mit eigenem Toggle, Bauphasen-Umschaltung 0a/0b/Gesamt und Popups; bestehende 10 Ausbaustufen, 41 Terminals und Paper-Embed-Synchronisation bleiben unverändert.
  - **Bankability & Finanzkern (W1):** Strikte Trennung von Volkswirtschaft (ENPV/NKI/BCR bei 1,8 %/3,0 %, Schattenpreise) und Betriebswirtschaft (FNPV(C) @ 4 % real, FIRR, Min-DSCR, DSCR-Zonen `breach`/`watch_below_covenant`/`bankable`, Cash-Trap, Funding Gap 0–100 %). Kapitalbasis `totalCapex = netInfraCapex + fleetCapex` (500 Einheiten × 0,60 Mio. € = 300 Mio. €), Fremdkapital 40 % und Zuschuss 10 % auf `totalCapex`, 4 Baujahre S-Kurve `[0,20,0,35,0,30,0,15]` (Betrieb ab t = 4), Re-CAPEX Betriebsjahr 20/40 (Flotte + 10 % Leit-/Leistungselektronik) und 30 (8 % Stator), 30 % Steuer mit Verlustvortrag, 0,15 % Rückbau-Rücklage. P1 deterministisch: Basis ehrlich FNPV −3.396,566 Mio. € / Funding Gap 80,101 % / Min-DSCR 0,516; All-on ehrlich FNPV −2.457,738 Mio. € / 62,124 % / Min-DSCR 0,941 (gesperrt).
- **Eigener Baulos-0-Business-Case (W4):** `data/cost_model.json#baulos0_business_case` für 112,5 km (38 + 6,5 + 68 km), 8.500 LKW/Tag, Pilot-Baulogistik `[-2,0; -0,5]` Mio. €/km, eigene HGÜ-Mitverlegung/Pacht, PV/Fiber und eigenes Flotten-/Re-CAPEX-Modell; strikt getrennt von P1 (eigene ENPV/BCR- und FNPV/DSCR-Kennzahlen).
- **W6 – Dreiteiliger Speditions-Container-Tarif & E-Lkw-Gegenprobe:** `data/cost_model.json#calculator.shipper_tariff` trennt Infrastruktur-Slot (`slot_ct_per_km` 26 ct/km, Band 20–35), Traktion/Leitbetrieb (`18 ct/km`, 14–28) und Terminal-Handling (`35 €/Container`, auf Korridorlänge umgelegt) mit Take-or-Pay-Staffeln (`spot` 0 %, `anchor_commit` ab 30 % → 5 %, `multi_year_take_or_pay` ab 60 % → 10 % Slot-Rabatt; Rückvergütung nur über `goods_pot_points`, `no_parallel_rebate_expense = true`). `computeShipperTariff()` in `js/economics.js` berechnet `slotNetCtPerKm`, `handlingCtPerKm`, `allInCtPerKm` (P1 67,33 ct/km; Baulos 0 75,11 ct/km), Break-even-Distanzen (~37 km Diesel, ~60 km mautfreier E-Lkw bis 30.06.2031) und `eTruckTollAdvantageActive`; kompakte Kennzahlbox in `paper.html`/`js/paper.js` (7 Sprachen), Textbaustein in `OUTREACH_ENTWUERFE_Baulos0.md`, Doku in `docs/*/05` Abschnitt 5.2b und Test `shipper_tariff_and_etruck_toll_exemption` in `tests/simulation.test.mjs`. **Post-2031-Fix (Schema 1.1):** `horizon_treatment` führt die Befreiung als Ramp-up-Zeitscheibe (bis 2031-06-30, `affects_fcfe=false`, `affects_dscr=false`, kein Abzug auf `route_price_ct_per_km`); danach ist `e_truck_toll_after_window_ct_per_km = null` (offen, `postWindowTollPending=true`, Delta/Break-even `null` statt stillem `0,0`-Fallback), Sensitivitäten `afterWindowTollCtPerKm`/Modellfeld z. B. 26,9 ct/km (Klasse 4, Break-even ~40,9 km) oder 34,8 ct/km (voller Mautanker = Diesel-Benchmark); Paper-UI zeigt ab 07/2031 das Post-Window-Regime (7 Sprachen neu übersetzt).
- **W5 – DSCR-Pfad & Bankability-Szenarien:** `js/economics.js` v2.1.0 mit optionalem `financingMode: 'debt_reducing_grant'` (Zuschuss reduziert die Debt-Basis vor dem Debt-Sizing; W1-Referenzformel bleibt Default), `hvdcLeaseRevenueMioEur`, `takeOrPayUpliftPct` und T2-Reife-Flags (`minDscr >= 1,20` und `distribution_locked === false`; Pensionsfonds-Zielband `>= 1,25`). `computeBankabilitySensitivity()` liefert deterministische Sensitivitätsmatrizen für P1 Basis/All-on und Baulos 0 inkl. Break-even-Zuschussquote, -HGÜ-Pacht und -Take-or-Pay (P1 All-on: 21,56 % / 33,78 Mio. €/a / 17,14 %; Baulos 0: 75,33 % / 78,17 Mio. €/a / 147,94 %). `data/cost_model.json#bankability_sensitivity`, `computed_results.financial_reference.w5_reference`, W5-MC-Szenarien (`w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor`) und `data/uncertainty_summary.json#w5_sensitivity` sind synchronisiert; neuer Test in `tests/simulation.test.mjs`.
- **Pensionsfonds-Refinanzierungskaskade:** `data/cooperative_model.json#financing_layer.refinancing_cascade` beschreibt die zweiphasige Struktur (Stufe 0 F&E/Zulassung, Phase 1 Bau/T0/T1 mit Zuschüssen, Bürgschaften und Sacheinlagen, Phase 2 T2 Green Infrastructure Bond für Pensionsfonds/Versorgungswerke/Versicherer ab DSCR ≥ 1,25–1,35) inkl. Mandatsgrenzen (u. a. NBIM, BVV 2, BVK) als Strukturkonzept ohne Rechts-/Anlageberatung.
- **Reproduzierbarkeit & Peer-Review-Audit:** `REPRODUCIBILITY.md`, `CHANGELOG.md` und `scripts/check_provenance.py` dokumentieren bzw. prüfen Laufzeitumgebung, deterministische Kennzahlen, Quellen-/Annahmen-Trennung, `pilot_only`-Abgrenzung und MAUP-/Snapshot-Non-Claims in `docs/08` (alle 7 Sprachen).
  - **NUTS-2-Wohlstandslayer** (279 Regionen, Eurostat GISCO + tgs00006; 226 mit Wert, 53 `no_data`/`unclassified`) mit Umschalter „Ist-Wohlstand (BIP/KKS)“ / „TSB-Pull-Effekt (PPS-Indexpunkte)“ und stetiger 250-km-Rampe.
  - **Konzept-Modal** mit den sieben Dokumenten aus `docs/` (Tabs inkl. Tab 07 „Stromverbund & HGÜ“, Markdown-Rendering, Esc/Tab-Fokusfalle).
  - **GeoJSON-Export** (`tsb_europa_backbone.geojson`) aller aktiven/sichtbaren Layer inkl. Simulations-, Entlastungs- und Stromverbundmetriken (`power_edge`, `power_converter`, `power_kpis`).
  - **Embed-Modus & URL-Parameter:** `map.html?embed=1&stage=9&focus=europe&layers=tsb,nuts2,terminals&routes=p1&nuts2=pull&fail=e_dd_prg`.
- **Live-Daten-Collector:** `.github/workflows/live-data.yml` startet stündlich `scripts/fetch_live_traffic.py` (Autobahn-API, ohne Key) und `scripts/fetch_live_power.py` (Fraunhofer ISE Energy-Charts API `public_power`/`cbet`, ohne Key), schreibt `data/live_snapshot.json` mit Kapazitäts-Dämpfungsfaktoren (0,70–1,00) sowie `power_snapshot` (Wind/Solar/Nettoexport je Land, Status `ok`/`fallback`) und committet Änderungen; `pages.yml` deployt anschließend automatisch.
- **Internationalisierung:** `i18n/languages.json` steuert die 7 aktiven Sprachen (`de`, `en`, `cs`, `pl`, `fr`, `it`, `nl`); Overlays unter `i18n/<lang>/` (`ui.json`, `paper.json`, `data_overlay.json`), Glossar `i18n/glossary.json`, lokalisierte Dokumente unter `docs/<lang>/` (01–08), zentraler Loader `js/i18n.js` mit `?lang=`, `localStorage`, `Intl.NumberFormat` und Iframe-Sync. `scripts/validate_i18n.py` prüft Key-Parität, Quellen-IDs, 8 Dokumente je Sprache, HTML-Coverage (Textknoten und `data-i18n`-Keys), Glossar und JS-Syntax; in `pages.yml` als CI-Gate vor dem Upload verdrahtet.
- **Quellen- und Referenzpflicht:** `data/sources.json` bündelt Primärquellen und Daten-APIs (`src_01`–`src_10`, inkl. `src_04b`, sowie `src_20` Energy-Charts API, `src_21` Bundesnetzagentur/NEP, `src_22` ENTSO-E TYNDP) und ausgewiesene Modellannahmen (`src_11`–`src_19`, `[Modellannahme]`), u. a. Multi-Utility (`src_18`) und Kontur-Trassierung (`src_19`). Paper-Fußnoten, Rechner und Karten-Popups verweisen auf diese IDs.

## Verzeichnisstruktur

```
tsb-europa-backbone/
├── .github/workflows/
│   ├── pages.yml                    # GitHub-Pages-Deployment (Push main + workflow_dispatch)
│   └── live-data.yml                # Stündlicher Live-Daten-Collector
├── index.html                       # Portal-Startseite (Hero, Stakeholder, Presse/News, Open Source)
├── paper.html                       # Wissenschaftliches Konzeptpapier (8 Kapitel, 7 Embedded Maps)
├── map.html                         # Interaktive Vollbild-Karte & Simulation (Embed-fähig)
├── css/
│   ├── portal.css                   # Portal-Layout, Stakeholder-Karten, Presse/News, Modal
│   ├── paper.css                    # Paper-Layout, Light/Dark, Print
│   └── style.css                    # Karten-UI, Leaflet-Anpassungen, Embed-Modus
├── js/
│   ├── simulation.js                # Graph-, Backpressure-, Rebound-, N-1-, Kapazitäts- & Gravitations-Engine
│   ├── economics.js                 # ENPV/NKI/BCR, ehrlicher Modus, TCO + Betriebswirtschaft (FNPV@4 %, FIRR, DSCR, Funding Gap, Cashflow-Ledger)
│   ├── power_core.mjs               # Reiner ESM-Kern (M2/Welle 2): PTDF/B_red, LODF, EENS, Kosten-Ledger
│   ├── power_simulation.js          # Autogenerierter UMD-/Browser-Adapter (Quelle: power_core.mjs)
│   ├── cooperative_model.mjs        # SCE-Cashflow-Bridge (goods_first/pro_rata, Cash-Trap, Core-Cap, Tranchen)
│   ├── app.js                       # Karten-Engine, URL-Parameter, Layer, Modal, Export
│   ├── portal.js                    # Portal-Controller: Reader-Modal, Sprachlink-Sync, Legacy-Redirect, News
│   ├── paper.js                     # Paper-Controller: Live-Werte, Fußnoten, Rechner, Lazy-Iframes
│   └── i18n.js                      # i18n-Loader: Sprachen, Intl, Iframe-Sync
├── i18n/
│   ├── languages.json               # Aktive Sprachen (Batch 1: de, en; später erweiterbar)
│   ├── glossary.json                # Verbindliches Fachglossar (7 Zielsprachen)
│   ├── de/ · en/                    # ui.json, paper.json, data_overlay.json
├── docs/de/ · docs/en/              # Lokalisierte Fassungen der 7 Konzeptdokumente
├── data/
│   ├── terminals.json               # 41 reale Güterumschlagplätze inkl. baseline_teu_day/max_teu_day
│   ├── highways.json                # 18 Transit-Autobahnen mit Entlastungsregeln
│   ├── baseline_infra.json          # TEN-T-Schiene, 10 Wasserstraßen/Kanäle, Short Sea
│   ├── tsb_network.json             # Pilottrassen, 10 ungefüllte Makro-Rauten, Querstreben, 10 Stufen
│   ├── route_variants.json          # 9 Trassenvarianten (P1/P2/P3 × A/B/C) inkl. source_ids
│   ├── cost_model.json              # CAPEX/OPEX/TCO/NKI-Modell inkl. Rechner- & Multi-Utility-Parametern
│   ├── cooperative_model.json       # SCE-Akteursmatrix, Zwei-Stufen-Pool, Energie-/Güter-Punkte, Rechts-/Beihilferahmen
│   ├── power_grid.json              # Stromverbund: Zonen, Konverter, Baseline-HGÜ, 380-kV-Kupplungen, TSB-HGÜ (Stufe 1–9), 4 Lastszenarien
│   ├── live_snapshot.json           # Live-Baustellen/Warnungen + Dämpfungsfaktoren + power_snapshot (Energy-Charts)
│   ├── nuts2_prosperity.geojson     # 279 NUTS-2-Regionen mit BIP/KKS und Zentroiden
│   └── sources.json                 # Zentrale Quellen- und Referenzliste (37 Quellen: src_01…src_26 + Standardliteratur/TEN-V)
├── docs/
│   ├── 01_Konzept_und_Systemarchitektur.md
│   ├── 02_Europa_Netztopologie_und_Ausbaustufen.md
│   ├── 03_Konsortium_und_Governance.md
│   ├── 04_Simulation_und_Wohlstandsmodell.md
│   ├── 05_Detailplanung_und_Kostenmodell.md
│   ├── 06_Multi_Utility_und_Topologie_Trassierung.md
│   ├── 07_Stromverbund_und_HGUE_Simulation.md
│   └── 08_Wissenschaftliche_Methodik_und_Unsicherheit.md
├── .github/ISSUE_TEMPLATE/          # data_source_correction.yml · corridor_model_feedback.yml
├── scripts/
│   ├── fetch_live_traffic.py        # Live-Verkehrs-Collector (nur Python-Standardbibliothek)
│   ├── fetch_live_power.py          # Live-Strom-Collector Energy-Charts (nur Python-Standardbibliothek, Fallback)
│   ├── build_nuts2_data.py          # GISCO/Eurostat-NUTS-2-Builder (+ Fallback-Grid)
│   ├── build_power_umd.mjs          # Deterministischer Core->UMD-Generator inkl. --check (CI-Drift-Gate)
│   ├── check_provenance.py          # Quellen-, Annahmen-, Pilot-Trennungs- und Geometrie-Check (CI-Gate)
│   └── validate_i18n.py             # Deterministischer i18n-Validator (CI-Gate)
├── EXECUTIVE_BRIEF_Baulos0.md       # 2-Seiten-Executive-Brief (Politik, Kommunen, Verbände)
├── BUERGER_FAQ_Baulos0.md           # 1-Seiten-Bürger- und Landwirte-FAQ (8 Fragen)
├── REPRODUCIBILITY.md               # Reproduktionspfad, Laufzeitumgebung, erwartete Kennzahlen, Non-Claims
├── CHANGELOG.md                     # Versionshistorie (v1.2.0)
├── CITATION.cff                     # CFF-1.2-Zitiermetadaten (Working Paper 2.0)
├── GOVERNANCE_SCE_ECKPOINTS.md      # Satzungs-/Governance-Eckpunkte (keine Rechtsberatung)
├── REGULATORY_ROADMAP_Baulos0.md    # Rechts- & Genehmigungslandkarte Baulos 0
├── LOI_MUSTER_Baulos0.md          # Kanonische unverbindliche Interessenbekundung (Muster)
├── OUTREACH_ENTWUERFE_Baulos0.md  # Öffentliche Anschreiben-Entwürfe (nicht versendet, Gate gesperrt)
├── tests/
│   ├── simulation.test.mjs          # W1/W4 + Welle-B/C-Gates (Finanzwasserfall, Re-CAPEX, DSCR, Funding Gap, FIRR, Baulos-0-Business-Case, NUTS)
│   ├── power_simulation.test.mjs    # M2/Welle-2/Welle-3-Gates (PTDF, LODF, Ledger, UMD-Drift)
│   └── cooperative_model.test.mjs   # W2 + Welle-4-Gates (Cashflow-Bridge, Welfare-Sperre, Senior-Wasserfall, FCFE-Konservierung, Faults)
├── reference_map.html               # Lokale Referenzkarte (nicht im Deployment, per .gitignore ausgeschlossen)
├── .gitignore
└── README.md
```

## Lokaler Start

`fetch()` funktioniert nicht über `file://`. Bitte einen lokalen HTTP-Server starten:

```bash
cd tsb-europa-backbone
python3 -m http.server 8080
# Portal: http://localhost:8080/index.html
# Paper:  http://localhost:8080/paper.html
# Karte:  http://localhost:8080/map.html
```

Live-Daten und NUTS-2-Daten lassen sich jederzeit neu erzeugen:

```bash
python3 scripts/fetch_live_traffic.py          # schreibt Autobahn-Daten in data/live_snapshot.json (Fallback bei Netzfehlern)
python3 scripts/fetch_live_power.py            # ergänzt power_snapshot in data/live_snapshot.json (Energy-Charts, Fallback)
python3 scripts/build_nuts2_data.py            # lädt GISCO NUTS-2 + Eurostat tgs00006 (Fallback: --force-fallback)
```

## Verifikation

```bash
# 1. JSON/GeoJSON valide
for f in data/*.json; do python3 -m json.tool "$f" > /dev/null || exit 1; done
python3 -m json.tool data/nuts2_prosperity.geojson > /dev/null

# 2. JS-Syntax
for f in js/*.js js/*.mjs scripts/build_power_umd.mjs tests/*.mjs; do node --check "$f" || exit 1; done
node scripts/build_power_umd.mjs --check
python3 scripts/check_provenance.py
node --test tests/cooperative_model.test.mjs
COUPLING_DISCOUNT_RATE=0.018 node --test tests/power_simulation.test.mjs
COUPLING_DISCOUNT_RATE=0.030 node --test tests/power_simulation.test.mjs
python3 scripts/validate_i18n.py

# 2b. Verkehrs-/Wirtschaftlichkeits-/NUTS-Testsuite
node --test tests/simulation.test.mjs

# 3. Quellenbindung prüfen (jede source_id existiert und hat eine https-URL)
python3 - <<'PY'
import json, re, pathlib
root = pathlib.Path('.')
sources = json.loads((root/'data/sources.json').read_text())
ids = {s['id'] for s in sources['sources']}
assert all(s['url'].startswith('https://') for s in sources['sources'])
used = set()
for f in ['data/cost_model.json', 'data/route_variants.json', 'data/tsb_network.json']:
    text = (root/f).read_text()
    used |= set(re.findall(r'src_(?:[0-9]{2}[a-z]?|[a-z][a-z0-9_]+)', text))
for f in sorted((root/'docs').glob('*.md')):
    used |= set(re.findall(r'src_(?:[0-9]{2}[a-z]?|[a-z][a-z0-9_]+)', f.read_text()))
html = (root/'paper.html').read_text()
used |= set(re.findall(r'data-source-id="([^"]+)"', html))
used = {x for group in used for x in group.split(',')}
missing = sorted(used - ids)
print('Quellen verwendet:', len(used), '| fehlend:', missing)
assert not missing
PY

# 4. HTTP-200-Test
python3 -m http.server 8099 >/dev/null 2>&1 &
SERVER_PID=$!
sleep 1
for p in index.html paper.html map.html css/portal.css css/paper.css css/style.css js/i18n.js js/portal.js js/paper.js js/app.js js/simulation.js js/economics.js js/power_simulation.js EXECUTIVE_BRIEF_Baulos0.md BUERGER_FAQ_Baulos0.md REPRODUCIBILITY.md CHANGELOG.md CITATION.cff GOVERNANCE_SCE_ECKPOINTS.md REGULATORY_ROADMAP_Baulos0.md LOI_MUSTER_Baulos0.md OUTREACH_ENTWUERFE_Baulos0.md \
         data/terminals.json data/highways.json data/baseline_infra.json data/tsb_network.json \
         data/route_variants.json data/cost_model.json data/power_grid.json data/live_snapshot.json data/sources.json \
         data/nuts2_prosperity.geojson docs/01_Konzept_und_Systemarchitektur.md \
         docs/02_Europa_Netztopologie_und_Ausbaustufen.md docs/03_Konsortium_und_Governance.md \
         docs/04_Simulation_und_Wohlstandsmodell.md docs/05_Detailplanung_und_Kostenmodell.md docs/06_Multi_Utility_und_Topologie_Trassierung.md docs/07_Stromverbund_und_HGUE_Simulation.md; do
  code=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:8099/$p")
  printf '%s  %s\n' "$code" "$p"
  test "$code" = "200" || { kill $SERVER_PID; exit 1; }
done
kill $SERVER_PID
```

## GitHub Pages & Live-Collector einrichten

1. Neues Repository anlegen und Code pushen (siehe unten).
2. Einmalig im Repository unter **Settings → Pages → Source** die Option **GitHub Actions** wählen.
3. Für den stündlichen Live-Collector unter **Settings → Actions → General → Workflow permissions** „Read and write permissions“ erlauben (damit `live-data.yml` `data/live_snapshot.json` committen und per `gh workflow run pages.yml` das Deployment starten darf). Wichtig: Commits mit dem Standard-`GITHUB_TOKEN` lösen `pages.yml` **nicht** automatisch aus; `live-data.yml` nutzt deshalb `actions: write` und startet `pages.yml` explizit per `workflow_dispatch` (dokumentierte Ausnahme von der Rekursionssperre). Eine Endlosschleife entsteht nicht, weil `live-data.yml` nur auf `schedule` und `workflow_dispatch` reagiert.
4. `reference_map.html` ist in `.gitignore` eingetragen und wird im Workflow `pages.yml` explizit nicht nach `_site/` kopiert.

```bash
# Repository initialisieren und pushen (GitHub CLI)
git init -b main
git add .
git commit -m "feat: TSB Europa-Backbone – Paper, Karte, Simulation, Live-Daten und Kostenmodell"
gh repo create tsb-europa-backbone --public --source=. --remote=origin --push

# Alternativ mit bestehendem Remote:
# git remote add origin https://github.com/<DEIN-GITHUB-USERNAME>/tsb-europa-backbone.git
# git push -u origin main

# Live-Collector einmal manuell testen (optional)
gh workflow run live-data.yml
gh run list --workflow=pages.yml --limit 3
```


## Kontakt & Mitwirkung

- **Projekt-E-Mail (institutionelle & vertrauliche Anfragen):** `tsbeuropabackboneproject@gmail.com` – im Browser wird die Adresse erst zur Laufzeit aus getrennten Teilen zusammengesetzt; in `paper.html`/`map.html` steht sie nicht im Klartext. Im Paper gibt es „E-Mail öffnen“ (mit sprachabhängigem Betreff) und „Adresse kopieren“.
- **Quellen, Datenkorrekturen & Modellkritik:** [GitHub Issues](https://github.com/huepfer13/tsb-europa-backbone/issues/new/choose) mit den zweisprachigen Vorlagen `data_source_correction.yml` und `corridor_model_feedback.yml` im Ordner `.github/ISSUE_TEMPLATE/`. Bitte keine personenbezogenen oder vertraulichen Daten in öffentliche Issues schreiben.
- **Paper-Abschnitt:** `paper.html#contact` („Mitwirkung & Kontakt“) mit institutioneller E-Mail-Karte und Peer-Review-/Quellen-Karte; in `map.html` führt der kompakte Link am unteren Sidebar-Rand zu Kontakt & Datenschutz (im `embed=1`-Modus ausgeblendet).
- **Datenschutz-Kurzhinweis:** Keine Cookies, kein Tracking, keine externen Kontaktformular-Drittanbieter. Hosting über GitHub Pages (Server-Logs), Kartenkacheln über Esri ArcGIS. Bei Kontaktaufnahme per E-Mail oder GitHub gelten die Bedingungen des jeweiligen Anbieters.
- **Einordnung:** Unabhängiges, nicht-kommerzielles Open-Source-Forschungs- und Planungskonzept; keine offizielle Publikation von Max Bögl, DB InfraGO, der Autobahn GmbH des Bundes oder der Europäischen Union.


## Kommunikationsartefakte

- **`EXECUTIVE_BRIEF_Baulos0.md`:** Kompakter 2-Seiten-Executive-Brief für Politik, Kommunen, Kammern und Verbände (Baulos 0 / Nukleus Bayern, SCE-Finanzierung, Tranchen-Staffel, Anti-Finanzhai-Schutzregeln, ehrliche NKI-Einordnung, Reproduzierbarkeit Release `v1.2.0`).
- **`GOVERNANCE_SCE_ECKPOINTS.md` / `REGULATORY_ROADMAP_Baulos0.md` / `LOI_MUSTER_Baulos0.md` / `OUTREACH_ENTWUERFE_Baulos0.md`:** Governance-, Rechts-, Interessenbekundungs- und öffentliche Outreach-Entwurfs-Arbeitsgrundlagen (keine Rechtsberatung; Versand gesperrt bis Punkt 9: unabhängiges Re-Review mit 0 Major-Befunden). **Review-Status:** Review-Runde 2 (v1.2.0 @ `792af33`) ergab **Major Revision (4/10)** mit offenen Major-Befunden M1–M8; Punkt 9 ist nicht bestanden, der Versand bleibt bis zur P0-Behebung und erneutem Re-Review gesperrt.
- **`BUERGER_FAQ_Baulos0.md`:** 1-Seiten-Bürger- und Landwirte-FAQ mit den 8 häufigsten Fragen zu Lärm, Land, Haftung, Baustellenverkehr, Dividende, Anti-Finanzhai-Schutz, Umwelt und Mitsprache.

## Wissenschaftliche Methodik & Unsicherheit (M1)

- **`docs/08_Wissenschaftliche_Methodik_und_Unsicherheit.md`** (Root, `docs/de/08_…`, `docs/en/08_…`): Modell-Taxonomie (observed state / engineering design / scenario heuristics), Diskontsatz-Begründung (1,8 % vs. EC/CINEA 3 %), M2-Umsetzung für PTDF-DC-Netz, LODF/N-1, EENS/VoLL, `cbet`/`cbpf`-Snapshot und Kopplungsrente `ΔW_syn = ΔW_joint − (ΔW_TSB + ΔW_HVDC)`; MAUP-/Snapshot-Abgrenzung in Abschnitt 3.6; Reproduktionspfad in `REPRODUCIBILITY.md`.
- **`config/model_runs.json`** + **`scripts/run_uncertainty.py`**: Monte-Carlo-Pipeline (N = 10.000, Seed 20261225, Latin Hypercube + Gauß-Copula, Python-Standardbibliothek), reproduziert die Punktwerte aus `data/cost_model.json` (inkl. `all_on_with_risk_buffer` NKI −755,1 Mio. €; volle Pufferbasis 4.593,75 Mio. €) und erzeugt `data/uncertainty_summary.json` mit P10/P50/P90, `P(NKI>0)`, Break-even-Schwellen und Spearman-Treibern. W3 ergänzt ehrliche MC-Szenarien (`honest_base`, `honest_all_on`, `honest_all_on_risk_buffer`, `honest_all_on_rampup`) mit 13,36 % Abzug, 4 Baujahren S-Kurve, optionalem 3-Jahres-Ramp-up, FNPV @ 4 %, Min-DSCR, `P(DSCR>=1,2)` sowie symmetrisch diskontiertem TCO-Vergleich (TSB und Bahn mit demselben Diskontsatz je Pfad); W5 ergänzt die MC-Szenarien `w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor` sowie `w5_sensitivity` (Break-even-Schwellen; P(DSCR>=1,2): 70,3 % / 44,8 % / 32,0 % auf P1-All-on-Basis); zweiter Lauf ist byte-identisch.
- **Quellen `src_23`–`src_26`**: CINEA CEF-T-Leitfaden, EC CBA/Vademecum, ENTSO-E TYNDP 2024 CBA Guidelines & Scenarios Methodology, DfT (2018) Induced Travel Demand; in `data/sources.json` und `i18n/*/data_overlay.json` synchronisiert.

## Daten- und Modellhinweise

- **Referenzkarte:** `reference_map.html` (aus `TSB Europa Backbone Karte.html`) diente als Koordinaten- und Strukturquelle für Terminals, Autobahnen, Rauten und Stufen. Sie bleibt lokal erhalten, wird aber weder versioniert noch deployt.
- **Kosten- und NKI-Werte:** `data/cost_model.json` trennt Primärquellen (`src_01`–`src_10`), Modellannahmen (`src_11`–`src_19`) sowie Standardliteratur (`src_bvwp2030_methodenhandbuch`, `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`, `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`) und Projektstände (`src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`); 37 Quellen, 0 ungenutzt. Die Detailplanung ist eine Planungs- und Sensitivitätsrechnung, keine Ausschreibung oder amtliche Prognose. Das öffentliche Konzept enthält keine personen- oder arbeitgeberbezogenen vertraulichen Angaben.
- **Terminalkapazitäten:** `baseline_teu_day` und `max_teu_day` sind Planungsannahmen zur Backpressure-Simulation, keine offiziellen Terminalstatistiken.
- **Live-Daten:** 13 deutsche Transit-Autobahnen (Autobahn-API, ohne Key); Auslandskorridore bleiben bei Dämpfungsfaktor 1,00. Stromdaten für `de`, `cz`, `pl`, `fr`, `nl`, `at`, `ch` kommen von der Energy-Charts API (ohne Key) als `power_snapshot`; bei API-Fehlern schreiben beide Collectoren `status: "fallback"`.
- **Stromverbund-/HGÜ-Modell:** Alle Netzkapazitäten, Reaktanzen, Zonenbilanzen, Konverterleistungen, Batterien und Sektorlastannahmen (2,0 GW/Kante, 1,0 MWp/km Fahrweg-PV, 3,3 kWh/km Traktion, 1,8 kWh/TEU Kräne, 12 % MCS-Anteil, 120 €/MWh Redispatch-Ansatz) sind `[Modellannahme]` und keine Netznachbildung der Übertragungsnetzbetreiber; Details in `docs/07_Stromverbund_und_HGUE_Simulation.md`.
- **NUTS-2:** 279 Regionen in Kontinentaleuropa (Eurostat GISCO 2021, 1:20 Mio.) mit BIP/KKS aus `tgs00006` (Datenstand 2024); 226 Regionen mit Wert, 53 `no_data`/`unclassified` (UK 41, CH 7, PT 3, NL 2), nicht auf `g = 100` gesetzt; Pull-Delta in PPS-Indexpunkten (Niveau-Effekt), stetige 250-km-Rampe.
- **Basemaps:** ausschließlich Esri ArcGIS MapServer-Tiles (Dark Gray Canvas mit Reference-Labels als Standard, Light Gray Canvas, World Topo Map, World Street Map) – kein Carto, kein OSM-Tile-Server, kein API-Key.

## Lizenz / Haftung

Konzept- und Planungsarbeit für Diskussionszwecke. Externe Daten und Karten unterliegen den Bedingungen der jeweiligen Anbieter (Esri, Autobahn GmbH, Eurostat); Quellen siehe `data/sources.json` und Literaturverzeichnis in `paper.html`.

## Mission & Positionierung
**Europäisch · Open Source · Genossenschaft:** Das TSB Europa-Backbone ist eine europäische Open-Source-Genossenschaftsinitiative für nachhaltige, automatisierte Güter- und Stromkorridore entlang bestehender Autobahnen. Alle Zahlen, Simulationen und Schutzregeln sind offen nachprüfbar; Bürger, Landwirte, Kommunen und lokale Betriebe sind Miteigentümer statt Bittsteller. Satzungs-Präambel, drei Säulen und Presse-Boilerplate stehen in `GOVERNANCE_SCE_ECKPOINTS.md`; die Rechts- und Genehmigungslandkarte in `REGULATORY_ROADMAP_Baulos0.md`, die unverbindliche Interessenbekundung in `LOI_MUSTER_Baulos0.md`.
