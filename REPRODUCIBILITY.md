# Reproduzierbarkeit & Peer-Review-Nachweis (Stand main: Welle W1–W4 nach v1.2.0)

Dieses Dokument beschreibt den vollständigen, deterministischen Reproduktionspfad des
*TSB Europa-Backbone* (**main nach v1.2.0**, Welle W1–W4: Bankability, Cash-basierte SCE-Bridge, MC-Härtung, Baulos-0-Business-Case, Hygiene): Laufzeitumgebungen,
Prüfkommandos, erwartete Kennzahlen, Daten-Provenance, Annahmen-Trennung sowie die expliziten
MAUP-, Snapshot-, M7- und Modell-Non-Claims. Die statische Site benötigt **keinen Bundler und keine
npm-Installation**; alle Skripte verwenden ausschließlich Node-Standardbibliothek bzw.
Python-Standardbibliothek. Zitierfähigkeit: `CITATION.cff` (CFF 1.2.0, Working Paper 2.0).

## 1. Laufzeitumgebung

| Komponente | Anforderung | Referenzstand bei der Prüfung |
|---|---|---|
| Node.js | 22 LTS (ESM + `node --test`) | `v22.22.1` |
| Python | 3.10+ (nur Standardbibliothek) | `3.14.4` |
| Browser (optional für Smoke-Test) | Chromium/Chrome mit CDP | Headless Chromium |
| Externe Dienste | **keine** für Tests/CI | – |

Die Website ist rein statisch (`index.html` Portal, `paper.html` Arbeitspapier, `map.html`
Karte, `css/`, `js/`, `data/`, `docs/`, `i18n/`). `js/power_simulation.js` ist ein generierter,
synchroner UMD-Adapter gegen `js/power_core.mjs` (Quelle der Wahrheit). Reine Rechenkerne:
`js/simulation.js` (Verkehr/Backpressure/NUTS), `js/economics.js` v2.1.0 (ENPV/NKI/BCR/TCO + Betriebswirtschaft FNPV/FIRR/DSCR/Funding Gap + `buildCashflowLedger` + `computeBankabilitySensitivity`),
`js/power_core.mjs` (DC-OPF/PTDF/Ledger), `js/cooperative_model.mjs` (SCE).

## 2. Deterministische Verifikation (alle Gates)

Alle Kommandos werden aus dem Repository-Wurzelverzeichnis ausgeführt.

```bash
# 1) Syntaxprüfung aller JS/MJS-Dateien (0 Fehler erwartet)
for f in js/*.js js/*.mjs scripts/build_power_umd.mjs tests/*.mjs; do node --check "$f"; done

# 2) Core/UMD-Drift-Check (Single Source of Truth)
node scripts/build_power_umd.mjs --check

# 3) Provenance-, Annahmen-, Pilot-Trennungs- und Geometrie-Check
python3 scripts/check_provenance.py

# 4) Verkehrs-, NKI/BCR-, ehrlicher-Modus-, TCO- und NUTS-Pull-Testsuite (Welle B/C)
node --test tests/simulation.test.mjs

# 5) SCE-Genossenschaftsmodell (inkl. Anti-Double-Counting, Baulos 0, Kartenvertrag)
node --test tests/cooperative_model.test.mjs

# 6) M2-Stromkern inkl. Ledger-Identität, Zerlegung und double_counting_guard
COUPLING_DISCOUNT_RATE=0.018 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-1_8.json \
  node --test tests/power_simulation.test.mjs
COUPLING_DISCOUNT_RATE=0.030 COUPLING_AUDIT_OUT=artifacts/coupling-rent-audit-3_0.json \
  node --test tests/power_simulation.test.mjs

# 7) i18n-Parität, Quellen-IDs, Dokumente, Glossar, HTML-Coverage, JS-Syntax
python3 scripts/validate_i18n.py

# 8) Alle Daten-JSONs valide (inkl. GeoJSON) und CITATION.cff gültiges YAML
for f in data/*.json; do python3 -m json.tool "$f" >/dev/null || exit 1; done
python3 -m json.tool data/nuts2_prosperity.geojson >/dev/null

# 9) Unsicherheits-Summary deterministisch reproduzieren (byte-identisch erwartet)
python3 scripts/run_uncertainty.py --output /tmp/opencode/uncertainty_check.json
diff -q /tmp/opencode/uncertainty_check.json data/uncertainty_summary.json

# 10) Root-Mirrors synchron zu docs/de/
for num in 01 02 03 04 05 06 07 08; do b=$(ls docs/${num}_*.md); diff -q "$b" "docs/de/$(basename "$b")" || exit 1; done
```

**Erwartete Ergebnisse (Stand main nach W1–W4):**

- `node --check`: 0 Fehler.
- `build_power_umd.mjs --check`: Exit 0, keine Drift-Meldung (SHA-256-Präfix `540b3fa31364`).
- `tests/simulation.test.mjs`: **19/19 pass** (physikalische Kantenkapazität 5.760 LKW-Äq./Tag,
  Engpass-/Backpressure-Bindung, N-1 `DRS|PRG`, NKI/BCR-Trennung, ehrlicher Modus inkl.
  Bauzeit-S-Kurve/OPEX-Verzögerung, diskontierter TCO + symmetrische OPEX-Sensitivität,
  Risikopuffer, **5 neue Finanztests** `financial_waterfall_separates_enpv_and_fnpv`,
  `recapex_cycles_applied`, `dscr_and_lockup_enforced`, `funding_gap_monotonicity`,
  `firr_deterministic_bounds`, W4-Baulos-0-Business-Case, W5-Bankability-Szenarien (`debt_reducing_grant`, HGÜ-Pacht, Take-or-Pay, T2-Reife), NUTS-`no_data`, 250-km-Stetigkeit).
