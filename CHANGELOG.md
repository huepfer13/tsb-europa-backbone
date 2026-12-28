# Changelog

Alle wesentlichen Änderungen am TSB Europa-Backbone werden hier dokumentiert. Die Versionierung folgt semantischen Meilensteinen des statischen Planungsmodells.

## [Unreleased]

- **Issue #17 / Baulos-0-Verkehrsbasis & Bilanzklärung:** `computeBaulos0BusinessCase` rechnet die Abschnittsflüsse (3.200×38 + 1.300×6,5 + 4.000×68 = **402.050 LKW-km/Tag** = 3.573,7778 volle Korridoräquivalente/Tag) statt 8.500×112,5 = 956.250 LKW-km/Tag; die 8.500 LKW/Tag sind ausdrücklich die Summe der Abschnittsflüsse, keine OD-Annahme. Neue kanonische Baulos-0-Werte: Brutto-ENPV −6.014,8 Mio. € (BCR 0,147), ehrlich −5.915,4 Mio. € (BCR 0,126), FNPV(C) −4.305,133 Mio. €, Min-DSCR −0,928, Funding Gap 100,0 %; Baulogistik-Spanne −5.768,8 bis −6.061,9 Mio. €; Reverse-CBA-Lücke +170,9 Mio. €/a. Der 25-%-Risikopuffer ist als `risk_buffer_sensitivity` ausgewiesen (ehrlich −7.148,7 Mio. € / BCR 0,106 / FNPV −5.371,012 Mio. €). PV-Erlöse bleiben private Erlöse außerhalb des NKI; `contract_base` bucht Finanzierungsüberschüsse (`grant + debt > totalCapex`) explizit als `financingSurplusMio`. `data/cost_model.json`, `canonical_metrics.json`, Doku/Paper/i18n und Tests sind synchronisiert.

- **Ökonomie-SSOT jetzt code-generiert (P0.2):** Neuer Builder `scripts/build_cost_model.mjs` berechnet `computed_results` (P1-Referenz, Risikopuffer, Sensitivitäten, Multi-Utility, Honest-Reference, diskontierter TCO, Financial Reference), `baulos0_business_case.computed` und `bankability_sensitivity` deterministisch aus `js/economics.js`; `--check` ist lokal (`check_semantic_consistency.py`, `npm run check`) und in CI verdrahtet. `honest_reference` führt jetzt explizit Level-Semantik (`value_semantics`) und Delta-Felder (`rebound_10_delta_nki_vs_gross_mio_eur`, `stage9_deduction_13_36_delta_nki_vs_gross_mio_eur`), erklärt die Kapazitätsbindung (Δ 0 bei 70 %, wirksam bei Shift 20 %) und trennt `construction_3_5y` (3,5 J. nominal) von `construction_s_curve_periods: 4`; veraltete −338/−573-Notiz entfernt. Zusätzlich Paper-Absatz um Bauzeit-Paradoxon und MC-/CO₂-Annahmen ergänzt, `.nvmrc` + `package.json` (`npm test`, `npm run check`, `npm run test:smokes`) angelegt.
> **Wichtiger Vorzeichenwechsel v1.0 → Working Paper 2.0 (bewusst, kein Rechenfehler):** Frühe v1.0-Zahlen (NKI +360,6 Mio. €, TCO-Vorteil +16,6 Mrd. €) beruhten auf ungedeckelter Nachfrage und fehlenden Betriebsstromkosten. Seit der Kapazitätskopplung (5.760 LKW-Äq./Tag) und der Aufnahme der Stromkosten in die OPEX weist das Papier für P1 ehrlich **NKI −8.782,7 Mio. €, BCR 0,297** aus; die Abweichung ist die zentrale Korrektur, nicht ein Datenfehler.

