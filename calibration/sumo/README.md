# Offline-Kalibrierung Stufe B: SUMO Baulos 0a/0b

Dieses Verzeichnis enthält das reproduzierbare Offline-Setup für die
SUMO-Mikroverkehrskalibrierung des Korridors **A3 · A6 · A73** zwischen
bayernhafen Nürnberg/GVZ, Gewerbepark Nürnberg–Feucht–Wendelstein, Werk
Sengenthal und bayernhafen Regensburg. **SUMO läuft ausschließlich lokal auf
einer Workstation oder im Homelab-Container** – GitHub Pages und die statische
CI starten kein SUMO.

Der Block `traffic_baulos0_sumo` in `data/calibration_surrogate.json` ist nach
einem echten Offline-SUMO-Lauf (vier Szenarien, Eclipse SUMO 1.25.0, Seed
20261227, OSM-Extrakt-SHA `42fe8dc9…`) auf `"calibrated"` gesetzt; Provenance
enthält `sumo_version`, `osm_extract_sha256`, `config_sha256`,
`run_timestamp_utc` und `artifact_sha256`. Die gepinnte Zielumgebung in
`Dockerfile`/YAML ist Eclipse SUMO 1.29.0.1; der historische Lauf wurde laut
Provenance mit 1.25.0 erzeugt – für eine reproduzierbare Neuauflage muss die
Version im Container/`--sumo-version` an den Pin gebunden werden. Der PyPSA-Block
(`power_8760h`) bleibt mangels echtem Offline-Lauf weiterhin `pending_offline_run`;
der separate 23-Zonen-Overlay-Block `power_grid_pypsa` ist davon unabhängig. Die
synthetische Fixture unter `tests/fixture_sumo_summary.json` wird
ausschließlich vom `--dry-run`-Gate verwendet und darf **nicht** als kalibrierte
SSOT geschrieben werden.

## Dateien

| Datei | Zweck |
|---|---|
| `config.baulos0_corridor.yaml` | Korridor-Bounding-Box (A3/A6/A73), vier Ankerstandorte, BASt-Zählstellen 9753/9047/9005, 4 Szenarien (`baseline_0pct`, `shift_25pct`, `shift_55pct`, `shift_75pct`) und Demand-Template-Parameter |
| `build_network.py` | OSM-Extrakt → `netconvert` (Autobahn-/Bundesstraßen-Filter, Rampen, Kreuzungen) → `detectors.add.xml` + `routes_template.rou.xml` + Szenario-Routendateien + `build_manifest.json` |
| `export_sumo_surrogate.py` | Liest `summary.xml` / `tripinfo.xml` / `detectors.xml` der 4 Läufe (Summary-Zähler, vollständige Tripinfos inkl. laufender/wartender Fahrzeuge, Detektor-Sanity), berechnet die Shift-Kurven, `artifact_sha256` und aktualisiert **nur** `traffic_baulos0_sumo` in `data/calibration_surrogate.json`; stdlib-only `--dry-run` gegen die synthetische Fixture |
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
(`keep_highway_types`), Rampen- und Kreuzungserkennung auf. Ein `.osm.pbf`-Extrakt
wird dafür bei Bedarf automatisch per `osmium cat` nach `.osm.xml` konvertiert
(`osmium-tool` muss im `PATH` liegen; im Dockerfile enthalten). Es erzeugt
`calibration/sumo/network/baulos0.net.xml`, `detectors.add.xml`,
`routes_template.rou.xml`, die vier Szenario-Routendateien und
`build_manifest.json`.

- **Routen:** Die O-D-Routen werden mit einem Autobahn-präferierenden
  Kantengewicht gebildet und starten/enden an der nächsten Autobahn-Hauptfahrbahn
  (A3/A6/A73/A9/A93); lokale Zufahrtstraßen (z. B. B299 mit 53.000 Kfz/Tag) würden
  sonst einen künstlichen Flaschenhals erzeugen und die BASt-Kalibrierung am
  A6-Querschnitt verfälschen. `build_manifest.json#route_ref_counts` dokumentiert
  die Straßenklassenanteile je Route. `vType`-Geschwindigkeiten sind in SUMO-XML
  in m/s angegeben (Pkw 33,33 m/s = 120 km/h, Lkw 22,22 m/s = 80 km/h).
