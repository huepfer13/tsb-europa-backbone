# Changelog

Alle wesentlichen Änderungen am TSB Europa-Backbone werden hier dokumentiert. Die Versionierung folgt semantischen Meilensteinen des statischen Planungsmodells.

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
