# Release Notes – `tsb-europa-backbone` v1.3.0

**Datum:** 2026-12-26 · **Commit:** `main` (Merge PR #1, `feat/v1.3.0-backlog`) · **UMD-SHA-256:** `4b0da535cce9`

## B1 – DEM/GIS-Geometrie
- Getrennte Längenführung `nominal_length_km`, `dem_profile_length_km`, `dem_gis_validated` und `msf_corridor_km` (3.720).
- Fail-Closed-Importer `scripts/import_dem_profile.py` (Test-Stub-Guard, flaches/verschachteltes Schema) und `scripts/build_dem_profiles.py`.
- Reale EU-DEM-25m-Profile versioniert unter `data/dem_profiles/`:
  - `P1-B`: 162,955 km, max. Steigung 27,25 %, min. Polyline-Radius 4.844 m (+30,96 km / +23,5 % vs. nominal 132 km)
  - `P2-B`: 268,446 km, max. 12,69 %, 9.568 m (+14,45 km / +5,7 %)
  - `P3-B`: 165,577 km, max. 15,04 %, 5.336 m (−18,42 km / −10,0 %)
- **H2 bleibt `open_research_question`/`unvalidated`:** `45 m` Radius, `10 %` Steigung, `150 km/h` sind keine belegte Güter-Cargo-Spezifikation.

## B2 – Verkehrsfluss-Kopplung
- Deterministischer `deriveTrafficCoupling()`-Adapter in `js/power_core.mjs`:
  - `trafficState: null` → `mode: "uncoupled_stub"`, `coupled_traffic_proof_available: false`
  - `trafficState` → `mode: "coupled_traffic_state"`, `served = min(requested, 5.760)`, Spill, Reserve-Referenz `627 / 12.508`
- `traffic_coupling` in Ergebnis und `cost_ledger`; UMD `4b0da535cce9`; Charts/SVGs synchron neu erzeugt.

## B3 – DE-Autobahn-Dämpfung
- Alle 18 Korridore mit `coverage_source`, `coverage_mode`, `damping_sensitivity_band_pct`.
- Live-basiert gemessen: `MW1–MW6, MW8, MW9, MW17` (A9/A72); `model_extrapolation` mit Band `[-15, 15]` für `MW7, MW10–MW16, MW18` (9/9).
- `live_damping_semantics` um gemessene/extrapolierte Korridore und Sensitivitätsband erweitert.

## Quellen & Hygiene
- `src_uba_texte_50_2022` auf korrekte UBA-Texte-50/2022-Publikation (Seite + PDF) umgestellt, `src_scsne_2026` auf offizielle Domain `canal-canal-seine-nord-europe.fr`; beide `url_status: "verified"`.
- Provenance-Gate akzeptiert `verified`/`unverified_url`; DEM-Profil-Deltas bleiben als Warnungen sichtbar.
- `impressum.html` bleibt bewusst Platzhalter (nicht Teil dieses Releases).

## Gates
- `node scripts/build_power_umd.mjs --check` → OK (`4b0da535cce9`)
- `COUPLING_DISCOUNT_RATE=0.018` / `0.030` → je **18/18 pass**
- `tests/simulation.test.mjs` + `tests/cooperative_model.test.mjs` → **49/49 pass**
- `run_uncertainty.py` → byte-identisch; Chart-`--check` OK; `validate_i18n.py`, `check_provenance.py` → 0 Fehler
