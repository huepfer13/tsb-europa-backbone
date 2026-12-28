#!/usr/bin/env python3
"""Lädt offene 2019er-Eingangsdaten für das 23-Zonen-PyPSA-Overlay und schreibt input_manifest.json."""
from __future__ import annotations

import argparse
import hashlib
import json
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
INPUTS_DIR = BASE_DIR / "inputs"
MANIFEST_PATH = BASE_DIR / "input_manifest.json"

PRIMARY_SOURCES = {
    "opsd_time_series": {
        "url": "https://data.open-power-system-data.org/time_series/2020-10-06/time_series_60min_singleindex.csv",
        "rel_path": "inputs/time_series_60min_singleindex.csv",
        "license": "CC-BY-4.0",
        "description": "OPSD Hourly Time Series 2020-10-06 (Last, Wind, Solar; 2019 = 8760 h)",
    },
    "generation_capacity": {
        "url": "https://data.open-power-system-data.org/national_generation_capacity/2020-10-01/national_generation_capacity_stacked.csv",
        "rel_path": "inputs/national_generation_capacity_stacked.csv",
        "license": "CC-BY-4.0",
        "description": "OPSD National Generation Capacity 2020-10-01 (installierte Kraftwerksleistung je Land/Technologie)",
    },
    "technology_costs": {
        "url": "https://raw.githubusercontent.com/PyPSA/technology-data/v0.9.2/outputs/costs_2025.csv",
        "rel_path": "inputs/costs_2025.csv",
        "license": "MIT / CC-BY-4.0",
        "description": "PyPSA technology-data v0.9.2 (Grenzkosten, Wirkungsgrade, CO2-Faktoren)",
    },
}

# Reale ERA5-Reanalyse (Open-Meteo Historical Archive, CC-BY-4.0) als dokumentierter
# Gap-Fill für OPSD-Spalten mit Lücken > 3 h bzw. fehlenden Randländern (PL/NL/HU/RS).
GAPFILL_LOCATIONS = {
    "PL": (52.275, 21.028),
    "NL": (52.130, 5.290),
    "HU": (47.375, 19.123),
    "FR": (48.857, 2.352),
    "ES": (40.417, -3.704),
    "GR": (37.960, 23.595),
    "RS": (44.756, 20.388),
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def download_file(url: str, dest: Path, force: bool = False) -> None:
    if dest.exists() and not force:
        print(f"SKIP (vorhanden): {dest.name}")
        return
    dest.parent.mkdir(parents=True, exist_ok=True)
    print(f"DOWNLOAD: {url} -> {dest.name}")
    req = urllib.request.Request(url, headers={"User-Agent": "tsb-europa-backbone/2.1-pypsa"})
    with urllib.request.urlopen(req, timeout=120) as resp, dest.open("wb") as out:
        while True:
            chunk = resp.read(1 << 20)
            if not chunk:
                break
            out.write(chunk)


def verify_manifest(manifest_path: Path) -> None:
    if not manifest_path.exists():
        raise FileNotFoundError(f"Manifest fehlt: {manifest_path}")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for key, entry in manifest["files"].items():
        fpath = (manifest_path.parent / entry["rel_path"]).resolve()
        if not fpath.exists():
            raise FileNotFoundError(f"Datei fehlt ({key}): {fpath}")
        actual = sha256_file(fpath)
        if actual != entry["sha256"]:
            raise ValueError(f"SHA-256-Mismatch ({key}): erwartet {entry['sha256']}, erhalten {actual}")
    print(f"VERIFY OK: {len(manifest['files'])} Dateien konsistent zu {manifest_path.name}")


def gapfill_url(lat: float, lon: float) -> str:
    params = {
        "latitude": lat,
        "longitude": lon,
        "start_date": "2019-01-01",
        "end_date": "2019-12-31",
        "hourly": "shortwave_radiation,wind_speed_100m",
        "timezone": "UTC",
    }
    return "https://archive-api.open-meteo.com/v1/archive?" + urllib.parse.urlencode(params)


def main() -> None:
    parser = argparse.ArgumentParser(description="Fetch & verify PyPSA 23-zone inputs")
    parser.add_argument("--force", action="store_true", help="Dateien neu herunterladen")
    parser.add_argument("--verify-only", action="store_true", help="Nur vorhandenes Manifest prüfen")
    args = parser.parse_args()

    if args.verify_only:
        verify_manifest(MANIFEST_PATH)
        return

    manifest = {
        "schema_version": "1.0.0",
        "model_class": "pypsa_23zone_overlay",
        "weather_year": 2019,
        "generated_at_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "files": {},
    }

    for key, meta in PRIMARY_SOURCES.items():
        dest = (BASE_DIR / meta["rel_path"]).resolve()
        download_file(meta["url"], dest, force=args.force)
        manifest["files"][key] = {
            **meta,
            "bytes": dest.stat().st_size,
            "sha256": sha256_file(dest),
        }

    for cc, (lat, lon) in GAPFILL_LOCATIONS.items():
        url = gapfill_url(lat, lon)
        key = f"openmeteo_era5_{cc.lower()}"
        rel_path = f"inputs/openmeteo_era5_{cc.lower()}.json"
        dest = (BASE_DIR / rel_path).resolve()
        download_file(url, dest, force=args.force)
        manifest["files"][key] = {
            "url": url,
            "rel_path": rel_path,
            "license": "CC-BY-4.0 (Open-Meteo Historical Weather API / ERA5 reanalysis)",
            "description": (
                f"Reale ERA5-Reanalyse 2019 (shortwave_radiation, wind_speed_100m) als "
                f"dokumentierter Gap-Fill für {cc}; ersetzt OPSD-Lücken > 3 h bzw. fehlende Serien."
            ),
            "gap_fill_for": cc,
            "location": {"lat": lat, "lon": lon},
            "bytes": dest.stat().st_size,
            "sha256": sha256_file(dest),
        }

    MANIFEST_PATH.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"OK: {MANIFEST_PATH} geschrieben ({len(manifest['files'])} Quellen)")


if __name__ == "__main__":
    main()