- `tests/power_simulation.test.mjs`: **15/15 pass** unter `0.018` und **15/15 pass** unter `0.030`.
- `tests/cooperative_model.test.mjs`: **17/17 pass** (Cashflow-Bridge statt Welfare-Payout,
  `no_welfare_shadow_payout`/`senior_debt_precedence`/`fcfe_conservation`, Mutation
  `transport_benefit`-invariant, Fault-Injection `welfare_in_goods_pot`/`payout_under_dscr_breach`,
  Tranchen-Anti-Finanzhai, Transfer-Reset, Voting-Cap, Core-Cap 5/10/15 %, Baulos 0, Kartenvertrag).
- `scripts/check_provenance.py`: Exit 0 –
  `Quellen: 37 | referenziert: 37 | verwaist: 0 | ungenutzt: 0`,
  `Baulos-0-Geometrien valide: 3/3 | pilot_only getrennt: True | Regel-CAPEX: 22.5`,
  `M1-Uncertainty: seed=20261225 n=10000 deterministic_check=True`.
- `scripts/validate_i18n.py`: Exit 0 – 7 aktive Sprachen, 33 geprüfte Quellen-IDs im Master,
  3 HTML-Dateien geprüft, 0 HTML-Coverage-Verstöße, 0 Fehler.
- `run_uncertainty.py`: Exit 0, `diff -q` gegen `data/uncertainty_summary.json` ohne Ausgabe
  (byte-identisch; Seed `20261225`, `n_samples = 10000`, `deterministic_check.passed = true`).

`artifacts/` ist lokal/gitignoriert und wird nicht committet; die beiden
`coupling-rent-audit-*.json` sind CI-Artefakte (Upload `coupling-rent-audits`).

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
Die Audit-Metadaten weisen `reference_flow_type = "cbpf"` und `snapshot_status = "fallback"` aus.

### 3.2 SCE-Genossenschaftsmodell & Baulos 0 (Cashflow-Bridge, W2)

- **Kein Welfare-Payout:** `computeCooperativeDistribution({ model, ledger, cashflowLedger, ... })`
  verteilt ausschließlich reale Cashflows (`toll_revenue`, `dark_fiber_revenue`, `transport_opex` →
  `goods_pot_cash`; `pv_energy_value`, `hvdc_lease_revenue` → `energy_pot_cash`;
  `senior_debt_service`, `reserves_and_decomm` → Vorrangabzug; `transport_benefit` →
  `excluded_welfare_shadow`; `grid_redispatch_cost`, `grid_eens_cost`,
  `shared_corridor_cost_synergy` und `tsb_capex` bleiben ausgeschlossen bzw.
  Finanzierungsreferenz). Fehlt `cashflowLedger`, bricht die Funktion deterministisch ab.
- **Deterministischer Fixture-Nachweis (P1-Betriebsjahr, bankable):** `G_cash = 126.000`,
  `E_cash = 29.950`, `SD = 90.000`, DSCR `1.949375` (`bankable`), `goods_first`:
  `G_dist = 36.000`, `E_dist = 29.950`, `fcfe_distributable = 65.950` Mio. €; Netzpool
  `23.0825` Mio. € (35 %), Direktanteil 65 %; Segmente `P1` gesamt `44.140104` (Solidarität
  `−1.722396`) und `ALPS` `21.809896` (`+1.722396`) Mio. €; Core-Cap 5 % bindet in `ALPS`
  (Überschuss `0.188667`), 10 % / 15 % nicht; `pro_rata`-Wasserfall und negative Topfanteile
  sind getestet.
- **Ökonomischer Ehrlichkeits-Cashflow (All-on):** DSCR `0.941` (`breach`) →
  `distribution_locked = true`, `fcfe_distributable = 0`, alle Teilnehmer-Ausschüttungen 0;
  Brutto-All-on (Watch-Zone): DSCR `1.174`, `fcfe = 9.279754` Mio. € vollständig aus dem
  Energie-Topf (`G_cash 79.8525 < SD 90.522746`).
- **Invarianten/Faults:** `no_welfare_shadow_payout`, `senior_debt_precedence`,
  `fcfe_conservation`, `transfer_reset`, `voting_cap`, `core_cap` (5/10/15 %);
  `welfare_in_goods_pot` und `payout_under_dscr_breach` lösen `guard.ok = false` aus;
  Mutation von `transport_benefit` verändert keine Ausschüttung.
- **Baulos-0-Referenzsegment:** `B0_AXIS 32.806150`, `B0_FEUCHT_LOOP 12.648206`,
  `B0B_REGENSBURG 20.495644` Mio. € Gesamtauszahlung (Summe `65.950`, Netzpool `23.0825`);
  Baulogistik strikt `pilot_only`, Regel-CAPEX `22.5` Mio. €/km unverändert.

