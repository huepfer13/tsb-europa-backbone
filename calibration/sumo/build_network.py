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
import heapq
import json
import math
import os
import shutil
import subprocess
from pathlib import Path
from xml.sax.saxutils import quoteattr

ROOT = Path(__file__).resolve().parents[2]

# Generalized routing costs (length-weighted): keep long-distance flows on the
# motorway corridor (A3/A6/A73 etc.) while allowing local access at the anchors.
ROUTE_EDGE_WEIGHTS = {
    "highway.motorway": 1.0,
    "highway.motorway_link": 1.15,
    "highway.trunk": 2.0,
    "highway.trunk_link": 2.5,
    "highway.primary": 10.0,
    "highway.primary_link": 10.0,
}
DEFAULT_ROUTE_EDGE_WEIGHT = 15.0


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


def normalize_ref(value: str | None) -> str:
    return (value or "").replace(" ", "").replace("-", "").upper()


def edge_refs(edge) -> set[str]:
    raw = edge.getParams().get("ref") or ""
    return {normalize_ref(part) for part in raw.split(";") if part.strip()}


def edge_distance_to_xy(edge, x: float, y: float) -> float:
    best = float("inf")
    for lane in edge.getLanes():
        shape = lane.getShape()
        for (ax, ay), (bx, by) in zip(shape, shape[1:]):
            d = point_segment_distance(x, y, ax, ay, bx, by)
            if d < best:
                best = d
    return best


def nearest_edges(net, lon: float, lat: float, limit: int = 12, highway: str | None = None,
                  mainline_only: bool = False, types: tuple[str, ...] | None = None):
    x, y = net.convertLonLat2XY(lon, lat)
    wanted = normalize_ref(highway) if highway else None
    candidates = []
    for edge in net.getEdges():
        if edge.getID().startswith(":"):
            continue
        if wanted and wanted not in edge_refs(edge):
            continue
        if mainline_only and edge.getType() != "highway.motorway":
            continue
        if types and edge.getType() not in types:
            continue
        dist = edge_distance_to_xy(edge, x, y)
        if math.isfinite(dist):
            candidates.append((dist, edge))
    candidates.sort(key=lambda item: item[0])
    return candidates[:max(1, limit)]


def choose_detector_edge(net, station: dict, route_edge_ids: set[str]):
    """Map a BASt station explicitly via highway ref + mainline type + geometry.

    Station coordinates are approximate; the authoritative road reference is
    the OSM `ref` tag (e.g. "A 6" -> "A6"). Only motorway mainlines are used
    (motorway_link fallback only if no mainline carries the ref near the bbox);
    if several matching mainline edges are traversed by the modeled routes, the
    nearest route-used edge is selected so the detector actually measures the
    modeled corridor flow.
    """
    highway = station.get("highway")
    candidates = nearest_edges(
        net, float(station["lon"]), float(station["lat"]), limit=100,
        highway=highway, mainline_only=True,
    )
    if not candidates:
        candidates = nearest_edges(
            net, float(station["lon"]), float(station["lat"]), limit=100,
            highway=highway, mainline_only=False,
        )
    if not candidates:
        raise RuntimeError(
            f"Keine Hauptfahrbahn mit ref={highway} für BASt-Station {station.get('bast_id')} gefunden"
        )
    used = [(dist, edge) for dist, edge in candidates if edge.getID() in route_edge_ids]
    pool = used if used else candidates
    pool.sort(key=lambda item: item[0])
    distance, edge = pool[0]
    return edge, round(distance, 1), bool(used)


