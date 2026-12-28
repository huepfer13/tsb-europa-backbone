# Reproduzierbarkeit: Selbsttest- und Reproduktionsnachweis (externes Review ausstehend)

Dieses Dokument beschreibt den vollständigen, deterministischen Reproduktionspfad des
*TSB Europa-Backbone* auf dem Branch `feat/v2.2-free-campaign` (Paket-/Paper-Stand **v1.7.1**, Working Paper 2.0; die historischen Audit-Ergebnisse B-01..B-09 / M1..M15 sind in `CHANGELOG.md` dokumentiert): Laufzeitumgebungen, Prüfkommandos, erwartete Kennzahlen, Daten-Provenance, Annahmen-Trennung sowie die expliziten MAUP-, Snapshot-, M7- und Modell-Non-Claims. Die statische Site benötigt **keinen Bundler und keine npm-Installation**; alle Skripte verwenden ausschließlich Node-Standardbibliothek bzw. Python-Standardbibliothek (Playwright ist nur optionale devDependency für Browser-Smokes). Zitierfähigkeit: `CITATION.cff` (CFF 1.2.0, Working Paper 2.0, v1.7.1). **Dies ist kein externes Review-Verfahren; ein unabhängiges externes Review steht aus.**

## 1. Laufzeitumgebung

| Komponente | Anforderung | Referenzstand bei der Prüfung |
|---|---|---|
| Node.js | 22 LTS (ESM + `node --test`) | `v22.22.1` |
| Python | 3.10+ (nur Standardbibliothek) | `3.14.4` |
| Browser (optional für Smoke-Test) | Chromium/Chrome mit CDP | Headless Chromium |
| Externe Dienste | **keine** für Tests/CI | – |

Reine Rechenkerne: `js/simulation.js` (Verkehr/Backpressure/NUTS), `js/economics.js` (ENPV/NKI/BCR/TCO, Betriebswirtschaft FNPV/FIRR/DSCR/Funding Gap, `buildCashflowLedger`, `computeBankabilitySensitivity`, `computeShipperTariff`), `js/power_core.mjs` (DC-PTDF/PTDF/Ledger; UMD-Adapter `js/power_simulation.js`), `js/cooperative_model.mjs` (SCE) und `js/game_engine.mjs` (deterministische Spiel-State-Machine auf denselben Kennzahlen).

## 2. Deterministische Verifikation (alle Gates)

Alle Kommandos werden aus dem Repository-Wurzelverzeichnis ausgeführt:

```bash
# 1) Syntaxprüfung aller JS/MJS-Dateien
for f in js/*.js js/*.mjs scripts/*.mjs tests/*.mjs; do node --check "$f"; done

# 2) Core/UMD-Drift-Check (Single Source of Truth)
node scripts/build_power_umd.mjs --check

# 3) Provenance-, Annahmen-, DEM/H2-, Quellen-, Chart- und Portal-Check
python3 scripts/check_provenance.py

# 4) Verkehrs-, NKI/BCR-, ehrlicher-Modus-, TCO- und NUTS-Pull-Testsuite
node --test tests/simulation.test.mjs

# 5) SCE-Genossenschaftsmodell (Cashflow-Bridge, Fault-Injection)
node --test tests/cooperative_model.test.mjs

# 6) M2-Stromkern inkl. Ledger-Identität und double_counting_guard
COUPLING_DISCOUNT_RATE=0.018 node --test tests/power_simulation.test.mjs
COUPLING_DISCOUNT_RATE=0.030 node --test tests/power_simulation.test.mjs

# 7) Planungsspiel-State-Machine & Pareto-Solver
node --test tests/game_engine.test.mjs

# 8) i18n-Parität, Quellen-IDs, Dokumente, Glossar, HTML-Coverage, JS-Syntax
python3 scripts/validate_i18n.py

# 9) Unsicherheits-Summary deterministisch reproduzieren (byte-identisch erwartet)
python3 scripts/run_uncertainty.py
git diff --exit-code data/uncertainty_summary.json

# 10) Chart-Serien & SVGs deterministisch prüfen
node scripts/export_chart_series.mjs --check
node scripts/build_charts.mjs --check

# 11) Semantische Konsistenz (Altstrings, Paper-Quellen, DEM-H2, Chart-Schema, kanonische Stufe)
python3 scripts/check_semantic_consistency.py

# 12) Daten-JSONs valide
for f in data/*.json data/dem_profiles/*.json; do python3 -m json.tool "$f" >/dev/null || exit 1; done
python3 -m json.tool data/nuts2_prosperity.geojson >/dev/null
```

