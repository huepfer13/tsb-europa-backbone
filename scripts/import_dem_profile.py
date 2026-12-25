#!/usr/bin/env python3
"""Importiert ein verifiziertes DEM/GIS-Profil in data/route_variants.json (fail closed).

Unterstuetzt flaches Schema (dem_profile_length_km, max_gradient_pct, min_radius_m)
sowie verschachteltes Schema (profile.length_km, profile.max_grade_pct,
profile.min_curve_radius_m). Test-Fixtures (_fixture.is_test_stub=true) werden nur
mit --allow-test-stub akzeptiert. Optional: --route-variants <path> (Tests).
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RV = ROOT / 'data' / 'route_variants.json'


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    allow_stub = '--allow-test-stub' in sys.argv[1:]
    target_rv = RV
    if '--route-variants' in sys.argv[1:]:
        idx = sys.argv.index('--route-variants')
        try:
            target_rv = Path(sys.argv[idx + 1])
            if str(target_rv) in args:
                args.remove(str(target_rv))
        except IndexError:
            print('FEHLER: --route-variants braucht einen Pfad', file=sys.stderr); return 1
    if len(args) != 1:
        print('Aufruf: import_dem_profile.py <profil.json> [--allow-test-stub] [--route-variants <path>]', file=sys.stderr); return 2
    try:
        prof = json.loads(Path(args[0]).read_text(encoding='utf-8'))
    except Exception as exc:
        print(f'FEHLER: Profil unlesbar: {exc}', file=sys.stderr); return 1
    fixture = prof.get('_fixture') or {}
    if fixture.get('is_test_stub') is True and not allow_stub:
        print('FEHLER: Test-Fixture (_fixture.is_test_stub=true) darf nicht produktiv importiert werden (nur mit --allow-test-stub)', file=sys.stderr); return 1
    prov = prof.get('provenance') or {}
    for k in ('source', 'crs', 'resolution_m'):
        if not str(prov.get(k, '')).strip():
            print(f'FEHLER: provenance.{k} fehlt', file=sys.stderr); return 1
    if prof.get('validated') is not True:
        print('FEHLER: validiertes DEM/GIS-Profil erforderlich (validated=true)', file=sys.stderr); return 1
    profile = prof.get('profile') or {}
    dem_len = prof.get('dem_profile_length_km', profile.get('length_km'))
    max_grade = prof.get('max_gradient_pct', profile.get('max_grade_pct'))
    min_radius = prof.get('min_radius_m', profile.get('min_curve_radius_m'))
    if prof.get('variant_id') is None or dem_len is None or max_grade is None or min_radius is None:
        print('FEHLER: variant_id, Laenge, Steigung und Radius sind Pflichtfelder', file=sys.stderr); return 1
    rv = json.loads(target_rv.read_text(encoding='utf-8'))
    target = next((v for v in rv.get('variants', []) if v.get('id') == prof['variant_id']), None)
    if not target:
        print(f"FEHLER: Variante {prof['variant_id']} nicht gefunden", file=sys.stderr); return 1
    target['dem_profile_length_km'] = float(dem_len)
    target['max_gradient_pct'] = float(max_grade)
    target['min_radius_m'] = float(min_radius)
    target['dem_gis_validated'] = True
    target['geometry_status'] = 'dem_gis_validated_profile'
    target['dem_profile_provenance'] = {'source': prov['source'], 'crs': prov['crs'], 'resolution_m': prov['resolution_m']}
    target_rv.write_text(json.dumps(rv, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"OK: {prof['variant_id']} DEM/GIS-Profil importiert")
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