### 3.3 Verkehrssimulation, physikalische Kantenkapazität & N-1 (Welle B/C)

**Kapazitätsformel (M3):** `180 Container/h · Richtung × 24 h × 2 Richtungen = 8.640 Container/Tag`;
`1 LKW-Äquivalent = 1,5 TEU` → **5.760 LKW-Äquivalente/Tag je Doppelspur** (`tracks = 1`).
`tracks` ist ein expliziter Parameter; die frühere Formel `15.000 + 52 × km` ist ersetzt.
Deterministische Standardwerte (Live-Snapshot aktiv, Default-Regler `tsbShiftPct = 60`, 10 % Rebound):

| Stufe (Jahr) | Entlastete / belastete Autobahnen | TSB-bedient | Spill | Trichter | Rebound | Überlastete Kanten | Gespart |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 (2030) | 4 / 3 | 17.280 | 21.188 | 5.184 | 1.728 | 3 | **10.368** |
| 5 (2039) | 12 / 2 | 69.120 | 99.182 | 4.493 | 6.912 | 12 | **57.716** |
| 9 (2055) | 18 / 0 | 103.680 | 222.385 | 3.110 | 10.368 | 18 | **90.202** |

Stufe 9 bilanzierte Gesamtmenge: `515.887` LKW/Tag ohne TSB; TSB-bedient `103.680` (−17,5 %),
Ø Auslastung `171 % → 140 %`; `spilledLkwPerDay = 222.385 > 0` belegt die bindende
Engpass-/Backpressure-Mechanik; `backpressureTerminals = 0` (die Kette bindet auf Kantenebene).

**N-1-Ausfall `DRS|PRG` (bzw. `pilot:P1`) bei `tsbShiftPct = 60`:**

| Stufe | Fall | `routeType` MW2 | bedient MW2 | Spill MW2 | Gesamt gespart | Gesamt-Spill | ausgefallene Kanten |
|---|---|---|---:|---:|---:|---:|---:|
| 5 | ohne Störung | anchor | 5.760 | 6.748 | 57.716 | 99.182 | 0 |
| 5 | `DRS\|PRG` | **rerouted** | 627 | 11.881 | **48.049** | **109.923** | 1 |
| 9 | ohne Störung | anchor | 5.760 | 9.141 | 90.202 | 222.385 | 0 |
| 9 | `DRS\|PRG` | **rerouted** | 530 | 14.371 | **80.427** | **233.245** | 1 |

### 3.4 NKI/BCR, ehrlicher Modus, diskontierter TCO & Risikopuffer (Welle B)

**NKI (Mio. €) und BCR (Nutzen/Kosten-Quotient) werden getrennt ausgewiesen.** P1-Referenz
(150 km, 2 Knoten, 70 % Verlagerung, 22,5 Mio. €/km, 300 €/t CO₂, 1,8 % Diskontsatz, 60 Jahre):

| Kennzahl | Brutto-Referenz | Rebound 10 % | Stufe-9-Abzüge inkl. Rebound 13,36 % | Bauzeit 3,5 J. | Kombiniert (Abzug + Bauzeit) |
|---|---:|---:|---:|---:|---:|
| NKI (Mio. €) | **+360,6** | **−338,1** | **−572,9** (≈ −573) | **+240,4** | **−644,4** |
| BCR (Quotient) | **1,054** | 0,949 | 0,914 | 1,038 | 0,899 |

- Optionaler 3-Jahres-Ramp-up verschärft den kombinierten NKI weiter (`rampUp: true`).
- **Diskontierter TCO (1,8 %, Barwertfaktor 36,51):** TSB **6.626,6 Mio. €** vs. Schiene
  **17.971,2 Mio. €** → Vorteil **+11.344,6 Mio. € (≈ +11,3 Mrd. €)**; undiskontiert
  8.526 vs. 25.160 Mio. € (+16,6 Mrd. €).
- **Symmetrische OPEX-Sensitivität** (2,2 % vs. 2,2 % p.a., 60-Jahres-Vergleich):
  **+7.250,0 Mio. € (7,25 Mrd. €)**; diskontiert +5.634,9 Mio. €.
- **Vergleichsgrenze:** Der Personenverkehrsnutzen der NBS Dresden–Prag ist im Güter-Rechner
  nicht enthalten; der TCO-Vergleich ist keine vollständige Bahnbewertung.
- **Einheitlicher Risikopuffer-CAPEX:** 25 % auf den gesamten Basis-CAPEX inkl. Knoten
  ((150 × 22,5 + 2 × 150) × 1,25 = **4.593,75 Mio. €**; OPEX 101,06 Mio. €/a;
  Amortisation 97,7 J.; TCO 10.657,5 Mio. €; NKI −1.296,0 Mio. €; BCR 0,844).
  `multi_utility.all_on_with_risk_buffer`: Brutto-CAPEX 4.593,75, Netto 4.293,75 Mio. €,
  OPEX 94,46 Mio. €/a, Amortisation 53,9 J., TCO 8.404,5 Mio. €, NKI −755,1 Mio. € (BCR 0,902).
  Die frühere km-only-Pufferbasis ist in Daten, Tabelle, Rechner und Doku konsistent ersetzt.

### 3.4a Betriebswirtschaftliche Referenz (W1, 4 % real)