## 3. Erwartete deterministische Kennzahlen (kanonischer Stand v1.7.1)

### 3.1 P1-Referenz (150 km, 2 Knoten, 5.760 bediente LKW/Tag von 10.850 gewünschten, 70 % Verlagerungsquote nominal, 22,5 Mio. €/km, 300 €/t CO₂, 1,8 % Diskontsatz, 60 Jahre)

| Kennzahl | Wert |
|---|---:|
| Brutto-CAPEX | 3.675,0 Mio. € |
| Brutto-OPEX (2,2 % + Strom 160,665 Mio. €/a) | 241,515 Mio. €/a |
| Betriebsstrom (1.147,6 GWh/a × 0,14 €/kWh) | 160,665 Mio. €/a (0,06 €/kWh: 68,856 Mio. €/a) |
| Jährlicher NKI-Nutzen | 101,606 Mio. €/a |
| NKI-Barwert Brutto | **−8.782,655 Mio. €** |
| BCR Brutto | **0,296938** |
| NKI ohne externe Kosten / BCR | −10.107,423 Mio. € / 0,190889 |
| Ehrlich inkl. Bauzeit 3,5 J. | −8.426,367 Mio. € / BCR 0,294417 |
| Ehrlich inkl. Bauzeit ohne externe Kosten | −9.682,1 Mio. € / BCR 0,189 |
| Ehrlich mit Ramp-up | −8.296,9 Mio. € / BCR 0,292 |
| Risiko-Puffer 25 % (Brutto-CAPEX 4.593,75 Mio. €) | NKI −10.439,304 Mio. € / BCR 0,262 |
| TCO 60 J. diskontiert (inkl. 1× Flotte 300 Mio. €, Re-CAPEX Jahr 20/40/30) | 13.758,345 Mio. € |
| Schienenreferenz TCO 60 J. diskontiert (5.600 Mio. € Basis) | 14.799,778 Mio. € |
| TCO-Unterschied diskontiert / undiskontiert | **+1.041,433 / +625,093 Mio. €** |
| Symmetrische OPEX-Sensitivität (2,2 % vs. 2,2 %) | +2.537,0 Mio. € undiskontiert / +2.204,734 Mio. € diskontiert |
| Flottenkäufe im TCO | 3 (1× Initial + 2× Ersatz Jahr 20/40 + Stator Jahr 30) |
| HVDC-Kofinanzierung | NKI-/TCO-neutral (nur Finanzierung, Brutto-CAPEX bleibt Ressourcenbasis) |

### 3.2 Betriebswirtschaftliche Referenz (4 % real, OPEX inkl. Strom, grossCapex-Basis)

| Kennzahl P1 | Basis ehrlich | All-on ehrlich |
|---|---:|---:|
| `totalCapex` / `netInfraCapex` / Flotte (Mio. €) | 3.975 / 3.675 / 300 | 3.890 / 3.590 / 300 |
| `debtAmount` / `grantAmount` / `equityAndAnchorAmount` (Mio. €) | 1.590 / 397,5 / 1.987,5 | 1.556 / 389 / 1.945 |
| Annuität 30 J. / 4 % (Mio. €/a) | 91,950 | 89,984 |
| OPEX Betriebsjahr 1 (Mio. €) | 241,515 | 246,245 |
| EBITDA Betriebsjahr 1 (Mio. €) | −162,891 | −141,671 |
| Min-DSCR (Status) | **−1,771521** (`breach`, gesperrt) | **−1,574410** (`breach`, gesperrt) |
| FNPV(C) @ 4 % (Mio. €) | **−7.627,311** | **−7.143,918** |
| FIRR (%) | null (durchgehend negativ) | null |
| Funding Gap (Mio. € / %) | 7.627,311 / **100,0 %** | 7.143,918 / **100,0 %** |
| FCFE Betriebsjahr 1 (Mio. €) | 0 | 0 |