def write_detectors(path: Path, stations: list[dict], net, route_edge_ids: set[str]) -> list[dict]:
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<additional>']
    resolved = []
    for station in stations:
        edge, distance_m, on_route = choose_detector_edge(net, station, route_edge_ids)
        lanes = edge.getLanes()
        lane_ids = []
        detector_ids = []
        for lane_idx, lane in enumerate(lanes):
            det_id = f"det_{station['bast_id']}_l{lane_idx}"
            pos = max(0.0, lane.getLength() / 2.0)
            lines.append(
                f'  <inductionLoop id={quoteattr(det_id)} lane={quoteattr(lane.getID())} '
                f'pos="{pos:.2f}" period="3600" file="detectors.xml" friendlyPos="true"/>'
            )
            lane_ids.append(lane.getID())
            detector_ids.append(det_id)
        resolved.append({
            "bast_id": str(station["bast_id"]),
            "highway": station["highway"],
            "location": station["location"],
            "edge_id": edge.getID(),
            "edge_type": edge.getType(),
            "edge_ref": edge.getParams().get("ref"),
            "detector_ids": detector_ids,
            "lane_ids": lane_ids,
            "distance_m": distance_m,
            "selected_from_route_edges": on_route,
        })
    lines.append("</additional>")
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return resolved


def route_edge_weight(edge) -> float:
    return ROUTE_EDGE_WEIGHTS.get(edge.getType(), DEFAULT_ROUTE_EDGE_WEIGHT)


def weighted_shortest_path(net, start_candidates, end_ids: set[str]):
    """Dijkstra on directed edges with motorway-preferring edge weights."""
    best_dist = {}
    prev = {}
    heap = []
    for access_dist, edge in start_candidates:
        edge_id = edge.getID()
        cost = float(access_dist)
        if cost < best_dist.get(edge_id, float("inf")):
            best_dist[edge_id] = cost
            prev[edge_id] = None
            heapq.heappush(heap, (cost, edge_id, edge))
    while heap:
        cost, edge_id, edge = heapq.heappop(heap)
        if cost > best_dist.get(edge_id, float("inf")) + 1e-9:
            continue
        if edge_id in end_ids:
            path = []
            current = edge_id
            while current is not None:
                path.append(current)
                current = prev.get(current)
            return list(reversed(path))
        for nxt in edge.getOutgoing():
            next_edge = nxt if hasattr(nxt, "getID") else net.getEdge(nxt)
            next_id = next_edge.getID()
            if next_id.startswith(":"):
                continue
            new_cost = cost + next_edge.getLength() * route_edge_weight(next_edge)
            if new_cost < best_dist.get(next_id, float("inf")):
                best_dist[next_id] = new_cost
                prev[next_id] = edge_id
                heapq.heappush(heap, (new_cost, next_id, next_edge))
    return None


def _dedupe_candidates(candidates: list[tuple[float, object]], limit: int = 40) -> list[tuple[float, object]]:
    seen = set()
    out = []
    for dist, edge in sorted(candidates, key=lambda item: (item[0], item[1].getID())):
        eid = edge.getID()
        if eid in seen:
            continue
        seen.add(eid)
        out.append((dist, edge))
        if len(out) >= limit:
            break
    return out


def route_edges(net, anchors: dict, start_id: str, end_id: str) -> list[str]:
    # Long-distance corridor routes may use nearest motorway/trunk access in
    # addition to the 12 nearest local edges, so a single-lane urban street at
    # an anchor does not become an artificial gridlock bottleneck for the
    # motorway-calibrated demand (BASt reference station on A6/A73).
    access_types = ("highway.motorway",)
    start_local = nearest_edges(net, float(anchors[start_id]["lon"]), float(anchors[start_id]["lat"]), limit=12)
    end_local = nearest_edges(net, float(anchors[end_id]["lon"]), float(anchors[end_id]["lat"]), limit=12)
    start_access = nearest_edges(net, float(anchors[start_id]["lon"]), float(anchors[start_id]["lat"]),
                                 limit=20, types=access_types)
    end_access = nearest_edges(net, float(anchors[end_id]["lon"]), float(anchors[end_id]["lat"]),
                               limit=20, types=access_types)
    # Corridor demand is calibrated to motorway cross-sections (BASt 9753 on A6);
    # injecting 43k+ Kfz/day into a single-lane local access road (B299) creates an
    # artificial gridlock that prevents vehicles from ever reaching the detector.
    # Use the nearest motorway/trunk access edge as the route endpoint whenever one
    # exists; local edges remain only as fallback for anchors without motorway access.
    start_candidates = _dedupe_candidates(start_access if start_access else start_local, limit=40)
    end_candidates = _dedupe_candidates(end_access if end_access else end_local, limit=40)
    end_ids = {edge.getID() for _, edge in end_candidates}
    path = weighted_shortest_path(net, start_candidates, end_ids)
    if not path:
        raise RuntimeError(f"Keine Route zwischen {start_id} und {end_id} gefunden")
    return path