| Kennzahl P1 | Basis brutto | Basis ehrlich | All-on brutto | All-on ehrlich |
|---|---:|---:|---:|---:|
| ENPV/NKI (Mio. €) / BCR | +360,6 / 1,054 | −572,9 / 0,914 | +901,6 / 1,148 | −123,4 / 0,979 |
| `totalCapex` / `debtAmount` / `grantAmount` (Mio. €) | 3.975 / 1.590 / 397,5 | 3.975 / 1.590 / 397,5 | 3.675 / 1.470 / 367,5 | 3.675 / 1.470 / 367,5 |
| Annuität 30 J. / 4 % (Mio. €/a) | 91,95 | 91,95 | 85,01 | 85,01 |
| EBITDA Betriebsjahr 1 (Mio. €) | 67,253 | 47,466 | 99,803 | 80,016 |
| Min-DSCR (Status) | 0,731 (`breach`) | 0,516 (`breach`, gesperrt) | 1,174 (`watch_below_covenant`) | 0,941 (`breach`, gesperrt) |
| FNPV(C) @ 4 % (Mio. €) | −2.998,616 | −3.396,566 | −2.084,861 | −2.457,738 |
| FIRR (%) | −1,762 | −3,395 | +0,140 | −0,754 |
| Funding Gap (Mio. € / %) | 2.998,616 / 70,716 % | 3.396,566 / 80,101 % | 2.084,861 / 52,699 % | 2.457,738 / 62,124 % |
| FCFE Betriebsjahr 1 (Mio. €) | 0 | 0 | 9,279754 | 0 |

Bauzeit-Kurve `[0.20, 0.35, 0.30, 0.15]` (4 diskrete Jahre, Betrieb ab t = 4); Re-CAPEX
Betriebsjahr 20/40 = Flotte 300 + 10 % `grossInfraCapex` (367,5) = 667,5 Mio. €, Jahr 30 =
8 % Stator (294,0 Mio. €); Rückbau-Rücklage 5,5125 Mio. €/a; Steuer 30 % mit Verlustvortrag.
DSCR-Zonen: < 1,00 `breach` + Cash-Trap (`fcfe = 0`); 1,00–1,19 `watch_below_covenant`
(weder bankable noch gesperrt); ≥ 1,20 `bankable` (Test mit 20 % Debt-Share: Min-DSCR 1,883).
`fundingGapPct` ist Prozentwert 0–100 und entspricht `max(0, −FNPV)`.

### 3.4ab W5-Bankability-Szenarien (DSCR-Schwelle 1,20, T2-Reife)

- **W1-Referenz unverändert:** `debtAmount = 40 % × totalCapex`; `grant_share` 10–85 % im Modus
  `contract_base` ändert DSCR/FNPV nicht (P1 All-on ehrlich bleibt 0,941 / −2.457,738 Mio. €).
- **`debt_reducing_grant`:** `debtBase = max(0, totalCapex − grantAmount)`; Break-even-Zuschussquote
  für `Min-DSCR >= 1,20`: P1 All-on **21,5624 %**, P1 Basis **56,9820 %**, Baulos 0 **75,3305 %**
  (70 % → 0,987 nicht reif; 85 % → 1,974 reif). Projekt-FNPV/Funding Gap bleiben unverändert.
- **HGÜ-Pacht:** Break-even P1 All-on **33,7789 Mio. €/a**; 30 Mio. €/a → DSCR Jahr 1 1,294,
  Min-DSCR über Laufzeit 1,169 (`watch`, nicht T2-reif); 40 Mio. €/a → Min-DSCR 1,251 (T2-reif);
  60 Mio. €/a → 1,416. Baulos 0 Break-even **78,1724 Mio. €/a** (Default 11,25 Mio. €/a).
- **Take-or-Pay-Uplift:** Break-even P1 All-on **17,1423 %**; 15 % → 1,168 (nicht reif), 20 % → 1,243
  (T2-reif). Baulos 0 Break-even **147,941 %** (allein nicht realistisch).
- **Kombiniert P1:** HGÜ-Pacht 30 + Take-or-Pay 15 % → Min-DSCR **1,327** (T2-reif);
  `debt_reducing_grant` 50 % + Pacht 30 + Take-or-Pay 15 % → **2,643**.
- **Baulos 0:** bleibt ohne Förderung/De-Risking kein T2-Bond-Case; kombiniert
  `debt_reducing_grant` 70 % + Pacht 30 + Take-or-Pay 15 % → Min-DSCR 2,356 (T2-reif).
- **T2-Regel:** `t2RefinancingReady = minDscr >= 1,20 && distribution_locked === false`;
  Pensionsfonds-Zielband `minDscr >= 1,25`.
- **MC (P1 All-on ehrliche Basisvariablen):** `w5_grant_reduces_debt` (50 %) `P(DSCR>=1,2)=70,3 %`,
  FNPV-P50 −2.929,2 Mio. €; `w5_hvdc_lease_path` (40 Mio. €/a) 44,8 %, −2.174,3 Mio. €;
  `w5_take_or_pay_floor` (+20 %) 32,0 %, −2.422,1 Mio. €. Daten:
  `data/cost_model.json#bankability_sensitivity`, `data/uncertainty_summary.json#w5_sensitivity`.

### 3.4ac W6-Speditions-Container-Tarif & E-Lkw-Gegenprobe