### Added
- **Zeithorizont bis 2050 & CO₂-Neutralitätsziel:** Die Quartals-Kampagne läuft jetzt über **96 Quartale (Q1 2027–Q4 2050)** statt 40 Quartale bis 2036. Neue Kampagnen-Metrik `co2_net_mio_t_per_year` (Ausgangswert 0,42 Mio. t/Jahr, deterministisch aus Korridorbasis × 150 km × 0,72 kg CO₂/LKW-km × 350 Tagen abgeleitet; keine freien Aktions-CO₂-Deltas), CO₂-Bilanz-Karte im Cockpit und im Ergebnis; das grüne Urteil setzt CO₂-Neutralität 2050 (Netto-Emissionen ≤ 0) voraus. Die 96-Quartal-Finanzströme enthalten nun Lebenszyklus-Rücklage (0,4 % der Baukosten p.a.), Rückbau-Rückstellung (5 % linear) und eine 1,8-%-Diskontierung des Netto-Cashflows (`present_value_net_mio`); `balance_mrd` ist sichtbar als getrennte Programmbilanz ausgewiesen. `campaign_smoke.mjs` prüft Horizont Q4 2050, CO₂-neutralen/nicht-neutralen Pfad und Cashflow-Konservierung.
- **Europa-Backbone 195 Hubs & 274 Korridore im Spiel & in der Simulation:** Additive Schichten auf den 41 Kern-Hubs: 39 geografische Erweiterungshubs (insgesamt 36 Länder, ohne RU/BY), 20 Speditionsumschlagplätze, 59 neue Hubs aus der Top-100-Speditionsliste (5 Cluster, 41 weitere auf bestehenden Hubs), 25 regionale Stützpunkte, 11 Mega-/Bahn-/Hafenknoten (Dachser-Eurohubs Lozorno/Combronde, DB-Cargo-Knoten, Zeebrügge, Wilhelmshaven), 8 Mega-Cluster, 26 Speditions-Campusse und 50 Großlager-/Industrieanker (u. a. 18 Amazon-Standorte, 8 Großlager, 24 Industrieanlagen) mit 60/40-Regionalanschlüssen an zwei Träger-Hubs. `data/game_world.json` (Generator `scripts/build_game_world.mjs --check`) mit 195 Hubs, 15 Kapiteln und 274 frei wählbaren Korridor-/Regionalhypothesen; deterministischer Routen-Solver inkl. regionaler Industrie-Nachfrage, Backpressure, N-1-Redundanz und Feeder-Anteil in `js/simulation.js`; Reiter „Europa-Netz · 195 Hubs“ mit Karte, Campus-/Stützpunkt-/Mega-Cluster-/Industrieübersicht in `game.html`; Karte lädt 195 Hubs additiv; `tests/europe_world.test.mjs` (9 Tests) und erweiterter `campaign_smoke.mjs`.
- **SUMO-Kalibrierung Stufe B abgeschlossen (echter Offline-Lauf):** Vier 24-h-Szenarien (`baseline_0pct`, `shift_25pct`, `shift_55pct`, `shift_75pct`) mit Eclipse SUMO 1.25.0, Seed 20261227, OSM-Extrakt `42fe8dc9…`; `data/calibration_surrogate.json → traffic_baulos0_sumo` ist `calibrated` (Basis 79.410 Kfz/Tag, BASt 9753 = 43.205 vs. 43.676 Kfz/24 h = −1,1 %, Einfügestau 0, 171 Teleports = 0,22 % < 0,5 % Schwelle; Shift-Kurven: 4.421/9.724/13.259 LKW/Tag verlagert, +0,26/+0,41/+0,46 km/h, 12.885,0/23.017,5/28.262,5 h/a Verzögerungsersparnis). Netzaufbau gehärtet: Autobahnkreuz-Rampen mind. 2-spurig, 3-spurige A3-Zulaufteile am AK Nürnberg-Ost als `[Modellannahme]` in der Konfiguration, Pruning auf die genutzten Routenkanten, explizite Zweifahrstreifen-Verbindungen gegen einspurige Abzweig-Flaschenhälse (`connection_overrides.xml`), Reißverschluss-Merges (`state="Z"`), `vType`-Geschwindigkeiten in m/s; `build_network.py`/`export_sumo_surrogate.py` prüfen Summary-Bilanz, vollständige Tripinfos, Detektor-Sanity (±15 %) und Teleports. Der PyPSA-Block bleibt `pending_offline_run`. Das Surrogat enthält zusätzlich den Schema-1.0.0-Block `traffic_baulos0_sumo.interpretation` (Straßen-Entlastungssensitivität, keine TSB-Spurkapazität; 5.760-LKW-Äq./Tag-Deckel; ökonomisch kleine Zeitersparnis) und das Paperkapitel zu Kantenengpässen ordnet beide Punkte in allen 7 Sprachen ein.
- **Offline-Kalibrierungs-Pipeline Stufe A (v2.0, PyPSA-Eur):** `schemas/calibration_surrogate.v1.schema.json` und initiales SSOT `data/calibration_surrogate.json` mit striktem `status: "pending_offline_run"` (alle Kalibrierungswerte `null`, `config_sha256` an die YAML gebunden); reproduzierbares 23-Zonen-/8760-h-Konfigurationsoverlay in `calibration/pypsa/` (`config.tsb_23zones.yaml`, `environment.yml`, `export_surrogate.py` mit Real-Modus und stdlib-only `--dry-run`, README) sowie deterministischer Validator `scripts/validate_calibration_surrogate.mjs --check`.
- **Offline-Kalibrierungs-Pipeline Stufe B (v2.0, SUMO Baulos 0a/0b):** `calibration/sumo/` mit Korridor-Konfiguration (`config.baulos0_corridor.yaml`, BASt-Zählstellen 9753/9047/9005, 4 Szenarien `baseline_0pct` + `shift_25/55/75pct`), `build_network.py`, `export_sumo_surrogate.py` (Real-Modus + `--dry-run` gegen Fixture), gepinntem `Dockerfile` und README; `traffic_baulos0_sumo` mit eigenem Status/Provenance, 3 BASt-Ankern und leerem `shift_curves` im Pending-Zustand.
- **Kalibrierungs-Hook auf Quartals-Engine v2.1.0 umgehängt (Reconcile mit v1.7.1):** `createInitialCampaignState`, `startCampaignProject`, `stepQuarter`, `buybackPillars` und `evaluateNetworkCampaign` akzeptieren optional `surrogateData`; `null`/`pending_offline_run` bleiben bit-identisch zum unkalibrierten Spiel. Bei `status: "calibrated"` wird der PyPSA-Eur-Redispatch-Nutzen (60 Jahre, 1,8 %, Fixture 25 Mio. €/a → +0,91 Mrd. €) deterministisch genau einmal beim Abschluss von `upgrade_525kv_sce` auf `metrics.balance_mrd` gutgeschrieben und als Provenance-Badge/Hinweis im Kampagnen-Cockpit gezeigt. Der kalibrierte SUMO-Block liefert deterministische, rein anzeigende Shift-Kurven (kein Baulos 0 → 25 %, ein Baulos 0a/0b → 55 %, beide → 75 %) mit SUMO-Badge; `tests/calibration_surrogate.test.mjs` deckt alle vier Pfade ab (4 Tests), `campaign_smoke.mjs` prüft Badges und Hinweis per Route-Injection.
- **Zweite Review-Härtung (P0/P1):** Doppelte Objekt-Keys im Ergebnis von `js/power_core.mjs` bereinigt und `js/power_simulation.js` deterministisch neu erzeugt (neuer UMD-SHA `fd33d4e08b84…`, alle abhängigen Provenance-Artefakte/Charts neu erzeugt); `js/portal.js` leitet Legacy-Links `#kapitel-9` auf `paper.html` um (Browser-Smoke prüft den Redirect); i18n-Anspruch auf „Key-Parität in sieben Sprachen; DE/EN vollständig, cs/pl/fr/it/nl mit EN-Fallback in Teilen“ korrigiert; realistische Kapazitäts-Sensitivität 70 % Betriebsauslastung (4.032 LKW-Äq./Tag) in `cost_model.json`, Rechner-Hinweis, `capacity_semantics` und Tests ergänzt; Portal-/Presse-Boilerplate um die Reverse-CBA-Brücke (+115,4 Mio. €/a als nicht monetarisierte Effekte und Baulos 0 als prüfbares Real-Labor) ergänzt. Impressum bleibt mangels realer Anbieterdaten unverändert offen.
- **Gameplay-Freiheitsgrade in der Kampagne:** Neue operative Regler in `js/game_campaign.mjs`, `game.html` und `js/game_ui.js`: Slot-Tarif 20–35 ct/km (beeinflusst Nachfrage/CO₂, Rückhalt und Eigenerlöse), Bautempo Normal/Eiltempo/Pause je Bauabschnitt (Eiltempo halbiert Bauzeit bei +40 % Quartalskosten und −1 % Rückhalt/Q, Pause stoppt Fortschritt und Kosten), Finanzierungsmix je Bauabschnitt (Standard, Bürger-SCE, Kredit, mehr Förderung mit laufenden SCE-Renditen bzw. Kreditzinsen) sowie optionale deterministische Ereigniskarten (`data/campaign_events.json`, `?dynamic=1&seed=2027`) mit Entscheidungskarten, reproduzierbarem Seed und Stopp der Zeitachse bei offenem Ereignis. Defaults halten das bisherige Kampagnenverhalten bit-identisch; Engine- und Browser-Smoke-Tests decken Tarif, Bautempo, Finanzierung, Ereignis-Trigger/Auflösung und Jargon-Freiheit ab. Offene Topologie/Modul-Upgrades und Strategie-Labor-Missionen bleiben als nächste Ausbaustufe offen.
- **Wissenschaftliches Peer-Review – vier Widersprüche bereinigt:** `frag.007` trennt in allen 7 Sprachen belegte TSB-Cargo-/Systemeckwerte von unvalidierten Personen-/Tram-Referenzen (H2); `frag.015` führt Variante B nur noch als durch EU-DEM-25m-Profile falsifizierte Arbeitshypothese (Tunnelbedarf offen); `frag.027` nennt die kanonischen All-on-Zahlen (Brutto-CAPEX 3.890 Mio. €, Netto 3.590 Mio. €/23,93 Mio. €/km, Erlöse 104,6 Mio. €, OPEX inkl. Strom 246,25 Mio. €, Amortisation nicht darstellbar, TCO-Vorteil diskontiert +618,1 Mio. € / undiskontiert +66,1 Mio. €, NKI −9.170,3 Mio. €, BCR 0,288); `data/cooperative_model.json` setzt den Förderbedarf in allen drei ehrlichen Fällen auf 100,0 % (inkl. Stromkosten in der OPEX) und markiert die alten Werte als Historie. `scripts/check_semantic_consistency.py` erzwingt die kanonischen Fragmente und verbietet die Altwerte künftig im CI; `tests/cooperative_model.test.mjs` prüft die 100-%-Werte.
- **Review-Härtung (B1, M1–M7, N1–N3):** Kalibrierungs-SSOT fail-closed auf `pending_offline_run` zurückgerollt (Live-SSOT-Test in `tests/calibration_surrogate.test.mjs`); Europa-Netz bilanziert Knoten-CAPEX einmal pro eindeutigem Hub und teilt Hub-Nachfrage über incidente Routen mit Kapazitätsdeckel; Priorisierung nur noch bei NKI ≥ 0 und BCR ≥ 1 (aktuell 0 priorisiert, 196 Prüffälle, 78 nicht priorisiert, Top-8 nur als Auslastungs-/Anschlussheuristic mit Warnhinweis); Anschluss nur über tatsächlich gewählte Routen; jede kuratierte Europa-Datenschicht hat Pro-Datensatz-`source_ids` und `curated_model_assumption=true` (Gate in `check_provenance.py`); `map.html` rendert die 274 Europa-Korridore als zuschaltbaren Layer; SUMO-Exporter prüft Summary-Zähler, vollständige Tripinfos (laufend/wartend), Teleports und Routenabdeckung der BASt-Anker, `build_network.py` erzwingt den Referenzquerschnitt nur auf `sengenthal_gvz`; stale UI-/Doku-Texte und Trailing Whitespace bereinigt.
- **Gates:** `validate_calibration_surrogate --check`, `export_surrogate.py --dry-run`, `export_sumo_surrogate.py --dry-run`, `tests/calibration_surrogate.test.mjs` in CI/`check_semantic_consistency.py` eingehängt; `data/canonical_metrics.json` auf 107 Tests aktualisiert.

