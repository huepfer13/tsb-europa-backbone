# Reproduzierbarkeit & Peer-Review-Nachweis

Dieses Dokument beschreibt den vollständigen, deterministischen Reproduktionspfad des
*TSB Europa-Backbone* (v1.1.0): Laufzeitumgebungen, Prüfkommandos, erwartete Kennzahlen,
Daten-Provenance, Annahmen-Trennung sowie die expliziten MAUP-, Snapshot- und
Modell-Non-Claims. Die statische Site benötigt **keinen Bundler und keine npm-Installation**;
alle Skripte verwenden ausschließlich Node-Standardbibliothek bzw. Python-Standardbibliothek.

## 1. Laufzeitumgebung

| Komponente | Anforderung | Referenzstand bei der Prüfung |
|---|---|---|
| Node.js | 22 LTS (ESM + `node --test`) | `v22.22.1` |
| Python | 3.10+ (nur Standardbibliothek) | `3.14.4` |
| Browser (optional für Smoke-Test) | Chromium/Chrome mit CDP | Headless Chromium |
| Externe Dienste | **keine** für Tests/CI | – |

Die Website ist rein statisch (`index.html` als Portal, `paper.html` als Arbeitspapier,
`map.html`, `css/`, `js/`, `data/`, `docs/`, `i18n/`). `js/power_simulation.js` ist ein generierter, synchroner UMD-Adapter gegen
`js/power_core.mjs`; die Quelle der Wahrheit ist ausschließlich `js/power_core.mjs`.

## 2. Deterministische Verifikation (alle Gates)

Alle Kommandos werden aus dem Repository-Wurzelverzeichnis ausgeführt.

```bash
# 1) Syntaxprüfung aller JS/MJS-Dateien (0 Fehler erwartet)
for f in js/*.js js/*.mjs scripts/build_power_umd.mjs tests/*.mjs; do node --check "$f"; done

# 2) Core/UMD-Drift-Check (Single Source of Truth)
node scripts/build_power_umd.mjs --check

# 3) Provenance-, Annahmen-, Pilot-Trennungs- und Geometrie-Check
python3 scripts/check_provenance.py

# 4) SCE-Genossenschaftsmodell (inkl. Anti-Double-Counting, Baulos 0, Kartenvertrag)
node --test tests/cooperative_model.test.mjs

# 5) M2-Stromkern inkl. Ledger-Identität, Zerlegung und double_counting_guard
COUPLING_DISCOUNT_RATE=0.018 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-1_8.json \
  node --test tests/power_simulation.test.mjs
COUPLING_DISCOUNT_RATE=0.030 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-3_0.json \
  node --test tests/power_simulation.test.mjs

# 6) i18n-Parität, Quellen-IDs, Dokumente, Glossar, HTML-Coverage, JS-Syntax
python3 scripts/validate_i18n.py

# 7) Alle Daten-JSONs valide
for f in data/*.json; do python3 -m json.tool "$f" >/dev/null || exit 1; done

# 8) Unsicherheits-Summary deterministisch reproduzieren (byte-identisch erwartet)
python3 scripts/run_uncertainty.py --output /tmp/opencode/uncertainty_check.json
diff -q /tmp/opencode/uncertainty_check.json data/uncertainty_summary.json
```

**Erwartete Ergebnisse (Referenzstand v1.1.0):**

- `node --check`: 0 Fehler.
- `build_power_umd.mjs --check`: Exit 0, keine Drift-Meldung (SHA-256-Präfix `540b3fa31364`).
- `tests/power_simulation.test.mjs`: **15/15 pass** unter `0.018` und **15/15 pass** unter `0.030`.
- `tests/cooperative_model.test.mjs`: **15/15 pass** (Fach-/Mutations-/Karten-Tests, Tranchen-/Anti-Finanzhai-Test inkl. Fault-Injection, Core-Cap-Sensitivität 5 % / 10 % / 15 % inkl. Fault-Injection + Determinismus-CI-Gate).
- `scripts/check_provenance.py`: Exit 0 –
  `Quellen: 27 | referenziert: 27 | verwaist: 0 | ungenutzt: 0`,
  `Baulos-0-Geometrien valide: 3/3 | pilot_only getrennt: True | Regel-CAPEX: 22.5`,
  `M1-Uncertainty: seed=20261225 n=10000 deterministic_check=True`.