- **Tarifstruktur:** `calculator.shipper_tariff` trennt Slot/Maut (`26 ct/km`, Band 20–35), Traktion/Leitbetrieb
  (`18 ct/km`, 14–28) und Terminal-Handling (`35 €/Container`, 25–55). `26 ct/km` ist ausdrücklich nur der
  Infrastruktur-Slot, nicht der All-in-Preis.
- **All-in (Spot):** P1 150 km: `26 + 18 + 23,33 = 67,33 ct/Container-km` (101,00 €/Container);
  Baulos 0 112,5 km: `26 + 18 + 31,11 = 75,11 ct/Container-km` (84,50 €/Container).
- **Take-or-Pay:** `spot` 0 %, `anchor_commit` ≥ 30 % → 5 % Slot-Rabatt (`24,70 ct/km` → All-in 66,03),
  `multi_year_take_or_pay` ≥ 60 % → 10 % (`23,40 ct/km` → All-in 64,73); Rückvergütung nur über
  `goods_pot_points`, `no_parallel_rebate_expense = true`.
- **E-Lkw-Gegenprobe:** Diesel-Maut 2026 Klasse 1/4 `34,8`/`26,9 ct/km`; E-Lkw `0 ct/km` bis `2031-06-30`
  (`eTruckTollAdvantageActive = true`; nach Fenster `false`). Abgeleitetes E-Lkw-All-in `1,002–1,052 €/km`
  unter der Annahme, dass die Mautbefreiung 1:1 wirkt (`[Modellannahme]`).
- **Zeitscheibe statt Dauerrabatt:** `horizon_treatment` verankert die Befreiung als Ramp-up-Sensitivität
  (Jahre 1–5) mit `affects_fcfe = false`, `affects_dscr = false` und ohne Abzug auf
  `route_price_ct_per_km`. Nach `2031-06-30` ist `e_truck_toll_after_window_ct_per_km = null` (Default):
  `deltaVsETruckTollCtPerKm`, `slot_minus_e_truck_toll_ct_per_km`, abgeleitetes E-Lkw-All-in und
  E-Lkw-Break-even bleiben `null`, `postWindowTollPending = true` (kein stiller `0,0`-Fallback).
  Sensitivitäten: `afterWindowTollCtPerKm` bzw. Modellfeld z. B. `26,9 ct/km` (Klasse 4, Delta `−0,9`,
  E-Lkw-Break-even-Mitte `40,89 km`) oder `34,8 ct/km` (voller Mautanker, Delta `−8,8`, Break-even = Diesel).
- **Break-even-Korridordistanz:** Spot Diesel `36,5–38,5 km` (Mitte 37,43 km), mautfreier E-Lkw
  `57,2–62,3 km` (Mitte 59,63 km); Sensitivitätshülle über Handling-/Traktions-/Straßenbänder
  `24,4–67,9 km` (Diesel) bzw. `36,9–119,0 km` (E-Lkw). Formel:
  `d = Handling_EUR / (road_all_in_EUR_per_km − (slotNet + traction) / 100)`.
- **UI:** Kennzahlbox „Speditions-Container-Tarif“ in `paper.html`/`js/paper.js` (7 Sprachen; ab
  `2031-07-01` Post-Window-Sensitivitätsanzeige statt „Mautbefreiung beendet“),
  Textbaustein in `OUTREACH_ENTWUERFE_Baulos0.md`; Test `shipper_tariff_and_etruck_toll_exemption`
  inkl. Stichtag `2031-07-01` (null/pending, Sensitivität `26,9`, voller Anker `34,8`).

### 3.4b Eigener Baulos-0-Business-Case (W4, 112,5 km)

- 112,5 km = 38,0 km 0a + 6,5 km Feucht-Loop + 68,0 km 0b Regensburg; 8.500 LKW/Tag
  (3.200 / 1.300 / 4.000), 350 Betriebstage, 60 % Verlagerung; Pilot-Baulogistik-Bandbreite
  `[-2,0; -0,5]` Mio. €/km (Mittel −1,25 → 21,25 Mio. €/km), 3 Knoten × 150 Mio. €,
  Flotte 120 × 0,60 = 72,0 Mio. €; Multi-Utility HGÜ-Kofinanzierung 2,0 Mio. €/km,
  HGÜ-Pacht 0,10 Mio. €/km/a, PV 1 MWp/km, Dark Fiber 40.000 €/km/a.
- Deterministisch (`baulos0_business_case.computed`): Brutto-ENPV −2.253,1 Mio. € (BCR 0,522),
  ehrlich −2.519,8 Mio. € (BCR 0,445); ehrlich `totalCapex` 2.687,625 Mio. €, `debtAmount`
  1.075,05 Mio. €, Annuität 62,17 Mio. €/a, EBITDA J1 18,405 Mio. €, Min-DSCR 0,296
  (`breach`, gesperrt), FNPV(C) @ 4 % −2.534,089 Mio. €, FIRR −5,967 %, Funding Gap
  2.534,089 Mio. € / 89,908 %; Baulogistik-Spanne (20,5–22,0 Mio. €/km) ENPV ehrlich
  −2.373,3 bis −2.666,4 Mio. €. Strikt getrennt von P1 (nicht in `computed_results`).

### 3.5 M1-Monte-Carlo-Verteilung des NKI (P1-Referenzkorridor)