Re-CAPEX Jahre 20/40: Flotte 300 + 10 % `grossInfraCapex` (367,5) = 667,5 Mio. €; Jahr 30: 8 % Stator = 294,0 Mio. €; Rückbau-Rücklage 5,5125 Mio. €/a. DSCR-Zonen: < 1,00 `breach` (Cash-Trap, `fcfe = 0`); 1,00–1,19 `watch_below_covenant` (Test 106 ct/km All-on brutto: 1,114079, `fcfe = 4,430246`); ≥ 1,20 `bankable`.

### 3.3 W5-Bankability-Szenarien

- W1-Referenz unverändert: `debtAmount = 40 % × totalCapex`; `grant_share` 10–85 % in `contract_base` ändert DSCR/FNPV nicht.
- `debt_reducing_grant`: `debtBase = max(0, totalCapex − grantAmount)`; Break-even für Min-DSCR ≥ 1,20 am Rand **100,0 %** (dann schuldenfrei); 30/50/70 % = −2,249 / −3,149 / −5,248 (jeweils `breach`).
- HGÜ-Pacht Break-even: P1 All-on **249,6515 Mio. €/a**, P1 Basis **286,3253 Mio. €/a**, Baulos 0 **162,9256 Mio. €/a**; 30 Mio. €/a → Min-DSCR −1,241016; 60 Mio. €/a → −0,907622.
- Take-or-Pay-Uplift: Break-even > 300 % (null); 15 % → −1,443346; 20 % → −1,399658.
- Kombiniert P1: Pacht 30 + ToP 15 % → Min-DSCR −1,109952; Zuschuss 50 % + Pacht 30 + ToP 15 % → −2,219904 (nicht T2-reif).
- MC-W5 (N = 10.000): `P(DSCR >= 1,2) = 0,0 %` in `w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor`; Verteilung 100 % gesperrt; FNPV-P50 −9.791,1 / −8.986,6 / −9.469,7 Mio. €.

### 3.4 Baulos-0-Business-Case (112,5 km, strikt getrennt von P1)

- Brutto-ENPV −6.014,821 Mio. € (BCR 0,14689); ehrlich inkl. 13,36 % + Bauzeit **−5.915,353 Mio. € (BCR 0,12571)**; Spanne Baulogistik (20,5–22,0 Mio. €/km): ehrlich −5.768,8 bis −6.061,9 Mio. €.
- Ehrlich: `totalCapex` 2.848,875 Mio. € (Flotte 72), `debtAmount` 1.139,55, Annuität 65,900289, OPEX 110,899175, EBITDA J1 −61,167522, Min-DSCR **−0,928183** (`breach`, gesperrt), FNPV(C) **−4.305,13266 Mio. €**, Funding Gap 4.305,13266 Mio. € / **100,0 %**.
- Verkehrsbasis: Abschnittsflüsse 3.200×38 + 1.300×6,5 + 4.000×68 = 402.050 LKW-km/Tag = 3.573,7778 volle Korridoräquivalente/Tag (keine OD-Annahme); 25-%-Risikopuffer nur als `risk_buffer_sensitivity` (ehrlich −7.148,7 Mio. € / BCR 0,106 / FNPV(C) −5.371,012 Mio. €); PV-Erlöse bleiben außerhalb des NKI; `financingSurplusMio` bucht Überschüsse aus `grant + debt > totalCapex`.

### 3.5 Monte-Carlo (N = 10.000, Seed 20261225, Latin Hypercube + Gauß-Copula)