- `scripts/validate_i18n.py`: Exit 0 – 7 aktive Sprachen, 23 geprüfte Quellen-IDs im Master,
  2 HTML-Dateien geprüft, 0 HTML-Coverage-Verstöße, 0 Fehler.
- `run_uncertainty.py`: Exit 0, `diff -q` gegen `data/uncertainty_summary.json` ohne Ausgabe
  (byte-identisch; Seed `20261225`, `n_samples = 10000`, `deterministic_check.passed = true`).

`artifacts/` ist lokal/gitignoriert und wird nicht committet; die beiden
`coupling-rent-audit-*.json` sind CI-Artefakte (Upload `coupling-rent-audits`) und werden
für die Welle-2-Identitätsprüfung in `pages.yml` ausgewertet.

## 3. Erwartete deterministische Kennzahlen

### 3.1 Kopplungsrente (M2, `preset = wind_north`, `stage = 5`, `regime = joint`)

| Kennzahl | Diskontsatz 1,8 % | Diskontsatz 3,0 % | Delta (3,0 % − 1,8 %) |
|---|---:|---:|---:|
| `coupling_rent_meur` (ΔW_syn) | `3199.478224` Mio. € | `2425.486399` Mio. € | `−773.991825` Mio. € |
| davon Kostensynergie | `3199.478224` Mio. € | `2425.486400` Mio. € | `−773.991824` Mio. € |
| davon physische Netzinteraktion | `0` | `0` | `0` |
| davon Transport-/CAPEX-Residuum | `0` | `0` | `0` |
| `dW_TSB` | `360.635791` Mio. € | `−615.632490` Mio. € | `−976.268281` Mio. € |
| `dW_HVDC` | `6601.134907` Mio. € | `5004.241886` Mio. € | `−1596.893021` Mio. € |
| `dW_joint` | `10161.248922` Mio. € | `6814.095795` Mio. € | `−3347.153127` Mio. € |
| `identity_ok` / `double_counting_guard_ok` | `true` / `true` | `true` / `true` | – |

Identitäten (Toleranz `< 1e-3` Mio. €, in Tests/CI geprüft):
`coupling_rent_meur = dW_joint − (dW_TSB + dW_HVDC)` und
`coupling_rent_meur = cost_synergy + physical_network_interaction + transport_capex_residual`.
Das Diskontsatz-Delta ist nicht null und die Monotonie `|Rente(3,0 %)| ≤ |Rente(1,8 %)|` gilt.
Die Audit-Metadaten im Offline-Lauf weisen `reference_flow_type = "cbpf"` und
`snapshot_status = "fallback"` aus (kein Live-Badge, keine Live-API-Abhängigkeit).

### 3.2 SCE-Genossenschaftsmodell (Referenzfixture, 1,8 %)

- Güter-Topf netto `G_netto = 110.544` Mio. €, Energie-Topf netto `E_netto = 19.950` Mio. €,
  gesamt `130.494` Mio. € (Topf-/Pool-Konservierung, Residuum `0`).
- Netzpool `45.6729` Mio. € (35 % Zwei-Stufen-Pool); Direktanteile 65 %.
- Segmente: `P1` direkt `56.430465` Mio. €, Solidarität `−2.032169` Mio. €, Gesamtauszahlung
  `84.783931` Mio. €; `ALPS` direkt `28.390635` Mio. €, Solidarität `+2.032169` Mio. €,
  Gesamtauszahlung `45.710069` Mio. €.
