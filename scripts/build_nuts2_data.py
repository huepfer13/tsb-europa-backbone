#!/usr/bin/env python3
"""Erzeugt data/nuts2_prosperity.geojson für das Wohlstands- & Pull-Modell.

Primärquelle (offen, kein Key):
  1. Eurostat GISCO NUTS-2 (1:20 Mio., 2021, EPSG:4326):
     https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_20M_2021_4326_LEVL_2.geojson
  2. Eurostat tgs00006 – BIP je Einwohner in KKS in % des EU-27-Durchschnitts:
     https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/tgs00006?format=JSON&lang=EN

Das Skript filtert auf Kontinentaleuropa (Bounding-Box + relevante Länder),
verknüpft je Region den aktuellsten verfügbaren BIP/KKS-Wert, rundet die
Koordinaten auf 3 Nachkommastellen und schreibt eine kompakte GeoJSON-Datei
(< 1,5 MB). Falls das Netz nicht erreichbar ist, wird ein sauberer Fallback
aus ~60 europäischen Wirtschaftsräumen mit realistischen BIP/KKS-Werten
erzeugt (weißer bzw. grauer Modus; siehe --force-fallback).

Exakter GISCO-Refresh-Befehl (falls sich die NUTS-Abgrenzung ändert):
  curl -L -o NUTS_RG_20M_2021_4326_LEVL_2.geojson \
    https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/NUTS_RG_20M_2021_4326_LEVL_2.geojson
  python3 scripts/build_nuts2_data.py

Aufruf:
  python3 scripts/build_nuts2_data.py
  python3 scripts/build_nuts2_data.py --force-fallback
"""

from __future__ import annotations

import argparse
import json
import math
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

GISCO_URL = (
    "https://gisco-services.ec.europa.eu/distribution/v2/nuts/geojson/"
    "NUTS_RG_20M_2021_4326_LEVL_2.geojson"
)
EUROSTAT_URL = (
    "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
    "tgs00006?format=JSON&lang=EN"
)
USER_AGENT = "TSB-Europa-Backbone-NUTSBuilder/1.0"

ALLOWED_COUNTRIES = {
    # EU-27
    "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU",
    "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
    # weitere europäische Nachbarn im Kettenhemd-/Governance-Kontext
    "UK", "CH", "NO", "RS", "AL", "ME", "MK", "BA", "XK",
}
BBOX = {"min_lon": -13.0, "max_lon": 35.2, "min_lat": 34.0, "max_lat": 62.5}

COUNTRY_NAMES = {
    "AT": "Österreich", "BE": "Belgien", "BG": "Bulgarien", "HR": "Kroatien", "CY": "Zypern",
    "CZ": "Tschechien", "DK": "Dänemark", "EE": "Estland", "FI": "Finnland", "FR": "Frankreich",
    "DE": "Deutschland", "GR": "Griechenland", "HU": "Ungarn", "IE": "Irland", "IT": "Italien",
    "LV": "Lettland", "LT": "Litauen", "LU": "Luxemburg", "MT": "Malta", "NL": "Niederlande",
    "PL": "Polen", "PT": "Portugal", "RO": "Rumänien", "SK": "Slowakei", "SI": "Slowenien",
    "ES": "Spanien", "SE": "Schweden", "UK": "Vereinigtes Königreich", "CH": "Schweiz",
    "NO": "Norwegen", "RS": "Serbien", "AL": "Albanien", "ME": "Montenegro",
    "MK": "Nordmazedonien", "BA": "Bosnien und Herzegowina", "XK": "Kosovo",
}