| Szenario | NKI P10 / P50 / P90 (Mio. €) | P(NKI > 0) | FNPV P50 @ 4 % | P(DSCR ≥ 1,2) | TCO-Vorteil diskontiert P50 |
|---|---:|---:|---:|---:|---:|
| `base` | −16.541,4 / −11.381,5 / −8.190,7 | 0,0 % | −10.279,8 | 0,0 % | −2.195,4 |
| `honest_base` | −15.700,6 / −10.800,2 / −7.769,1 | 0,0 % | −10.280,0 | 0,0 % | −1.409,0 |
| `honest_all_on` | −16.047,1 / −11.160,7 / −8.108,1 | 0,0 % | −9.791,1 | 0,0 % | −1.793,3 |
| `honest_all_on_risk_buffer` | −19.497,3 / −13.353,0 / −9.594,4 | 0,0 % | −11.852,2 | 0,0 % | −4.204,0 |
| `honest_all_on_rampup` | −19.212,2 / −13.151,8 / −9.452,3 | 0,0 % | −11.921,1 | 0,0 % | −3.919,5 |

Alle Szenarien: Verteilung in 100 % gesperrt (`share_distribution_locked = 1.0`); Break-even für NKI = 0 nicht erreichbar (null); Mindest-Trassenpreis für Amortisation ≤ 60 J.: Basis 100,12 ct/km, All-on 92,64 ct/km, All-on+Puffer 104,38 ct/km. Treiber Basis: CAPEX/km −0,962, OPEX-Satz −0,462, HGÜ-Faktor −0,252, CO₂-Preis +0,115.

### 3.6 DEM-, Highway-, Chart- und Spiel-Evidenz

- **EU-DEM-25m-Profile:** P1-B 162,955 km / max. 27,247 %, P2-B 268,446 km / 12,691 %, P3-B 165,577 km / 15,037 %. Alle drei überschreiten die 10-%-H2-Grenze; `h2_status = contradicted_by_dem_profile_requires_retracing`, `gradient_uses_10pct = false`. H2 (`45 m / 10 % / 150 km/h`) bleibt `open_research_question`/`unvalidated`.
- **Highway-Ledger:** 18 Korridore; 9 `heuristic_api_mapping` (Band ±10 %, nicht kalibriert), 9 `model_extrapolation` (Band ±15 %); MW4 = A3/A8/A9; `src_15` Kapazität 5.760 LKW-Äq./Tag je Doppelspur, keine km-Abhängigkeit (alter 15.000+52×km-Ansatz historisch abgelöst).
- **Chart-Schema 1.4.0 (`data/chart_series.json`):** Provenance (`generated_at_utc`, `git_commit`, `umd_sha256`, `mc_seed`, `discount_rate_base`, `sources`), `model_evolution` (Ablation mit genau einer kanonischen Stufe `is_canonical: true`), `modulation_series` (Kategorien `energy_price`, `discount_rate`, `traffic_coupling`, `monte_carlo`, `dem_profile`, `highway_damping`) mit i18n-`*_key`, Unsicherheitsbändern und Flags. Schema: `schemas/chart_series.v1.schema.json`; Gate: `scripts/check_semantic_consistency.py` prüft Schema, kanonische Stufe und Altstring-Verbot.
- **Statische Charts:** 16 deterministische SVGs in `assets/charts/` werden ausschließlich aus `data/chart_series.json` gerendert (`scripts/build_charts.mjs --check`).

## 4. Daten-Provenance, Literatur & Annahmen-Trennung

- Beobachtete/verifizierte Quellen und explizit markierte `[Modellannahme]`-Einträge in `data/sources.json` (67 Quellen, 0 verwaist/ungenutzt; `url_status`/Metadatenstand siehe Quellen-Gate); Paper-Quellen [31] (UBA Texte 50/2022) und [35] (SCSNE) sind mit den verifizierten URLs in `i18n/*/paper.json` synchron. Der vollständige 7-Sprachen-Paper-Index umfasst 67 Quellen-LI-Einträge.
- Externe Daten: Autobahn-API (Baustellen/Warnungen, 13 DE-Autobahnen), Energy-Charts API (`public_power`/`cbet` vs. `cbpf`, Fallback bei 503), Eurostat GISCO NUTS-2 2021; alle mit Zeitstempel/Status und ohne stille Fallback-Beobachtung.
- Keine Fixtures/Stubs in produktiven JSONs; Test-Fixtures nur unter `tests/fixtures/` mit Stub-Guard.

## 5. MAUP-, Snapshot-, M7- und Modellgrenzen (Non-Claims)