def prepare_osm_for_netconvert(osm_path: Path, out_dir: Path, min_link_lanes: int = 0,
                               lanes_overrides: dict[str, int] | None = None) -> Path:
    base_xml = materialize_osm_for_netconvert(osm_path)
    lanes_overrides = {str(k): int(v) for k, v in (lanes_overrides or {}).items() if int(v) > 0}
    if (not min_link_lanes or min_link_lanes <= 1) and not lanes_overrides:
        return base_xml
    # [Modellannahme] Autobahnkreuz-Rampen (highway=motorway_link) werden mit
    # mindestens 2 Fahrstreifen angesetzt, wenn OSM lanes=1 oder keine lanes
    # trägt: einstreifige Rampen mit 80 km/h + 22 % Lkw-Anteil begrenzen sonst
    # den A6-Referenzquerschnitt künstlich auf ~1.460 Kfz/h (BASt 9753: 1.820/h).
    patched = out_dir / "baulos0.netconvert.osm.xml"
    meta_path = out_dir / "baulos0.netconvert.meta.json"
    meta = {
        "source": str(base_xml),
        "source_size": base_xml.stat().st_size,
        "source_mtime_ns": base_xml.stat().st_mtime_ns,
        "min_link_lanes": int(min_link_lanes),
        "lanes_overrides": lanes_overrides,
    }
    if patched.exists() and meta_path.exists():
        try:
            if json.loads(meta_path.read_text(encoding="utf-8")) == meta:
                return patched
        except Exception:
            pass
    tmp = patched.with_suffix(".tmp")
    changed = 0
    overridden = 0
    with base_xml.open("r", encoding="utf-8") as src, tmp.open("w", encoding="utf-8") as dst:
        buf = None
        for line in src:
            if line.startswith("  <way "):
                buf = [line]
                continue
            if buf is not None:
                buf.append(line)
                if line.startswith("  </way>"):
                    block = "".join(buf)
                    way_id = block.split('id="', 1)[1].split('"', 1)[0] if 'id="' in block else ""
                    if way_id in lanes_overrides:
                        target = lanes_overrides[way_id]
                        import re as _re
                        new_block, nsub = _re.subn(r'<tag k="lanes" v="[^"]*"/>', f'<tag k="lanes" v="{target}"/>', block, count=1)
                        if nsub == 0:
                            marker = '<tag k="highway"'
                            idx = new_block.find(marker)
                            if idx != -1:
                                end = new_block.find("/>", idx) + 3
                                new_block = new_block[:end] + f'\n    <tag k="lanes" v="{target}"/>' + new_block[end:]
                                nsub = 1
                        if nsub:
                            block = new_block
                            overridden += 1
                    elif min_link_lanes and min_link_lanes > 1 and '<tag k="highway" v="motorway_link"/>' in block:
                        if '<tag k="lanes" v="1"/>' in block:
                            block = block.replace('<tag k="lanes" v="1"/>', f'<tag k="lanes" v="{int(min_link_lanes)}"/>')
                            changed += 1
                        elif '<tag k="lanes"' not in block:
                            marker = '    <tag k="highway" v="motorway_link"/>\n'
                            block = block.replace(marker, marker + f'    <tag k="lanes" v="{int(min_link_lanes)}"/>\n', 1)
                            changed += 1
                    dst.write(block)
                    buf = None
                continue
            dst.write(line)
        if buf:
            dst.write("".join(buf))
    tmp.replace(patched)
    meta["patched_motorway_link_ways"] = changed
    meta["overridden_lane_ways"] = overridden
    meta_path.write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return patched