- **Rampen- und Merge-Annahmen:** `[Modellannahme]` `highway=motorway_link`-Rampen
  erhalten mindestens 2 Fahrstreifen (OSM `lanes=1` oder fehlend wird auf 2
  angehoben), und gerade Zusammenführungen zwischen Autobahn-/Rampenkanten
  werden als Reißverschluss (`state="Z"`) statt als untergeordnete Rampe
  (`state="m"`) modelliert. Ohne diese Annahmen begrenzen die kurzen
  Autobahnkreuz-Rampen den A6-Referenzquerschnitt künstlich auf ~1.000–1.460
  Kfz/h und die BASt-9753-Kalibrierung (1.820 Kfz/h) scheitert. Anzahl und
  Begründung stehen im `build_manifest.json` (`motorway_link_min_lanes`,
  `zipper_merge_connections`).
- **Netzbereinigung & Verbindungen:** Nach dem ersten `netconvert`-Lauf werden
  nur die von den vier Routen genutzten Kanten behalten (`baulos0.pruned.net.xml`,
  `keep_edges.txt`) und für Abzweige, bei denen eine 2-spurige Rampe von einem
  einzigen Zufahrtsstreifen gespeist würde, zusätzliche Fahrstreifenverbindungen
  ergänzt (`connection_overrides.xml`). Die 3-streifigen A3-Zulaufteile am
  AK Nürnberg-Ost sind als `[Modellannahme]` in der YAML (`lanes_overrides`)
  dokumentiert. Ohne diese Bereinigung begrenzen einzelne 1-spurige Abzweige
  den Korridor auf ~1.400–1.460 Kfz/h; mit ihr bleibt der A6-Querschnitt
  BASt-9753-konform ohne Einfügestau.
- **Detektor-Mapping:** Die BASt-Anker 9753 und 9047 (A6) sowie 9005 (A73)
  werden explizit über das OSM-`ref`-Tag, den Hauptfahrbahn-Typ
  (`highway.motorway`) und die Geometrie auf die nächste route-genutzte
  Hauptfahrbahn gemappt; pro Fahrstreifen der gewählten Kante wird eine
  Induktionsschleife (`det_<bast_id>_l<idx>`) erzeugt. Der Export prüft, dass
  jeder Anker in jedem Szenario > 0 Fahrzeuge zählt und die Baseline an
  Station 9753 maximal 15 % vom BASt-DTV (43.676 Kfz/24 h) abweicht.
- **Demand-Kalibrierung:** `demand_template` ist an BASt 9753 (A6 AK
  Nürnberg-Ost, 43.676 Kfz/24 h, 9.723 SV = 22,3 %) kalibriert. Die Route
  `sengenthal_gvz` ist die einzige Route über den A6-Referenzquerschnitt und
  trägt 100 % dieser Referenzmenge (`route_shares.sengenthal_gvz = 0,55`);
  daraus folgt ein Gesamtdemand von 79.410,9 Kfz/24 h (davon 17.678,2 LKW).
  Die übrigen Relationen behalten ihr relatives Verhältnis (45:20:10) und
  sind weiterhin `[Modellannahme]`.

## Vier Szenarien ausführen

```bash
for s in baseline_0pct shift_25pct shift_55pct shift_75pct; do
  mkdir -p "calibration/sumo/results/$s"
  (
    cd "calibration/sumo/results/$s"
    cp ../../network/detectors.add.xml ./detectors.add.xml
    sumo \
      -n ../../network/baulos0.net.xml \
      -r "../../network/routes_${s}.rou.xml" \
      -a detectors.add.xml \
      --begin 0 --end 86400 --step-length 1 \
      --seed 20261227 \
      --summary-output summary.xml \
      --tripinfo-output tripinfo.xml \
      --tripinfo-output.write-unfinished true \
      --tripinfo-output.write-undeparted true
  )
done
```

In jedem Ergebnisverzeichnis entstehen `summary.xml`, `tripinfo.xml` und
`detectors.xml` (Output der Induktionsschleifen). Die beiden
`tripinfo-output`-Flags schreiben auch laufende und noch nicht eingefügte
Fahrzeuge, sodass `tripinfo.xml` alle in `summary.xml` geladenen Fahrzeuge
abdeckt; der Export bricht ab, wenn die Anzahl der Tripinfo-Einträge von
`summary.xml#loaded` abweicht. `trucks_loaded_day` zählt alle geladenen
LKW-Tripinfos (abgeschlossen + laufend + wartend); Geschwindigkeit und
Verzögerung werden getrennt ausgewiesen: `truck_mean_speed_kmh` nur aus
abgeschlossenen Truck-Trips, `truck_delay_hours_day` aus `timeLoss` plus
Einfüge-Wartezeit (`departDelay`) aller geladenen LKW. `shift_25pct`/
`shift_55pct`/`shift_75pct` skalieren die LKW-Flows der Straßenrouten um
25/55/75 % herunter; die dadurch verlagerte LKW-Menge wird im Export als
`trucks_shifted_day` ausgewiesen.

