# Changelog

Alle wesentlichen Änderungen am TSB Europa-Backbone werden hier dokumentiert. Die Versionierung folgt semantischen Meilensteinen des statischen Planungsmodells.

## [Unreleased]

### Added
- **W1 – Bankability & Finanzkern:** `js/economics.js` v2.0.0 trennt strikt Volkswirtschaft (ENPV/NKI/BCR bei 1,8 %/3,0 %, Schattenpreise) von Betriebswirtschaft (FNPV(C) @ 4,0 % real, FIRR, Min-DSCR, DSCR-Zonen `breach`/`watch_below_covenant`/`bankable`, Cash-Trap, Funding Gap 0–100 %). Kapitalbasis `totalCapex = netInfraCapex + fleetCapex` (500 × 0,60 = 300 Mio. €), Fremdkapital 40 % und Zuschuss 10 % auf `totalCapex`, Bauzeit-S-Kurve `[0,20,0,35,0,30,0,15]` (4 Jahre, Betrieb ab t = 4), Re-CAPEX in Betriebsjahr 20/40 (Flotte + 10 % Leit-/Leistungselektronik) und 30 (8 % Stator), 30 % Steuer mit Verlustvortrag, 0,15 % Rückbau-Rücklage; `buildCashflowLedger()` für die SCE-Bridge; P1-Referenz Basis ehrlich FNPV(C) −3.396,566 Mio. € / Funding Gap 80,101 % / Min-DSCR 0,516 sowie All-on ehrlich −2.457,738 Mio. € / 62,124 % / 0,941. `paper.html`/`js/paper.js` mit eigenem Bereich „Betriebswirtschaft & Finanzierbarkeit (4 %)“ und 7-Sprachen-UI; `data/cost_model.json#calculator.financial`/`fleet_and_recapex` und `computed_results.financial_reference`; 5 neue Finanztests in `tests/simulation.test.mjs`.
- **W2 – Cash-basierte SCE-Bridge:** `js/cooperative_model.mjs` v2.0.0 und `data/cooperative_model.json` verteilen ausschließlich reale Cashflows (`cashflowLedger`: `toll_revenue`, `dark_fiber_revenue`, `transport_opex`, `pv_energy_value`, `hvdc_lease_revenue`) nach Vorrangabzug (`senior_debt_service`, `reserves_and_decomm`, `goods_first`/`pro_rata`), mit DSCR-Cash-Trap (`distribution_locked = true` ⇒ alle Ausschüttungen 0), 100-%-FCFE-/Pool-Konservierung und ohne Legacy-Welfare-Payout-Modus (`transport_benefit` = `excluded_welfare_shadow`). Neue Invarianten `no_welfare_shadow_payout`, `senior_debt_precedence`, `fcfe_conservation` und Faults `welfare_in_goods_pot`, `payout_under_dscr_breach`; `map.html`/`js/app.js` mit Cashflow-Ledger und DSCR-/Lock-Anzeige; `tests/cooperative_model.test.mjs` auf 17 Tests migriert.
- **W3 – Monte-Carlo-Härtung:** `scripts/run_uncertainty.py` + `config/model_runs.json` mit ehrlichen MC-Szenarien `honest_base`, `honest_all_on`, `honest_all_on_risk_buffer`, `honest_all_on_rampup` (13,36 % Abzug, 4 diskrete Baujahre/3,5 J. S-Kurve, optionaler 3-Jahres-Ramp-up), FNPV @ 4 %, Min-DSCR, `P(DSCR >= 1,2)` und symmetrisch diskontiertem MC-TCO (TSB/Bahn mit demselben Diskontsatz je Pfad); `data/uncertainty_summary.json` deterministisch neu erzeugt (7 deterministische Checks bestanden).
- **W4 – Eigener Baulos-0-Business-Case:** `data/cost_model.json#baulos0_business_case` (112,5 km = 38 + 6,5 + 68 km; 8.500 LKW/Tag; Pilot-Baulogistik `[-2,0; -0,5]` Mio. €/km; eigene HGÜ-Mitverlegung/Pacht, PV, Dark Fiber, Flotte 120 × 0,60 = 72 Mio. €) mit eigenen ENPV/BCR- und FNPV/DSCR-Kennzahlen, strikt getrennt von P1 (nicht in `computed_results`); Test in `tests/simulation.test.mjs`.
- **Pensionsfonds-Refinanzierungskaskade:** `data/cooperative_model.json#financing_layer.refinancing_cascade` und `docs/03` (7 Sprachen + Root) dokumentieren die Phasen Technologie/F&E (Stufe 0), Bau/T0/T1 (Zuschüsse, Bürgschaften, Sacheinlagen) und T2-Green-Infrastructure-Bond für Pensionsfonds/Versorgungswerke/Versicherer ab DSCR ≥ 1,25–1,35 inkl. Mandatsgrenzen (u. a. NBIM, BVV 2, BVK) und Rollentrennung (SPRIND = F&E/Zulassung, CEF = Funding Gap, Pensionsfonds = T2-Refinanzierung); Strukturkonzept, keine Rechts-/Anlageberatung.
- **Hygiene & 7-Sprachen-Parität:** `1etwa 3094`-Fehler und alte Welfare-/Bauzeit-Zahlen in `docs/*/05`/`08` bereinigt, Tabellenabschlüsse und Zeilenumbrüche in `docs/*/08` Abschnitt 6 repariert, Spandau-Kontextsatz in `data/cost_model.json` bereinigt, `docs/en/01`/`02` auf Parität mit `docs/de/` gebracht, LoI-Dublette auf `LOI_MUSTER_Baulos0.md` konsolidiert (Index, README, Outreach, Pages-Workflow, Provenance-/i18n-Validator angepasst), `REPRODUCIBILITY.md`/`README.md`/`CHANGELOG.md` und Root-Mirrors synchronisiert.