def apply_motorway_zipper_merges(net_file: Path) -> int:
    """Mark straight motorway/link merge connections as zipper (state Z).

    netconvert assigns ramp-to-motorway merges priority 9 vs 14 (state m/M);
    with dense corridor demand the minor stream starves and queues back to the
    BASt cross-section. Autobahn merges are zipper merges in reality, so set
    straight connections between motorway/motorway_link edges from m to Z.
    """
    import re

    edge_re = re.compile(r'<edge id="([^"]+)"[^>]*type="([^"]+)"')
    edge_types: dict[str, str] = {}
    for line in net_file.open("r", encoding="utf-8"):
        if "<edge " in line and 'function="internal"' not in line:
            m = edge_re.search(line)
            if m:
                edge_types[m.group(1)] = m.group(2)
    conn_re = re.compile(r'<connection from="([^"]+)" to="([^"]+)"[^>]*/>')
    patched = 0
    tmp = net_file.with_suffix(".net.tmp")
    with net_file.open("r", encoding="utf-8") as src, tmp.open("w", encoding="utf-8") as dst:
        for line in src:
            if "<connection " in line and 'state="m"' in line and 'dir="s"' in line:
                m = conn_re.search(line)
                if m:
                    from_type = edge_types.get(m.group(1), "")
                    to_type = edge_types.get(m.group(2), "")
                    if from_type.startswith("highway.motorway") and to_type.startswith("highway.motorway"):
                        line = line.replace('state="m"', 'state="Z"', 1)
                        patched += 1
            dst.write(line)
    tmp.replace(net_file)
    return patched


def materialize_osm_for_netconvert(osm_path: Path) -> Path:
    if osm_path.suffix.lower() != ".pbf":
        return osm_path
    xml_path = osm_path.with_suffix("").with_suffix(".osm.xml")
    if not xml_path.exists() or xml_path.stat().st_mtime < osm_path.stat().st_mtime:
        osmium = shutil.which("osmium")
        if not osmium:
            raise FileNotFoundError(
                "osmium-tool wird benötigt, um den .osm.pbf-Extrakt für netconvert nach .osm.xml zu konvertieren"
            )
        subprocess.run([osmium, "cat", "-f", "osm", "-o", str(xml_path), str(osm_path)], check=True)
    return xml_path


def resolve_demand(demand: dict) -> dict:
    """Resolve calibrated daily demand from the BASt reference station.

    The calibration route carries the BASt 9753 reference volume (total and
    heavy vehicles). The remaining route shares keep their relative weights;
    total corridor demand is scaled accordingly.
    """
    effective = dict(demand)
    shares = demand.get("route_shares") or {}
    share_sum = sum(float(v) for v in shares.values())
    if abs(share_sum - 1.0) > 0.01:
        raise ValueError(f"route_shares muessen auf 1,0 summieren (ist {share_sum:.3f})")
    calibration_route = demand.get("calibration_route")
    if calibration_route:
        if calibration_route not in shares:
            raise ValueError(f"calibration_route '{calibration_route}' fehlt in route_shares")
        route_share = float(shares[calibration_route])
        if not (0 < route_share <= 1):
            raise ValueError("route_share der calibration_route muss in (0, 1] liegen")
        ref_kfz = float(demand["reference_dtv_kfz_24h"])
        ref_sv = float(demand["reference_dtv_sv_24h"])
        if ref_kfz <= 0 or ref_sv < 0 or ref_sv > ref_kfz:
            raise ValueError("BASt-Referenzwerte ungueltig")
        total_kfz = ref_kfz / route_share
        total_trucks = ref_sv / route_share
        total_cars = (ref_kfz - ref_sv) / route_share
        effective["truck_trips_per_day"] = total_trucks
        effective["car_trips_per_day"] = total_cars
        effective["calibration"] = {
            "reference_station": demand.get("reference_station"),
            "reference_dtv_kfz_24h": ref_kfz,
            "reference_dtv_sv_24h": ref_sv,
            "reference_sv_share_pct": round(ref_sv / ref_kfz * 100.0, 1),
            "calibration_route": calibration_route,
            "calibration_route_share": route_share,
            "effective_total_kfz_per_day": round(total_kfz, 2),
            "effective_total_sv_per_day": round(total_trucks, 2),
            "effective_total_car_per_day": round(total_cars, 2),
            "effective_sv_share_pct": round(total_trucks / total_kfz * 100.0, 1),
        }
    else:
        effective["truck_trips_per_day"] = float(demand["truck_trips_per_day"])
        effective["car_trips_per_day"] = float(demand["car_trips_per_day"])
        effective["calibration"] = {"mode": "explicit_daily_totals"}
    return effective