# Fallback: ~60 europäische Wirtschaftsräume (NUTS-2-nah) mit plausiblen BIP/KKS-Werten
# (% des EU-27-Durchschnitts, ca. 2024). Jede Region wird als Hexagon um (lat, lon) erzeugt.
FALLBACK_REGIONS: list[tuple[str, str, str, float, float, float, float, float]] = [
    ("DE21", "Oberbayern", "DE", 48.2, 11.6, 128, 150, 120),
    ("DE22", "Niederbayern", "DE", 48.6, 12.6, 100, 110, 110),
    ("DE25", "Mittelfranken", "DE", 49.35, 10.9, 107, 100, 100),
    ("DE26", "Unterfranken", "DE", 49.9, 9.9, 98, 110, 100),
    ("DE11", "Stuttgart", "DE", 48.8, 9.3, 126, 110, 100),
    ("DE12", "Karlsruhe", "DE", 49.0, 8.5, 118, 90, 120),
    ("DE13", "Freiburg", "DE", 47.9, 8.1, 105, 110, 130),
    ("DE30", "Berlin", "DE", 52.52, 13.4, 103, 60, 60),
    ("DE40", "Brandenburg", "DE", 52.2, 13.9, 86, 150, 130),
    ("DE50", "Bremen", "DE", 53.1, 8.8, 118, 50, 50),
    ("DE60", "Hamburg", "DE", 53.55, 10.0, 146, 55, 60),
    ("DE71", "Darmstadt", "DE", 50.0, 8.7, 121, 90, 90),
    ("DE72", "Gießen", "DE", 50.6, 9.0, 92, 90, 90),
    ("DE80", "Mecklenburg-Vorpommern", "DE", 53.8, 12.6, 82, 160, 130),
    ("DE91", "Braunschweig", "DE", 52.3, 10.5, 109, 90, 90),
    ("DE92", "Hannover", "DE", 52.5, 9.6, 105, 90, 80),
    ("DEA1", "Düsseldorf", "DE", 51.4, 6.8, 112, 70, 70),
    ("DEA2", "Köln", "DE", 50.9, 7.1, 108, 80, 80),
    ("DEB1", "Koblenz", "DE", 50.3, 7.5, 92, 90, 100),
    ("DEC0", "Saarland", "DE", 49.4, 6.9, 91, 60, 60),
    ("DED2", "Dresden", "DE", 51.05, 13.74, 86, 90, 80),
    ("DED4", "Chemnitz", "DE", 50.8, 12.9, 80, 80, 80),
    ("DEE0", "Sachsen-Anhalt", "DE", 51.9, 11.7, 82, 110, 110),
    ("DEG0", "Thüringen", "DE", 50.9, 11.0, 84, 100, 110),
    ("NL33", "Zuid-Holland", "NL", 52.0, 4.6, 139, 80, 80),
    ("NL32", "Noord-Holland", "NL", 52.5, 4.9, 143, 70, 80),
    ("NL41", "Noord-Brabant", "NL", 51.6, 5.2, 129, 80, 70),
    ("BE21", "Antwerpen", "BE", 51.2, 4.6, 122, 70, 70),
    ("BE10", "Brüssel", "BE", 50.85, 4.35, 192, 45, 45),
    ("FR10", "Île-de-France", "FR", 48.85, 2.35, 168, 110, 100),
    ("FRK2", "Auvergne-Rhône-Alpes", "FR", 45.6, 4.8, 103, 160, 170),
    ("FRL0", "Provence-Alpes-Côte d’Azur", "FR", 43.8, 5.9, 98, 140, 140),
    ("FRI1", "Aquitaine", "FR", 44.8, -0.6, 93, 150, 150),
    ("FRB0", "Centre-Val de Loire", "FR", 47.6, 1.6, 89, 130, 130),
    ("FRF3", "Lorraine", "FR", 48.7, 6.2, 82, 130, 110),
    ("ES51", "Katalonien", "ES", 41.7, 1.6, 108, 110, 110),
    ("ES30", "Madrid", "ES", 40.4, -3.7, 138, 80, 80),
    ("ES52", "Valencia", "ES", 39.5, -0.6, 98, 110, 130),
    ("ES61", "Andalusien", "ES", 37.4, -4.7, 78, 180, 160),
    ("ES11", "Galicien", "ES", 42.8, -8.0, 78, 100, 110),
    ("ES21", "Baskenland", "ES", 43.0, -2.6, 132, 80, 70),
    ("ITC4", "Lombardei", "IT", 45.6, 9.5, 131, 100, 100),
    ("ITH3", "Venetien", "IT", 45.6, 11.6, 115, 100, 90),
    ("ITF3", "Kampanien", "IT", 40.9, 14.6, 74, 110, 110),
    ("ITC1", "Piemont", "IT", 45.1, 7.9, 105, 100, 100),
    ("ITI4", "Latium", "IT", 41.9, 12.7, 105, 100, 110),
    ("PL91", "Warschau", "PL", 52.25, 21.0, 135, 80, 80),
    ("PL12", "Masowien", "PL", 52.2, 20.9, 85, 150, 150),
    ("PL21", "Kleinpolen", "PL", 50.1, 20.2, 82, 100, 100),
    ("PL22", "Schlesien", "PL", 50.3, 19.0, 84, 100, 90),
    ("PL41", "Großpolen", "PL", 52.4, 16.9, 82, 120, 120),
    ("PL63", "Pommern", "PL", 54.4, 18.6, 78, 100, 90),
    ("PL51", "Niederschlesien", "PL", 51.1, 16.8, 82, 110, 100),
    ("CZ01", "Prag", "CZ", 50.08, 14.45, 178, 55, 55),
    ("CZ03", "Südwestböhmen", "CZ", 49.6, 13.5, 86, 100, 100),
    ("CZ07", "Mittelböhmen", "CZ", 50.0, 14.6, 92, 100, 90),
    ("CZ06", "Südostböhmen", "CZ", 49.2, 15.8, 82, 100, 90),
    ("CZ08", "Mähren-Schlesien", "CZ", 49.8, 18.2, 82, 100, 80),
    ("SK01", "Bratislava", "SK", 48.15, 17.15, 151, 60, 60),
    ("SK03", "Westslowakei", "SK", 48.4, 18.2, 78, 100, 100),
    ("AT13", "Wien", "AT", 48.2, 16.37, 143, 50, 50),
    ("AT31", "Oberösterreich", "AT", 48.2, 14.0, 118, 90, 80),
    ("AT22", "Steiermark", "AT", 47.3, 15.2, 102, 100, 100),
    ("AT11", "Burgenland", "AT", 47.5, 16.4, 82, 90, 60),
    ("HU11", "Budapest", "HU", 47.5, 19.05, 152, 50, 50),
    ("HU21", "Mitteltransdanubien", "HU", 47.3, 18.2, 84, 90, 90),
    ("HU33", "Südliche Tiefebene", "HU", 46.5, 20.0, 68, 110, 100),
    ("SI04", "Westslowenien", "SI", 46.05, 14.5, 108, 70, 60),
    ("HR04", "Kontinental-Kroatien", "HR", 45.6, 16.5, 74, 150, 150),
    ("RO32", "Bukarest-Ilfov", "RO", 44.45, 26.1, 139, 65, 65),
    ("RO12", "Zentrum Rumänien", "RO", 46.5, 24.2, 72, 140, 130),
    ("RO42", "Westrumänien", "RO", 45.8, 21.8, 76, 120, 110),
    ("BG41", "Südwestbulgarien", "BG", 42.7, 23.3, 92, 100, 100),
    ("BG32", "Nordostbulgarien", "BG", 43.4, 27.2, 62, 120, 120),
    ("EL30", "Attika", "EL", 38.0, 23.8, 84, 70, 70),
    ("EL52", "Zentralmakedonien", "EL", 40.6, 22.9, 68, 110, 110),
    ("EL61", "Thessalien", "EL", 39.5, 22.2, 66, 100, 100),
    ("DK01", "Hovedstaden", "DK", 55.8, 12.3, 145, 80, 70),
    ("SE11", "Stockholm", "SE", 59.3, 18.1, 152, 90, 90),
    ("SE23", "West-Schweden", "SE", 57.7, 12.5, 112, 100, 110),
    ("IE06", "Ost- und Midland-Irland", "IE", 53.3, -7.2, 152, 120, 120),
    ("UKI3", "Inner London", "UK", 51.5, -0.1, 190, 40, 40),
    ("UKD3", "Greater Manchester", "UK", 53.48, -2.3, 92, 70, 70),
    ("CH04", "Zürich", "CH", 47.4, 8.6, 172, 80, 70),
    ("CH03", "Nordwestschweiz", "CH", 47.5, 7.6, 150, 70, 70),
    ("RS11", "Belgrad", "RS", 44.8, 20.5, 78, 80, 80),
]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def road_root() -> Path:
    return Path(__file__).resolve().parent.parent


