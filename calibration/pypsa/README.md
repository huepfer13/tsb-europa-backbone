# 23-Zonen-PyPSA-Overlay (8760 h) – Offline-Kalibrierung Stufe A

Dieses Verzeichnis enthält das eigenständige, deterministische
**PyPSA-23-Zonen-Overlay** (`pypsa_23zone_overlay`) auf Basis von
`data/power_grid.json` und offenen 2019er-Daten. Es ist ausdrücklich **nicht**
der vollständige PyPSA-Eur-Snakemake-Stack und trägt kein „PyPSA-Eur“-Etikett:
Modellklasse `pypsa_23zone_overlay`, Scope
`23_zone_8760h_dc_lopf_not_full_pypsa_eur`.

## Datenbasis & Provenance

Alle Rohdaten werden von `fetch_inputs.py` in `calibration/pypsa/inputs/`
(git-ignored) geladen und in `calibration/pypsa/input_manifest.json` mit URL,
Lizenz und SHA-256 verankert (`--verify-only` prüft fail-closed):

| Quelle | Verwendung | Lizenz |
|---|---|---|
| OPSD `time_series` 2020-10-06 (`time_series_60min_singleindex.csv`) | 2019er-Last/Wind/Solar (8760 h) | CC-BY-4.0 |
| OPSD `national_generation_capacity` 2020-10-01 (`national_generation_capacity_stacked.csv`) | installierte Kapazitäten je Land/Technologie | CC-BY-4.0 |
| PyPSA `technology-data` v0.9.2 (`outputs/costs_2025.csv`) | Grenzkosten, Wirkungsgrade, CO₂-Faktoren | MIT / CC-BY-4.0 |
| Open-Meteo ERA5 Historical Archive (`openmeteo_era5_*.json`) | realer Reanalyse-Gap-Fill (Shortwave-Radiation/Wind 100 m) für OPSD-Lücken >3 h bzw. fehlende Serien in PL/NL/HU/FR/ES/GR/RS | CC-BY-4.0 |

Gap-Fills werden nicht stillschweigend verwendet: `run_23zone_8760h.py` schreibt
jede Ersetzung/Bandarung mit Quelle und Stundenzahl in
`inputs.gapfill` der Summary. Die Umrechnung der ERA5-Strahlung/Winddaten in
p.u.-Profile ist als `[Modellannahme]` dokumentiert (`pv = clip(GHI/1000 · 0,85)`;
Wind-Leistungskennlinie 3/12/25 m/s). Kapazitätsjahre unter 2019 (z. B. DE/BE/HU/RS
2016, DK 2018) und Kapazitäts-Fallbacks (Aggregat „Fossil fuels“ → Gas,
beobachtete Spitzenleistung als Kapazitätsuntergrenze) stehen in der Summary.

## Umgebung & Dry-Run

```bash
python3.12 -m venv .venv-pypsa
.venv-pypsa/bin/pip install -r calibration/pypsa/requirements-23zone.txt

.venv-pypsa/bin/python calibration/pypsa/fetch_inputs.py
.venv-pypsa/bin/python calibration/pypsa/fetch_inputs.py --verify-only
.venv-pypsa/bin/python calibration/pypsa/run_23zone_8760h.py --dry-run
```

`--dry-run` prüft Manifest, 8760-Snapshots, 23 Zonen, Kapazitäten und den
Netzaufbau (23 Busse, 31 AC-Linien, 8 Basis-HGÜ-Paare = 16 gerichtete Links,
Joint-Paare Stufe 5 = 44 gerichtete Links, Generator-/Speicher-/Lastinventar),
ohne zu optimieren.

## Modell (Baseline NEP vs. Joint TSB Stufe 5)

* **Baseline `baseline_nep`:** alle `ac_edges` (DC-Lastfluss, Reaktanz aus
  `data/power_grid.json`), alle `hvdc_edges` (8 Bestands-/NEP-HGÜ-Verbindungen
  als zwei gerichtete Links je Kante mit η = 0,98), Erzeugerflotte aus
  OPSD-Kapazitäten und Grenzkosten aus `technology-data`. Die gerichtete
  Zerlegung verhindert die asymmetrische Rückfluss-Energieerzeugung eines
  bidirektionalen Links (`p_min_pu=-1`, η<1) und erlaubt die lineare
  Konverterdurchsatzrestriktion.
* **Joint `joint_tsb_stage5`:** identisch plus alle `tsb_hvdc_edges` mit
  `stage <= 5` (2,0 GW je Kante, η = 0,985, an Endpunkt-Konverterleistung
  gebunden), 1,0 MWp/km Fahrweg-PV, TSB-Sektorlast (Traktion/Kräne/MCS aus
  `extract_stage5_loads.mjs` = kanonischer Stufe-5-Lauf von `js/simulation.js`,
  Werktags-/Wochenend-Bandprofil als `[Modellannahme]`) und Terminalbatterien
  (85 % nutzbar, 4-h-Rate, η 0,90).