def write_routes(path: Path, routes: dict[str, list[str]], demand: dict, shift_pct: float, scenario_id: str) -> None:
    truck_total = float(demand["truck_trips_per_day"])
    car_total = float(demand["car_trips_per_day"])
    shares = demand["route_shares"]
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        f'<!-- SUMO demand {"template" if scenario_id == "template" else "scenario"}: {scenario_id}; TSB shift {shift_pct:g} % -->',
        '<routes>',
        '  <vType id="car" vClass="passenger" length="4.5" maxSpeed="33.33" accel="2.0" decel="4.5"/>',
        '  <vType id="truck" vClass="truck" length="12.0" maxSpeed="22.22" accel="0.8" decel="3.5"/>',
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


def compute_connection_overrides(net_file: Path, routes: dict[str, list[str]]) -> list[dict[str, str]]:
    """Add lane-to-lane connections where a route branch is fed by only one lane.

    OSM/netconvert maps a 2-lane exit ramp from one upstream lane when the
    upstream carriageway splits into multiple branches (e.g. 4 lanes -> 2-lane
    ramp + 3-lane motorway). That silently limits a 2-lane ramp to one lane
    (~1,400 Kfz/h) although the BASt calibration requires 1,820 Kfz/h.
    """
    import xml.etree.ElementTree as ET

    root = ET.parse(net_file).getroot()
    lanes: dict[str, int] = {}
    for edge in root.findall("edge"):
        eid = edge.get("id", "")
        if eid.startswith(":"):
            continue
        lanes[eid] = len(edge.findall("lane"))
    conns: dict[tuple[str, str], list[tuple[int, int]]] = {}
    for c in root.findall("connection"):
        frm = c.get("from", "")
        to = c.get("to", "")
        if frm.startswith(":") or to.startswith(":"):
            continue
        conns.setdefault((frm, to), []).append((int(c.get("fromLane", "0")), int(c.get("toLane", "0"))))

    overrides: set[tuple[str, str, int, int]] = set()
    for route in routes.values():
        for i in range(len(route) - 1):
            a, b = route[i], route[i + 1]
            if a not in lanes or b not in lanes:
                continue
            lanes_a, lanes_b = lanes[a], lanes[b]
            if lanes_a < 2:
                continue
            b_next = route[i + 2] if i + 2 < len(route) else None
            if b_next and (b, b_next) in conns:
                b_used = sorted({from_lane for from_lane, _ in conns[(b, b_next)]})
            else:
                b_used = list(range(lanes_b))
            if len(b_used) < 2:
                continue
            existing = conns.get((a, b), [])
            sources_to_used = {f for f, t in existing if t in b_used}
            target_sources = min(2, len(b_used), lanes_a)
            if len(sources_to_used) >= target_sources:
                continue
            used_by_pair = set(existing)
            for from_lane in range(1, lanes_a):
                if len(sources_to_used) >= target_sources:
                    break
                if from_lane in sources_to_used:
                    continue
                candidates = [t for t in b_used if t == from_lane] + [t for t in b_used if t != from_lane]
                for to_lane in candidates:
                    if (from_lane, to_lane) in used_by_pair:
                        continue
                    overrides.add((a, b, from_lane, to_lane))
                    used_by_pair.add((from_lane, to_lane))
                    sources_to_used.add(from_lane)
                    break
    return [
        {"from": f, "to": t, "fromLane": str(fl), "toLane": str(tl)}
        for f, t, fl, tl in sorted(overrides)
    ]


