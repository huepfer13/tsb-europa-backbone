#!/usr/bin/env python3
"""Live-Verkehrsdaten-Collector für den TSB Europa-Backbone.

Zieht offene Baustellen- und Warnmeldungen der deutschen Autobahn-API
(verkehr.autobahn.de, kein API-Key) für die relevanten Transit-Autobahnen,
berechnet je Autobahn einen Kapazitäts-Dämpfungsfaktor (0,70–1,00) und
aggregiert ihn auf die 18 TSB-Transitkorridore in data/live_snapshot.json.

Nur Python-Standardbibliothek. Robuster Fallback: Fällt ein Endpunkt aus,
bleibt der Collector erfolgreich und markiert die betroffenen Werte mit
status="fallback" (Dämpfungsfaktor 1,00).

Aufruf:
    python3 scripts/fetch_live_traffic.py
    python3 scripts/fetch_live_traffic.py --offline   # nur Fallback schreiben
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import math
import sys
import urllib.error
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

API_BASE = "https://verkehr.autobahn.de/o/autobahn"
SOURCE_LABEL = "Autobahn GmbH des Bundes – verkehr.autobahn.de (offene API, ohne Key)"
METHOD = (
    "Dämpfungsfaktor je Autobahn = max(0,70; 1 − min(0,22; 0,018·√Baustellen) − "
    "min(0,08; 0,03·√Warnmeldungen)); Korridor = Minimum der zugeordneten Autobahnen. "
    "Der Faktor skaliert die verfügbare Straßenkapazität (Last% = Basisfaktor / Dämpfung)."
)
USER_AGENT = "TSB-Europa-Backbone-LiveCollector/1.0 (+https://github.com/)"

# Relevante deutsche Transit-Autobahnen (wie im Projektkonzept definiert)
ROADS = ["A1", "A2", "A3", "A4", "A5", "A6", "A7", "A8", "A9", "A17", "A24", "A72", "A81"]

# Zuordnung der Autobahnen zu den 18 Transit-Korridoren (data/highways.json).
# Nicht-deutsche Korridore haben keinen Live-Feed und bleiben bei Faktor 1,00.
CORRIDOR_ROADS: dict[str, list[str]] = {
    "MW1": ["A6"],
    "MW2": ["A17"],
    "MW3": ["A6", "A81"],
    "MW4": ["A3", "A8", "A9"],
    "MW5": ["A2", "A24"],
    "MW6": ["A1", "A7"],
    "MW7": [],
    "MW8": ["A4"],
    "MW9": ["A5"],
    "MW10": [],
    "MW11": [],
    "MW12": [],
    "MW13": [],
    "MW14": [],
    "MW15": [],
    "MW16": [],
    "MW17": ["A9", "A72"],
    "MW18": [],
}

SERVICES = ("roadworks", "warnings")


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def road_root() -> Path:
    return Path(__file__).resolve().parent.parent


def fetch_json(url: str, timeout: float) -> Any:
    req = urllib.request.Request(
        url,
        headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=timeout) as response:
        charset = response.headers.get_content_charset() or "utf-8"
        payload = response.read().decode(charset)
    return json.loads(payload)


def count_items(payload: Any, preferred_key: str) -> int:
    """Zählt Meldungen unabhängig davon, ob die API Liste oder Dict liefert."""
    if isinstance(payload, list):
        return len(payload)
    if isinstance(payload, dict):
        value = payload.get(preferred_key)
        if isinstance(value, list):
            return len(value)
        if isinstance(value, dict):
            return len(value)
        # Manche Antworten bündeln mehrere Kategorien (z. B. roadworks + closures)
        total = 0
        found_list = False
        for key, val in value.items():
            if isinstance(val, list) and key != "roadId":
                total += len(val)
                found_list = True
        if found_list:
            return total
    return 0


def damping_factor(roadworks: int, warnings: int) -> float:
    """Realistischer Kapazitäts-Dämpfungsfaktor zwischen 0,70 und 1,00."""
    work_penalty = min(0.22, 0.018 * math.sqrt(max(0, roadworks)))
    warn_penalty = min(0.08, 0.03 * math.sqrt(max(0, warnings)))
    penalty = min(0.30, work_penalty + warn_penalty)
    return round(max(0.70, 1.0 - penalty), 2)


def fetch_road(road: str, timeout: float, offline: bool = False) -> dict[str, Any]:
    entry: dict[str, Any] = {
        "road": road,
        "status": "fallback",
        "roadworks_count": 0,
        "warnings_count": 0,
        "damping_factor": 1.0,
        "services": {},
        "errors": [],
    }
    if offline:
        entry["errors"].append("offline-Modus: keine Abfrage")
        return entry

    service_success = 0
    for service in SERVICES:
        url = f"{API_BASE}/{road}/services/{service}"
        try:
            payload = fetch_json(url, timeout)
            count = count_items(payload, service)
            entry[f"{service}_count"] = count
            entry["services"][service] = {"status": "ok", "count": count}
            service_success += 1
        except Exception as exc:  # noqa: BLE001 – Collector darf nie hart abbrechen
            message = f"{type(exc).__name__}: {exc}"
            entry["services"][service] = {"status": "error", "count": 0, "error": message[:180]}
            entry["errors"].append(f"{service}: {message[:180]}")

    if service_success == len(SERVICES):
        entry["status"] = "ok"
    elif service_success > 0:
        entry["status"] = "partial"
    else:
        entry["status"] = "fallback"

    entry["damping_factor"] = damping_factor(entry["roadworks_count"], entry["warnings_count"])
    # Fehler nur kompakt weitergeben (max. 2)
    entry["errors"] = entry["errors"][:2]
    return entry


def build_snapshot(
    timeout: float = 8.0,
    offline: bool = False,
    generated_at: str | None = None,
    max_workers: int = 6,
) -> dict[str, Any]:
    generated = generated_at or utc_now_iso()

    with concurrent.futures.ThreadPoolExecutor(max_workers=max_workers) as pool:
        future_map = {pool.submit(fetch_road, road, timeout, offline): road for road in ROADS}
        road_results: dict[str, dict[str, Any]] = {}
        for future in concurrent.futures.as_completed(future_map):
            road = future_map[future]
            try:
                road_results[road] = future.result()
            except Exception as exc:  # noqa: BLE001
                road_results[road] = {
                    "road": road,
                    "status": "fallback",
                    "roadworks_count": 0,
                    "warnings_count": 0,
                    "damping_factor": 1.0,
                    "services": {},
                    "errors": [f"Worker-Fehler: {type(exc).__name__}: {exc}"[:180]],
                }

    roads = {road: road_results[road] for road in ROADS}

    corridors: dict[str, dict[str, Any]] = {}
    for corridor_id, mapped_roads in CORRIDOR_ROADS.items():
        if not mapped_roads:
            corridors[corridor_id] = {
                "status": "not_covered",
                "roads": [],
                "roadworks_count": 0,
                "warnings_count": 0,
                "damping_factor": 1.0,
                "note": "Kein deutscher Live-Feed zugeordnet (Auslandskorridor); Faktor 1,00.",
            }
            continue
        factors = [roads[r]["damping_factor"] for r in mapped_roads]
        statuses = [roads[r]["status"] for r in mapped_roads]
        if all(s == "ok" for s in statuses):
            status = "ok"
        elif any(s in ("ok", "partial") for s in statuses):
            status = "partial"
        else:
            status = "fallback"
        corridors[corridor_id] = {
            "status": status,
            "roads": mapped_roads,
            "roadworks_count": sum(roads[r]["roadworks_count"] for r in mapped_roads),
            "warnings_count": sum(roads[r]["warnings_count"] for r in mapped_roads),
            "damping_factor": round(min(factors) if factors else 1.0, 2),
        }

    roads_ok = sum(1 for r in roads.values() if r["status"] == "ok")
    roads_partial = sum(1 for r in roads.values() if r["status"] == "partial")
    roads_fallback = sum(1 for r in roads.values() if r["status"] == "fallback")
    if roads_ok == len(ROADS):
        overall = "ok"
    elif roads_ok + roads_partial > 0 and not offline:
        overall = "partial"
    else:
        overall = "fallback"

    return {
        "schema_version": "1.0",
        "generated_at": generated,
        "source": SOURCE_LABEL,
        "api_base": API_BASE,
        "attribution": "Autobahn GmbH des Bundes / verkehr.autobahn.de – offene Daten ohne API-Key",
        "status": overall,
        "method": METHOD,
        "roads_requested": ROADS,
        "roads_succeeded": [r for r in ROADS if roads[r]["status"] in ("ok", "partial")],
        "roads_failed": [r for r in ROADS if roads[r]["status"] == "fallback"],
        "summary": {
            "roads_total": len(ROADS),
            "roads_ok": roads_ok,
            "roads_partial": roads_partial,
            "roads_fallback": roads_fallback,
            "roadworks_total": sum(roads[r]["roadworks_count"] for r in ROADS),
            "warnings_total": sum(roads[r]["warnings_count"] for r in ROADS),
            "corridors_with_live_feed": sum(1 for c in corridors.values() if c["roads"]),
        },
        "roads": roads,
        "corridors": corridors,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Live-Verkehrssnapshot für den TSB Europa-Backbone erzeugen")
    parser.add_argument("--timeout", type=float, default=8.0, help="HTTP-Timeout je Anfrage in Sekunden (Standard: 8)")
    parser.add_argument("--output", type=Path, default=road_root() / "data" / "live_snapshot.json")
    parser.add_argument("--offline", action="store_true", help="Keine Netzabfrage; sauberen Fallback-Snapshot schreiben")
    parser.add_argument("--at", default=None, help="Optionaler ISO-Zeitstempel für Tests (Standard: jetzt UTC)")
    args = parser.parse_args(argv)

    snapshot = build_snapshot(timeout=args.timeout, offline=args.offline, generated_at=args.at)
    output: Path = args.output
    output.parent.mkdir(parents=True, exist_ok=True)
    tmp = output.with_suffix(output.suffix + ".tmp")
    tmp.write_text(json.dumps(snapshot, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tmp.replace(output)

    s = snapshot["summary"]
    print(
        f"Live-Snapshot geschrieben: {output} | status={snapshot['status']} | "
        f"Straßen ok={s['roads_ok']}/{s['roads_total']}, partial={s['roads_partial']}, fallback={s['roads_fallback']} | "
        f"Baustellen={s['roadworks_total']}, Warnungen={s['warnings_total']}"
    )
    for road in ROADS:
        r = snapshot["roads"][road]
        print(
            f"  {road:>3}: {r['status']:<8} roadworks={r['roadworks_count']:>3} "
            f"warnings={r['warnings_count']:>2} damping={r['damping_factor']:.2f}"
        )
    return 0


if __name__ == "__main__":
    sys.exit(main())
