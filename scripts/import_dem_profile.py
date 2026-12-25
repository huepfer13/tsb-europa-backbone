#!/usr/bin/env python3
"""Importiert ein verifiziertes DEM/GIS-Profil (Steigung/Kurvenradien) in data/route_variants.json.

Eingabe-JSON muss provenance (source, crs, resolution_m), variant_id, validated=true,
dem_profile_length_km, max_gradient_pct und min_radius_m enthalten. Ohne validierte
Provenance wird nichts geschrieben (fail closed).
"""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
RV = ROOT / 'data' / 'route_variants.json'

def main():
    if len(sys.argv) != 2:
        print('Aufruf: import_dem_profile.py <profil.json>', file=sys.stderr); return 2
    try:
        prof = json.loads(Path(sys.argv[1]).read_text(encoding='utf-8'))
    except Exception as exc:
        print(f'FEHLER: Profil unlesbar: {exc}', file=sys.stderr); return 1
    prov = prof.get('provenance') or {}
    for k in ('source', 'crs', 'resolution_m'):
        if not str(prov.get(k, '')).strip():
            print(f'FEHLER: provenance.{k} fehlt', file=sys.stderr); return 1
    if prof.get('validated') is not True:
        print('FEHLER: validiertes DEM/GIS-Profil erforderlich (validated=true)', file=sys.stderr); return 1
    for k in ('variant_id', 'dem_profile_length_km', 'max_gradient_pct', 'min_radius_m'):
        if prof.get(k) is None:
            print(f'FEHLER: Feld {k} fehlt', file=sys.stderr); return 1
    rv = json.loads(RV.read_text(encoding='utf-8'))
    target = next((v for v in rv.get('variants', []) if v.get('id') == prof['variant_id']), None)
    if not target:
        print(f"FEHLER: Variante {prof['variant_id']} nicht gefunden", file=sys.stderr); return 1
    target['dem_profile_length_km'] = float(prof['dem_profile_length_km'])
    target['max_gradient_pct'] = float(prof['max_gradient_pct'])
    target['min_radius_m'] = float(prof['min_radius_m'])
    target['dem_gis_validated'] = True
    target['geometry_status'] = 'dem_gis_validated_profile'
    target['dem_profile_provenance'] = {'source': prov['source'], 'crs': prov['crs'], 'resolution_m': prov['resolution_m']}
    RV.write_text(json.dumps(rv, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"OK: {prof['variant_id']} DEM/GIS-Profil importiert")
    return 0
if __name__ == '__main__':
    raise SystemExit(main())