def write_connection_overrides(path: Path, overrides: list[dict[str, str]]) -> None:
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<connections>']
    for o in overrides:
        lines.append(
            f'  <connection from="{o["from"]}" to="{o["to"]}" '
            f'fromLane="{o["fromLane"]}" toLane="{o["toLane"]}"/>'
        )
    lines.append('</connections>')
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
    full_net_file = out_dir / "baulos0.full.net.xml"
    pruned_net_file = out_dir / "baulos0.pruned.net.xml"

    netconvert = resolve_tool("netconvert")
    net_cfg = corridor.get("network") or {}
    lane_overrides = {
        str(item["way_id"]): int(item["lanes"])
        for item in (net_cfg.get("lanes_overrides") or [])
        if item.get("way_id") and item.get("lanes")
    }
    netconvert_osm = prepare_osm_for_netconvert(
        osm_path, out_dir, int(net_cfg.get("motorway_link_min_lanes", 0)), lane_overrides
    )
    keep_types = ",".join(f"highway.{t}" for t in corridor["osm"]["keep_highway_types"])
    cmd = [
        netconvert,
        "--osm-files", str(netconvert_osm),
        "--output-file", str(full_net_file),
        "--keep-edges.by-type", keep_types,
        "--ramps.guess", "false",
        "--junctions.join", "true",
        "--tls.guess-signals", "true",
        "--no-turnarounds", "true",
        "--geometry.remove", "true",
        "--keep-edges.components", "1",
        "--seed", str(config["sumo"]["seed"]),
    ]
    subprocess.run(cmd, check=True)
    full_net = sumolib.net.readNet(str(full_net_file))
    anchors = {a["id"]: a for a in corridor["anchors"]}
    routes = {
        "gvz_feucht": route_edges(full_net, anchors, "bayernhafen_nuernberg_gvz", "gewerbepark_feucht"),
        "sengenthal_gvz": route_edges(full_net, anchors, "werk_sengenthal", "bayernhafen_nuernberg_gvz"),
        "sengenthal_regensburg": route_edges(full_net, anchors, "werk_sengenthal", "bayernhafen_regensburg"),
        "feucht_gvz": route_edges(full_net, anchors, "gewerbepark_feucht", "bayernhafen_nuernberg_gvz"),
    }
    route_edge_ids = {edge_id for edges in routes.values() for edge_id in edges}
    keep_edges_file = out_dir / "keep_edges.txt"
    keep_edges_file.write_text("\n".join(sorted(route_edge_ids)) + "\n", encoding="utf-8")
    prune_cmd = [
        netconvert, "--sumo-net-file", str(full_net_file),
        "--keep-edges.input-file", str(keep_edges_file),
        "--output-file", str(pruned_net_file),
    ]
    subprocess.run(prune_cmd, check=True)
    pruned_net = sumolib.net.readNet(str(pruned_net_file))
    for route_id, edges in routes.items():
        for edge_id in edges:
            if edge_id not in pruned_net._id2edge:
                raise RuntimeError(f"Route {route_id}: Kante {edge_id} fehlt im geprunten Netz")
    connection_overrides = compute_connection_overrides(pruned_net_file, routes)
    overrides_file = out_dir / "connection_overrides.xml"
    write_connection_overrides(overrides_file, connection_overrides)
    build_cmd = [
        netconvert, "--sumo-net-file", str(pruned_net_file),
        "--connection-files", str(overrides_file),
        "--output-file", str(net_file),
    ]
    subprocess.run(build_cmd, check=True)
    zipper_merges = apply_motorway_zipper_merges(net_file)

    net = sumolib.net.readNet(str(net_file))

    detectors_file = out_dir / "detectors.add.xml"
    resolved = write_detectors(detectors_file, config["calibration_stations"], net, route_edge_ids)
    detector_route_coverage = {}
    for det in resolved:
        routed_on = sorted(
            route_id for route_id, edges in routes.items() if det["edge_id"] in edges
        )
        detector_route_coverage[det["bast_id"]] = routed_on
        if not det["selected_from_route_edges"] or not routed_on:
            raise RuntimeError(
                f"BASt-Anker {det['bast_id']} liegt auf keiner modellierten Route (edge {det['edge_id']})"
            )

    demand = resolve_demand(config["demand_template"])
    reference_station = str(demand.get("calibration", {}).get("reference_station") or "")
    calibration_route = demand.get("calibration", {}).get("calibration_route")
    if reference_station and calibration_route:
        ref_coverage = detector_route_coverage.get(reference_station, [])
        if ref_coverage != [calibration_route]:
            raise RuntimeError(
                f"Referenzquelle {reference_station} wird von Routen {ref_coverage} befahren, "
                f"erwartet nur calibration_route '{calibration_route}'"
            )
    template = out_dir / "routes_template.rou.xml"
    write_routes(template, routes, demand, 0.0, "template")
    for scenario in config["scenarios"]:
        write_routes(
            out_dir / f"routes_{scenario['id']}.rou.xml",
            routes,
            demand,
            float(scenario["tsb_shift_pct"]),
            scenario["id"],
        )

    route_refs = {}
    for route_id, edges in routes.items():
        refs = {}
        for edge_id in edges:
            edge = net.getEdge(edge_id)
            label = edge.getParams().get("ref") or edge.getType()
            refs[label] = refs.get(label, 0) + 1
        route_refs[route_id] = refs

    manifest = {
        "schema_version": "1.0.0",
        "config_sha256": sha256_file(config_path),
        "osm_extract_sha256": sha256_file(osm_path),
        "osm_netconvert_sha256": sha256_file(netconvert_osm),
        "network_sha256": sha256_file(net_file),
        "full_network_sha256": sha256_file(full_net_file),
        "pruned_network_sha256": sha256_file(pruned_net_file),
        "connection_overrides_sha256": sha256_file(overrides_file),
        "motorway_link_min_lanes": int((corridor.get("network") or {}).get("motorway_link_min_lanes", 0)),
        "lanes_overrides": lane_overrides,
        "kept_route_edges": len(route_edge_ids),
        "connection_overrides": connection_overrides,
        "zipper_merge_connections": zipper_merges,
        "zipper_merge_note": "[Modellannahme] Gerade Zusammenfuehrungen zwischen Autobahn-/Rampenkanten (state m) werden als Reissverschluss (state Z) modelliert; sonst blockiert die untergeordnete Rampe den A6-Querschnitt kuenstlich.",
        "detectors_sha256": sha256_file(detectors_file),
        "routes_template_sha256": sha256_file(template),
        "netconvert_command": cmd,
        "demand_calibration": demand.get("calibration", {}),
        "resolved_detectors": resolved,
        "detector_route_coverage": detector_route_coverage,
        "routes": routes,
        "route_ref_counts": route_refs,
    }
    manifest_path = out_dir / "build_manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK: SUMO-Netz gebaut: {net_file} (Zipper-Merges: {zipper_merges})")
    print(f"OK: Detektoren: {detectors_file} ({len(resolved)} BASt-Anker, {sum(len(d['detector_ids']) for d in resolved)} Lane-Loops)")
    for det in resolved:
        print(
            f"    BASt {det['bast_id']} ({det['highway']}) -> edge {det['edge_id']} [{det['edge_ref']}] "
            f"lanes={len(det['lane_ids'])} dist={det['distance_m']}m route_used={det['selected_from_route_edges']} "
            f"routes={','.join(detector_route_coverage.get(det['bast_id'], []))}"
        )
    print(f"OK: Nachfrage: {json.dumps(demand.get('calibration', {}), ensure_ascii=False)}")
    print(f"OK: Demand-Template: {template} + {len(config['scenarios'])} Szenario-Routendateien")
    print(f"OK: Manifest: {manifest_path} (osm_extract_sha256={manifest['osm_extract_sha256'][:12]}…)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