Der publizierte Punktwert `NKI = +360,6` Mio. € (`BCR = 1,054`) ist der günstigste Rand
der eigenen Verteilung (`data/uncertainty_summary.json`, LHS + Gauß-Copula, Seed
`20261225`, `N = 10000`):

- **Basis:** NKI `p10 = −3278.2`, **`p50 = −1125.9`**, `p90 = +828.3` Mio. €;
  `P(NKI > 0) = 23.4 %`; Payback-Median `66.6` Jahre (> 60 Jahre Nutzungsdauer);
  CAPEX-Median `24.69` Mio. €/km.
- **Basis + 25 % Risiko-Puffer (volle Basis inkl. Knoten):** NKI p10 `−5329.4`,
  p50 `−2839.7`, p90 `−704.7` Mio. €; **`P(NKI > 0) = 4.3 %`**; Payback-Median `132.7` J.;
  TCO-P50 `11820.3` Mio. €.
- **Alle Multi-Utility-Optionen:** NKI p10 `−2714.9`, p50 `−617.0`, p90 `+1318.0` Mio. €;
  **`P(NKI > 0) = 34.7 %`**; mit 25 % Puffer p10 `−4763.2`, p50 `−2338.0`, p90 `−201.9`,
  **`P(NKI > 0) = 7.4 %`**, Payback-Median `66.3` J., TCO-P50 `9505.1` Mio. €.
- Break-even Basis: max. CAPEX 23,83 Mio. €/km, min. Verlagerung 66,39 %, min. CO₂-Preis
  275,91 €/t, max. Diskontsatz 2,19 %, min. Trassenpreis 24,95 ct/km. Mit allen Optionen +
  Puffer: 20,27 Mio. €/km, 77,56 %, 350,43 €/t, 1,05 %, 24,59 ct/km.

Als isoliertes Güterprojekt ist der NKI in der Mehrzahl der Modellwelten negativ; die
wirtschaftliche Tragfähigkeit hängt zentral an Sektorkopplung (Energie-Topf/HGÜ), Bündelung
und dem stufenweisen Pilotstart (Baulos 0).

**W3 – Ehrliche MC-Szenarien, FNPV/DSCR und symmetrischer TCO** (`config/model_runs.json`,
`N = 10000`, Seed `20261225`; Bauzeit 4 diskrete Jahre, Abzug 13,36 %, optionaler Ramp-up 3 J.):

| Szenario | NKI P10 / P50 / P90 (Mio. €) | P(NKI > 0) | FNPV @ 4 % P50 | P(DSCR ≥ 1,2) | TCO-Vorteil diskontiert P50 |
|---|---:|---:|---:|---:|---:|
| `honest_base` | −3.832,3 / −1.904,9 / −222,4 | 7,0 % | −3.885,1 | 0,3 % | +9.898,4 |
| `honest_all_on` | −3.284,4 / −1.424,7 / +250,3 | 14,4 % | −2.928,4 | 10,4 % | +11.168,9 |
| `honest_all_on_risk_buffer` | −5.257,6 / −3.065,1 / −1.196,4 | 1,5 % | −4.440,7 | 0,3 % | +9.539,7 |
| `honest_all_on_rampup` | −5.265,4 / −3.110,9 / −1.278,7 | 1,2 % | −4.551,4 | 0,0 % | +9.612,3 |

Der TSB- und der Bahn-TCO werden je Pfad mit demselben Diskontsatz symmetrisch diskontiert;
die 10 deterministischen Checks (`base`, `all_on`, `all_on_risk_buffer`, `base_risk_buffer`,
`honest_base` ENPV/BCR, `honest_base`/`honest_all_on` FNPV/DSCR sowie die drei W5-Szenarien
`w5_grant_reduces_debt`, `w5_hvdc_lease_path`, `w5_take_or_pay_floor`) sind bestanden.

### 3.6 NUTS-2-Pull-Modell: `no_data`-Ausschluss, 250-km-Stetigkeit & Einheit (Welle C)

- **Datenbasis:** 279 NUTS-2-Regionen; **226 mit `gdp_pps`**, **53 ohne Wert** (UK 41, CH 7,
  PT 3, NL 2). Regionen ohne Wert werden als `no_data` / `unclassified` geführt, **nicht** auf
  `g = 100` gesetzt und aus der Klassifikationsstatistik ausgeschlossen (`n = 226 von 279`).
  `gdp_pps` bleibt `null`, `delta` bleibt `null`.
- **Stetige Übergangsfunktion um 250 km:** Cosinus-Rampe 200–300 km,
  `w(d) = 1` für `d ≤ 200`, `w(d) = 0.5·(1+cos(π·(d−200)/100))` für `200 < d < 300`,
  `w(d) = 0` für `d ≥ 300`. Positiver Pull- und negativer Sog-Ast werden mit `w(d1)` bzw.
  `1 − w(d1)` gewichtet; der Transit-Abschlag zwischen zwei Hubs nutzt `1 − w(d2)`.
  `|f(249) − f(251)|` ist klein (Test in `tests/simulation.test.mjs`), kein Modellbruch.