def fetch_json(url: str, timeout: float) -> Any:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as response:
        return json.loads(response.read().decode("utf-8"))


def parse_gdp(payload: dict[str, Any]) -> tuple[dict[str, tuple[float, int]], int]:
    """Liefert {NUTS_ID: (BIP/KKS in % EU27, Jahr)} – je Region der jüngste Wert."""
    dims = payload.get("dimension", {})
    geo_index = dims.get("geo", {}).get("category", {}).get("index", {})
    time_index = dims.get("time", {}).get("category", {}).get("index", {})
    values = payload.get("value", {})
    n_time = len(time_index)
    year_by_pos = {pos: int(year) for year, pos in time_index.items() if str(year).isdigit()}
    latest: dict[str, tuple[float, int]] = {}
    for geo, geo_pos in geo_index.items():
        for year_pos in sorted(year_by_pos, reverse=True):
            key = str(geo_pos * n_time + year_pos)
            if key in values and values[key] is not None:
                try:
                    latest[geo] = (float(values[key]), year_by_pos[year_pos])
                except (TypeError, ValueError):
                    continue
                break
    return latest, max(year_by_pos.values()) if year_by_pos else 0


def geometry_polygons(geometry: dict[str, Any]) -> list[list[list[list[float]]]]:
    """Normalisiert Polygon/MultiPolygon zu einer Liste von Polygonen (Ringe)."""
    gtype = geometry.get("type")
    coords = geometry.get("coordinates") or []
    if gtype == "Polygon":
        return [coords]
    if gtype == "MultiPolygon":
        return coords
    return []


