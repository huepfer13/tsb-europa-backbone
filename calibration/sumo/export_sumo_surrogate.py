#!/usr/bin/env python3
"""Offline export of SUMO Baulos 0a/0b calibration runs into traffic_baulos0_sumo.

Real mode (requires SUMO outputs from the 4 offline scenarios):
    python3 calibration/sumo/export_sumo_surrogate.py \
        --results-dir calibration/sumo/results \
        --osm calibration/sumo/osm/baulos0_corridor.osm.pbf \
        --sumo-version 1.29.0.1
reads summary.xml / tripinfo.xml / detectors.xml of baseline_0pct and
shift_25pct/shift_55pct/shift_75pct, derives the deterministic shift curves,
hashes the inputs and updates ONLY the traffic_baulos0_sumo block in
data/calibration_surrogate.json (power_8760h and all other blocks stay untouched).

Dry-run mode (stdlib only, no SUMO install; used by CI):
    python3 calibration/sumo/export_sumo_surrogate.py --dry-run
evaluates the complete export/validation logic against the synthetic fixture
calibration/sumo/tests/fixture_sumo_summary.json and does NOT write
data/calibration_surrogate.json unless --out is explicitly passed.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CONFIG = ROOT / "calibration/sumo/config.baulos0_corridor.yaml"
DEFAULT_FIXTURE = ROOT / "calibration/sumo/tests/fixture_sumo_summary.json"
DEFAULT_RESULTS = ROOT / "calibration/sumo/results"
DEFAULT_OSM = ROOT / "calibration/sumo/osm/baulos0_corridor.osm.pbf"
DEFAULT_OUT = ROOT / "data/calibration_surrogate.json"
CORRIDOR = "A3_A6_A73_Sengenthal_Feucht_Nuernberg_Regensburg"
EXPECTED_STAGES = [25, 55, 75]
SCENARIO_BY_PCT = {25: "shift_25pct", 55: "shift_55pct", 75: "shift_75pct"}
COUNTING_STATIONS = [
    {"bast_id": "9753", "highway": "A6", "location": "AK Nuernberg-Ost", "dtv_kfz_24h": 43676, "dtv_sv_24h": 9723},
    {"bast_id": "9047", "highway": "A6", "location": "Raum Nuernberg-Ost/Feucht", "dtv_kfz_24h": None, "dtv_sv_24h": None},
    {"bast_id": "9005", "highway": "A73", "location": "AD Nuernberg/Feucht", "dtv_kfz_24h": None, "dtv_sv_24h": None},
]
STATION_KEYS = ["bast_id", "highway", "location", "dtv_kfz_24h", "dtv_sv_24h"]
CURVE_KEYS = ["tsb_shift_pct", "trucks_shifted_day", "avg_speed_gain_kmh", "delay_hours_saved_a", "delay_saved_share_of_baseline_pct", "insertion_queue_max_trucks"]
TRAFFIC_INTERPRETATION = {
    "scope": "road_relief_sensitivity_not_tsb_track_capacity",
    "capacity_cap_lkw_eq_per_day": 5760,
    "capacity_cap_note": (
        "Die 55-%- und 75-%-Szenarien (9.724 bzw. 13.259 LKW/Tag) liegen oberhalb der "
        "kapazitätsgedeckelten TSB-Grenze von 5.760 LKW-Äq./Tag je Doppelspur; die Shift-Kurven "
        "beschreiben Straßen-Entlastungssensitivitäten, nicht die von einer einzelnen TSB-Doppelspur "
        "beförderte Menge."
    ),
    "time_savings_note": (
        "Die Verzögerungsersparnis ist real und messbar, aber ökonomisch klein (bei üblichen "
        "Zeitwerten deutlich unter 1 Mio. €/a) und schließt die Reverse-CBA-Lücke nicht; der "
        "Nutzenhebel liegt bei CO₂, Brückenentlastung, Netzkopplung und Versorgungssicherheit."
    ),
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def is_sha256(value) -> bool:
    return isinstance(value, str) and re.fullmatch(r"[0-9a-f]{64}", value) is not None


def artifact_digest(input_paths: list[Path]) -> str:
    """SHA-256 over newline-joined SHA-256 digests of the ordered input artifacts."""
    parts = [sha256_file(p) for p in input_paths]
    h = hashlib.sha256()
    h.update(("\n".join(parts) + "\n").encode("ascii"))
    return h.hexdigest()


def round2(value: float) -> float:
    return float(Decimal(str(round(float(value), 10))).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def round1(value: float) -> float:
    return float(Decimal(str(round(float(value), 10))).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))


def require_finite(value, label: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{label} muss eine Zahl sein, erhalten: {value!r}")
    out = float(value)
    if not math.isfinite(out):
        raise ValueError(f"{label} muss endlich sein, erhalten: {value!r}")
    return out


def _read_config(config_path: Path) -> dict:
    try:
        import yaml  # type: ignore
    except ImportError as exc:
        raise RuntimeError("pyyaml fehlt im Real-Modus; calibration/sumo/Dockerfile oder requirements installieren") from exc
    return yaml.safe_load(config_path.read_text(encoding="utf-8")) or {}


def _aggregate_scenarios(scenario_metrics: dict[str, dict], operating_days: int) -> list[dict]:
    required = ["baseline_0pct", "shift_25pct", "shift_55pct", "shift_75pct"]
    for sid in required:
        if sid not in scenario_metrics:
            raise KeyError(f"SUMO-Szenario fehlt: {sid}")
    base = scenario_metrics["baseline_0pct"]
    base_trucks = require_finite(base.get("trucks_loaded_day"), "baseline.trucks_loaded_day")
    base_speed = require_finite(base.get("truck_mean_speed_kmh"), "baseline.truck_mean_speed_kmh")
    base_delay = require_finite(base.get("truck_delay_hours_day"), "baseline.truck_delay_hours_day")
    if base_delay <= 0:
        raise ValueError("baseline.truck_delay_hours_day muss > 0 sein (Anteil der eingesparten Verzögerung sonst nicht definierbar)")
    curves = []
    for pct in EXPECTED_STAGES:
        scen = scenario_metrics[SCENARIO_BY_PCT[pct]]
        trucks = require_finite(scen.get("trucks_loaded_day"), f"{SCENARIO_BY_PCT[pct]}.trucks_loaded_day")
        speed = require_finite(scen.get("truck_mean_speed_kmh"), f"{SCENARIO_BY_PCT[pct]}.truck_mean_speed_kmh")
        delay = require_finite(scen.get("truck_delay_hours_day"), f"{SCENARIO_BY_PCT[pct]}.truck_delay_hours_day")
        insertion_queue = require_finite(
            scen.get("insertion_queue_max_trucks"), f"{SCENARIO_BY_PCT[pct]}.insertion_queue_max_trucks"
        )
        saved_day = base_delay - delay
        curves.append({
            "tsb_shift_pct": pct,
            "trucks_shifted_day": int(round(base_trucks - trucks)),
            "avg_speed_gain_kmh": round2(speed - base_speed),
            "delay_hours_saved_a": round1(saved_day * operating_days),
            "delay_saved_share_of_baseline_pct": round1(saved_day / base_delay * 100.0),
            "insertion_queue_max_trucks": int(round(insertion_queue)),
        })
    return curves


def build_traffic_block(
    *,
    curves: list[dict],
    config_sha256: str,
    osm_extract_sha256: str,
    artifact_sha256: str,
    sumo_version: str,
    run_timestamp_utc: str,
) -> dict:
    return {
        "status": "calibrated",
        "corridor": CORRIDOR,
        "provenance": {
            "sumo_version": sumo_version,
            "osm_extract_sha256": osm_extract_sha256,
            "config_sha256": config_sha256,
            "run_timestamp_utc": run_timestamp_utc,
            "artifact_sha256": artifact_sha256,
        },
        "counting_stations": [dict(s) for s in COUNTING_STATIONS],
        "shift_curves": curves,
        "interpretation": dict(TRAFFIC_INTERPRETATION),
    }


def validate_traffic_block(block: dict, config_path: Path) -> None:
    if block.get("status") != "calibrated":
        raise ValueError("traffic_baulos0_sumo.status muss calibrated sein")
    if block.get("corridor") != CORRIDOR:
        raise ValueError("traffic_baulos0_sumo.corridor inkonsistent")
    prov = block.get("provenance") or {}
    if set(prov.keys()) != {"sumo_version", "osm_extract_sha256", "config_sha256", "run_timestamp_utc", "artifact_sha256"}:
        raise ValueError("traffic provenance Keys ungueltig")
    if not isinstance(prov.get("sumo_version"), str) or not prov["sumo_version"].strip():
        raise ValueError("traffic provenance.sumo_version fehlt")
    if not is_sha256(prov.get("osm_extract_sha256")):
        raise ValueError("traffic provenance.osm_extract_sha256 muss SHA-256 sein")
    if not is_sha256(prov.get("artifact_sha256")):
        raise ValueError("traffic provenance.artifact_sha256 muss SHA-256 sein")
    if prov.get("config_sha256") != sha256_file(config_path):
        raise ValueError("traffic provenance.config_sha256 passt nicht zur SUMO-Konfiguration")
    if not isinstance(prov.get("run_timestamp_utc"), str) or not re.match(
        r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$", prov["run_timestamp_utc"]
    ):
        raise ValueError("traffic provenance.run_timestamp_utc muss ISO-8601 sein")
    interp = block.get("interpretation") or {}
    if set(interp.keys()) != set(TRAFFIC_INTERPRETATION.keys()):
        raise ValueError("traffic interpretation Keys ungueltig")
    if interp.get("scope") != TRAFFIC_INTERPRETATION["scope"]:
        raise ValueError("traffic interpretation.scope ungueltig")
    if interp.get("capacity_cap_lkw_eq_per_day") != TRAFFIC_INTERPRETATION["capacity_cap_lkw_eq_per_day"]:
        raise ValueError("traffic interpretation.capacity_cap_lkw_eq_per_day muss 5760 sein")
    for key in ("capacity_cap_note", "time_savings_note"):
        if not isinstance(interp.get(key), str) or not interp[key].strip():
            raise ValueError(f"traffic interpretation.{key} muss nichtleer sein")
    stations = block.get("counting_stations")
    if stations != COUNTING_STATIONS:
        raise ValueError("traffic counting_stations weichen von den 3 BASt-Ankern ab")
    curves = block.get("shift_curves")
    if not isinstance(curves, list) or len(curves) != 3:
        raise ValueError("traffic shift_curves muss genau 3 Stufen enthalten")
    if [c.get("tsb_shift_pct") for c in curves] != EXPECTED_STAGES:
        raise ValueError("traffic shift_curves muss tsb_shift_pct 25, 55, 75 enthalten")
    prev = None
    for idx, curve in enumerate(curves):
        if set(curve.keys()) != set(CURVE_KEYS):
            raise ValueError(f"traffic shift_curves[{idx}] Keys ungueltig")
        for key in ["trucks_shifted_day", "avg_speed_gain_kmh", "delay_hours_saved_a",
                    "delay_saved_share_of_baseline_pct", "insertion_queue_max_trucks"]:
            value = require_finite(curve[key], f"shift_curves[{idx}].{key}")
            if key in ("trucks_shifted_day", "insertion_queue_max_trucks") and value < 0:
                raise ValueError(f"shift_curves[{idx}].{key} darf nicht negativ sein")
        share = curve["delay_saved_share_of_baseline_pct"]
        if not (0.0 <= share <= 100.0):
            raise ValueError(f"shift_curves[{idx}].delay_saved_share_of_baseline_pct muss in 0..100 liegen")
        shifted = int(round(float(curve["trucks_shifted_day"])))
        if prev is not None and shifted <= prev:
            raise ValueError("trucks_shifted_day muss streng monoton steigend sein")
        prev = shifted


def _extract_fixture(fixture_path: Path) -> tuple[dict[str, dict], int, str, str]:
    raw = json.loads(fixture_path.read_text(encoding="utf-8"))
    if not isinstance(raw.get("scenarios"), dict):
        raise ValueError("Fixture: scenarios-Objekt fehlt")
    scenarios = {}
    for sid in ["baseline_0pct", "shift_25pct", "shift_55pct", "shift_75pct"]:
        metrics = raw["scenarios"].get(sid)
        if not isinstance(metrics, dict):
            raise ValueError(f"Fixture: Szenario {sid} fehlt")
        scenarios[sid] = {
            "trucks_loaded_day": require_finite(metrics.get("trucks_loaded_day"), f"fixture.{sid}.trucks_loaded_day"),
            "truck_mean_speed_kmh": require_finite(metrics.get("truck_mean_speed_kmh"), f"fixture.{sid}.truck_mean_speed_kmh"),
            "truck_delay_hours_day": require_finite(metrics.get("truck_delay_hours_day"), f"fixture.{sid}.truck_delay_hours_day"),
            "insertion_queue_max_trucks": require_finite(
                metrics.get("insertion_queue_max_trucks"), f"fixture.{sid}.insertion_queue_max_trucks"
            ),
        }
    operating_days = int(raw.get("operating_days_per_year", 250))
    sumo_version = str(raw.get("sumo_version") or "").strip()
    run_timestamp = str(raw.get("run_timestamp_utc") or "").strip()
    return scenarios, operating_days, sumo_version, run_timestamp


def _summary_int(step: ET.Element, key: str, path: Path) -> int:
    raw = step.attrib.get(key)
    if raw is None:
        raise ValueError(f"{path}: <step> ohne Attribut {key}; SUMO-Summary unvollständig")
    try:
        return int(round(float(raw)))
    except ValueError as exc:
        raise ValueError(f"{path}: Attribut {key} nicht numerisch: {raw!r}") from exc


def _parse_summary(path: Path) -> dict:
    if not path.exists():
        raise FileNotFoundError(f"SUMO summary.xml fehlt: {path}")
    root = ET.parse(path).getroot()
    steps = root.findall("step")
    if not steps:
        raise ValueError(f"{path}: keine <step>-Einträge gefunden")
    last = steps[-1]
    last_time = float(last.attrib.get("time", "0") or 0)
    max_waiting = 0.0
    max_running = 0.0
    for step in steps:
        try:
            max_waiting = max(max_waiting, float(step.attrib.get("waiting", "0") or 0))
            max_running = max(max_running, float(step.attrib.get("running", "0") or 0))
        except ValueError:
            continue
    counters = {
        key: _summary_int(last, key, path)
        for key in ("loaded", "inserted", "running", "waiting", "ended", "teleports")
    }
    # SUMO summary counters are cumulative for loaded/inserted/ended/teleports and instantaneous for
    # running/waiting. At the final step every loaded vehicle is either ended, running or waiting.
    balance = counters["ended"] + counters["running"] + counters["waiting"]
    if abs(balance - counters["loaded"]) > 2:
        raise ValueError(
            f"{path}: Summary-Zähler inkonsistent (loaded={counters['loaded']}, "
            f"ended={counters['ended']}, running={counters['running']}, waiting={counters['waiting']})"
        )
    if counters["teleports"] > 0:
        # Teleports invalidate congestion/delay measurement (vehicles are removed from jams).
        share = counters["teleports"] / max(1, counters["loaded"])
        if share > 0.005:
            raise ValueError(
                f"{path}: {counters['teleports']} Teleports ({share * 100:.2f} % der Fahrzeuge) "
                "verfälschen die Stau-/Verzögerungsmessung"
            )
    return {
        "horizon_s": last_time,
        "max_waiting": max_waiting,
        "max_running": max_running,
        "loaded": counters["loaded"],
        "inserted": counters["inserted"],
        "running": counters["running"],
        "waiting": counters["waiting"],
        "ended": counters["ended"],
        "teleports": counters["teleports"],
    }


def _parse_tripinfo(path: Path) -> dict:
    if not path.exists():
        raise FileNotFoundError(f"SUMO tripinfo.xml fehlt: {path}")
    root = ET.parse(path).getroot()
    trips = root.findall("tripinfo")
    trucks = []
    for trip in trips:
        vt = (trip.attrib.get("vType") or trip.attrib.get("vTypeID") or "").lower()
        if "truck" in vt or "heavy" in vt:
            trucks.append(trip)
    if not trucks:
        raise ValueError(f"{path}: keine Truck-Tripinfos (vType mit 'truck') gefunden")
    completed_speeds = []
    delay_hours_sum = 0.0
    completed = 0
    running = 0
    waiting = 0
    for trip in trucks:
        attrs = trip.attrib
        if "timeLoss" not in attrs:
            raise ValueError(f"{path}: tripinfo ohne timeLoss-Attribut")
        try:
            arrival = float(attrs.get("arrival", "-1") or -1)
            depart = float(attrs.get("depart", "-1") or -1)
            time_loss = float(attrs.get("timeLoss", "0") or 0)
            depart_delay = float(attrs.get("departDelay", "0") or 0)
            route_length = float(attrs.get("routeLength", "0") or 0)
            duration = float(attrs.get("duration", "0") or 0)
        except ValueError as exc:
            raise ValueError(f"{path}: nicht-numerische Tripinfo-Attribute in {attrs.get('id')}") from exc
        if arrival >= 0:
            completed += 1
            if route_length > 0 and duration > 0:
                completed_speeds.append(route_length / duration * 3.6)
        elif depart >= 0:
            running += 1
        else:
            waiting += 1
        # total delay of the loaded truck: network timeLoss so far/full + insertion waiting (departDelay).
        delay_hours_sum += (max(0.0, time_loss) + max(0.0, depart_delay)) / 3600.0
    if not completed_speeds:
        raise ValueError(f"{path}: keine abgeschlossenen Truck-Trips mit gültiger Geschwindigkeit")
    return {
        "total_entries": len(trips),
        "truck_count": len(trucks),
        "truck_completed_count": completed,
        "truck_running_count": running,
        "truck_waiting_count": waiting,
        "completed_truck_mean_speed_kmh": sum(completed_speeds) / len(completed_speeds),
        "truck_delay_hours_all": delay_hours_sum,
        "completed_trip_share_pct": (completed / len(trucks)) * 100.0,
    }


def _parse_detectors(path: Path) -> dict:
    if not path.exists():
        raise FileNotFoundError(f"SUMO Detektor-Output fehlt: {path}")
    root = ET.parse(path).getroot()
    intervals = root.findall("interval")
    if not intervals:
        raise ValueError(f"{path}: keine <interval>-Einträge gefunden")
    total = 0.0
    by_id: dict[str, float] = {}
    for interval in intervals:
        if "nVehContrib" in interval.attrib:
            value = float(interval.attrib["nVehContrib"])
        elif "nVehEntered" in interval.attrib:
            value = float(interval.attrib["nVehEntered"])
        else:
            value = 0.0
        total += value
        det_id = interval.attrib.get("id", "")
        by_id[det_id] = by_id.get(det_id, 0.0) + value
    return {"intervals": len(intervals), "total_veh": total, "by_id": by_id}


def _parse_sumo_run(run_dir: Path) -> dict:
    summary = _parse_summary(run_dir / "summary.xml")
    tripinfo = _parse_tripinfo(run_dir / "tripinfo.xml")
    detectors = _parse_detectors(run_dir / "detectors.xml")
    # Tripinfo must cover every loaded vehicle (write-unfinished + write-undeparted). Completed-only
    # tripinfo undercounts trucks exactly in congested scenarios and biases shifted/delay metrics.
    loaded = summary["loaded"]
    if loaded <= 0:
        raise ValueError(f"{run_dir}: summary.xml meldet 0 geladene Fahrzeuge")
    if tripinfo["total_entries"] != loaded:
        raise ValueError(
            f"{run_dir}: tripinfo unvollständig ({tripinfo['total_entries']} Einträge vs. "
            f"{loaded} geladen in summary.xml); mit --tripinfo-output.write-unfinished true und "
            "--tripinfo-output.write-undeparted true ausführen"
        )
    state_sum = tripinfo["truck_completed_count"] + tripinfo["truck_running_count"] + tripinfo["truck_waiting_count"]
    if state_sum != tripinfo["truck_count"]:
        raise ValueError(f"{run_dir}: Truck-Tripinfo-Zustände inkonsistent ({state_sum} != {tripinfo['truck_count']})")
    horizon = summary["horizon_s"] if summary["horizon_s"] > 0 else 86400.0
    scale = 86400.0 / horizon
    detector_by_station: dict[str, float] = {}
    for det_id, value in (detectors.get("by_id") or {}).items():
        parts = det_id.split("_")
        station_id = parts[1] if len(parts) >= 2 and parts[0] == "det" else det_id
        detector_by_station[station_id] = detector_by_station.get(station_id, 0.0) + float(value)
    return {
        # Loaded trucks = all truck tripinfo entries (completed + running + waiting at network/inflow).
        "trucks_loaded_day": int(round(tripinfo["truck_count"] * scale)),
        "truck_mean_speed_kmh": round2(tripinfo["completed_truck_mean_speed_kmh"]),
        "truck_delay_hours_day": round2(tripinfo["truck_delay_hours_all"] * scale),
        "insertion_queue_max_trucks": int(round(summary["max_waiting"])),
        "truck_completed_share_pct": round2(tripinfo["completed_trip_share_pct"]),
        "truck_completed_day": int(round(tripinfo["truck_completed_count"] * scale)),
        "truck_running_day": int(round(tripinfo["truck_running_count"] * scale)),
        "truck_waiting_day": int(round(tripinfo["truck_waiting_count"] * scale)),
        "summary_loaded_day": int(round(loaded * scale)),
        "summary_inserted_day": int(round(summary["inserted"] * scale)),
        "summary_ended_day": int(round(summary["ended"] * scale)),
        "summary_max_running": int(round(summary["max_running"])),
        "summary_teleports": summary["teleports"],
        "detector_total_veh": round2(detectors["total_veh"]),
        "detector_by_station": detector_by_station,
    }


def validate_detector_sanity(scenario_metrics: dict[str, dict], config: dict) -> None:
    stations = config.get("calibration_stations") or []
    if not stations:
        raise ValueError("Keine calibration_stations in der SUMO-Konfiguration definiert")
    for scenario_id, metrics in scenario_metrics.items():
        counts = metrics.get("detector_by_station") or {}
        for station in stations:
            station_id = str(station["bast_id"])
            count = require_finite(counts.get(station_id, 0.0), f"{scenario_id}.detector_{station_id}")
            if count <= 0:
                raise ValueError(
                    f"Detektor-Sanity-Check fehlgeschlagen: BASt-Anker {station_id} ({station.get('highway')}) "
                    f"hat im Szenario {scenario_id} 0 Fahrzeuge"
                )
    baseline = scenario_metrics.get("baseline_0pct", {})
    base_counts = baseline.get("detector_by_station") or {}
    for station in stations:
        dtv = station.get("dtv_kfz_24h")
        if dtv is None:
            continue
        station_id = str(station["bast_id"])
        count = float(base_counts.get(station_id, 0.0))
        relative = abs(count - float(dtv)) / float(dtv)
        if relative > 0.15:
            raise ValueError(
                f"BASt-Anker {station_id}: Detektor-Baseline {count:.0f} Kfz/24h weicht um "
                f"{relative * 100:.1f} % von der Referenz {dtv} Kfz/24h ab (Toleranz 15 %)"
            )


def _resolve_sumo_version(explicit: str | None, config: dict) -> str:
    if explicit and explicit.strip():
        return explicit.strip()
    env = (os.environ.get("SUMO_VERSION") or "").strip()
    if env:
        return env
    try:
        out = subprocess.check_output(["sumo", "--version"], text=True, stderr=subprocess.STDOUT, timeout=15)
        first = out.strip().splitlines()[0].strip()
        if first:
            return first
    except Exception:
        pass
    pin = str(((config.get("sumo") or {}).get("pin")) or "").strip()
    if pin:
        return f"pinned-{pin}"
    raise SystemExit("FEHLER: --sumo-version (oder ENV SUMO_VERSION) ist für einen echten Lauf erforderlich")


def _write_json(path: Path, data: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Export SUMO Baulos 0a/0b calibration results into traffic_baulos0_sumo")
    parser.add_argument("--dry-run", action="store_true", help="synthetische Fixture verwenden, ohne SUMO und ohne SSOT zu schreiben")
    parser.add_argument("--config", default=str(DEFAULT_CONFIG))
    parser.add_argument("--fixture", default=str(DEFAULT_FIXTURE))
    parser.add_argument("--results-dir", default=str(DEFAULT_RESULTS))
    parser.add_argument("--osm", default=str(DEFAULT_OSM))
    parser.add_argument("--sumo-version", default=None)
    parser.add_argument("--run-timestamp-utc", default=None)
    parser.add_argument("--out", default=None, help="Zielpfad (Real-Modus default data/calibration_surrogate.json; --dry-run nur bei expliziter Angabe)")
    parser.add_argument("--print-json", action="store_true")
    args = parser.parse_args(argv)

    config_path = Path(args.config).resolve()
    if not config_path.exists():
        raise SystemExit(f"FEHLER: Konfiguration fehlt: {config_path}")
    config_sha = sha256_file(config_path)

    if args.dry_run:
        fixture_path = Path(args.fixture).resolve()
        if not fixture_path.exists():
            raise SystemExit(f"FEHLER: Fixture fehlt: {fixture_path}")
        scenarios, operating_days, sumo_version, run_timestamp = _extract_fixture(fixture_path)
        if not sumo_version or not run_timestamp:
            raise SystemExit("FEHLER: Fixture braucht sumo_version und run_timestamp_utc")
        curves = _aggregate_scenarios(scenarios, operating_days)
        block = build_traffic_block(
            curves=curves,
            config_sha256=config_sha,
            osm_extract_sha256=sha256_file(fixture_path),  # synthetic proxy in dry-run
            artifact_sha256=artifact_digest([config_path, fixture_path]),
            sumo_version=sumo_version,
            run_timestamp_utc=run_timestamp,
        )
        validate_traffic_block(block, config_path)
        base_path = DEFAULT_OUT if DEFAULT_OUT.exists() else (Path(args.out).resolve() if args.out else DEFAULT_OUT)
        if base_path.exists():
            full = json.loads(base_path.read_text(encoding="utf-8"))
        else:
            full = {"schema_version": "1.0.0", "status": "pending_offline_run"}
        full["traffic_baulos0_sumo"] = block
        if args.out:
            _write_json(Path(args.out).resolve(), full)
        if args.print_json:
            print(json.dumps(block, ensure_ascii=False, indent=2))
        fmt_curves = ", ".join(
            f"{c['tsb_shift_pct']}%: +{c['avg_speed_gain_kmh']} km/h, {c['delay_hours_saved_a']} h/a "
            f"({c['delay_saved_share_of_baseline_pct']} % Baseline-Delay), {c['trucks_shifted_day']} LKW/Tag, "
            f"Einfuegestau max {c['insertion_queue_max_trucks']}"
            for c in curves
        )
        print(f"OK: export_sumo_surrogate.py --dry-run (synthetische Fixture, keine SSOT-Änderung) · {fmt_curves}")
        return 0

    config = _read_config(config_path)
    results_root = Path(args.results_dir).resolve()
    osm_path = Path(args.osm).resolve()
    if not osm_path.exists():
        raise SystemExit(f"FEHLER: OSM-Extrakt fehlt: {osm_path} (zuerst herunterladen/schneiden, siehe README)")
    sumo_version = _resolve_sumo_version(args.sumo_version, config)
    operating_days = int(((config.get("sumo") or {}).get("operating_days_per_year", 250)))
    run_timestamp = (args.run_timestamp_utc or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")).strip()
    scenario_metrics = {}
    result_files = []
    for scenario_id in ["baseline_0pct", "shift_25pct", "shift_55pct", "shift_75pct"]:
        run_dir = results_root / scenario_id
        metrics = _parse_sumo_run(run_dir)
        scenario_metrics[scenario_id] = metrics
        result_files.extend([run_dir / "summary.xml", run_dir / "tripinfo.xml", run_dir / "detectors.xml"])
    validate_detector_sanity(scenario_metrics, config)
    curves = _aggregate_scenarios(scenario_metrics, operating_days)
    artifact_sha = artifact_digest([config_path, osm_path] + result_files)
    block = build_traffic_block(
        curves=curves,
        config_sha256=config_sha,
        osm_extract_sha256=sha256_file(osm_path),
        artifact_sha256=artifact_sha,
        sumo_version=sumo_version,
        run_timestamp_utc=run_timestamp,
    )
    validate_traffic_block(block, config_path)
    out_path = Path(args.out).resolve() if args.out else DEFAULT_OUT
    if not out_path.exists():
        raise SystemExit(f"FEHLER: bestehende Surrogat-SSOT fehlt: {out_path}")
    full = json.loads(out_path.read_text(encoding="utf-8"))
    full_before = json.loads(json.dumps(full))
    full["traffic_baulos0_sumo"] = block
    # Guard: every block except traffic_baulos0_sumo must stay byte-identical.
    for key in full_before:
        if key != "traffic_baulos0_sumo" and full.get(key) != full_before.get(key):
            raise RuntimeError(f"Interner Guard: Block {key} würde verändert")
    _write_json(out_path, full)
    if args.print_json:
        print(json.dumps(block, ensure_ascii=False, indent=2))
    baseline = scenario_metrics["baseline_0pct"]
    print(
        "OK: Detektor-Sanity-Check: "
        + ", ".join(f"det_{k}={v:.0f}" for k, v in sorted((baseline.get("detector_by_station") or {}).items()))
    )
    print(
        f"OK: Baseline-Truckverzoegerung: {baseline['truck_delay_hours_day']} h/Tag "
        f"(trucks_loaded_day={baseline['trucks_loaded_day']}, completed_share={baseline.get('truck_completed_share_pct')} %, "
        f"mean_speed_completed={baseline['truck_mean_speed_kmh']} km/h, "
        f"insertion_queue_max_trucks={baseline['insertion_queue_max_trucks']}, "
        f"summary_loaded_day={baseline.get('summary_loaded_day')}, teleports={baseline.get('summary_teleports', 0)})"
    )
    for curve in curves:
        print(
            f"    {curve['tsb_shift_pct']} %: delay_saved={curve['delay_hours_saved_a']} h/a "
            f"= {curve['delay_saved_share_of_baseline_pct']} % der Baseline-Truckverzoegerung, "
            f"LKW verlagert={curve['trucks_shifted_day']}/Tag, "
            f"Einfuegestau max={curve['insertion_queue_max_trucks']} LKW"
        )
    print(f"OK: traffic_baulos0_sumo in {out_path} geschrieben (status=calibrated, artifact_sha256={artifact_sha[:12]}…)")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (ValueError, KeyError, RuntimeError, FileNotFoundError) as exc:
        print(f"FEHLER: {exc}", file=sys.stderr)
        raise SystemExit(1)