- **Tranchen-Staffel (`tranches`):** `T0 = 1.50`, `T1 = 1.25`, `T2 = 1.00`; effektive Punkte
  `P_eff = P_basis × f_Akteur × m_tranche` (Basis inkl. `early_bonus`), normiert über
  `Σ P_eff`; dadurch exakt 100-%-Topf-/Pool-Konservierung. Referenzfixture: `P1`-Beiträge
  `T0`, `c_public_alps` `T1`, `c_bank_alps` `T2`; Max Bögl in Baulos 0 `T0` (`1.5`),
  `c_b0_public_axis` `T1` (`1.25`), `c_b0_bank_axis` `T2` (`1.0`).
- **Anti-Finanzhai-Regeln (`anti_takeover_rules`):** Transfer-Reset (T0/T1-Bonus
  personengebunden, Mindesthaltedauer 10/7 J., bei Verkauf an Dritte `m = 1.00`),
  SCE-Stimmrechtsdeckel (1 Mitglied/1 Stimme bzw. max. 5 Stimmen nach Art. 59 SCE-VO,
  kein T2-Durchgriff), Cashflow-Vorrang (T0/T1 zuerst im Energie-Topf; T2 Core-Cap 10 % des
  direkten Energie-Topfs je Segment, Überschuss pro rata an T0/T1).
- `guard.ok = true`; alle Invarianten (eindeutige Ledger-Disposition, einmalige Nutzung,
  Topf-/Pool-Konservierung, Poolgrenzen, Nichtnegativität, Open Access, Säulenprinzip,
  Finanzierungstrennung, `tranche_multiplier_valid`, `transfer_reset_enforced`,
  `voting_cap_enforced`, `cashflow_precedence_enforced`) wahr. Fault-Injection
  (`ledger_double_count`, `pool_leak`, `open_access_exclusive`,
  `invalid_tranche_multiplier`, `negative_tranche_multiplier`,
  `transfer_reset_violation`, `voting_cap_violation`, `core_cap_violation`) löst den Guard aus.

### 3.3 Baulos 0 – Nukleus Bayern (deterministische Referenzsegmente)

Aus `data/cooperative_model.json#baulos0_reference` (Segmente `B0_AXIS`, `B0_FEUCHT_LOOP`,
`B0B_REGENSBURG`; Gesamtstrom unverändert `130.494` Mio. €, Netzpool `45.6729` Mio. €):

| Segment | Netto-Erlös (Mio. €) | Direktanteil (Mio. €) | Poolbeitrag (Mio. €) | Gesamtauszahlung (Mio. €) | Solidarität (Mio. €) |
|---|---:|---:|---:|---:|---:|
| `B0_AXIS` | `64.2495` | `41.762175` | `22.487325` | `66.190524` | `+1.941024` |
| `B0_FEUCHT_LOOP` | `26.0988` | `16.964220` | `9.134580` | `25.026762` | `−1.072038` |
| `B0B_REGENSBURG` | `40.1457` | `26.094705` | `14.050995` | `39.276714` | `−0.868986` |

Die Baulogistik (`data/cost_model.json#baulos0_logistics`) ist strikt `pilot_only` und
`regular_network_capex_untouched = true`; die Regel-CAPEX (`22.5` Mio. €/km Default) bleibt
unverändert. Bestehende Verträge bleiben fixiert: 10 Ausbaustufen, 41 Terminals,
11 Pilottrassen, bestehende `postMessage`-/Embed-Synchronisation.

### 3.4 Core-Cap-Sensitivität (5 % / 10 % / 15 %)

`runCoreCapSensitivity(model, [0.05, 0.10, 0.15], { ledger })` in `js/cooperative_model.mjs`
rechnet beide Fixtures deterministisch durch; ungültige Caps (`<= 0`, `> 1`, nicht endlich,
leer) brechen mit Fehler ab. Baseline ist `10 %` (`data/cooperative_model.json`); über alle
Stufen bleiben Gesamtausschüttung `130.494` Mio. €, Netzpool `45.6729` Mio. €, Pool-Residuum
`0` und `guard_ok = true` exakt erhalten.