def ring_area_abs(ring: list[list[float]]) -> float:
    area = 0.0
    for i in range(len(ring) - 1):
        x1, y1 = ring[i][0], ring[i][1]
        x2, y2 = ring[i + 1][0], ring[i + 1][1]
        area += x1 * y2 - x2 * y1
    return abs(area) / 2.0


def ring_centroid(ring: list[list[float]]) -> tuple[float, float]:
    """Flächenschwerpunkt (Lon, Lat) eines geschlossenen Rings."""
    area2 = 0.0
    cx = 0.0
    cy = 0.0
    for i in range(len(ring) - 1):
        x1, y1 = ring[i][0], ring[i][1]
        x2, y2 = ring[i + 1][0], ring[i + 1][1]
        cross = x1 * y2 - x2 * y1
        area2 += cross
        cx += (x1 + x2) * cross
        cy += (y1 + y2) * cross
    if abs(area2) < 1e-12:
        xs = [p[0] for p in ring[:-1]] or [p[0] for p in ring]
        ys = [p[1] for p in ring[:-1]] or [p[1] for p in ring]
        return sum(xs) / len(xs), sum(ys) / len(ys)
    return cx / (3 * area2), cy / (3 * area2)


def main_centroid(polygons: list[list[list[list[float]]]]) -> tuple[float, float]:
    best_ring = None
    best_area = -1.0
    for poly in polygons:
        if not poly:
            continue
        outer = poly[0]
        area = ring_area_abs(outer)
        if area > best_area:
            best_area = area
            best_ring = outer
    if not best_ring:
        return 50.0, 10.0
    lon, lat = ring_centroid(best_ring)
    # grobe Plausibilitätsprüfung; bei Ausreißern Bounding-Box-Mittelpunkt
    xs = [p[0] for p in best_ring]
    ys = [p[1] for p in best_ring]
    if not (min(xs) <= lon <= max(xs) and min(ys) <= lat <= max(ys)):
        lon = (min(xs) + max(xs)) / 2.0
        lat = (min(ys) + max(ys)) / 2.0
    return round(lat, 4), round(lon, 4)


def clean_ring(ring: list[list[float]]) -> list[list[float]]:
    """Rundet auf 3 Nachkommastellen (~110 m) und entfernt aufeinanderfolgende Duplikate."""
    out: list[list[float]] = []
    for p in ring:
        if not isinstance(p, (list, tuple)) or len(p) < 2:
            continue
        pt = [round(float(p[0]), 3), round(float(p[1]), 3)]
        if not out or out[-1] != pt:
            out.append(pt)
    if len(out) >= 3 and out[0] != out[-1]:
        out.append(out[0])
    return out


