#!/usr/bin/env python3
"""Offline build pipeline for the Baulos 0a/0b SUMO corridor (Stufe B).

Runs only on a local workstation / homelab container with SUMO installed
(see calibration/sumo/Dockerfile). It converts an OSM extract of the corridor
into a SUMO network, derives BASt detector definitions and writes a demand
template plus the four scenario route files (baseline + 25/55/75 % TSB shift).

Usage:
    python3 calibration/sumo/build_network.py \
        --config calibration/sumo/config.baulos0_corridor.yaml \
        --osm calibration/sumo/osm/baulos0_corridor.osm.pbf
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path
from xml.sax.saxutils import quoteattr

ROOT = Path(__file__).resolve().parents[2]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def resolve_tool(name: str) -> str:
    found = shutil.which(name)
    if found:
        return found
    sumo_home = os.environ.get("SUMO_HOME")
    if sumo_home:
        candidate = Path(sumo_home) / "bin" / name
        if candidate.exists():
            return str(candidate)
    raise FileNotFoundError(f"SUMO-Werkzeug '{name}' nicht gefunden (calibration/sumo/Dockerfile verwenden)")


def point_segment_distance(px: float, py: float, ax: float, ay: float, bx: float, by: float) -> float:
    dx, dy = bx - ax, by - ay
    if dx == 0 and dy == 0:
        return math.hypot(px - ax, py - ay)
    t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - (ax + t * dx), py - (ay + t * dy))


def nearest_lane(net, lon: float, lat: float, highway: str | None = None):
    x, y = net.convertLonLat2XY(lon, lat)
    best = None
    best_dist = float("inf")
    wanted = highway.replace(" ", "").upper() if highway else None
    for edge in net.getEdges():
        if edge.getID().startswith(":"):
            continue
        name = (edge.getName() or "").replace(" ", "").upper()
        if wanted and wanted not in name:
            continue
        for lane in edge.getLanes():
            shape = lane.getShape()
            for (ax, ay), (bx, by) in zip(shape, shape[1:]):
                d = point_segment_distance(x, y, ax, ay, bx, by)
                if d < best_dist:
                    best_dist = d
                    best = (edge, lane)
    if best is None and wanted:
        # Fallback: nearest lane of any non-internal edge (network may not carry road names).
        return nearest_lane(net, lon, lat, highway=None)
    if best is None:
        raise RuntimeError(f"Keine passende Lane für ({lon}, {lat}) gefunden")
    return best


def write_detectors(path: Path, stations: list[dict], net) -> list[dict]:
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<additional>']
    resolved = []
    for station in stations:
        edge, lane = nearest_lane(net, float(station["lon"]), float(station["lat"]), station.get("highway"))
        pos = max(0.0, lane.getLength() / 2.0)
        det_id = f"det_{station['bast_id']}"
        lines.append(
            f'  <inductionLoop id={quoteattr(det_id)} lane={quoteattr(lane.getID())} '
            f'pos="{pos:.2f}" period="3600" file="detectors.xml" friendlyPos="true"/>'
        )
        resolved.append({
            "bast_id": str(station["bast_id"]),
            "highway": station["highway"],
            "location": station["location"],
            "detector_id": det_id,
            "lane_id": lane.getID(),
            "edge_id": edge.getID(),
        })
    lines.append("</additional>")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return resolved


def route_edges(net, anchors: dict, start_id: str, end_id: str) -> list[str]:
    _, e1 = nearest_lane(net, float(anchors[start_id]["lon"]), float(anchors[start_id]["lat"]))
    _, e2 = nearest_lane(net, float(anchors[end_id]["lon"]), float(anchors[end_id]["lat"]))
    result = net.getShortestPath(e1.getEdge(), e2.getEdge(), vClass="truck")
    if not result or not result[0]:
        result = net.getShortestPath(e1.getEdge(), e2.getEdge())
    if not result or not result[1]:
        raise RuntimeError(f"Keine Route zwischen {start_id} und {end_id} gefunden")
    edges = result[1]
    return [e.getID() if hasattr(e, "getID") else str(e) for e in edges]


def write_routes(path: Path, routes: dict[str, list[str]], demand: dict, shift_pct: float, scenario_id: str) -> None:
    truck_total = float(demand["truck_trips_per_day"])
    car_total = float(demand["car_trips_per_day"])
    shares = demand["route_shares"]
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<!-- SUMO demand {"template" if scenario_id == "template" else "scenario"}: {scenario_id}; TSB shift {shift_pct:g} % -->',
        '<routes>',
        '  <vType id="car" vClass="passenger" length="4.5" maxSpeed="100" accel="2.0" decel="4.5"/>',
        '  <vType id="truck" vClass="truck" length="12.0" maxSpeed="80" accel="0.8" decel="3.5"/>',
    ]
    for route_id, edges in routes.items():
        lines.append(f'  <route id={quoteattr("route_" + route_id)} edges={quoteattr(" ".join(edges))}/>')
    truck_factor = max(0.0, 1.0 - (shift_pct / 100.0))
    for route_id, share in shares.items():
        if route_id not in routes:
            continue
        car_vph = car_total * float(share) / 24.0
        truck_vph = truck_total * float(share) * truck_factor / 24.0
        lines.append(
            f'  <flow id={quoteattr("car_" + route_id)} type="car" route={quoteattr("route_" + route_id)} '
            f'begin="0" end="86400" vehsPerHour="{car_vph:.2f}" departLane="best" departSpeed="max"/>'
        )
        lines.append(
            f'  <flow id={quoteattr("truck_" + route_id)} type="truck" route={quoteattr("route_" + route_id)} '
            f'begin="0" end="86400" vehsPerHour="{truck_vph:.2f}" departLane="best" departSpeed="max"/>'
        )
    lines.append("</routes>")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Build SUMO network, detectors and demand routes for Baulos 0a/0b")
    parser.add_argument("--config", default=str(ROOT / "calibration/sumo/config.baulos0_corridor.yaml"))
    parser.add_argument("--osm", default=str(ROOT / "calibration/sumo/osm/baulos0_corridor.osm.pbf"))
    parser.add_argument("--out-dir", default=None)
    args = parser.parse_args(argv)
    try:
        import yaml  # type: ignore
        import sumolib  # type: ignore
    except ImportError as exc:
        raise SystemExit(f"FEHLER: pyyaml und sumolib erforderlich (calibration/sumo/Dockerfile): {exc}")

    config_path = Path(args.config).resolve()
    osm_path = Path(args.osm).resolve()
    if not config_path.exists():
        raise SystemExit(f"FEHLER: Konfiguration fehlt: {config_path}")
    if not osm_path.exists():
        raise SystemExit(f"FEHLER: OSM-Extrakt fehlt: {osm_path} (siehe calibration/sumo/README.md)")
    config = yaml.safe_load(config_path.read_text(encoding="utf-8"))
    corridor = config["corridor"]
    out_dir = Path(args.out_dir).resolve() if args.out_dir else ROOT / corridor["network"]["build_dir"]
    out_dir.mkdir(parents=True, exist_ok=True)
    net_file = out_dir / "baulos0.net.xml"

    netconvert = resolve_tool("netconvert")
    keep_types = ",".join(f"highway.{t}" for t in corridor["osm"]["keep_highway_types"])
    cmd = [
        netconvert,
        "--osm-files", str(osm_path),
        "--output-file", str(net_file),
        "--keep-edges.by-type", keep_types,
        "--ramps.guess", "true",
        "--junctions.join", "true",
        "--tls.guess-signals", "true",
        "--no-turnarounds", "true",
        "--geometry.remove", "true",
        "--keep-edges.components", "1",
        "--seed", str(config["sumo"]["seed"]),
    ]
    subprocess.run(cmd, check=True)

    net = sumolib.net.readNet(str(net_file))
    detectors_file = out_dir / "detectors.add.xml"
    resolved = write_detectors(detectors_file, config["calibration_stations"], net)
    anchors = {a["id"]: a for a in corridor["anchors"]}
    routes = {
        "gvz_feucht": route_edges(net, anchors, "bayernhafen_nuernberg_gvz", "gewerbepark_feucht"),
        "sengenthal_gvz": route_edges(net, anchors, "werk_sengenthal", "bayernhafen_nuernberg_gvz"),
        "sengenthal_regensburg": route_edges(net, anchors, "werk_sengenthal", "bayernhafen_regensburg"),
        "feucht_gvz": route_edges(net, anchors, "gewerbepark_feucht", "bayernhafen_nuernberg_gvz"),
    }
    template = out_dir / "routes_template.rou.xml"
    write_routes(template, routes, config["demand_template"], 0.0, "template")
    for scenario in config["scenarios"]:
        write_routes(
            out_dir / f"routes_{scenario['id']}.rou.xml",
            routes,
            config["demand_template"],
            float(scenario["tsb_shift_pct"]),
            scenario["id"],
        )

    manifest = {
        "schema_version": "1.0.0",
        "config_sha256": sha256_file(config_path),
        "osm_extract_sha256": sha256_file(osm_path),
        "network_sha256": sha256_file(net_file),
        "detectors_sha256": sha256_file(detectors_file),
        "routes_template_sha256": sha256_file(template),
        "netconvert_command": cmd,
        "resolved_detectors": resolved,
        "routes": routes,
    }
    manifest_path = out_dir / "build_manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK: SUMO-Netz gebaut: {net_file}")
    print(f"OK: Detektoren: {detectors_file} ({len(resolved)} BASt-Anker)")
    print(f"OK: Demand-Template: {template} + {len(config['scenarios'])} Szenario-Routendateien")
    print(f"OK: Manifest: {manifest_path} (osm_extract_sha256={manifest['osm_extract_sha256'][:12]}…)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
