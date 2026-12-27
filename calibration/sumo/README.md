# Offline-Kalibrierung Stufe B: SUMO Baulos 0a/0b

Dieses Verzeichnis enthält das reproduzierbare Offline-Setup für die
SUMO-Mikroverkehrskalibrierung des Korridors **A3 · A6 · A73** zwischen
bayernhafen Nürnberg/GVZ, Gewerbepark Nürnberg–Feucht–Wendelstein, Werk
Sengenthal und bayernhafen Regensburg. **SUMO läuft ausschließlich lokal auf
einer Workstation oder im Homelab-Container** – GitHub Pages und die statische
CI starten kein SUMO.

Solange kein echter Offline-SUMO-Lauf mit protokollierten XML-Outputs und
Input-Hashes durchgeführt wurde, bleibt `traffic_baulos0_sumo.status` in
`data/calibration_surrogate.json` strikt auf `"pending_offline_run"` mit
`shift_curves: []`. Die synthetische Fixture unter
`tests/fixture_sumo_summary.json` wird ausschließlich vom `--dry-run`-Gate
verwendet und darf **nicht** als kalibrierte SSOT geschrieben werden.

## Dateien

| Datei | Zweck |
|---|---|
| `config.baulos0_corridor.yaml` | Korridor-Bounding-Box (A3/A6/A73), vier Ankerstandorte, BASt-Zählstellen 9753/9047/9005, 4 Szenarien (`baseline_0pct`, `shift_25pct`, `shift_55pct`, `shift_75pct`) und Demand-Template-Parameter |
| `build_network.py` | OSM-Extrakt → `netconvert` (Autobahn-/Bundesstraßen-Filter, Rampen, Kreuzungen) → `detectors.add.xml` + `routes_template.rou.xml` + Szenario-Routendateien + `build_manifest.json` |
| `export_sumo_surrogate.py` | Liest `summary.xml` / `tripinfo.xml` / `detectors.xml` der 4 Läufe, berechnet die Shift-Kurven, `artifact_sha256` und aktualisiert **nur** `traffic_baulos0_sumo` in `data/calibration_surrogate.json`; stdlib-only `--dry-run` gegen die synthetische Fixture |
| `Dockerfile` | Gepinnte Offline-Umgebung (`eclipse-sumo==1.29.0.1`, `sumolib==1.29.0`, `pyyaml`, `osmium-tool`) |
| `tests/fixture_sumo_summary.json` | Synthetische CI-Fixture (keine realen Messwerte) |

## Hardware- und Zeitbedarf (Richtwert)

- Linux-x86_64-Workstation, 8–16 CPU-Kerne, 16–32 GB RAM, 20–50 GB freier SSD-Platz
- 4 Läufe über je 24 h (8760 h sind hier nicht nötig; SUMO simuliert einen
  24-h-Werktag, der Export skaliert über `operating_days_per_year: 250`)
- Laufzeit pro Szenario je nach Netz- und Fahrzeugmenge einige Minuten bis
  wenige Stunden; `step_length_s: 1.0` und `seed: 20261227` sind in der YAML gepinnt

## Einmalige Einrichtung und OSM-Extrakt

```bash
# 1) Reproduzierbare SUMO-Umgebung bauen (einmalig)
docker build -t tsb-sumo-calibration -f calibration/sumo/Dockerfile .

# 2) Container mit Repo-Mount starten
docker run --rm -it -v "$PWD:/workspace" -w /workspace tsb-sumo-calibration bash

# 3) Bayern-Extrakt von Geofabrik laden (ODbL; Datum/Hash protokollieren)
mkdir -p calibration/sumo/osm
curl -L "https://download.geofabrik.de/europe/germany/bayern-latest.osm.pbf" \
  -o calibration/sumo/osm/bayern-latest.osm.pbf

# 4) Korridor-Extrakt über die Bounding Box der YAML schneiden
osmium extract --bbox 10.90,48.95,12.20,49.55 --strategy complete_ways \
  calibration/sumo/osm/bayern-latest.osm.pbf \
  -o calibration/sumo/osm/baulos0_corridor.osm.pbf
sha256sum calibration/sumo/osm/baulos0_corridor.osm.pbf
```

Der SHA-256 des tatsächlich verwendeten Extraktes wird beim Netz-Build im
`build_manifest.json` und beim Export in
`traffic_baulos0_sumo.provenance.osm_extract_sha256` protokolliert.