def clean_geometry(geometry: dict[str, Any]) -> tuple[dict[str, Any], tuple[float, float]]:
    polygons = geometry_polygons(geometry)
    centroid = main_centroid(polygons)
    cleaned: list[list[list[list[float]]]] = []
    for poly in polygons:
        rings = []
        for ring in poly:
            cr = clean_ring(ring)
            if len(cr) >= 4:
                rings.append(cr)
        if rings:
            cleaned.append(rings)
    if len(cleaned) == 1:
        return {"type": "Polygon", "coordinates": cleaned[0]}, centroid
    return {"type": "MultiPolygon", "coordinates": cleaned}, centroid


def build_from_sources(timeout: float) -> dict[str, Any]:
    gisco = fetch_json(GISCO_URL, timeout)
    eurostat = fetch_json(EUROSTAT_URL, timeout)
    gdp_map, latest_year = parse_gdp(eurostat)

    features_out: list[dict[str, Any]] = []
    skipped_country = 0
    skipped_bbox = 0
    for feature in gisco.get("features", []):
        props = feature.get("properties") or {}
        if props.get("LEVL_CODE") != 2:
            continue
        nuts_id = props.get("NUTS_ID")
        country = props.get("CNTR_CODE")
        if country not in ALLOWED_COUNTRIES or not nuts_id:
            skipped_country += 1
            continue
        geometry = feature.get("geometry") or {}
        polygons = geometry_polygons(geometry)
        if not polygons:
            continue
        centroid = main_centroid(polygons)
        lat, lon = centroid
        # Bounding-Box-Filter blendet Überseegebiete und nicht-europäische Außenregionen aus.
        if not (BBOX["min_lat"] <= lat <= BBOX["max_lat"] and BBOX["min_lon"] <= lon <= BBOX["max_lon"]):
            skipped_bbox += 1
            continue
        clean_geom, centroid = clean_geometry(geometry)
        gdp = gdp_map.get(nuts_id)
        name = props.get("NAME_LATN") or props.get("NUTS_NAME") or nuts_id
        features_out.append(
            {
                "type": "Feature",
                "properties": {
                    "nuts_id": nuts_id,
                    "name": name,
                    "country_code": country,
                    "country": COUNTRY_NAMES.get(country, country),
                    "gdp_pps": round(gdp[0], 1) if gdp else None,
                    "gdp_year": gdp[1] if gdp else None,
                    "centroid": [centroid[0], centroid[1]],
                    "nuts_level": 2,
                },
                "geometry": clean_geom,
            }
        )

    features_out.sort(key=lambda f: f["properties"]["nuts_id"])
    return {
        "type": "FeatureCollection",
        "name": "nuts2_prosperity",
        "title": "Europäische NUTS-2-Regionen mit BIP/KKS (% EU-27) für das TSB-Wohlstandsmodell",
        "source": "Eurostat GISCO NUTS-2 2021 (1:20 Mio.) + Eurostat tgs00006",
        "gisco_url": GISCO_URL,
        "eurostat_url": EUROSTAT_URL,
        "gdp_indicator": "BIP je Einwohner in KKS (PPS) in % des EU-27-Durchschnitts (tgs00006)",
        "gdp_latest_year": latest_year,
        "generated_at": utc_now_iso(),
        "fallback": False,
        "feature_count": len(features_out),
        "notes": (
            f"{len(features_out)} NUTS-2-Regionen in Kontinentaleuropa; "
            f"{skipped_country} nicht relevante Länder und {skipped_bbox} Übersee-/Außenregionen gefiltert. "
            "Nicht-EU-Regionen (UK, CH, NO, Westbalkan) haben ggf. keinen tgs00006-Wert (gdp_pps = null)."
        ),
        "features": features_out,
    }