### Fixed
- `fundingGapPct` durchgängig als Prozentwert 0–100 begrenzt (JS und Python-MC).
- `docs/*/08` Abschnitt 6: fehlende `|`-Abschlüsse und falsche Trennzeilen korrigiert.
- `docs/*/05`: verunstaltete Summenangabe (`1etwa 3094`) durch cashflow-basierte Referenzwerte ersetzt.

- **W5 – DSCR-Pfad & Bankability-Szenarien:** `js/economics.js` v2.1.0 mit separatem `financingMode: 'debt_reducing_grant'` (`debtBase = max(0, totalCapex − grantAmount)`), `hvdcLeaseRevenueMioEur`, `takeOrPayUpliftPct`, `dscrYear1`, T2-Reife-Flags (`minDscr >= 1,20` und `distribution_locked === false`; Pensionsfonds-Zielband ≥ 1,25) und `computeBankabilitySensitivity()`. Break-even für `Min-DSCR >= 1,20`: P1 All-on 21,5624 % Zuschuss / 33,7789 Mio. €/a HGÜ-Pacht / 17,1423 % Take-or-Pay; P1 Basis 56,9820 % / 75,9681 Mio. €/a / 59,2040 %; Baulos 0 75,3305 % / 78,1724 Mio. €/a / 147,941 % (bleibt Förder-/Pilotkorridor ohne T2-Bond-Case). W1-Referenzformel bleibt Default und unverändert. `data/cost_model.json#bankability_sensitivity` + `computed_results.financial_reference.w5_reference`, MC-Szenarien `w5_grant_reduces_debt` (`P(DSCR>=1,2)=70,3 %`), `w5_hvdc_lease_path` (44,8 %), `w5_take_or_pay_floor` (32,0 %) sowie `w5_sensitivity` in `data/uncertainty_summary.json`, 3 neue deterministische Checks, W5-Test in `tests/simulation.test.mjs` (18/18), Doku-Update in `docs/05` Abschnitt 5.2a und `docs/08` (7 Sprachen + Root), `REPRODUCIBILITY.md`, `README.md`.

- **W6 – 3-teiliger Speditions-Container-Tarif & E-Lkw-Gegenprobe:** `data/cost_model.json#calculator.shipper_tariff` (Slot/Maut `26 ct/km` [20–35], Traktion/Leitbetrieb `18 ct/km` [14–28], Terminal-Handling `35 €/Container` [25–55], Take-or-Pay-Staffeln 0/5/10 % über `goods_pot_points` ohne Parallelexpense, Road-Benchmark 34,8/26,9 ct/km, E-Lkw-Maut `0 ct/km` bis `2031-06-30`); `computeShipperTariff()` in `js/economics.js` v2.2.0 (`slotNetCtPerKm`, `handlingCtPerKm`, `allInCtPerKm`, `deltaVsRoadToll2026CtPerKm`, `eTruckTollAdvantageActive`, Break-even-Distanzen P1 ~37,4 km Diesel / ~59,6 km E-Lkw); kompakte Speditions-Kennzahlbox in `paper.html`/`js/paper.js` mit 7-Sprachen-UI; Textbaustein in `OUTREACH_ENTWUERFE_Baulos0.md`; Doku in `docs/*/05` Abschnitt 5.2b (7 Sprachen + Root); Test `shipper_tariff_and_etruck_toll_exemption` (`tests/simulation.test.mjs`, 19/19); `README.md`, `REPRODUCIBILITY.md`, `CHANGELOG.md` synchronisiert.

### Added (vorher)
- **Öffentliche Outreach-Entwürfe (nicht versendet):** `OUTREACH_ENTWUERFE_Baulos0.md` mit vier Anschreiben (Politik/Kommunen, Wirtschaft/Häfen, Landwirte/Eigentümer, Presse) und Statusheader; `LOI_MUSTER_Baulos0.md` als Muster der unverbindlichen Interessenbekundung. Die Punkte 1–8 des Outreach-Gates sind erfüllt; der Versand bleibt gesperrt, bis Punkt 9 (unabhängiges Re-Review gegen den finalen Stand, 0 offene Major-Befunde) bestanden ist.

## [v1.2.0] - 2026-12-25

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
