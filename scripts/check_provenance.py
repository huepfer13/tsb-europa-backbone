#!/usr/bin/env python3
"""Leichtgewichtiger Provenance-/Annahmen- und Reproduzierbarkeits-Check.

Prüft:
 1. Alle `src_*`-Verweise in Daten, Doku, i18n und HTML existieren in data/sources.json.
 2. Keine verwaisten Quellen; alle URLs sind https.
 3. Alle `source_ids`-Felder in data/*.json referenzieren gültige Quellen.
 4. Modellannahmen sind in den zentralen Modelldateien explizit gekennzeichnet.
 5. Baulos-0-Pilotparameter bleiben strikt `pilot_only` getrennt vom Regelnetz
    (10 Ausbaustufen, 41 Terminals, 11 Pilottrassen, Regel-CAPEX 22,5 Mio. €/km).
 6. M1-Uncertainty-Summary ist deterministisch geprüft und enthält keine veralteten
    M2-offen-Marker.
 7. Geometrie-/Koordinaten-Struktur von Baulos 0 ist valide und endlich.
"""
from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors: list[str] = []
warnings: list[str] = []


def load_json(rel: str):
    try:
        return json.loads((ROOT / rel).read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        errors.append(f"{rel}: ungültiges JSON: {exc}")
        return None


def walk_source_ids(obj, path="$"):
    if isinstance(obj, dict):
        for key, val in obj.items():
            if key in ("source_ids", "source_id"):
                vals = val if isinstance(val, list) else [val]
                for item in vals:
                    if not isinstance(item, str) or not re.fullmatch(r"src_(?:\d{2}[a-z]?|[a-z][a-z0-9_]+)", item):
                        errors.append(f"{path}.{key}: ungültige Quellen-ID {item!r}")
            walk_source_ids(val, f"{path}.{key}")
    elif isinstance(obj, list):
        for idx, val in enumerate(obj):
            walk_source_ids(val, f"{path}[{idx}]")


def valid_coord(c) -> bool:
    return (
        isinstance(c, list) and len(c) >= 2
        and isinstance(c[0], (int, float)) and isinstance(c[1], (int, float))
        and math.isfinite(c[0]) and math.isfinite(c[1])
        and -90 <= c[0] <= 90 and -180 <= c[1] <= 180
    )


def main() -> int:
    sources_doc = load_json("data/sources.json") or {}
    source_ids = {s["id"] for s in sources_doc.get("sources", []) if isinstance(s, dict) and s.get("id")}
    if not source_ids:
        errors.append("data/sources.json: keine Quellen-IDs gefunden")
        return finish()

    # 1/2. Quellenreferenzen & URLs
    for src in sources_doc.get("sources", []):
        if not str(src.get("url", "")).startswith("https://"):
            errors.append(f"sources.json: {src.get('id')} hat keine https-URL")
    used: set[str] = set()
    scan_globs = [
        "README.md", "REPRODUCIBILITY.md", "CHANGELOG.md", "EXECUTIVE_BRIEF_Baulos0.md", "BUERGER_FAQ_Baulos0.md", "index.html", "paper.html", "map.html",
        "data/*.json", "docs/*.md", "docs/*/*.md", "i18n/*/*.json",
        "js/*.js", "js/*.mjs",
    ]
    scan_paths: list[Path] = []
    for pattern in scan_globs:
        scan_paths.extend(p for p in ROOT.glob(pattern) if p.is_file())
    for path in sorted(set(scan_paths)):
        if path.name == "sources.json":
            continue
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except Exception as exc:  # noqa: BLE001
            warnings.append(f"{path.relative_to(ROOT)}: nicht lesbar: {exc}")
            continue
        used |= set(re.findall(r"src_(?:\d{2}[a-z]?|[a-z][a-z0-9_]+)", text))

    broken = sorted(used - source_ids)
    if broken:
        errors.append(f"Verwaiste src_*-Verweise (nicht in sources.json): {broken}")
    unused = sorted(source_ids - used)
    if unused:
        warnings.append(f"Nicht referenzierte Quellen in sources.json: {unused}")

    # 3. source_ids-Felder in data/*.json
    data_objs = {}
    for path in sorted((ROOT / "data").glob("*.json")):
        if path.name == "sources.json":
            continue
        rel = str(path.relative_to(ROOT))
        obj = load_json(rel)
        data_objs[path.name] = obj
        walk_source_ids(obj, rel)
    for obj in data_objs.values():
        if isinstance(obj, dict):
            src_ref = obj.get("source_ids")
            if isinstance(src_ref, list):
                missing = sorted(set(src_ref) - source_ids)
                if missing:
                    errors.append(f"source_ids verweisen auf unbekannte Quellen: {missing}")

    # 4. Annahmen-Marker in zentralen Modelldateien
    checks = [
        ("data/power_grid.json", lambda d: "[Modellannahme]" in str(d.get("note", ""))),
        ("data/cost_model.json", lambda d: "Modellannahme" in str(d.get("disclaimer", ""))),
        ("data/cooperative_model.json", lambda d: "Modellannahme" in str(d.get("status", "")) and "Rechtsberatung" in str(d.get("disclaimer", ""))),
        ("data/tsb_network.json", lambda d: "[Modellannahme]" in str((d.get("baulos0") or {}).get("status", ""))),
        ("data/route_variants.json", lambda d: "[Modellannahme]" in str((d.get("baulos0_route") or {}).get("status", ""))),
        ("data/cost_model.json", lambda d: "[Modellannahme]" in str((d.get("baulos0_logistics") or {}).get("status", ""))),
    ]
    for rel, predicate in checks:
        obj = data_objs.get(Path(rel).name)
        if not isinstance(obj, dict):
            errors.append(f"{rel}: Modellobjekt fehlt")
            continue
        if not predicate(obj):
            errors.append(f"{rel}: erforderlicher [Modellannahme]/Rechtsberatungs-Hinweis fehlt")

    # 5. Baulos-0-Pilot only vs. Regelnetz
    cost = data_objs.get("cost_model.json") or {}
    net = data_objs.get("tsb_network.json") or {}
    coop = data_objs.get("cooperative_model.json") or {}
    routes = data_objs.get("route_variants.json") or {}
    terminals = data_objs.get("terminals.json") or []
    b0_cost = cost.get("baulos0_logistics") or {}
    b0_net = net.get("baulos0") or {}
    if b0_cost.get("pilot_only") is not True:
        errors.append("cost_model.baulos0_logistics.pilot_only muss true sein")
    if b0_cost.get("regular_network_capex_untouched") is not True:
        errors.append("cost_model.baulos0_logistics.regular_network_capex_untouched muss true sein")
    if b0_net.get("cost_separation", {}).get("pilot_only") is not True:
        errors.append("tsb_network.baulos0.cost_separation.pilot_only muss true sein")
    if b0_net.get("cost_separation", {}).get("regular_network_capex_untouched") is not True:
        errors.append("tsb_network.baulos0.cost_separation.regular_network_capex_untouched muss true sein")
    reg_capex = ((cost.get("calculator") or {}).get("sliders") or {}).get("capex_mio_per_km", {}).get("default")
    if reg_capex != 22.5:
        errors.append(f"Regel-CAPEX calculator.sliders.capex_mio_per_km.default = {reg_capex}, erwartet 22.5")
    if "baulos0_logistics" in (cost.get("reference_parameters") or {}):
        errors.append("baulos0_logistics darf nicht in reference_parameters (Regelnetz) stehen")
    if "baulos0" in json.dumps(cost.get("computed_results") or {}, ensure_ascii=False):
        errors.append("baulos0-Pilotparameter dürfen nicht in cost_model.computed_results einfließen")
    if len(net.get("stages") or []) != 10:
        errors.append(f"tsb_network.stages = {len(net.get('stages') or [])}, erwartet 10 (unverändert)")
    if len(net.get("pilots") or []) != 11:
        errors.append(f"tsb_network.pilots = {len(net.get('pilots') or [])}, erwartet 11 (unverändert)")
    if not isinstance(terminals, list) or len(terminals) != 41:
        errors.append(f"terminals.json = {len(terminals) if isinstance(terminals, list) else type(terminals).__name__}, erwartet 41 (unverändert)")
    if not isinstance(b0_net.get("stages"), list) and not b0_net.get("main_axis"):
        errors.append("tsb_network.baulos0 fehlt")
    if (routes.get("baulos0_route") or {}).get("mode") != "tsb_pilot":
        errors.append("route_variants.baulos0_route.mode muss tsb_pilot sein")
    if (coop.get("baulos0_reference") or {}).get("topology_ref") != "data/tsb_network.json#baulos0":
        errors.append("cooperative_model.baulos0_reference.topology_ref fehlt/abweichend")

    # 6. M1 uncertainty summary
    unc = load_json("data/uncertainty_summary.json") or {}
    det = unc.get("deterministic_check") or {}
    if det.get("passed") is not True:
        errors.append("data/uncertainty_summary.json: deterministic_check.passed ist nicht true")
    if unc.get("n_samples") != 10000 or unc.get("seed") != 20261225:
        errors.append("data/uncertainty_summary.json: Seed/N-Samples weichen vom Reproduktionsvertrag ab")
    limits_text = " ".join(str(x) for x in (unc.get("interpretation_limits") or []))
    if "folgen in M2" in limits_text:
        errors.append("data/uncertainty_summary.json: veralteter Hinweis 'folgen in M2' vorhanden")

    # 7. Baulos-0-Geometrie
    valid_lines = 0
    line_specs = [
        (b0_net.get("main_axis") or {}).get("coords"),
        (b0_net.get("offline_loop") or {}).get("coords"),
        (b0_net.get("expansion_0b") or {}).get("coords"),
    ]
    for coords in line_specs:
        if not isinstance(coords, list) or len(coords) < 2 or not all(valid_coord(c) for c in coords):
            errors.append("tsb_network.baulos0: ungültige Linienkoordinaten")
        else:
            valid_lines += 1
    loop_coords = (b0_net.get("offline_loop") or {}).get("coords")
    if isinstance(loop_coords, list) and loop_coords and loop_coords[0] != loop_coords[-1]:
        errors.append("tsb_network.baulos0.offline_loop: Schleife ist nicht geschlossen")
    for anchor in (b0_net.get("anchors") or []):
        if not valid_coord(anchor.get("coords")):
            errors.append(f"tsb_network.baulos0.anchors[{anchor.get('id')}]: ungültige Koordinaten")
    for path in (b0_net.get("bulk_supply_from_ports", {}).get("ports") or []):
        if not isinstance(path.get("materials"), list) or not path.get("materials"):
            errors.append(f"baulos0.bulk_supply_from_ports: Materialliste fehlt für {path.get('anchor_id')}")
    sites = (b0_net.get("precast_delivery_from_plant") or {}).get("construction_sites") or []
    if not any(s.get("target") == "P2_PRG" for s in sites):
        errors.append("baulos0.precast_delivery_from_plant: P2_PRG (Strecke nach Prag) fehlt")
    if valid_lines != 3:
        errors.append(f"baulos0: {valid_lines}/3 Liniengeometrien valide")

    print("=== Provenance-/Annahmen-Check ===")
    print(f"Quellen: {len(source_ids)} | referenziert: {len(used)} | verwaist: {len(broken)} | ungenutzt: {len(unused)}")
    print(f"Baulos-0-Geometrien valide: {valid_lines}/3 | pilot_only getrennt: {b0_cost.get('pilot_only') is True} | Regel-CAPEX: {reg_capex}")
    print(f"M1-Uncertainty: seed={unc.get('seed')} n={unc.get('n_samples')} deterministic_check={det.get('passed')}")
    if warnings:
        print("Hinweise:")
        for warning in warnings:
            print(f"  - {warning}")
    if errors:
        print(f"FEHLER ({len(errors)}):")
        for err in errors:
            print(f"  - {err}")
        return 1
    print("OK: 0 Fehler – Quellen, Annahmen, Pilot-Trennung, Geometrie und M1-Reproduzierbarkeit valide.")
    return 0


def finish() -> int:
    print("=== Provenance-/Annahmen-Check ===")
    for err in errors:
        print(f"  - {err}")
    return 1


if __name__ == "__main__":
    sys.exit(main())