* **Konverterdurchsatz:** Im Netz-LOPF wird die Summe der inzidenten
  gerichteten Linkflüsse je Konverter (abzüglich Linkverlust am Empfangsende)
  auf `converter_gw` begrenzt; ohne diese Nebenbedingung würden
  Multi-Terminal-Standorte mit mehreren 2-GW-Kanten über ihre Nennleistung
  belastet. Im Kupferplatten-Marktlauf entfallen Netz- und Konvertergrenzen.
* **Zwei-Stufen-Redispatch:** Kupferplatten-Marktlauf (`s_nom`/`p_nom = 1e6 MW`)
  vs. Netz-LOPF; Redispatch-Volumen `1/2 · Σ|p_net − p_mkt|`, Redispatch-Kosten
  `120 €/MWh` (**[Modellannahme]**, kein kalibrierter Marktpreis; im Summary als `assumptions.redispatch_cost_status` ausgewiesen). CO₂-Schattenpreis 300 €/t, VOLL 3000 €/MWh, HiGHS (`threads=1`,
  `random_seed=20261227`, `presolve=on`, `solver=simplex`). Dual-Simplex
  liefert für das LP dasselbe Optimum wie IPM, vermeidet aber die
  IPM+Crossover-Laufzeit von >11 min pro 8760-h-Solve und damit Swap-Spitzen.
* **Vereinfachungen `[Modellannahme]`:** 23 Zonen aggregieren Länder/Teilzonen;
  Laufwasserkraft/Wasserkraft ist als dispatchbare Kapazität ohne Zuflussprofil
  modelliert; Pumpspeicher als 4-h-Speicher; Netz-/Kuppelkapazitäten und
  Reaktanzen stammen aus dem Planungsmodell `data/power_grid.json`. Das Modell
  ersetzt kein vollständiges PyPSA-Eur-Netzbild.

## Kennzahlen & N-1-Screening

`run_23zone_8760h.py` berechnet deterministisch und schreibt die Skalare in
beide NetCDF-Dateien (`baseline_nep.nc`, `joint_tsb_stage5.nc`) sowie in
`outputs/pypsa_23zone_summary.json`:

- `redispatch_relief_gwh_a`, `redispatch_relief_mio_a`, `system_cost_delta_mio_a`
- `curtailment_reduction_gwh_a`
- `pv_self_consumption_8760h_pct`, `pv_load_coverage_8760h_pct`
- `max_loading_ac_n0_pct`, `max_loading_converter_n0_pct`
- N-1: eigener Contingency-Lauf auf den Top-24-Stresstunden (8× Wind, 8× Solar,
  8× Last) über kritische 380-kV-Kuppelleitungen, `hvdc_suedlink`,
  `hvdc_suedostlink` und `cv_nue`/`cv_drs`/`cv_prg` →
  `max_loading_ac_n1_pct`, `max_loading_converter_n1_pct`,
  `n1_overloaded_hours_count`, `n1_worst_contingency_id`. Fehlgeschlagene Kontingenz-LP-Läufe werden nicht mehr still übersprungen, sondern lösen einen `RuntimeError` aus (fail-closed). Die N-1-Metriken bleiben durch die harten Leitungs-/Konvertergrenzen im LP auf ≤100 % begrenzt; eine Lastabwurf-/VOLL-N-1-Bewertung ist als offene Erweiterung dokumentiert.

## OOM-Härtung: isolierte Einzelszenarien

Der 8760-h-Lauf ist für Workstations mit begrenztem RAM (~8 GB frei) gehärtet:

* **Ein Szenario je Python-Prozess:** `--scenario {baseline_mkt,baseline_net,joint_mkt,joint_net,n1_and_summary}`
  baut und löst genau ein Szenario, schreibt Cache/NetCDF auf Disk und beendet
  sich sofort. Der Lineare-Programm-Speicher (Linopy/HiGHS) wird erst mit dem
  Prozessende vollständig freigegeben.
* **`threads=1`:** reduziert die parallelen Solver-Arbeitsmatrizen; der
  Dual-Simplex bleibt deterministisch.
* **Bound-Folding:** PyPSA-Einzelvariablen-Ungleichungen
  (`Generator-fix-p-*`, `Line-fix-s-*`, `Link-fix-p-*`, `StorageUnit-fix-*`)
  werden vor dem Matrixaufbau in LP-Variablenschranken gefaltet. Dadurch sinkt
  die LP-Zeilenzahl bei identischem Optimum von ~7,1 Mio. auf ~0,79 Mio.
* **Peak-RSS-Logging & Fail-closed-Schwelle:** Der Wrapper misst jeden Schritt
  mit `/usr/bin/time -v`, schreibt `outputs/peak_rss_kb.tsv` und bricht bei
  Überschreitung von 7,5 GB (`MAX_RSS_KB=7500000`) ab. Fallback ist die
  GitHub-Actions-Matrix `.github/workflows/compute-batch.yml`
  (`workflow_dispatch`, ein Szenario je `ubuntu-latest`-Runner mit 16 GB RAM).