## [1.7.1-audit.1] - 2026-12-28 (Review- & Härtungsstand)

Konsolidierter Audit- und Release-Eintrag nach dem Review vom 28.12.2026. Reproduzierbarkeit, Metadaten-Konformität, Dokumentations-Parität und die Zero-Trust-Community-Pipeline sind auf den betroffenen Branches verifiziert; PR #2 bleibt unberührt.

### Added
- Reproduzierbare Toolchain auf `main` (PR #8, `760394b`) und `feat/v2.2-free-campaign` (`07f18cf`): `package.json` + `package-lock.json` (Playwright `1.63.0`), `.nvmrc` (Node 22), `requirements.txt` (`jsonschema>=4.20,<5`).
- Drift-Gate `.github/workflows/workflow-drift.yml` für den Abgleich zwischen `main` und `feat/v2.2-free-campaign`.
- Vollständige `docs/09_Nachhaltigkeit_*`-Spiegelung über alle 7 Sprachordner mit erweitertem `validate_i18n.py` (`01`–`09`) auf `main` (PR #9, `32747d9`).
- Explizite Einordnungen in `docs/master-thesis` (`f505ebf`, `8fa1bb6`): Diskontsatz-Diskordanz (`1,8 %` deterministisch vs. MC-Median `2,4 %`), `simple_payback_years ≥ 200`-Cap und `honest_reference`-Ledger-Konvention.

### Changed
- `scripts/solve_game.mjs --check` (`760394b`, `07f18cf`) auf Float-Toleranz `1e-9` statt Byte-Fließkomma-Vergleich umgestellt.
- Community-Workflow (`760394b`) auf Commit-SHAs gepinnt und `edited`-Trigger entfernt.
- `CITATION.cff` (`32747d9`, `f505ebf`/`8fa1bb6`) auf striktes CFF 1.2 bereinigt; `README.md`, `index.html` und `paper.html` auf `v1.7.1` und `67` Quellen synchronisiert.
- `realism.note` in `data/cost_model.json` (`32747d9`) an die Kapazitätskopplung angepasst; `last_checked` in `data/sources.json` ergänzt und URL-Checks aktualisiert.

### Security & Verification
- `main` gegen Force-Pushes und Löschen geschützt (`enforce_admins: false`, keine blockierenden Required Checks/Reviews für den Bot).
- Live-Pipeline verifiziert: Issue #3 Erfolg, Issues #5/#6/#7 Fail-Closed, `data/community_runs_index.json` mit genau einem Eintrag (`d15b143d0d38…`); `npm run test:smokes` 4/4 (0 Console-Errors).

### Open / Deferred
- **C7 (`build_cost_model.mjs --check`):** Auf `feat/v2.2-free-campaign` grün; Nachzug auf `main` im Rahmen der Branch-Konvergenz.
- **Branch-Konvergenz:** `data/community_runs_index.json` bei späteren Merges explizit erhalten.
- **C9 (Frontend-Hygiene):** `innerHTML`-Audit (u. a. `game_ui.js`) und optionale CSP-Metatags.
- **`power_8760h`:** Bleibt `pending_offline_run` (kein stilles Ersetzen durch Overlay-Werte).

## [v1.7.1] - 2026-12-27 (Working-Paper-Sync: v1.6.1/v1.7.0-Inhalte, Quellen [59]–[67], Kampagnen-Link & Einheiten-Fix)

### Added
- **Working Paper auf v1.7.1 nachgezogen:** Header-Badge `v1.7.1` (auch als i18n-Paper-Selector in allen 7 Sprachen), Datenstand `27.12.2026` und Kap.-9-Label „Nachhaltigkeit & Baulos 0 · v1.7“ in `paper.html` und `i18n/*/ui.json`; Strategie-Abschnitt verlinkt nun neben dem Strategie-Labor `game.html?path=C,C,C,B,C` auch die neue **Quartals- & Netzwerk-Kampagne** (`game.html`).
- **Quellen [59]–[67] sichtbar gemacht:** `src_bayernhafen_nbg_2023`, `src_gnf_daten_fakten`, `src_bast_zaehlstellen_2025`, `src_hafenbruecken_nbg`, `src_brueckenbericht_soer_2023`, `src_schwarzachbruecke_a9`, `src_wendelsteinbruecke_a73`, `src_talbruecke_unterrieden_a6` und `src_bmdv_tsb_machbarkeit_2021` in `paper.html` und allen 7 `i18n/*/paper.json` ergänzt (Quellenverzeichnis `[59]`–`[67]`); zugleich die ältere Nummernlücke `[24]`–`[27]` (`src_23`–`src_26`) geschlossen, sodass alle 67 Quellen im Working Paper sichtbar und die `sourceIds`-Listen synchron sind.
- **v1.6.1-Inhalte im Paper verankert:** Kap. 5 um den Straßenbahn-Kostenanker (BMDV/TTK 2021: 15–25 Mio. €/km Straßenbahn vs. 20–25 Mio. €/km TSB-Fahrweg, getrennt von Terminals/Flotte/525-kV) und die Autobahn-Bündelung inkl. lokaler Umfahrungen bei Steigungen > 10 % (Abb. 10); Kap. 9 um „Verdichtung durch das Netz“ (bayernhafen/GVZ ↔ Gewerbepark Feucht, ~1.000+ LKW-Bewegungen/Werktag `[Modellannahme]`, GRZ 0,8 / GFZ 2,4) sowie Brücken-Ermüdung/Ersatzneubauten (Frankenschnellwegbrücke 336,2 Mio. €, Talbrücke Unterrieden 97,5 Mio. €, Schwarzachbrücke A9 35 Mio. €, Wendelsteinbrücke A73 12,4 Mio. €) als qualitativer, nicht monetarisierter Reverse-CBA-Nutzen.

### Fixed
- **Doppelte Einheit in Kap. 5:** `−8.782,7 Mio. € Mio. €` in *Wohlfahrtsökonomische Einordnung* bereinigt (die Einheit wird bereits durch den Live-Kostenwert gesetzt).


### Verified
- `validate_i18n.py` (67 Quellen-IDs, 0 Fehler), `check_provenance.py` (67/67 Quellen), `check_semantic_consistency.py`, `build_canonical_metrics --check` (576 Pfade, 92 Tests, 16 Charts), `build_sustainability_lca --check`, `solve_game --check`, `build_power_umd --check`, `export_chart_series --check`, `build_charts --check`, 92/92 Tests sowie `campaign_smoke.mjs`, `game_smoke.mjs`, `director_smoke.mjs` und `paper_layout_smoke.mjs` – ALL EXIT 0.

## [v1.7.0] - 2026-12-27 (Quartals- & Stakeholder-Kampagne: Netzwerk, Parallelbau, Rückkauf & Gewerbesteuer)

### Added
- **Netzwerk-Kampagne mit Quartals-Simulation (Q1 2027–Q4 2036):** Freie Baulos-Wahl auf dem Korridor-Graphen (8 Ausbauschritte inkl. Konsolidieren, Voraussetzungen, Synergien), parallele Baustellen (Start 2 Slots, Zweit-Hub +2), deterministische 40-Quartal-Simulation mit Projektkonto, Eigen-Einnahmen vs. Förderung (Staat/EU), Baukosten/Betrieb und Liquiditätswarnung.
- **Stakeholder- & Kommunal-Ebene:** Stützpfeiler-Pacht an Grundstückseigentümer, Bürger-Einleger-Ausschüttung (SCE, nach 525-kV-Upgrade), kommunale Gewerbesteuer je Stützpfeiler (mit Rückhalt-Stabilisierung bis Cap) sowie 25-%-Rückkauf von Stützpfeilern (senkt private Pacht dauerhaft, Gewerbesteuer bleibt).
- **Karten- & UI-Ausbau:** 4 Zustände je Baulos (gesperrt, startbereit/klickbar, im Bau, in Betrieb) auf der SVG-Karte inkl. RMD-/KV-Bestandsachse Nürnberg–Duisport und West-Nukleus Duisport–Rotterdam; Quartals-Cockpit mit Zeitsteuerung (+1 Q/+1 Jahr/Neustart), Cash-Aufschlüsselung, Stakeholder-Karte, aktiven Baustellen mit Fortschrittsbalken und Rückkauf-Buttons.
- **Tests:** `tests/campaign_smoke.mjs` deckt parallelen Start 0a+0b, Quartalsfortschritt, eigene Einnahmen vs. Förderung, Kartenstatus (Südost bleibt grau), Stakeholder-Pacht/Einleger/Gewerbesteuer und 25-%-Rückkauf inkl. Folgequartal-Prüfung ab.


### Verified
- `validate_i18n.py`, `check_provenance.py` (67 Quellen, 67 referenziert), `check_semantic_consistency.py`, `build_canonical_metrics --check` (576 Pfade, 92 Tests, 16 Charts), `build_sustainability_lca --check`, `solve_game --check`, `build_power_umd --check`, `export_chart_series --check`, `build_charts --check`, 16 SVG-Charts, 92/92 Tests sowie `campaign_smoke.mjs`, `game_smoke.mjs`, `director_smoke.mjs` und `paper_layout_smoke.mjs` – ALL EXIT 0.

## [v1.6.2] - 2026-12-27 (Kampagnen-Karten- & Logik-Hotfix)

### Fixed
- **Duisport-Karte:** Die direkte TSB-Linie Sengenthal→Duisport entfernt; zwischen Nürnberg und Duisport verläuft nun die gestrichelte Bestandsverbindung „Rhein-Main-Donau / KV-Bestand“. Runde 5 (`duisport`) aktiviert einen eigenständigen West-Nukleus Duisport/Niederrhein–Rotterdam.
- **Runde 6 (`R6=A` vs. `B`):** „Kernnetz stabilisieren, Südost als Option“ fügt den Südost-Ast nur als `planned`/Option hinzu (`is-planned`), nicht mehr als `built`; nur `R6=B` baut den Ast grün (`built`).
- **Runde-1-Abhängigkeit (`R1=C`):** Ohne Hafen-Anbindung bleibt der Kartenknoten Nürnberg (bayernhafen) als `is-missing` markiert und nicht voll aktiv; in Runde 2 wird der Doppel-Hub um −800 LKW/Tag und −10 % Rückhalt gedämpft, mit Ereignis „Nürnberg-Hafen fehlt noch als Quellpunkt“; das grüne Top-Urteil ist ohne Hafen-Anbindung ausgeschlossen (max. gelb).
- **Tests:** `tests/campaign_smoke.mjs` prüft `built`/`planned` des Südost-Layers für `R6=A` und `R6=B`, die Bestandsverbindung Nürnberg–Duisport sowie die R1=C-Dämpfung inkl. Kartenknoten und Hinweis.

## [v1.6.1] - 2026-12-27 (Baulos-0a-Schärfung: Pendelverkehr, Flächenverdichtung, Brückenentlastung & Straßenbahn-Anker)

### Added
- **Baulos-0a-Verdichtungs- und Brückenargument verankert:** drei verifizierte Standortquellen (`src_bayernhafen_nbg_2023`, `src_gnf_daten_fakten`, `src_bast_zaehlstellen_2025`) und fünf verifizierte Brücken-Ersatzneubauquellen (`src_hafenbruecken_nbg`, `src_brueckenbericht_soer_2023`, `src_schwarzachbruecke_a9`, `src_wendelsteinbruecke_a73`, `src_talbruecke_unterrieden_a6`, neue Kategorie `regional_infrastructure`) in `data/sources.json`.
- **`docs/09`, `EXECUTIVE_BRIEF_Baulos0.md`, `OUTREACH_ENTWUERFE_Baulos0.md`:** Kurzstrecken-Shuttle-Argument bayernhafen/GVZ ↔ Gewerbepark Feucht (~1.000+ LKW-Bewegungen/Werktag als `[Modellannahme]`), „Verdichtung durch das Netz“ auf GRZ 0,8/GFZ 2,4 statt neuer Logistikversiegelung sowie qualitativer, nicht monetarisierter Brückenentlastungsnutzen (Vierte-Potenz-Regel, dokumentierte Ersatzneubauten im Korridor) ergänzt.
- **Größenordnungs-Anker „Straßenbahn-Niveau“ & Autobahn-Bündelung:** verifizierte BMDV-/TTK-Machbarkeitsstudie 2021 (`src_bmdv_tsb_machbarkeit_2021`, Tabellen 18/19, Preisstand 2020: Straßenbahn/Stadtbahn 15–25 Mio. €/km Gesamtkosten bzw. 10–15 Mio. €/km Fahrweg; TSB 20–25 Mio. €/km) in `EXECUTIVE_BRIEF_Baulos0.md`, `BUERGER_FAQ_Baulos0.md` (neue FAQ 12) und `OUTREACH_ENTWUERFE_Baulos0.md` (Brief 1 & 3) eingearbeitet; klare Trennung von Fahrweg und Gesamt-CAPEX (Terminals, Flotte, 525-kV), Verknüpfung mit 320 vs. 32.000 m²/km Vollversiegelung (Faktor 100) und Bündelungsgebot inklusive ehrlicher lokaler Umfahrungen bei Steigungs-/Kreuzungsengpässen (Abb. 10).

### Verified
- `validate_i18n.py`, `check_provenance.py` (67 Quellen, 67 referenziert), `check_semantic_consistency.py`, `build_canonical_metrics --check`, `build_sustainability_lca --check`, `solve_game --check`, `build_power_umd --check`, 16 SVG-Charts, 92/92 Tests sowie `campaign_smoke.mjs`, `game_smoke.mjs`, `director_smoke.mjs`, `paper_layout_smoke.mjs` – ALL EXIT 0.

## [v1.6.0] - 2026-12-27 (Serious Game: Baulos-für-Baulos-Kampagnenmodus)

### Added
- **Kampagnenmodus „Baulos für Baulos“ als Standard-Ansicht von `game.html`:** 6 Ausbaurunden mit je 3 nicht gespoilerten Optionen, 4 Klartext-Balken (Gesamtbilanz, Kasse & Steuer-Anteil, LKW von der Straße, Rückhalt), wachsende SVG-Korridorkarte, Reaktionen aus der Praxis, deterministische Backlash-/Synergie-Regeln und Abschluss-Scorecard.
- **Deterministische Kampagnen-Engine:** `data/game_campaign.json` (Schema 1.0.0, verankert an `canonical_metrics.json` und `sustainability_lca.json`) und `js/game_campaign.mjs` mit reiner Funktion `evaluateCampaign(choices, campaignData)`.
- **Zwei-Modi-App:** Bisheriges 5-Runden-Strategie-Labor (576 Pfade) bleibt als zweiter Reiter erhalten und öffnet sich automatisch bei `?path=…`, `?mode=lab` und `?director=1`; alle Deep-Links und Director-Snapshots bleiben kompatibel.
- **Tests/Gates:** `tests/campaign_smoke.mjs` prüft Standard-Kampagne, Jargon-Verbot im sichtbaren DOM, kooperativen Pfad (`A,A,A,A,A,A` → grün), Konfliktpfad (`B,B,C,B,B,B` → Backlash + orange), Karten-/Balken-Updates und CTA ins Strategie-Labor (`C,C,C,B,C`).

### Verified
- 92/92 Tests, 16 SVG-Charts, `canonical_metrics --check`, `build_sustainability_lca --check`, `solve_game --check`, UMD-Driftcheck, `validate_i18n.py`, `check_provenance.py`, `check_semantic_consistency.py`, `campaign_smoke.mjs`, `game_smoke.mjs`, `director_smoke.mjs`, `paper_layout_smoke.mjs` – ALL EXIT 0.

## [v1.5.0] - 2026-12-27 (Nachhaltigkeits-LCA, Inline-Diagramme & Lightbox-Hotfix)

### Added
- **Nachhaltigkeits-/LCA-Kapitel `docs/09`:** 60-Jahres-Screening-LCA (DIN EN 15978, A1–A3/B2–B4/C1–C4) für TSB Standardbeton, TSB CEM III/B+RC+Elektrostahl, Autobahnausbau 6→8 Spuren und Schienen-NBS; Bodenversiegelung, Ressourcenbeschaffung/Kreislaufwirtschaft und verifizierte Zweit-Hub-Analyse (Sengenthal, Hamminkeln/Duisport, Gera/Leipzig, Oberrhein).
- **SSOT `data/sustainability_lca.json` + `scripts/build_sustainability_lca.mjs --check`:** Jede Zahl mit `[Modellannahme]`, min/base/max-Bandbreite und Quellen-IDs; 8 neue verifizierte `sustainability_lca`-Quellen (58 Quellen, 31 cite_keys). CO₂-Amortisation für `highway_expansion_6_to_8` als `co2_payback_years: null` / N/A (kein Einspareffekt) geführt.
- **Abb. 15 & 16:** `lca_60y_material_co2.svg` und `soil_sealing_comparison.svg`; Chart-Schema 1.4.0 (Kategorie `sustainability_lca`), 16 SVGs; die 14 bestehenden Chart-Inhalte bleiben datenseitig unverändert.
- **Paper-Integration:** Kapitel 9 in `paper.html` inkl. Abb. 15/16, 8 neue Quellen im Quellenverzeichnis und `i18n/*/paper.json`; alle 16 Diagramme inline in den Fachkapiteln statt Grafik-Wand am Ende; kompaktes Abbildungsverzeichnis mit Anker-Links.
- **UI-Hotfix:** SVG-Double-Escaping (`&amp;` → `&`) in `build_charts.mjs` behoben; CSS-Overflow/Overlap-Guards für `.paper-figure`; responsive `.mu-grid`; Klick-Lightbox in `js/paper.js` (Zoom 100/150 %, Provenance, „In neuem Tab öffnen“, ESC/Backdrop/×); Playwright-Layouttest `tests/paper_layout_smoke.mjs` für 1440×900 und 1920×1080.

### Verified
- `build_sustainability_lca --check`, `build_canonical_metrics --check`, `solve_game --check`, UMD-Driftcheck, 16 SVG-Charts, 92/92 Tests, `validate_i18n.py`, `check_provenance.py`, `check_semantic_consistency.py`, `paper_layout_smoke.mjs`, `game_smoke.mjs`, `director_smoke.mjs` – ALL EXIT 0.

## [v1.4.0] - 2026-12-27 (Strategische Pfadanalyse, SSOT & Director-Modus)

### Added
- **576-Pfad-Strategieanalyse & Pareto-Front:** Deterministische 5-Runden-Auswertung (4×4×4×3×3 = 576 Pfade) auf `js/economics.js` mit `data/game_runs.json` und `data/game_pareto.json` (Schema 1.4.0, 6 Pareto-Punkte, `top_picks`, `lever_dominance`, `rollout_bridge`); Tie-Breaker NKI → Pareto → Min-DSCR (N/A zuletzt) → Förderbedarf → Risiko-Flags; Zielpfad `C,C,C,B,C` (NKI −4.213,9 Mio. €, BCR 0,468, Min-DSCR +0,243, Förderbedarf 92,4 %), Finanzierungs-Punkt `C,C,C,C,C` (−4.592,5 Mio. € / 0,447 / +0,434 / 84,2 %); `min_dscr: null` (N/A) für schuldenfreie R5=A-Pfade ohne 0-Sentinel.
- **SSOT & Quellen:** `data/canonical_metrics.json` (Schema 1.0.0) als deterministisch generiertes Kennzahlen-Manifest (`scripts/build_canonical_metrics.mjs --check`), 13 neue verifizierte akademische/institutionelle Kernquellen (50 Quellen, 23 `cite_key`s) in `data/sources.json`, Platzhalter-Validator für Kennzahlen- und Quellenplatzhalter in `check_semantic_consistency.py` und CI.
- **Reverse-CBA:** `+115,4 Mio. €/a` Nutzenlücke bis BCR 1,0 beim besten H2-freien Pfad, `+198,9 Mio. €/a` für Baulos 0, `+240,6 Mio. €/a` für die P1-Baseline (CO₂ 65,3 + externe Kosten 36,3 Mio. €/a bereits enthalten); in Executive Brief, FAQ, `docs/08` Abschnitt 7.4 und Paper verankert.
- **Director-Modus & Storyboard-Pipeline:** `schemas/storyboard.v1.schema.json`, `storyboards/baulos0_intro.de.json`, `js/game_director.mjs` (`?director=1`, `?hud=clean`, `window.__DIRECTOR__`), `scripts/compile_storyboard.mjs` (SSOT-Platzhalter, TTS-Manifest, Timeline, SRT/VTT, `audio_concat.txt`, Dry-Run), `scripts/render_storyboard.mjs` (Playwright + FFmpeg) und `tests/director_smoke.mjs`.
- **Paper/Release:** `paper.html` und `i18n/de/paper.json` um v1.4.0-Strategieabschnitt, Autor-Jahr-Zitate und 13 neue Quellen ergänzt (i18n-Key-Parität in 7 Sprachen); `CITATION.cff` auf 1.4.0; Abb. 12–14 aus `data/game_runs.json`/`data/game_pareto.json`.
- **Dokumentation/Redaktion:** `docs/08` als Pilot im Fließtext-Stil mit Autor-Jahr-Zitaten und Methodik-Boxen überarbeitet; `docs/01`–`07` auf denselben Stil umgestellt; `OUTREACH_ENTWUERFE_Baulos0.md` auf vier v1.4.0-Adressatenbriefe (Politik/EU, ÜNB/Regulierung, Kommunen/Landwirte, Förderbanken/SCE) mit Deep-Links umgestellt; FAQ/Executive Brief auf DSCR-Präzision, 50 Quellen und Asset-Splitting synchronisiert.

### Verified
- 92/92 Tests (56 Simulation/Coop/Game + 18 Power @1,8 % + 18 Power @3,0 %) – siehe unten; 14 SVG-Charts deterministisch; `canonical_metrics --check`, `solve_game --check`, UMD-Driftcheck, `validate_i18n.py`, `check_provenance.py`, `check_semantic_consistency.py`, `game_smoke.mjs` und `director_smoke.mjs` grün.

## [v1.3.1] - 2026-12-27 (Audit-Remediation B-01..B-09 / M1..M15)

### Fixed
- **B-02/B-03/B-04 Rechenkern:** Brutto-CAPEX-Basis für NKI/TCO (HGÜ-Kofinanzierung NKI-/TCO-neutral), Betriebsstrom 160,665 Mio. €/a (1.147,6 GWh × 0,14 €/kWh) symmetrisch in OPEX, EBITDA, FNPV, DSCR und NKI; PV-Erlöse bleiben außerhalb des NKI; TCO-Flotte genau 1× Initial + 2× Ersatz Jahr 20/40 + Stator Jahr 30 (`fleet_purchase_count = 3`). Kanonisch: P1 NKI −8.782,7 Mio. € (BCR 0,297), MC P50 −11.381,5 Mio. € (`honest_all_on` −11.160,7), TCO-Diff diskontiert +1.041,4 Mio. €, Min-DSCR −1,7715 Basis / −1,5744 All-on, Förderbedarf 100 %; Baulos 0 NKI −6.882,7 Mio. € (BCR 0,227), Min-DSCR −1,4687.
- **B-06/M2 Traffic-Kopplung:** served nur mit validem nicht-leerem Traffic-State (motorways/edges + served-Signal), sonst `uncoupled_stub`; Verkehrsnutzen an bediente 5.760 LKW/Tag gebunden; erfundene Reserve 627/12.508 entfernt; Kopplungsrente nur Sensitivitätsband 0,005–0,02 Mio. €/km/a.
- **B-05/M3/M4 DEM/H2:** EU-DEM-25m-Profile P1-B 162,955 km / 27,247 %, P2-B 268,446 km / 12,691 %, P3-B 165,577 km / 15,037 % in CAPEX/OPEX/NKI; Varianten B als `contradicted_by_dem_profile_requires_retracing` markiert (`gradient_uses_10pct = false`, CAPEX auf DEM-Länge), H2 bleibt `open_research_question`/`unvalidated`.
- **B-07/M12 Highways:** 9 heuristische API-Zuordnungen (Band ±10 %, nicht kalibriert) vs. 9 Extrapolationen (Band ±15 %), MW4 = A3/A8/A9, `src_15` auf 5.760 LKW-Äq./Tag je Doppelspur synchronisiert, Worst-Case-Band ±15 %.
- **B-08/M9 Paper/Charts:** `p1-tco-adv` bindet auf diskontierte TCO-Differenz; Chart-Sektion ohne `data-i18n-ignore` in 7 Sprachen; Paper-Quellen [31] UBA Texte 50/2022 und [35] SCSNE mit verifizierten URLs; Quellen-Overlays in allen 7 Sprachen.
- **B-01/B-09/M5–M8/M11/M13–M15 Doku/Marketing:** Altwerte und Overclaims entfernt (kein „ohne Basistunnel“, kein 100-%-Steuergrab, kein Peer-Review-Nachweis, Anti-Übernahme-Regeln counsel-vorbehalten, keine unvalidierte Lärmgarantie), Freigabequote 100 % / Ausschüttung 100 % gesperrt, Version v1.3.1 in Portal/README/CITATION/Outreach, `CHANGELOG`/`[Unreleased]` bereinigt.
- **Chart-Schema 1.3.1:** `schemas/chart_series.v1.schema.json`; `data/chart_series.json` mit Provenance, `model_evolution` (Ablation, genau eine kanonische Stufe) und `modulation_series` (Strompreis, Diskontsatz, Traffic-Kopplung, Monte-Carlo, DEM-Profile, Highway-Dämpfung); 11 deterministische SVGs inkl. neuer Messreihen-/Modulationsdiagramme im Paper (Abb. 1–11, 7 Sprachen).
- **Semantic Gate:** `scripts/check_semantic_consistency.py` verbietet Altstrings, prüft Paper-Quellen, DEM/H2, Highway-Ledger, Chart-Schema und kanonische Stufe; in CI-Gates integriert.
- **Tests:** `tests/simulation.test.mjs` 31/31, `tests/cooperative_model.test.mjs` 18/18, `tests/power_simulation.test.mjs` 18/18 je Diskontsatz; neue Invarianten (HVDC-Neutralität, Flottenanzahl 3, `uncoupled_stub`).

## [v1.3.0] - 2026-12-26

### Added
- **B1 – DEM/GIS-Geometrie:** `geometry_baselines`, `nominal_length_km`/`dem_profile_length_km`/`msf_corridor_km` (3.720); `scripts/import_dem_profile.py` (fail-closed, Test-Stub-Guard); versionierte EU-DEM-25m-Profile `data/dem_profiles/P1-B.json`, `P2-B.json`, `P3-B.json`; H2 bleibt `open_research_question`.
- **B2 – Verkehrsfluss-Kopplung:** `deriveTrafficCoupling()` in `js/power_core.mjs`; in v1.3.1 auf validen Traffic-State gehärtet.
- **B3 – DE-Autobahn-Dämpfung:** `coverage_source`, `coverage_mode`, `damping_sensitivity_band_pct` für alle 18 Korridore.
- **Quellen-Hygiene:** `src_uba_texte_50_2022` und `src_scsne_2026` auf verifizierte URLs umgestellt.

## [v1.2.0] - 2026-12-25

### Added
- Portal-Startseite `index.html`, Paper-Auslagerung `paper.html`, interaktive Karte `map.html`, SCE-Dashboard, Baulos-0-Layer, 7-Sprachen-i18n, NUTS-2-Wohlstandsmodell, W1/W2/W3/W4/W5/W6-Finanz- und Unsicherheitsbausteine, Charts und CI-Gates. Release Notes: `RELEASE_NOTES_v1.2.0.md`.

## [v1.2.0-baseline] - 2026-12-25

### Added
- **Portal-Startseite & Paper-Auslagerung:** Verständliche Portal-Startseite `index.html` mit Stakeholder-Einstiegen, Presse-Kit, Boilerplate, Faktenbox, Changelog-News und Markdown-Reader; Arbeitspapier nach `paper.html` ausgelagert (Legacy-Redirects in `js/portal.js`, `css/portal.css`, 7-Sprachen-Parität, Validator deckt 3 HTML-Dateien).
- **SCE-Dashboard & Core-Cap-Sensitivität:** Interaktiver Umschalter `5 % / 10 % / 15 %` in `map.html`/`js/app.js`, deterministisch berechnet über `runCoreCapSensitivity`, inkl. Fault-Injection und 7-Sprachen-UI.
- **Kommunikationsartefakte:** `EXECUTIVE_BRIEF_Baulos0.md`, `BUERGER_FAQ_Baulos0.md` (plus überarbeitete Boilerplate/Faktenbox in `index.html`).
- **Welle A – Integrität & Quellen:** M1-Monte-Carlo-Verteilung transparent neben dem Punktwert; korrigierte Spandau-, Nürnberg-, TSB-Cargo-, UBA-, SuedOstLink- und Tunnel-Angaben; Link-/Label-/N-1-/CAPEX-Hygiene; 7 Sprachen + Root-Mirrors.
- **Welle B – Rechenkern-Härtung:** `js/economics.js` mit strikter Trennung von **NKI (Mio. €)** und **BCR (Quotient)**, ehrlichem Modus (Rebound 10 %, Stufe-9-Abzüge 13,36 %, Bauzeit 3,5 J., optionaler Ramp-up 3 J.) und Nachweis der Kipppunkte (−338 / −573 / −62,3 / kombiniert −939 Mio. €); diskontierter TCO (1,8 %: TSB 6.627 vs. Schiene 17.971 Mio. € = +11,3 Mrd. €) und symmetrische OPEX-Sensitivität (2,2 % vs. 2,2 % p.a. = +7,25 Mrd. €) inkl. Personenverkehr-Vergleichsgrenze; einheitlicher Risikopuffer-CAPEX 4.593,75 Mio. € (inkl. Knoten) in Tabelle, Rechner und Doku; physikalische Kantenkapazität **5.760 LKW-Äq./Tag je Doppelspur** (180 Container/h·Richtung) mit nachweisbarer Engpass-/Backpressure-Bindung (Stufe 9: Spill 222.385 LKW/Tag, 18 überlastete Kanten) und aktualisierten Stufe-1/5/9- sowie N-1-Werten.
- **Testsuite `tests/simulation.test.mjs` & CI-Gate:** 10 deterministische Tests für physikalische Kapazität, Backpressure, N-1 `DRS|PRG`, NKI/BCR, ehrlichen Modus, diskontierten TCO, symmetrische OPEX, Risikopuffer, NUTS-`no_data` und 250-km-Stetigkeit; `node --test tests/simulation.test.mjs` als Pflicht-Gate in `pages.yml` und `REPRODUCIBILITY.md`.
- **Welle C – M7, NUTS-Pull & Kommunikations-Sync:** M7-Framing (`reliefRules`/`tsbShiftPct` = exogene Szenario-Inputs) in Papier, 7-Sprachen-Doku und `REPRODUCIBILITY.md`; NUTS-2-Pull ohne stillen `g = 100`-Fallback (53 `no_data`/`unclassified`: UK 41, CH 7, PT 3, NL 2; Klassifikationsbasis n = 226 von 279), stetige Cosinus-Rampe 200–300 km um 250 km, Einheit PPS-Indexpunkte (Niveau-Effekt); Kommunikationsartefakte, Portal-Faktenbox/Boilerplate und Deeplink `map.html?lang=de&focus=baulos0&sce_cap=5` synchronisiert.
- **Academic Upgrade:** `CITATION.cff` (CFF 1.2.0, Working Paper 2.0); 10 neue kanonische Quellen in `data/sources.json` (BVWP 2030, Flyvbjerg, Ostrom, UBA Texte 50/2022, SVR-Jahresgutachten 2024/25, PyPSA-Eur, TEN-V 2024/1679, Canal Seine-Nord Europe, Rail Baltica, JASPERS Ukraine/Moldau) inkl. 7-Sprachen-Overlays und `0` ungenutzten Quellen; neues Kapitel „Stand der Forschung & wissenschaftliche Abgrenzung" mit Vergleichsmatrix, 4-Punkte-Forschungslücke und europäischer Komplementaritätsregel/TEN-V-Perspektive in `paper.html` und `docs/08` (alle 7 Sprachen + Root-Mirror).
- **Governance-/Regulatory-Artefakte:** `GOVERNANCE_SCE_ECKPOINTS.md`, `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md` als ausdrücklich unverbindliche Arbeitsgrundlagen (keine Rechtsberatung).

### Changed
- `data/cost_model.json`: `calculator.realism`, `honest_reference`, `discounted_tco_reference`, einheitliche Risikopuffer-Werte und aktualisierte `computed_results`; `scripts/run_uncertainty.py` und `config/model_runs.json` auf volle Pufferbasis umgestellt (P1 4.593,75 Mio. €), `data/uncertainty_summary.json` byte-identisch reproduziert.
- `js/simulation.js`: expliziter `tracks`-Faktor und physikalische Kapazitätsformel; NUTS-`no_data`/`unclassified`-Status, Cosinus-Übergangsfunktion, Einheit PPS-Indexpunkte; M7-Kommentar.
- `js/paper.js`/`paper.html`: Rechner auf `TSBEconomics` umgestellt, getrennte NKI-/BCR-Ausgabe, ehrlicher Modus, diskontierter TCO, symmetrische OPEX-Sensitivität, `js/economics.js` eingebunden.
- `docs/01,02,04,05,06,08` in 7 Sprachen + Root-Mirrors, `REPRODUCIBILITY.md`, `README.md`, `EXECUTIVE_BRIEF_Baulos0.md`, `BUERGER_FAQ_Baulos0.md`, `index.html` und `i18n/*/ui.json` auf v1.2.0 synchronisiert.

### Verified
- `node --test tests/simulation.test.mjs`: 10/10 pass.
- `node --test tests/cooperative_model.test.mjs`: 15/15 pass.
- `node --test tests/power_simulation.test.mjs`: 15/15 pass unter Diskontsatz 1,8 % und 3,0 %.
- `node scripts/build_power_umd.mjs --check`: OK (SHA-256-Präfix `540b3fa31364`).
- `python3 scripts/check_provenance.py`: Exit 0 (`Quellen: 37 | referenziert: 37 | verwaist: 0 | ungenutzt: 0`).
- `python3 scripts/validate_i18n.py`: Exit 0 (7 Sprachen, 33 Quellen-IDs im Master, 3 HTML-Dateien, 0 Coverage-Verstöße).
- `scripts/run_uncertainty.py`: byte-identisch zu `data/uncertainty_summary.json`; Root-Mirrors synchron; Browser-Smoke `index.html`, `paper.html`, `map.html?lang=de&focus=baulos0&sce_cap=5` in `de`/`en` ohne Konsolenfehler.
- Commit auf `main`, Pages-Run `success`, annotierter Tag `v1.2.0`.

## [v1.1.0] - 2026-12-25

### Added
- **Ökonomische Identifikation & Anti-Double-Counting (Welle 2):** Signiertes Barwert-Kosten-Ledger (`cost_ledger`), Zerlegung der Kopplungsrente in Kostensynergie vs. physische Netzinteraktion sowie deterministischer `double_counting_guard` inkl. Fault-Injection-Tests.
- **Genossenschaftliches Finanzierungsmodell (SCE) & Baulos 0 (Nukleus Bayern):** Zwei-Stufen-Pool gegen Cherry-Picking, zweigeteiltes Punktesystem (Energie- vs. Güter-Topf), Zwei-Richtungs-Vor-Kopf-Bau ab Werk Sengenthal (0a Feucht-Loop/Nürnberg, 0b A3/Regensburg), Schüttgut-/Elementelogistik (P2 Prag) und `pilot_only`-Kostentrennung in `data/cooperative_model.json`, `data/tsb_network.json`, `data/route_variants.json`, `data/cost_model.json`, `data/terminals.json` und `tests/cooperative_model.test.mjs`.
- **Risikogerechte Tranchen-Staffel & Anti-Finanzhai-Schutzregeln:** `tranches` (`T0` 1,50 / `T1` 1,25 / `T2` 1,00) und `anti_takeover_rules` (Transfer-Reset mit 10/7 Jahren Mindesthaltedauer, SCE-Stimmrechtsdeckel nach Art. 59 SCE-VO, Cashflow-Vorrang mit 10-%-Core-Cap für T2 im Energie-Topf) in `data/cooperative_model.json`/`js/cooperative_model.mjs`; effektive Punkte `P_eff = P_basis × f_Akteur × m_tranche` bei exakter 100-%-Pool-Konservierung; Fault-Injection-Tests in `tests/cooperative_model.test.mjs` und 7-Sprachen-Doku in `docs/03`/`docs/05`.
- **Vorbelasteter Bündelungskorridor & Autobahn GmbH als Partner:** § 9 FStrG/AMbG/UVP-/Schutzgebiets-/Knotenhürden in `docs/02`, `docs/03`, `data/tsb_network.json#baulos0.permitting_hurdles`; Autobahn GmbH als `highway_partner` in der SCE-Akteursmatrix.
- **Additiver Baulos-0-Kartenlayer:** Eigener Toggle, Phasen-Umschaltung (0a/0b/Gesamt-Nukleus) und Popups in `map.html`/`js/app.js` bei voller 7-Sprachen-Parität.
- **Reproduzierbarkeit & Peer-Review-Audit:** `REPRODUCIBILITY.md`, `scripts/check_provenance.py`, Daten-Provenance-/Annahmenprüfung sowie geschärfte MAUP- und Snapshot-/Fallback-Abgrenzung in `docs/08` (alle 7 Sprachen + Root-Mirror).
- **CHANGELOG.md** und Release-Tag `v1.1.0`.

### Changed
- **Core/UMD-Architektur (Welle 3):** `js/power_simulation.js` auf einen driftfreien deterministischen UMD-Adapter gegen `js/power_core.mjs` konsolidiert (`scripts/build_power_umd.mjs --check`).
- **CI/CD (`pages.yml`):** Erweiterung der Gates um Ledger-Zerlegungsidentität, `double_counting_guard_ok`, `cooperative_model.test.mjs`, Core/UMD-Drift-Check und Provenance-Check.
- **Dokumentation:** Synchroner Ausbau von `docs/02`, `docs/03`, `docs/05` und `docs/08` über alle 7 Sprachen (`de`, `en`, `cs`, `pl`, `fr`, `it`, `nl`) inkl. Root-Mirrors; M1-Uncertainty-Hinweise von „M2 folgt" auf umgesetzten M2-Stand aktualisiert.
- **M1-Uncertainty:** `scripts/run_uncertainty.py` und `data/uncertainty_summary.json` aktualisiert; deterministischer Lauf bleibt byte-identisch.

### Verified
- `power_simulation.test.mjs` grün unter `0.018` und `0.030` Diskontsatz (inkl. Kopplungsrenten-Identität und Zerlegung).
- `cooperative_model.test.mjs` grün (14/14; inkl. Doppelzählungs-Mutationen, Baulos-0-Referenzsegment, Tranchen-Staffel und Anti-Finanzhai-Fault-Injections).
- `node scripts/build_power_umd.mjs --check` OK (kein Core/UMD-Drift).
- `python3 scripts/check_provenance.py` Exit `0` (Quellen, Annahmen, Pilot-Trennung, Geometrie).
- `python3 scripts/validate_i18n.py` Exit `0` (7 Sprachen, 0 HTML-Coverage-Verstöße).
- Pages-Run mit allen CI-Gates und Artefakt `coupling-rent-audits` erfolgreich.
