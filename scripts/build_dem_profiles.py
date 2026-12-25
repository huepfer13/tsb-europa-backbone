#!/usr/bin/env python3
"""Erzeugt reproduzierbare DEM-Profile fuer P1-B/P2-B/P3-B entlang der Polylinien.

Quelle: OpenTopoData EU-DEM 25 m (api.opentopodata.org/v1/eudem25m).
Die Antworten werden als versionierte JSON-Profile unter data/dem_profiles/
abgelegt (Provenance + Stuetzpunkte), damit der Import deterministisch und
ohne erneuten Netzabruf reproduzierbar ist.
"""
import json, math, time, urllib.request, urllib.parse, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RV = ROOT / 'data/route_variants.json'
OUT = ROOT / 'data' / 'dem_profiles'
TARGETS = ['P1-B', 'P2-B', 'P3-B']
STEP_KM = 1.0
BATCH = 90
API = 'https://api.opentopodata.org/v1/eudem25m'


def haversine_km(a, b):
    lat1, lon1, lat2, lon2 = map(math.radians, [a[0], a[1], b[0], b[1]])
    dlat, dlon = lat2 - lat1, lon2 - lon1
    h = math.sin(dlat / 2) ** 2 + math.cos(lat1) * math.cos(lat2) * math.sin(dlon / 2) ** 2
    return 6371.0088 * 2 * math.asin(math.sqrt(h))


def densify(coords, step_km):
    pts = [coords[0]]
    for i in range(len(coords) - 1):
        a, b = coords[i], coords[i + 1]
        d = haversine_km(a, b)
        n = max(1, int(math.ceil(d / step_km)))
        for k in range(1, n + 1):
            t = k / n
            pts.append([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
    return pts


def circum_radius_m(a, b, c):
    # ebene Naeherung in Meter
    lat0 = math.radians(b[0])
    def xy(p):
        return ((p[1] - b[1]) * 111320.0 * math.cos(lat0), (p[0] - b[0]) * 110540.0)
    ax, ay = xy(a); bx, by = (0.0, 0.0); cx, cy = xy(c)
    area2 = abs((bx - ax) * (cy - ay) - (by - ay) * (cx - ax))
    if area2 < 1e-6:
        return None
    la = math.hypot(bx - ax, by - ay); lb = math.hypot(cx - bx, cy - by); lc = math.hypot(ax - cx, ay - cy)
    return la * lb * lc / (2.0 * area2)


def fetch_elevations(pts):
    elev = []
    for i in range(0, len(pts), BATCH):
        chunk = pts[i:i + BATCH]
        loc = '|'.join(f'{p[0]:.5f},{p[1]:.5f}' for p in chunk)
        url = API + '?locations=' + urllib.parse.quote(loc, safe='|,')
        with urllib.request.urlopen(url, timeout=30) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        if data.get('status') != 'OK':
            raise RuntimeError(f'API-Fehler: {data.get("status")}')
        vals = data.get('results') or []
        if len(vals) != len(chunk):
            raise RuntimeError('API-Anzahl stimmt nicht')
        elev.extend(float(r['elevation']) if r.get('elevation') is not None else None for r in vals)
        if i + BATCH < len(pts):
            time.sleep(1.1)
    return elev


def main():
    rv = json.loads(RV.read_text(encoding='utf-8'))
    OUT.mkdir(parents=True, exist_ok=True)
    for vid in TARGETS:
        v = next(x for x in rv['variants'] if x['id'] == vid)
        coords = v['coords']
        pts = densify(coords, STEP_KM)
        elev = fetch_elevations(pts)
        if any(e is None for e in elev):
            raise RuntimeError(f'{vid}: fehlende DEM-Werte')
        # Laenge und Steigungen entlang der 1-km-Stuetzpunkte
        total_km = 0.0
        max_grade = 0.0
        max_grade_at = 0.0
        grades = []
        for i in range(1, len(pts)):
            d_km = haversine_km(pts[i - 1], pts[i])
            if d_km <= 0:
                continue
            grade = abs(elev[i] - elev[i - 1]) / (d_km * 1000.0) * 100.0
            grades.append(round(grade, 3))
            total_km += d_km
            if grade > max_grade:
                max_grade = grade; max_grade_at = total_km
        radii = [r for r in (circum_radius_m(coords[i - 1], coords[i], coords[i + 1]) for i in range(1, len(coords) - 1)) if r]
        min_radius = min(radii) if radii else None
        profile = {
            '_fixture': {'is_test_stub': False, 'synthetic_data_only': False},
            'variant_id': vid,
            'corridor_id': f'corr_{vid.lower()}',
            'validated': True,
            'provenance': {
                'source': 'OpenTopoData EU-DEM 25 m (api.opentopodata.org/v1/eudem25m), abgerufen 2026-12-26',
                'crs': 'EPSG:4326 (Eingabe), EU-DEM 25 m (elevation)',
                'resolution_m': 25,
                'method': 'Polyline-Densifizierung 1 km; Steigung = |dH|/dHoriz; min_curve_radius aus Polylinien-Stuetzpunkten (Naeherung, keine Design-Trassierung)'
            },
            'profile': {
                'length_km': round(total_km, 3),
                'max_grade_pct': round(max_grade, 3),
                'max_grade_at_km': round(max_grade_at, 3),
                'mean_grade_pct': round(sum(grades) / len(grades), 3) if grades else 0.0,
                'min_curve_radius_m': round(min_radius, 1) if min_radius else None
            },
            'points': [
                {'lat': round(p[0], 5), 'lon': round(p[1], 5), 'elev_m': round(e, 1)} for p, e in zip(pts, elev)
            ]
        }
        out = OUT / f'{vid}.json'
        out.write_text(json.dumps(profile, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f"OK: {out.relative_to(ROOT)} | len={profile['profile']['length_km']} km | max_grade={profile['profile']['max_grade_pct']}% | min_radius={profile['profile']['min_curve_radius_m']} m | pts={len(pts)}")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