## Netz, Detektoren und Demand-Template bauen

```bash
python3 calibration/sumo/build_network.py \
  --config calibration/sumo/config.baulos0_corridor.yaml \
  --osm calibration/sumo/osm/baulos0_corridor.osm.pbf
```

Das Skript ruft `netconvert` mit Autobahn-/Bundesstraßen-Filter
(`keep_highway_types`), Rampen- und Kreuzungserkennung auf, erzeugt
`calibration/sumo/network/baulos0.net.xml`, `detectors.add.xml` (BASt-Anker
9753/9047/9005 als Induktionsschleifen), `routes_template.rou.xml` sowie die
vier Szenario-Routendateien. Die BASt-Zählstellen 9753 (A6, AK Nürnberg-Ost,
43.676 Kfz/24 h, 9.723 SV) sowie 9047 (A6) und 9005 (A73, AD Nürnberg/Feucht)
dienen als Kalibrierungs-Anker; die Platzhalter-Demand-Verteilung in der YAML
ist als `[Modellannahme]` markiert und vor einem echten Lauf mit dem
BASt-24-h-Werktagsprofil abzugleichen (dabei `demand_template` anpassen und
`build_network.py` erneut ausführen).

## Vier Szenarien ausführen

```bash
for s in baseline_0pct shift_25pct shift_55pct shift_75pct; do
  mkdir -p "calibration/sumo/results/$s"
  (
    cd "calibration/sumo/results/$s"
    sumo \
      -n ../../network/baulos0.net.xml \
      -r "../../network/routes_${s}.rou.xml" \
      -a ../../network/detectors.add.xml \
      --begin 0 --end 86400 --step-length 1 \
      --seed 20261227 \
      --summary-output summary.xml \
      --tripinfo-output tripinfo.xml
  )
done
```

In jedem Ergebnisverzeichnis entstehen `summary.xml`, `tripinfo.xml` und
`detectors.xml` (Output der Induktionsschleifen). `shift_25pct`/`shift_55pct`/
`shift_75pct` skalieren die LKW-Flows der Straßenrouten um 25/55/75 % herunter;
die dadurch verlagerte LKW-Menge wird im Export als `trucks_shifted_day`
ausgewiesen.

## Export & Gate

Der Export liest die vier Ergebnisverzeichnisse, berechnet deterministisch je
Stufe:

- `trucks_shifted_day = round(baseline.trucks_loaded_day − scenario.trucks_loaded_day)`
- `avg_speed_gain_kmh = round2(scenario.truck_mean_speed_kmh − baseline.truck_mean_speed_kmh)`
- `delay_hours_saved_a = round1((baseline.truck_delay_hours_day − scenario.truck_delay_hours_day) × 250)`
- `spill_trucks_day = maximale waiting-Zahl aus summary.xml des Szenarios (Peak-Spill-Proxys)`
- `artifact_sha256 = SHA-256` über die newline-verketteten SHA-256-Digests von
  `config.baulos0_corridor.yaml`, dem OSM-Extrakt und allen 12 Ergebnis-XMLs
  (`summary.xml`, `tripinfo.xml`, `detectors.xml` je Szenario)
- `config_sha256 = SHA-256(config.baulos0_corridor.yaml)`

```bash
# Echter Lauf
python3 calibration/sumo/export_sumo_surrogate.py \
  --results-dir calibration/sumo/results \
  --osm calibration/sumo/osm/baulos0_corridor.osm.pbf \
  --sumo-version "$(sumo --version | head -1)" \
  --out data/calibration_surrogate.json

# Validator (beide Blöcke: power_8760h + traffic_baulos0_sumo)
node scripts/validate_calibration_surrogate.mjs --check

# CI-Dry-Run (stdlib-only, schreibt NICHT in data/calibration_surrogate.json)
python3 calibration/sumo/export_sumo_surrogate.py --dry-run
```

Der Export aktualisiert ausschließlich `traffic_baulos0_sumo`; `power_8760h`,
`provenance` und alle übrigen Blöcke der SSOT bleiben unverändert (interner
Guard im Skript). Für einen abgeschlossenen Lauf muss `shift_curves` exakt die
Stufen `25`, `55`, `75` mit streng monoton steigendem `trucks_shifted_day`
enthalten.