| Fixture | Cap | T2-Energie (Mio. €) | T0/T1-Energie (Mio. €) | Umverteilt an T0/T1 (Mio. €) | Cap bindet | Segment-Summen (Mio. €) |
|---|---:|---:|---:|---:|---|---|
| `baulos0_reference` | 5 % | `0.204352` | `12.763149` | `0` | nein | `B0_AXIS 66.190524`, `B0_FEUCHT_LOOP 25.026762`, `B0B_REGENSBURG 39.276714` |
| `baulos0_reference` | 10 % (Baseline) | `0.204352` | `12.763149` | `0` | nein | `B0_AXIS 66.190524`, `B0_FEUCHT_LOOP 25.026762`, `B0B_REGENSBURG 39.276714` |
| `baulos0_reference` | 15 % | `0.204352` | `12.763149` | `0` | nein | `B0_AXIS 66.190524`, `B0_FEUCHT_LOOP 25.026762`, `B0B_REGENSBURG 39.276714` |
| `worked_example` | 5 % | `0.162094` | `12.805406` | `0.125673` | ja (`ALPS`) | `P1 84.783931`, `ALPS 45.710069` |
| `worked_example` | 10 % (Baseline) | `0.287767` | `12.679733` | `0` | nein | `P1 84.783931`, `ALPS 45.710069` |
| `worked_example` | 15 % | `0.287767` | `12.679733` | `0` | nein | `P1 84.783931`, `ALPS 45.710069` |

Monotonie: strengerer Cap senkt bzw. hält die T2-Energieausschüttung und erhöht bzw. hält
die T0/T1-Umverteilung. Das SCE-Dashboard in `map.html`/`js/app.js` zeigt Tranchen,
Anti-Finanzhai-Badges und den interaktiven Umschalter `5 % / 10 % / 15 %` (live berechnet
über `runCoreCapSensitivity`, Werte in allen 7 Sprachen über `i18n/*/ui.json`).

### 3.5 M1-Monte-Carlo-Verteilung des NKI (P1-Referenzkorridor)

Der publizierte Punktwert `NKI = +360.6` Mio. € (`BCR = 1.054`) ist der günstigste Rand
der eigenen Verteilung (`data/uncertainty_summary.json`, LHS + Gauß-Copula, Seed
`20261225`, `N = 10000`):

- **Basis:** NKI `p10 = −3278.2`, **`p50 = −1125.9`**, `p90 = +828.3` Mio. €;
  `P(NKI > 0) = 23.4 %`; Payback-Median `66.6` Jahre (> 60 Jahre Nutzungsdauer);
  CAPEX-Median `24.69` Mio. €/km.
- **Basis + 25 % Risiko-Puffer:** `P(NKI > 0) = 5.0 %`.
- **Alle Multi-Utility-Optionen:** `P(NKI > 0) = 34.7 %` (mit Risiko-Puffer `8.9 %`).

Als isoliertes Güterprojekt ist der NKI damit in der Mehrzahl der Modellwelten negativ;
die wirtschaftliche Tragfähigkeit hängt zentral an Sektorkopplung (Energie-Topf/HGÜ),
Bündelung und dem stufenweisen Pilotstart (Baulos 0).

## 4. Daten-Provenance und Annahmen-Trennung

- **Quellenregister:** `data/sources.json` enthält 27 Quellen mit https-URLs. Alle in Daten,
  Doku, i18n, HTML, JS und README/REPRODUCIBILITY referenzierten `src_*`-IDs müssen dort
  existieren; es gibt keine verwaisten oder ungenutzten Quellen (CI-Gate
  `scripts/check_provenance.py`).