* **Niedrigpriorisierter Start:** `scripts/run_low_prio.sh` kapselt Befehle mit
  `nice -n 19 ionice -c 3` (optional `USE_SYSTEMD=1` mit
  `CPU_WEIGHT`/`MEM_HIGH_MB`/`MEM_MAX_MB`).

```bash
# Alle 5 Schritte streng sequenziell als getrennte Subprozesse:
calibration/pypsa/run_all_scenarios.sh --clean

# Einzelschritt (z. B. nach Server-Restart):
.venv-pypsa/bin/python calibration/pypsa/run_23zone_8760h.py \
  --scenario baseline_mkt --out-dir calibration/pypsa/outputs
```

### Gemessene Peak-RSS-Werte (Lauf 2026-12-28, threads=1)

Der sequenzielle Wrapper `calibration/pypsa/run_all_scenarios.sh --clean` lief
lokal mit getrennten Python-Prozessen und `/usr/bin/time -v`; alle Schritte
blieben deutlich unter der Fail-closed-Schwelle von 7,5 GB:

| Schritt | Peak-RSS (kB) | entspricht | Laufzeit (s) |
|---|---:|---:|---:|
| `baseline_mkt` | 2.403.928 | ~2,29 GiB | 68 |
| `baseline_net` | 2.507.900 | ~2,39 GiB | 87 |
| `joint_mkt` | 2.922.680 | ~2,79 GiB | 89 |
| `joint_net` | 3.070.352 | ~2,93 GiB | 222 |
| `n1_and_summary` | 493.364 | ~0,47 GiB | 105 |

Das Protokoll liegt im git-ignorierten `outputs/peak_rss_kb.tsv`; alle Blöcke
dieses Laufs wurden anschließend fail-closed validiert und exportiert
(`solver_method: "dual_simplex"`, `threads: 1`). Der vollständige
PyPSA-Eur-Stack `power_8760h` bleibt unabhängig davon `pending_offline_run`.

## Export & Validierung

```bash
.venv-pypsa/bin/python calibration/pypsa/export_surrogate.py \
  --model pypsa-23zone \
  --baseline calibration/pypsa/outputs/baseline_nep.nc \
  --joint calibration/pypsa/outputs/joint_tsb_stage5.nc \
  --summary calibration/pypsa/outputs/pypsa_23zone_summary.json \
  --manifest calibration/pypsa/input_manifest.json \
  --out data/calibration_surrogate.json

node scripts/validate_calibration_surrogate.mjs --check
# Optional, fail-closed gegen lokale Rohartefakte/NetCDFs:
node scripts/validate_calibration_surrogate.mjs --check --verify-artifacts
.venv-pypsa/bin/python tests/pypsa_23zone.test.py
```

Der Export schreibt ausschließlich `power_grid_pypsa` (Status `calibrated`,
`model_class`, `scope`, Provenance und Metriken); bestehende Blöcke
(`power_8760h` bleibt bis zu einem vollen PyPSA-Eur-Lauf `pending_offline_run`,
`traffic_baulos0_sumo` bleibt unverändert) werden per Guard nicht verändert.
**Abgrenzung:** Dies ist ein 23-Zonen-/8760-h-DC-Lopf-**Overlay** (`pypsa_23zone_overlay`,
`23_zone_8760h_dc_lopf_not_full_pypsa_eur`), kein vollständiger PyPSA-Eur-Europa-Stack.
Der ausgewiesene Redispatch-Effekt ist in `data/canonical_metrics.json` als
`unmodeled_non_claims` geführt und wird in der Kampagne nur als nicht bilanzierter
Info-Hinweis angezeigt – niemals als 60-Jahres-Barwert auf `balance_mrd` addiert.
`artifact_sha256` ist der SHA-256 über die newline-verketteten SHA-256-Digests
von `config.tsb_23zones.yaml`, `input_manifest.json`, `baseline_nep.nc` und
`joint_tsb_stage5.nc`. Lokal am 28.12.2026 gegen die vorhandenen (git-ignorierten)
Rohartefakte verifiziert: `artifact_sha256 = 2a466595027053f88dbf15dff2318aaf5cc7a72afa54cffb9943abef0a5bb5c3`
(Inputs 133 MB, Outputs 112 MB); die dauerhafte Archivierung der Rohdaten bleibt offen. Der Standard-`--check` prüft im CI ohne Rohartefakte nur
deren Format; `--check --verify-artifacts` prüft die Dateien fail-closed, sobald
der git-ignorierte Offline-Lauf lokal vorhanden ist (und meldet fehlende Artefakte
bei `calibrated` als Fehler).

Die frühere, hier nicht mehr empfohlene Snakemake-/PyPSA-Eur-Vollstack-Skizze
diente nur als konzeptioneller Ursprung; der 23-Zonen-Overlay-Lauf ist der
tatsächlich ausführbare Offline-Pfad auf Workstations mit ~14 GB RAM.