## Wissenschaftliche Einordnung der Shift-Kurven

Die SUMO-Ergebnisse sind **Straßen-Entlastungs-Sensitivitäten** für den
Korridor A3/A6/A73 und keine Aussage zur Beförderungskapazität einer einzelnen
TSB-Doppelspur:

- Die 55-%- und 75-%-Szenarien (9.724 bzw. 13.259 LKW/Tag) liegen oberhalb der
  kapazitätsgedeckelten TSB-Grenze von **5.760 LKW-Äq./Tag je Doppelspur**
  (Spill 5.090 LKW/Tag im P1-Modell). Die Kurven zeigen, wie stark der
  Straßenkorridor bei exogener Verlagerung entlastet würde – nicht, dass eine
  einzelne TSB-Doppelspur diese Menge trägt.
- Die Verzögerungsersparnis ist real und messbar (12.885,0 / 23.017,5 /
  28.262,5 h/a), aber ökonomisch klein (bei üblichen Zeitwerten deutlich unter
  1 Mio. €/a) und schließt die Reverse-CBA-Lücke nicht. Der Nutzenhebel liegt
  bei CO₂, Brückenentlastung, Netzkopplung und Versorgungssicherheit.
- Beide Abgrenzungen sind im Surrogat als `traffic_baulos0_sumo.interpretation`
  (Schema 1.0.0) und im Paperkapitel zu Terminal-/Kantenengpässen verankert.

## Export & Gate

Der Export liest die vier Ergebnisverzeichnisse, berechnet deterministisch je
Stufe:

- `trucks_shifted_day = round(baseline.trucks_loaded_day − scenario.trucks_loaded_day)`
- `avg_speed_gain_kmh = round2(scenario.truck_mean_speed_kmh − baseline.truck_mean_speed_kmh)`
- `delay_hours_saved_a = round1((baseline.truck_delay_hours_day − scenario.truck_delay_hours_day) × 250)`
- `delay_saved_share_of_baseline_pct = round1((baseline.truck_delay_hours_day − scenario.truck_delay_hours_day) / baseline.truck_delay_hours_day × 100)` (dokumentiert die Einsparung relativ zur Baseline-Gesamtverzögerung; der Exporter gibt zusätzlich die absolute Baseline-Verzögerung in h/Tag aus)
- `insertion_queue_max_trucks = maximale waiting-Zahl aus summary.xml des Szenarios` (Einfüge-Warteschlange am Netzrand, **kein** Netz-Spill/Backpressure)
- Summary-Konsistenz: `loaded ≈ ended + running + waiting`; mehr als 0,5 % Teleports brechen den Export ab; `tripinfo.xml` muss alle geladenen Fahrzeuge enthalten; `detector_route_coverage` im `build_manifest.json` belegt, dass der Referenzquerschnitt 9753 nur von `sengenthal_gvz` befahren wird.
- `artifact_sha256 = SHA-256` über die newline-verketteten SHA-256-Digests von
  `config.baulos0_corridor.yaml`, dem OSM-Extrakt und allen 12 Ergebnis-XMLs
  (`summary.xml`, `tripinfo.xml`, `detectors.xml` je Szenario)
- `config_sha256 = SHA-256(config.baulos0_corridor.yaml)`
- `provenance.sumo_version` dokumentiert die tatsächlich verwendete SUMO-Version;
  die Dockerfile-/YAML-Pins definieren die reproduzierbare Zielumgebung. Der
  vorliegende Lauf nutzte Eclipse SUMO 1.25.0.

```bash
# Echter Lauf
python3 calibration/sumo/export_sumo_surrogate.py \
  --results-dir calibration/sumo/results \
  --osm calibration/sumo/osm/baulos0_corridor.osm.pbf \
  --sumo-version "$(sumo --version | head -1)" \
  --out data/calibration_surrogate.json

# Validator (beide Blöcke: power_8760h + traffic_baulos0_sumo)
node scripts/validate_calibration_surrogate.mjs --check
# Lokal mit vorhandenen Rohartefakten/OSM-Extrakt fail-closed:
node scripts/validate_calibration_surrogate.mjs --check --verify-artifacts

# CI-Dry-Run (stdlib-only, schreibt NICHT in data/calibration_surrogate.json)
python3 calibration/sumo/export_sumo_surrogate.py --dry-run
```

Der Export aktualisiert ausschließlich `traffic_baulos0_sumo`; `power_8760h`,
`provenance` und alle übrigen Blöcke der SSOT bleiben unverändert (interner
Guard im Skript). Für einen abgeschlossenen Lauf muss `shift_curves` exakt die
Stufen `25`, `55`, `75` mit streng monoton steigendem `trucks_shifted_day`
enthalten.