- **Monte-Carlo-Pfade sind keine frequentistische Prognose**: Wahrscheinlichkeiten sind bedingte Szenario-Gewichte unter Annahmen.
- **M7/Verkehr:** `reliefRules` und `tsbShiftPct` sind exogene Verlagerungsvorgaben; kein endogenes Nachfrage-, Routenwahl- oder Elasticity-Modell, kein Wardrop-/Queuing-Gleichgewicht. Physische Kantenkapazität: 5.760 LKW-Äq./Tag je Doppelspur (180 Container/h·Richtung).
- **Strommodell:** verlustfreie DC-/PTDF-/LODF-Planungsrechnung auf 23 Netzzonen, kein AC-Lastfluss und kein OPF; keine Blindleistung, Spannungs-/Kurzschluss-/Schutz-/Stabilitätsmodellierung; Snapshot-Semantik (`public_power`/`cbet` letzter gültiger Zeitpunkt) statt 8760-h-Zeitreihe; Fallback-Werte sind `[Modellannahme]`, keine Beobachtung.
- **Traffic-Kopplung:** `uncoupled_stub` ohne vollständigen Traffic-State (nicht-leere `motorways`/`edges` + `served`-Signal); gekoppelter Zustand deckelt `served_lkw_per_day` auf 5.760 und bindet Verkehrsnutzen an bediente Menge; keine erfundene Restreserve 627/12.508. Kopplungsrente nur als Sensitivitätsband 0,005–0,02 Mio. €/km/a, keine Headline-Behauptung.
- **TCO-Grenze:** Infrastruktur-Lebenszykluskostenvergleich inkl. Flotte/Re-CAPEX, ohne Personenverkehrsnutzen der Schiene; keine vollständige Bahnbewertung.
- **H2/Geometrie:** 45 m Radius, 10 % Steigung, 150 km/h sind unvalidierte Passagier-/Straßenbahn-Referenzwerte; EU-DEM-25m-Profile widerlegen die 10-%-Annahme der Varianten B; Horizontalgeometrie bleibt Skizze (`gis_used = false`).
- **NUTS-Pull:** illustrative Heuristik (279 Regionen, 226 mit Wert, 53 `no_data`/`unclassified`, PPS-Indexpunkte als Niveau-Effekt); 200–300-km-Cosinus-Rampe statt harter Schwelle.
- **Impressum:** `config/impressum.json`/`impressum.html` sind unverändert Platzhalter; kein Providerdaten-Fake.

## 6. CI-Gates (`.github/workflows/pages.yml`)

1. `node scripts/build_power_umd.mjs --check` (UMD-Drift)
2. Power-Suite bei `COUPLING_DISCOUNT_RATE=0.018` und `0.030`
3. `node --test tests/simulation.test.mjs tests/cooperative_model.test.mjs tests/game_engine.test.mjs`
4. `python3 scripts/run_uncertainty.py` + `git diff --exit-code data/uncertainty_summary.json`
5. `node scripts/export_chart_series.mjs --check` + `node scripts/build_charts.mjs --check`
6. `python3 scripts/validate_i18n.py` + `python3 scripts/check_provenance.py`
7. `python3 scripts/check_semantic_consistency.py`

## 7. Versionierung, Zitierbarkeit & Einstiege (v1.7.1 / v2.2-Branch)

- `CHANGELOG.md` dokumentiert chronologisch `v1.7.1`, `v1.7.0`, `v1.6.x`, `v1.3.1` und ältere Stände; `[Unreleased]` enthält den aktuellen v2.x-/Audit-Stand.
- `CITATION.cff`: Working Paper 2.0, Version `1.7.1` (CFF 1.2.0); Autor:innen/ORCID, Finanzierung und Interessenkonflikte sind als offene Angaben im `message`-Feld kenntlich gemacht und vor externer Zitation zu ergänzen.
- Einstiege: `index.html`, `paper.html`, `map.html`, `game.html`, `EXECUTIVE_BRIEF_Baulos0.md`, `BUERGER_FAQ_Baulos0.md`, `OUTREACH_ENTWUERFE_Baulos0.md`, `GOVERNANCE_SCE_ECKPOINTS.md`, `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md`.