- **Einheit:** Alle Delta-Angaben sind **PPS-Indexpunkte (Niveau-Effekt)**, keine Wachstumsraten.
- **Referenz Stufe 9 (Live-Snapshot):** 163 Aufhol-, 31 neutrale, 32 Sog-Regionen,
  Ø-Delta `+6.06` PPS-Indexpunkte (Basis n = 226); 53 unclassified. Stufe 0: 226 neutral,
  0 Aufhol/Sog, 53 unclassified.
- **M7-Framing:** `reliefRules` (`data/highways.json`) und `tsbShiftPct` sind **exogene
  Verlagerungsvorgaben (Szenario-Inputs)**, kein endogenes Nachfrage-, Routenwahl- oder
  Elastizitätsmodell; das Modell prüft deterministisch Routing, Bündelung, physikalische
  Kantenkapazität, Engpässe und Backpressure.

## 4. Daten-Provenance, Literatur & Annahmen-Trennung

- **Quellenregister:** `data/sources.json` enthält 37 Quellen mit https-URLs. Alle in Daten, Doku,
  i18n, HTML, JS und README/REPRODUCIBILITY referenzierten `src_*`-IDs müssen dort existieren;
  keine verwaisten oder ungenutzten Quellen (CI-Gate `scripts/check_provenance.py`).
  Kanonisches Muster: `src_\d{2}[a-z]?` für Primär-/Modellquellen sowie
  `src_<standardwerk>` für die Standardliteratur (`src_bvwp2030_methodenhandbuch`,
  `src_flyvbjerg_2003_megaprojects`, `src_ostrom_1990_commons`, `src_uba_texte_50_2022`,
  `src_svr_jg_2024_25`, `src_pypsa_eur_hoersch_2018`) und Projektstände
  (`src_tent_reg_2024_1679`, `src_scsne_2026`, `src_rail_baltica_2026`,
  `src_jaspers_eib_ua_md_2023`).
- **Stand der Forschung:** `docs/08` (alle 7 Sprachen + Root-Mirror) und `paper.html` (Abschnitt 2.1)
  enthalten die Vergleichsmatrix (TSB vs. Cargo Sous Terrain, NBS Dresden–Prag,
  BVWP 2030/UBA MK 4.0, PyPSA-Eur), die vier-Punkte-Forschungslücke (Flyvbjerg, Tunnel-CAPEX/
  Baulos 0, cost_ledger vs. 8760-h-Unit-Commitment, Ostrom-Governance als ausführbarer Code)
  sowie die europäische Komplementaritätsregel (TEN-T 2024/1679, Canal Seine-Nord Europe,
  Rail Baltica, Südost-/Schwarzmeer-Option 2035+ als dokumentierte Langfristoption außerhalb
  des Baulos-0-Business-Case).
- **Annahmenmarker:** `[Modellannahme]` in `data/power_grid.json`, `data/tsb_network.json#baulos0`,
  `data/route_variants.json#baulos0_route`, `data/cost_model.json#baulos0_logistics` und
  `data/cost_model.json#calculator.realism`; `Modellannahme` + Rechtsberatungs-Disclaimer in
  `data/cooperative_model.json` und `data/cost_model.json`.
- **Pilot-Trennung:** `pilot_only`-Baulogistik darf weder in `reference_parameters` noch in
  `computed_results` des Regelnetzes einfließen; 10 Ausbaustufen, 11 Pilottrassen, 41 Terminals,
  `tsb_pilot`-Modus und geschlossene Feucht-Loop sind im Provenance-Gate fixiert.
- **Governance-/Regulatory-Artefakte:** `GOVERNANCE_SCE_ECKPOINTS.md`,
  `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md` (jeweils ausdrücklich
  keine Rechtsberatung).

## 5. MAUP-, Snapshot-, M7- und Modellgrenzen (Non-Claims)

- **M7 / Verkehrsmodell:** `reliefRules` und `tsbShiftPct` sind exogene Szenario-Inputs
  (Szenario-Envelope im Sinne der Elastizitätsliteratur, u. a. `src_uba_texte_50_2022`,
  `src_svr_jg_2024_25`), kein endogenes Nachfrage-, Routenwahl- oder Elastizitätsmodell.
  Die Simulation ist eine deterministische Szenario-Heuristik (kein Wardrop-/Queuing-Gleichgewicht);
  geprüft werden Routing, Bündelung, physikalische Kantenkapazität, Engpässe und Backpressure.
- **M3 / Kapazität:** Die Kantenkapazität ist aus der dokumentierten TSB-Cargo-Leistung
  (180 Container/h·Richtung) hergeleitet; TSB-Cargo-Parameter wie 10 % Steigung, 45 m Radius,
  3,3/4,2 kWh/km und 0,27/0,87 €/km sind Passagier-/Straßenbahn-Referenzwerte und für
  150-km-Cargo-Korridore offener Validierungsbedarf (H2, `src_01`).
- **M4 / Wirtschaftlichkeit:** NKI (Mio. €) und BCR (Quotient) sind getrennt; der ehrliche Modus
  (Rebound 10 %, Stufe-9-Abzüge 13,36 %, Bauzeit 3,5 J., optionaler Ramp-up) ist eine
  deterministische Sensitivitätsrechnung. Der TCO-Vergleich (diskontiert 1,8 %) ist eine
  Güter-Infrastruktur-Gegenüberstellung; Personenverkehrsnutzen der NBS Dresden–Prag ist nicht
  enthalten. Monte-Carlo-Pfade sind bedingte Szenario-Gewichte, keine frequentistische Prognose.
  Flyvbjerg-Realismus (Optimism Bias / Reference Class Forecasting, `src_flyvbjerg_2003_megaprojects`)
  und BVWP-/UBA-Standard-NKA (`src_bvwp2030_methodenhandbuch`, `src_uba_texte_50_2022`) rahmen
  die offene Diskussion des negativen MC-Medians ein.
