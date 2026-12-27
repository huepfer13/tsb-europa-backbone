# Offline-Kalibrierung Stufe A: PyPSA-Eur 8760 h

Dieses Verzeichnis enthält das reproduzierbare Offline-Setup für den späteren
PyPSA-Eur-Referenzlauf (Deutschland + Nachbarländer, 23 Zonen, Wetterjahr 2019,
8760 h, HiGHS). **Es läuft ausschließlich lokal auf einer Workstation/einem
Homelab** – GitHub Pages und die statische CI laden weder PyPSA noch xarray.

Solange kein echter Lauf mit Solver-Logs und Input-Hashes durchgeführt wurde,
bleibt `data/calibration_surrogate.json` auf `status: "pending_offline_run"`
mit `null`-Werten. Die synthetische Fixture unter `tests/fixture_summary.json`
dient ausschließlich dem `--dry-run`-Gate und darf **nicht** als kalibrierte
SSOT geschrieben werden.

## Dateien

| Datei | Zweck |
|---|---|
| `config.tsb_23zones.yaml` | PyPSA-Eur-Overlay: 23 Cluster, DE + Nachbarn, 2019/8760 h, HiGHS; definiert `baseline_nep` vs. `joint_tsb_hvdc` (525-kV-Mitverlegung Baulos 0 / P1) |
| `environment.yml` | Gepinnte Python-/Paketversionen (`pypsa`, `highspy`, `xarray`, `pandas`, `pyyaml`, `netcdf4`) |
| `export_surrogate.py` | Exportiert die beiden NetCDF-Ergebnisse deterministisch nach `data/calibration_surrogate.json` (`status: "calibrated"`); `--dry-run` nutzt nur die synthetische Fixture |
| `tests/fixture_summary.json` | Synthetische CI-Fixture (keine echten Messwerte) |

## Hardware-Bedarf (Richtwert)

- Linux-x86_64-Workstation, 16 CPU-Kerne empfohlen (HiGHS mit `threads: 1` ist reproduzierbar, kann aber je Lauf länger dauern)
- 32–64 GB RAM (bei 23 Clustern und 8760 Zeitpunkten; mehr für höhere Auflösung)
- 50–100 GB freier SSD-Platz für Cutout, NetCDF-Zwischenstände und Ergebnisse
- Erwartete Laufzeit pro Szenario: mehrere Stunden bis über Nacht (abhängig von Clustern/Hardware); die beiden Läufe `baseline_nep` und `joint_tsb_hvdc` nutzen denselben Wetterjahr-Cutout

## Einmalige Einrichtung

```bash
# 1) PyPSA-Eur-Repository auschecken und Version/Commit notieren
#    (der exakte Stand wird später beim Export als --pypsa-eur-version übergeben)
git clone https://github.com/PyPSA/pypsa-eur.git
cd pypsa-eur
git checkout <PINNED_PYPSA_EUR_COMMIT_OR_TAG>

# 2) Gepinnte Zusatzumgebung aus diesem Repo anlegen
conda env create -f /pfad/zu/tsb-europa-backbone/calibration/pypsa/environment.yml
conda activate tsb-pypsa-calibration
```

## Läufe (Baseline und Joint)

Die beiden Vergleichsläufe verwenden exakt dasselbe Overlay
`config.tsb_23zones.yaml`. Der Wrapper setzt für `baseline_nep` die
525-kV-Mitverlegung nicht und für `joint_tsb_hvdc` die gekoppelte
525-kV-HGÜ-Korridorkapazität entlang Baulos 0 / P1 (siehe
`tsb_calibration.corridor` in der YAML). Vor dem Start die Cutout-Erzeugung
für `europe-2019` sicherstellen.

```bash
# Im PyPSA-Eur-Checkout (Cutout ggf. vorab mit snakemake build_cutout erzeugen)
snakemake -call --configfile /pfad/zu/tsb-europa-backbone/calibration/pypsa/config.tsb_23zones.yaml \
  --configfile <(printf 'tsb_calibration:\n  active_run: baseline_nep\n') \
  --cores 16

# Ergebnis-NetCDF nach calibration/pypsa/results/baseline_nep.nc kopieren
# (der Wrapper/Export-Schritt muss die skalaren Summary-Größen unten bereitstellen)

snakemake -call --configfile /pfad/zu/tsb-europa-backbone/calibration/pypsa/config.tsb_23zones.yaml \
  --configfile <(printf 'tsb_calibration:\n  active_run: joint_tsb_hvdc\n') \
  --cores 16

# Ergebnis-NetCDF nach calibration/pypsa/results/joint_tsb_hvdc.nc kopieren
```

### NetCDF-Summary-Vertrag für `export_surrogate.py`

Jede Ergebnis-NetCDF muss die folgenden skalaren Größen enthalten (als
NetCDF-Variable oder globales Attribut; der Export liest sie deterministisch):

- `baseline_nep.nc`: `redispatch_mio_a`, `curtailment_gwh_a`
- `joint_tsb_hvdc.nc`: `redispatch_mio_a` (oder `redispatch_mio_a_base`), `curtailment_gwh_a`
- optional im Joint-NetCDF: `redispatch_mio_a_min`, `redispatch_mio_a_max`; fehlen sie, wird das Sensitivitätsband über `tsb_calibration.sensitivity_band_pct` aus der YAML (Default 20 %) abgeleitet

Der Export berechnet daraus:

- `tsb_hvdc_redispatch_savings_mio_a = baseline_redispatch − joint_redispatch` (min/base/max über das Band)
- `curtailment_reduction_gwh_a = baseline_curtailment − joint_curtailment`
- `reverse_cba_gap_remaining_mio_a = round(reverse_cba_reference_gap_mio_a − savings.base, 1)` gegen `data/canonical_metrics.json`
- `config_sha256 = SHA-256(config.tsb_23zones.yaml)`
- `artifact_sha256 = SHA-256` über die newline-verketteten SHA-256-Digests von `config.tsb_23zones.yaml`, `baseline_nep.nc` und `joint_tsb_hvdc.nc` (Reihenfolge wie hier)

## Export & Gate

```bash
# Echter Lauf (Beispiel; Version/Commit des PyPSA-Eur-Checkouts angeben)
conda activate tsb-pypsa-calibration
python3 calibration/pypsa/export_surrogate.py \
  --baseline calibration/pypsa/results/baseline_nep.nc \
  --joint calibration/pypsa/results/joint_tsb_hvdc.nc \
  --pypsa-eur-version <VERSION_OR_COMMIT> \
  --solver highs \
  --out data/calibration_surrogate.json

# Danach immer den Surrogat-Validator laufen lassen
node scripts/validate_calibration_surrogate.mjs --check

# CI-Dry-Run (ohne PyPSA/xarray; schreibt NICHT in data/calibration_surrogate.json)
python3 calibration/pypsa/export_surrogate.py --dry-run
```

Im Real-Modus bleiben vorhandene `traffic_baulos0_sumo`-Inhalte aus
`data/calibration_surrogate.json` erhalten (Stufe B/SUMO folgt separat).