def fallback_geometry(lat: float, lon: float, width_km: float, height_km: float) -> dict[str, Any]:
    """Sechseck um (lat, lon) mit kompakter, geografisch plausibler Ausdehnung."""
    dlat = height_km / 2.0 / 110.574
    dlon = width_km / 2.0 / (111.32 * max(0.2, math.cos(math.radians(lat))))
    # Sechseck in lokalen Koordinaten (u, v) in [-1, 1]
    pts = [(0.0, -1.0), (0.86, -0.5), (0.86, 0.5), (0.0, 1.0), (-0.86, 0.5), (-0.86, -0.5), (0.0, -1.0)]
    ring = [[round(lon + u * dlon, 3), round(lat + v * dlat, 3)] for u, v in pts]
    return {"type": "Polygon", "coordinates": [ring]}


def build_fallback() -> dict[str, Any]:
    features_out = []
    for nuts_id, name, country, lat, lon, gdp, width, height in FALLBACK_REGIONS:
        features_out.append(
            {
                "type": "Feature",
                "properties": {
                    "nuts_id": nuts_id,
                    "name": name,
                    "country_code": country,
                    "country": COUNTRY_NAMES.get(country, country),
                    "gdp_pps": float(gdp),
                    "gdp_year": 2024,
                    "centroid": [lat, lon],
                    "nuts_level": 2,
                    "fallback": True,
                },
                "geometry": fallback_geometry(lat, lon, width, height),
            }
        )
    return {
        "type": "FeatureCollection",
        "name": "nuts2_prosperity",
        "title": "Europäische NUTS-2-Regionen (Fallback-Grid, ~60 Wirtschaftsräume)",
        "source": "Fallback-Grid (kein GISCO-Download möglich); Werte plausibel geschätzt",
        "gisco_url": GISCO_URL,
        "eurostat_url": EUROSTAT_URL,
        "gdp_indicator": "BIP je Einwohner in KKS in % des EU-27-Durchschnitts (Fallback-Schätzung)",
        "gdp_latest_year": 2024,
        "generated_at": utc_now_iso(),
        "fallback": True,
        "feature_count": len(features_out),
        "refresh_command": (
            "python3 scripts/build_nuts2_data.py  # lädt GISCO NUTS-2 2021 1:20M + Eurostat tgs00006"
        ),
        "notes": "Fallback mit ~60 europäischen Wirtschaftsräumen; für die Karte völlig ausreichend, aber keine amtliche Geometrie.",
        "features": features_out,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="NUTS-2-Wohlstandsdaten für den TSB Europa-Backbone erzeugen")
    parser.add_argument("--timeout", type=float, default=25.0)
    parser.add_argument("--force-fallback", action="store_true", help="Kein Download; Fallback-Grid mit ~60 Regionen erzeugen")
    parser.add_argument("--output", type=Path, default=road_root() / "data" / "nuts2_prosperity.geojson")
    args = parser.parse_args(argv)

    used_fallback = False
    errors: list[str] = []
    data: dict[str, Any] | None = None
    if not args.force_fallback:
        for attempt in range(1, 3):
            try:
                data = build_from_sources(args.timeout)
                break
            except Exception as exc:  # noqa: BLE001
                errors.append(f"Versuch {attempt}: {type(exc).__name__}: {exc}")
                if attempt < 2:
                    time.sleep(2.0)
    if data is None or not data.get("features"):
        used_fallback = True
        data = build_fallback()
        data["download_errors"] = errors[-2:]

    output: Path = args.output
    output.parent.mkdir(parents=True, exist_ok=True)
    tmp = output.with_suffix(output.suffix + ".tmp")
    # Kompaktes JSON (keine unnötigen Leerzeichen) hält die Datei unter 1,5 MB.
    tmp.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    tmp.replace(output)
    size_kb = output.stat().st_size / 1024.0
    gdp_count = sum(1 for f in data["features"] if f["properties"].get("gdp_pps") is not None)
    print(
        f"NUTS-2-Datei geschrieben: {output} | {data['feature_count']} Regionen | "
        f"BIP/KKS vorhanden: {gdp_count} | Modus: {'FALLBACK' if used_fallback else 'GISCO/Eurostat'} | "
        f"Größe: {size_kb:.1f} KB ({output.stat().st_size} Bytes)"
    )
    if used_fallback and errors:
        print("Download-Fehler (Fallback aktiv):", errors[-1])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