- **NUTS-Pull:** 226 klassifizierte von 279 Regionen (53 `no_data`/`unclassified`, nicht auf
  `g = 100`); stetige 250-km-Rampe 200–300 km; Einheit PPS-Indexpunkte (Niveau-Effekt), keine
  Wachstumsraten; heuristische Szenario-/Kommunikationshilfe, kein allgemeines Gleichgewicht.
- **MAUP / Stromnetz:** Das DC-/PTDF-/LODF-Modell aggregiert das europäische Netz auf **23 Netzzonen**
  (Snapshot, keine 8760-h-Zeitreihe). Absolute Kantenflüsse/Engpass-Ränge sind aggregationsabhängig;
  robust bleiben Identitäten (KCL, Ledger-Summe, Kopplungsrenten-Identität) und relative
  Regimedifferenzen bei identischer Aggregation. Kein AC-Lastfluss/OPF; EENS/VoLL sind
  Planungsannahmen. PyPSA-Eur (`src_pypsa_eur_hoersch_2018`) dient als Open-Source-Benchmark
  für 8760-h-Sektorkopplung zur Abgrenzung des DC-OPF-Snapshots.
- **Governance:** Die SCE-/Rechtsstruktur ist keine Rechtsberatung; Ostrom-Governance
  (`src_ostrom_1990_commons`) wird als ausführbarer, gegen Fault-Injection getesteter Code
  formalisiert; die strategische Südost-/Schwarzmeer-Option (TEN-T 2024/1679, `src_tent_reg_2024_1679`,
  `src_scsne_2026`, `src_rail_baltica_2026`, `src_jaspers_eib_ua_md_2023`) ist ausdrücklich
  nicht Teil des kurzfristigen Baulos-0-Business-Case.

## 6. CI-Gates (`.github/workflows/pages.yml`)

1. JSON-Validierung aller `data/*.json` und `data/nuts2_prosperity.geojson`.
2. `node --check` für alle Produktions-, Skript- und Test-JS/MJS-Dateien (inkl. `js/economics.js`).
3. `node scripts/build_power_umd.mjs --check` (Core/UMD-Drift).
4. `python3 scripts/check_provenance.py` (Quellen, Annahmen, Pilot-Trennung, Geometrie, M1).
5. `node --test tests/simulation.test.mjs` (Welle B/C + W1/W4: Kapazität, N-1, NKI/BCR, ehrlicher Modus,
   diskontierter TCO, Risikopuffer, 5 Finanztests ENPV/FNPV/Re-CAPEX/DSCR/Funding Gap/FIRR, Baulos-0-Business-Case, NUTS `no_data`/250-km-Stetigkeit).
6. `node --test tests/cooperative_model.test.mjs` (W2-Cashflow-Bridge, Welfare-Sperre, Senior-Wasserfall,
   `welfare_in_goods_pot`/`payout_under_dscr_breach`, Tranchen, Anti-Finanzhai, Core-Cap, Baulos 0, Kartenvertrag).
7. `node --test tests/power_simulation.test.mjs` mit `COUPLING_DISCOUNT_RATE=0.018` und `0.030`,
   inkl. `coupling-rent-audit-*.json`, `double_counting_guard_ok`, Identität/Delta/Monotonie.
8. `python3 scripts/validate_i18n.py` (Key-Parität, Quellen, Dokumente, HTML-Coverage, Glossar, JS-Syntax).
9. `python3 scripts/run_uncertainty.py --output /tmp/opencode/unc_w1w4.json && diff -q /tmp/opencode/unc_w1w4.json data/uncertainty_summary.json`.
10. Statische Site-Zusammenstellung ohne `reference_map.html` und Pages-Deploy.

## 7. Versionierung, Zitierbarkeit & Einstiege (v1.2.0)

- `CITATION.cff` (CFF 1.2.0) im Repository-Root; GitHub/Zenodo-kompatible Zitiermetadaten für
  Working Paper 2.0.
- Portal/Dashboard-Deeplink: `map.html?lang=de&focus=baulos0&sce_cap=5`.
- `CHANGELOG.md` dokumentiert `v1.2.0` sowie den `[Unreleased]`-Block Welle W1–W4 (Bankability, Cashflow-SCE-Bridge, MC-Härtung, Baulos-0-Business-Case, Hygiene/LoI-Konsolidierung, Pensionsfonds-Refinanzierungskaskade).
- `docs/08` (7 Sprachen + Root) enthält Stand der Forschung, M7-Framing, NUTS-Bereinigung und
  die deterministischen Zielwerte; `docs/02`, `docs/04`, `docs/05`, `docs/06` sind synchronisiert.
- Governance-/Regulatory-Artefakte: `GOVERNANCE_SCE_ECKPOINTS.md`,
  `REGULATORY_ROADMAP_Baulos0.md`, `LOI_MUSTER_Baulos0.md`.