- **Strukturierte Quellenzuordnung:** Top-Level-`source_ids` in `data/cooperative_model.json`
  sowie `source_ids`/`source_id`-Felder in `data/*.json` werden gegen `data/sources.json`
  validiert (`src_\d{2}[a-z]?`).
- **Annahmenmarker:** Zentrale Modelldateien tragen explizite Marker:
  `[Modellannahme]` in `data/power_grid.json`, `data/tsb_network.json#baulos0`,
  `data/route_variants.json#baulos0_route`, `data/cost_model.json#baulos0_logistics`;
  `Modellannahme` + Rechtsberatungs-Disclaimer in `data/cooperative_model.json` und
  `data/cost_model.json`. Fallback-Werte sind Annahmen, keine Beobachtungen.
- **Pilot-Trennung:** `pilot_only`-Baulogistik darf weder in `reference_parameters` noch in
  `computed_results` des Regelnetzes einfließen; `baulos0_logistics` ist nicht Teil der
  Regel-CAPEX. `scripts/check_provenance.py` prüft dies zusammen mit den 10 Stufen,
  11 Pilottrassen, 41 Terminals, dem `tsb_pilot`-Modus und der geschlossenen Feucht-Loop.
- **Quellen vs. Annahmen:** Beobachtete/amtliche Quellen (z. B. Energy-Charts-Snapshot,
  Netzdaten, Rechtsreferenzen) sind in `data/sources.json` und `legal_framework.references`
  getrennt von Modellannahmen (Aggregation, EENS/VoLL, Redispatch-Stunden, CAPEX-Slider,
  Logistikparameter) dokumentiert. Eine detaillierte Übersicht steht in `docs/08`.

## 5. MAUP-, Snapshot- und Modellgrenzen (Non-Claims)

Diese Abgrenzung ist auch in `docs/08` (Abschnitt 3.6, alle 7 Sprachen + Root-Mirror)
dokumentiert und wird hier für das Peer-Review festgehalten:

- **MAUP:** Das DC-/PTDF-/LODF-Modell aggregiert das europäische Netz auf **23 Netzzonen**.
  Absolute Kantenflüsse, Engpass-Ränge und Allokationen hängen von dieser zonalen
  Aggregation und dem Knoten-Clustering ab und sind nicht auf ein voll aufgelöstes
  Höchstspannungsnetz übertragbar. Robust bleiben Identitäten (KCL, Ledger-Summe,
  Kopplungsrenten-Identität, Pool-/Topf-Konservierung) und relative Regimedifferenzen
  zwischen den vier Kontrafaktualen bei identischer Aggregation. Eine Sub-Zonen-/
  Knoten-Sensitivität ist offener Forschungsbedarf.
- **Snapshot vs. Jahressemantik:** `power_snapshot` (Energy-Charts `public_power`/`cbet`)
  ist ein einzelner zeitpunktbezogener Lastfluss-Snapshot (letzter gültiger Zeitpunkt je
  Land), keine 8760-h-Zeitreihe. EENS wird mit `eens_hours` (Default 8760 h) und
  Redispatch-Kosten mit `redispatchHoursPerYear` (Default 1200 h) skaliert hochgerechnet.
  Chronologie, Rampen, Speicherdispatch, Wetterjahre und Inner-Day-Märkte werden nicht
  abgebildet.
- **`cbet`/`cbpf`-Fallback-Vertrag:** `cbpf` (physikalischer Grenzfluss) ist die primäre
  Referenz für thermische Grenzwerte, `cbet` (Handelsfluss) die Marktreferenz. Bei HTTP 503,
  Timeout, Schemaabweichung, fehlenden Feldern oder vertauschten Einheiten gilt strikt:
  `status = "fallback"`, `fallback_reason` gesetzt, `show_live_badge = false`,
  `reference_flow_type = "cbpf"`, lauffähige Simulation auf Fallback-Werten. Fallback-Werte
  sind `[Modellannahme]` und keine Beobachtung.
- **Non-Claims Netzmodell:** Verlustfreie DC-/PTDF-/LODF-Planungsrechnung, kein AC-Lastfluss,
  kein OPF. Nicht abgebildet: Blindleistung, Spannungs-/Blindleistungsgrenzen,
  Kurzschlussleistung, Schutzsysteme, Transienten-/Winkelstabilität, sub-sekündliche
  Frequenz-/Regelleistungsdynamik, Netzentgelt-/Marktgleichgewichte, Redispatch-Optimierung
  oder ein vollständiges TSO-Netz. EENS/VoLL sind Planungsannahmen mit Sensitivitätsband;
  `cost_ledger`-Absolutwerte hängen davon ab, die geprüften Identitäten gelten unabhängig
  davon exakt.
- **Weitere Grenzen:** Das Verkehrsmodell ist eine transparente Szenario-Heuristik (kein
  Wardrop-/Queuing-Gleichgewicht); Monte-Carlo-Pfade sind bedingte Szenario-Gewichte,
  keine frequentistische Prognose; die SCE-/Rechtsstruktur ist keine Rechtsberatung;
  Baulos-0-Geometrien und Logistikparameter sind Planungsannahmen.

## 6. CI-Gates (`.github/workflows/pages.yml`)

Der Pages-Workflow führt bei jedem Push auf `main` (und manuell) folgende Gates aus und
deployt nur bei Erfolg:

1. JSON-Validierung aller `data/*.json` und `data/nuts2_prosperity.geojson`.
2. `node --check` für alle Produktions-, Skript- und Test-JS/MJS-Dateien.
3. `node scripts/build_power_umd.mjs --check` (Core/UMD-Drift).
4. `python3 scripts/check_provenance.py` (Quellen, Annahmen, Pilot-Trennung, Geometrie, M1).
5. `node --test tests/cooperative_model.test.mjs` (SCE, Anti-Double-Counting, Tranchen-Staffel
   und Anti-Finanzhai-Fault-Injection, Baulos 0, additiver Kartenvertrag,
   7-Sprachen-Key-Parität).
6. `node --test tests/power_simulation.test.mjs` mit `COUPLING_DISCOUNT_RATE=0.018` und
   `0.030`, inkl. `coupling-rent-audit-*.json` und `double_counting_guard_ok`.
7. Kopplungsrenten-Identität, Zerlegung, Diskontsatz-Delta und Monotonie aus den
   Audit-Artefakten; Step-Summary-Vergleichstabelle; Artefakt-Upload
   `coupling-rent-audits`.
8. `python3 scripts/validate_i18n.py` (Key-Parität, Quellen, Dokumente, HTML-Coverage,
   Glossar, JS-Syntax).
9. Statische Site-Zusammenstellung ohne lokale `reference_map.html` und Pages-Deploy.

## 7. Änderungen am Modell nachvollziehen

- `CHANGELOG.md` dokumentiert den Stand `v1.1.0` (Welle 1–6, Audit, Kartenlayer).
- `docs/08` (Root + `docs/{de,en,cs,pl,fr,it,nl}/08_…`) beschreibt Taxonomie,
  Diskontsatzbegründung, M2-Umsetzung und die Grenzen aus Abschnitt 5.
- `docs/02`, `docs/03`, `docs/05` (alle 7 Sprachen + Root-Mirrors) dokumentieren Topologie,
  Governance/SCE und Kostenmodell inkl. Baulos 0 und Autobahn-GmbH-Bündelungspartner.
- `map.html`, `js/app.js`, `css/style.css` enthalten den additiven Baulos-0-Kartenlayer
  (Toggle, Phasen `0a`/`0b`/`Gesamt-Nukleus`, Popups, GeoJSON-Export, URL-Parameter)
  unter Beibehaltung der bestehenden 10 Ausbaustufen, 41 Terminals und Embed-Kommunikation.
