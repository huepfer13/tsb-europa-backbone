#!/usr/bin/env python3
"""Mappt OPSD-2019-Länderzeitreihen (8760 h) deterministisch auf die 23 Zonen aus data/power_grid.json."""
from __future__ import annotations

import json
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd

MAX_GAP_HOURS = 3

# Explizite Zuordnung für Zonen außerhalb von live_model.countries (23-Zonen-Abdeckung).
# Werte: (opsd_country_code, load_weight, wind_weight, solar_weight)
EXTRA_ZONE_WEIGHTS: dict[str, tuple[str, float, float, float]] = {
    "BE": ("BE", 1.0, 1.0, 1.0),
    "DK": ("DK", 1.0, 1.0, 1.0),
    "SE": ("SE", 1.0, 1.0, 1.0),
    "NO": ("NO", 1.0, 1.0, 1.0),
    "ES": ("ES", 1.0, 1.0, 1.0),
    "HU": ("HU", 1.0, 1.0, 1.0),
    "RO": ("RO", 1.0, 1.0, 1.0),
    "BG": ("BG", 1.0, 1.0, 1.0),
    "GR": ("GR", 1.0, 1.0, 1.0),
    "RS": ("RS", 1.0, 1.0, 1.0),
    "IT_N": ("IT", 0.58, 0.25, 0.45),
    "IT_S": ("IT", 0.42, 0.75, 0.55),
}

CARRIERS = [
    "solar", "wind_onshore", "wind_offshore", "nuclear", "lignite", "hard_coal",
    "gas", "oil", "biomass", "hydro_ror", "hydro_phs", "other",
]

FULL_GAPFILL_SOLAR = {"PL", "NL", "HU", "RS"}
FULL_GAPFILL_WIND = {"RS"}


def _extract_zone_weights(grid: dict[str, Any]) -> dict[str, tuple[str, float, float, float]]:
    """Kombiniert live_model.countries aus data/power_grid.json mit EXTRA_ZONE_WEIGHTS."""
    weights: dict[str, tuple[str, float, float, float]] = {}
    lm_countries = grid.get("live_model", {}).get("countries", {})
    for cc_lower, cfg in lm_countries.items():
        cc = cc_lower.upper()
        z_map = cfg.get("zones", {})
        w_map = cfg.get("wind_weights", z_map)
        s_map = cfg.get("solar_weights", z_map)
        for zid, lw in z_map.items():
            weights[zid] = (cc, float(lw), float(w_map.get(zid, lw)), float(s_map.get(zid, lw)))
    for zid, spec in EXTRA_ZONE_WEIGHTS.items():
        weights.setdefault(zid, spec)
    grid_zones = {z["id"] for z in grid["zones"]}
    missing = sorted(grid_zones - set(weights.keys()))
    if missing:
        raise ValueError(f"Unbekannte Zonen ohne OPSD-Mapping in power_grid.json: {missing}")
    # Gewichtsprüfung je Land
    by_country: dict[str, list[tuple[float, float, float]]] = {}
    for cc, lw, ww, sw in weights.values():
        by_country.setdefault(cc, []).append((lw, ww, sw))
    for cc, vals in by_country.items():
        for idx, name in enumerate(("load", "wind", "solar")):
            total = sum(v[idx] for v in vals)
            if abs(total - 1.0) > 1e-6:
                raise ValueError(f"Gewichtssumme {cc}/{name} = {total} (erwartet 1.0)")
    return weights


def _clean_num(v: Any) -> float | None:
    if v is None:
        return None
    s = str(v).strip()
    if not s:
        return None
    try:
        val = float(s)
    except ValueError:
        return None
    return val if np.isfinite(val) else None


def load_country_capacities(cap_path: Path) -> tuple[pd.DataFrame, dict[str, int], list[dict[str, Any]]]:
    """Extrahiert installierte Kapazitäten (MW) je Land/Träger aus OPSD 2020-10-01."""
    raw = pd.read_csv(cap_path, dtype={"year": str})
    raw = raw[raw["type"] == "Installed capacity in MW"].copy()
    raw["year_num"] = pd.to_numeric(raw["year"], errors="coerce")
    raw["cap_num"] = pd.to_numeric(raw["capacity"], errors="coerce")
    raw = raw[(raw["year_num"] <= 2019) & (raw["year_num"] >= 2015) & raw["cap_num"].notna()]

    capacities: dict[str, dict[str, float]] = {}
    years: dict[str, int] = {}
    fallbacks: list[dict[str, Any]] = []

    def pick_rows(rows: pd.DataFrame, tech: str) -> pd.Series | None:
        sub = rows[rows["technology"].str.strip() == tech]
        if sub.empty:
            return None
        # Größte belastbare Kapazitätsangabe (Net/Gross/Unknown) je Technologie
        return sub.loc[sub["cap_num"].idxmax()]

    for country, all_rows in raw.groupby("country"):
        latest_year = int(all_rows["year_num"].max())
        rows = all_rows[all_rows["year_num"] == latest_year]
        years[country] = latest_year
        if latest_year < 2019:
            fallbacks.append({"country": country, "kind": "capacity_year_fallback", "year": latest_year})

        def cap_tech(tech: str) -> float:
            r = pick_rows(rows, tech)
            return float(r["cap_num"]) if r is not None else 0.0

        c: dict[str, float] = {k: 0.0 for k in CARRIERS}
        c["nuclear"] = cap_tech("Nuclear")
        c["lignite"] = cap_tech("Lignite")
        c["hard_coal"] = cap_tech("Hard coal")
        gas = cap_tech("Natural gas")
        if gas == 0.0:
            gas = cap_tech("Combined cycle")
        c["gas"] = gas
        c["oil"] = cap_tech("Oil")

        c["solar"] = max(
            cap_tech("Photovoltaics"), cap_tech("Solar"), cap_tech("Differently categorized solar")
        )

        offshore = cap_tech("Offshore")
        onshore = cap_tech("Onshore")
        wind_total = cap_tech("Wind")
        if onshore == 0.0 and wind_total > 0.0 and offshore == 0.0:
            onshore = wind_total
        elif onshore == 0.0 and wind_total > 0.0 and offshore > 0.0:
            onshore = max(0.0, wind_total - offshore)
        c["wind_onshore"] = onshore
        c["wind_offshore"] = offshore

        ror = cap_tech("Run-of-river")
        res = cap_tech("Reservoir")
        hydro_total = cap_tech("Hydro")
        psh = cap_tech("Pumped storage")
        if ror == 0.0 and res == 0.0 and hydro_total > 0.0:
            ror = max(0.0, hydro_total - psh)
        c["hydro_ror"] = ror + res
        c["hydro_phs"] = psh

        biomass = cap_tech("Biomass and biogas")
        if biomass == 0.0:
            biomass = cap_tech("Bioenergy and renewable waste")
        c["biomass"] = biomass

        other = 0.0
        for t in (
            "Other fossil fuels", "Mixed fossil fuels", "Non-renewable waste",
            "Other or unspecified energy sources", "Geothermal", "Marine",
        ):
            other += cap_tech(t)
        c["other"] = other

        # OPSD führt für einige Länder (z. B. DE/BE/HU/RS) nur die Aggregatzeile
        # "Fossil fuels" ohne Aufschlüsselung nach Kohle/Gas. Dann den nicht
        # aufgeschlüsselten fossilen Rest als Gas-Kapazität ansetzen (dokumentiert).
        fossil_total = cap_tech("Fossil fuels")
        fossil_specific = c["lignite"] + c["hard_coal"] + c["gas"] + c["oil"] + c["other"]
        if fossil_total > 0.0 and fossil_specific < 0.5 * fossil_total:
            missing = max(0.0, fossil_total - fossil_specific)
            c["gas"] += missing
            fallbacks.append({
                "country": country, "carrier": "gas", "kind": "fossil_aggregate_fallback_mw",
                "value": round(missing, 3),
            })
        capacities[country] = c

    return pd.DataFrame.from_dict(capacities, orient="index").fillna(0.0), years, fallbacks


def _check_and_fill_series(s: pd.Series, name: str, max_gap: int = MAX_GAP_HOURS,
                           fallback: pd.Series | None = None) -> pd.Series:
    if fallback is not None:
        s = s.copy()
        mask = s.isna()
        if mask.any():
            s.loc[mask] = fallback.loc[mask]
    isna = s.isna()
    if isna.all():
        raise ValueError(f"Zeitreihe '{name}' ist vollständig leer (fail-closed).")
    if isna.any():
        groups = (isna != isna.shift()).cumsum()
        max_run = int(isna.groupby(groups).sum().max())
        if max_run > max_gap:
            raise ValueError(f"Zeitreihe '{name}' hat Lücke von {max_run} h (> {max_gap} h).")
        s = s.interpolate(method="time", limit=max_gap).bfill(limit=max_gap).ffill(limit=max_gap)
    return s.astype(float)


def _find_col(raw: pd.DataFrame, candidates: list[str]) -> str | None:
    for col in candidates:
        if col in raw.columns and raw[col].notna().any():
            return col
    return None


def load_gapfill_profiles(manifest_dir: Path, manifest: dict[str, Any]) -> dict[str, dict[str, pd.Series]]:
    """Lädt Open-Meteo-ERA5-Gap-Fills und konvertiert sie in p.u.-Profile (Solar/Wind)."""
    out: dict[str, dict[str, pd.Series]] = {}
    for key, entry in manifest.get("files", {}).items():
        if not key.startswith("openmeteo_era5_"):
            continue
        cc = str(entry.get("gap_fill_for", key.rsplit("_", 1)[-1].upper())).upper()
        path = (manifest_dir / entry["rel_path"]).resolve()
        raw = json.loads(path.read_text(encoding="utf-8"))
        hourly = raw.get("hourly") or {}
        times = pd.to_datetime(hourly["time"], utc=True)
        if len(times) != 8760:
            raise ValueError(f"Open-Meteo {cc}: erwartet 8760 Stunden, erhalten {len(times)}")
        ghi = pd.Series(pd.to_numeric(hourly["shortwave_radiation"], errors="coerce"), index=times)
        wind = pd.Series(pd.to_numeric(hourly["wind_speed_100m"], errors="coerce"), index=times)
        if ghi.isna().any() or wind.isna().any():
            raise ValueError(f"Open-Meteo {cc}: Lücken in ERA5-Zeitreihe (fail-closed)")
        # [Modellannahme] einfache physikalische Konversion realer ERA5-Strahlung/Winddaten
        solar_pu = (ghi / 1000.0 * 0.85).clip(0.0, 1.0)
        ws = wind.to_numpy(dtype=float)
        cf = np.zeros_like(ws)
        cf[(ws >= 3.0) & (ws < 12.0)] = ((ws[(ws >= 3.0) & (ws < 12.0)] ** 3 - 3.0 ** 3) / (12.0 ** 3 - 3.0 ** 3))
        cf[(ws >= 12.0) & (ws <= 25.0)] = 1.0
        wind_pu = pd.Series(np.clip(cf, 0.0, 1.0), index=times)
        out[cc] = {"solar": solar_pu, "wind": wind_pu}
    return out


def build_zone_inputs(
    raw_ts: pd.DataFrame,
    grid: dict[str, Any],
    cap_path: Path,
    manifest_dir: Path,
    manifest: dict[str, Any],
) -> dict[str, Any]:
    """Erzeugt 8760-h-Zonenprofile, Kapazitäten je Zone und Qualitäts-/Gap-Fill-Metadaten."""
    if len(raw_ts) != 8760:
        raise ValueError(f"Erwartet 8760 Stunden für 2019, erhalten: {len(raw_ts)}")
    weights = _extract_zone_weights(grid)
    capacities_country, capacity_years, capacity_fallbacks = load_country_capacities(cap_path)
    gapfill = load_gapfill_profiles(manifest_dir, manifest)
    # Zeitindex von Open-Meteo an den OPSD-Index (UTC-aware oder naiv) angleichen.
    for cc in list(gapfill.keys()):
        for kind in list(gapfill[cc].keys()):
            s = gapfill[cc][kind]
            if raw_ts.index.tz is None and s.index.tz is not None:
                s = s.copy()
                s.index = s.index.tz_convert("UTC").tz_localize(None)
            elif raw_ts.index.tz is not None and s.index.tz is None:
                s = s.copy()
                s.index = s.index.tz_localize("UTC").tz_convert(raw_ts.index.tz)
            gapfill[cc][kind] = s.reindex(raw_ts.index)

    zones = [z["id"] for z in grid["zones"]]
    load_cols: dict[str, pd.Series] = {}
    wind_on_cols: dict[str, pd.Series] = {}
    wind_off_cols: dict[str, pd.Series] = {}
    solar_cols: dict[str, pd.Series] = {}
    capacities_zone: dict[str, dict[str, float]] = {z: {k: 0.0 for k in CARRIERS} for z in zones}
    gapfill_meta: list[dict[str, Any]] = []

    # Erzeuger die im Zeitraum 2015-2019 kein nationales OPSD-Jahr haben, bleiben mit 0 markiert.
    for country in sorted(capacities_country.index):
        cc_zones = [(z, *weights[z]) for z in zones if weights[z][0] == country]
        if not cc_zones:
            continue
        cap = capacities_country.loc[country]
        # 2019er-Kapazitäts-Spalten aus OPSD-Zeitreihen: Wind-On/Offshore gemeinsam
        # übernehmen (saubere Aufteilung), Solar nur wenn größer als Nationaltabelle.
        cap = cap.copy()
        on_col = _find_col(raw_ts, [f"{country}_wind_onshore_capacity"])
        off_col = _find_col(raw_ts, [f"{country}_wind_offshore_capacity"])
        if on_col is not None:
            on_val = float(pd.to_numeric(raw_ts[on_col], errors="coerce").max())
            off_val = float(pd.to_numeric(raw_ts[off_col], errors="coerce").max()) if off_col is not None else 0.0
            if np.isfinite(on_val) and on_val > 0:
                cap["wind_onshore"] = on_val
                cap["wind_offshore"] = off_val if np.isfinite(off_val) and off_val > 0 else 0.0
                capacity_fallbacks.append({
                    "country": country, "carrier": "wind",
                    "kind": "timeseries_capacity_override_mw_on_off",
                    "onshore": round(on_val, 3), "offshore": round(cap["wind_offshore"], 3),
                })
        sol_col = _find_col(raw_ts, [f"{country}_solar_capacity"])
        if sol_col is not None:
            val = float(pd.to_numeric(raw_ts[sol_col], errors="coerce").max())
            if np.isfinite(val) and val > float(cap["solar"]) * 1.001:
                capacity_fallbacks.append({
                    "country": country, "carrier": "solar",
                    "kind": "timeseries_capacity_override_mw", "value": round(val, 3),
                })
                cap["solar"] = val

        # Last: Actual + Forecast-Lückenfüllung (OPSD gleiche Quelle)
        load_col = _find_col(raw_ts, [f"{country}_load_actual_entsoe_transparency"])
        forecast_col = _find_col(raw_ts, [f"{country}_load_forecast_entsoe_transparency"])
        if load_col is None and forecast_col is None:
            raise KeyError(f"Keine OPSD-Lastspalte für Land {country}")
        load_actual = pd.to_numeric(raw_ts[load_col], errors="coerce") if load_col else pd.Series(np.nan, index=raw_ts.index)
        load_fc = pd.to_numeric(raw_ts[forecast_col], errors="coerce") if forecast_col else None
        if load_actual.isna().any() and load_fc is not None:
            gapfill_meta.append({
                "country": country, "series": "load", "source": "opsd_load_forecast",
                "filled_hours": int(load_actual.isna().sum()),
            })
        load_country = _check_and_fill_series(load_actual, f"{country}:load", fallback=load_fc)

        # Wind onshore
        wind_on_country = pd.Series(np.nan, index=raw_ts.index)
        gen_col = _find_col(raw_ts, [
            f"{country}_wind_onshore_generation_actual", f"{country}_wind_generation_actual",
        ])
        cap_on = float(cap["wind_onshore"])
        if country in FULL_GAPFILL_WIND or gen_col is None:
            if cap_on > 0.0:
                if country not in gapfill:
                    raise ValueError(f"Wind-online fehlt für {country} und kein Gap-Fill vorhanden (fail-closed)")
                wind_on_country = gapfill[country]["wind"].reindex(raw_ts.index)
                gapfill_meta.append({"country": country, "series": "wind_onshore", "source": f"openmeteo_era5_{country.lower()}"})
            else:
                wind_on_country = pd.Series(0.0, index=raw_ts.index)
        else:
            gen = pd.to_numeric(raw_ts[gen_col], errors="coerce")
            if gen.notna().any():
                initial_cap = max(cap_on, 1.0)
                gen_filled = gen.copy()
                if gen_filled.isna().any() and country in gapfill:
                    gf = gapfill[country]["wind"].reindex(raw_ts.index) * initial_cap
                    gen_filled = gen_filled.fillna(gf)
                    gapfill_meta.append({
                        "country": country, "series": "wind_onshore", "source": f"openmeteo_era5_{country.lower()}",
                        "filled_hours": int(gen.isna().sum()),
                    })
                gen_filled = _check_and_fill_series(gen_filled, f"{country}:wind_onshore_gen")
                max_gen = float(gen_filled.max())
                if max_gen > cap_on * 1.001:
                    capacity_fallbacks.append({
                        "country": country, "carrier": "wind_onshore",
                        "kind": "capacity_raised_to_observed_peak_mw", "from": cap_on, "to": round(max_gen, 3),
                    })
                    cap_on = max_gen
                wind_on_country = (gen_filled / cap_on).clip(0.0, 1.0) if cap_on > 0 else pd.Series(0.0, index=raw_ts.index)
            else:
                if cap_on > 0.0:
                    raise ValueError(f"Wind-online leer für {country} (fail-closed)")
                wind_on_country = pd.Series(0.0, index=raw_ts.index)
        cap["wind_onshore"] = cap_on

        # Wind offshore
        wind_off_country = pd.Series(0.0, index=raw_ts.index)
        cap_off = float(cap["wind_offshore"])
        off_col = _find_col(raw_ts, [f"{country}_wind_offshore_generation_actual"])
        if cap_off > 0.0 and off_col is not None:
            gen = pd.to_numeric(raw_ts[off_col], errors="coerce")
            gen_filled = _check_and_fill_series(gen, f"{country}:wind_offshore_gen")
            max_gen = float(gen_filled.max())
            if max_gen > cap_off * 1.001:
                capacity_fallbacks.append({
                    "country": country, "carrier": "wind_offshore",
                    "kind": "capacity_raised_to_observed_peak_mw", "from": cap_off, "to": round(max_gen, 3),
                })
                cap_off = max_gen
            wind_off_country = (gen_filled / cap_off).clip(0.0, 1.0)
        elif cap_off > 0.0:
            # Keine separate Offshore-Zeitreihe in OPSD: Kapazität dem Onshore-Profil zuschlagen
            # (dokumentierte Fallback-Annahme, keine stille Nullsetzung).
            capacity_fallbacks.append({
                "country": country, "carrier": "wind_offshore",
                "kind": "merged_into_onshore_missing_offshore_series_mw", "value": round(cap_off, 3),
            })
            cap["wind_onshore"] = float(cap["wind_onshore"]) + cap_off
            wind_on_cols_existing = wind_on_country
            cap_off = 0.0
        cap["wind_offshore"] = cap_off

        # Solar
        solar_country = pd.Series(0.0, index=raw_ts.index)
        cap_sol = float(cap["solar"])
        solar_col = _find_col(raw_ts, [f"{country}_solar_generation_actual"])
        if solar_col is not None:
            observed = pd.to_numeric(raw_ts[solar_col], errors="coerce")
            if observed.notna().any() and float(observed.max()) > cap_sol * 1.001 and country in FULL_GAPFILL_SOLAR:
                capacity_fallbacks.append({
                    "country": country, "carrier": "solar",
                    "kind": "capacity_raised_to_observed_peak_mw", "from": cap_sol,
                    "to": round(float(observed.max()), 3),
                })
                cap_sol = float(observed.max())
        if country in FULL_GAPFILL_SOLAR or solar_col is None:
            if cap_sol > 0.0:
                if country not in gapfill:
                    raise ValueError(f"Solarzeitreihe fehlt für {country} und kein Gap-Fill vorhanden (fail-closed)")
                solar_country = gapfill[country]["solar"].reindex(raw_ts.index)
                gapfill_meta.append({"country": country, "series": "solar", "source": f"openmeteo_era5_{country.lower()}"})
            else:
                solar_country = pd.Series(0.0, index=raw_ts.index)
        else:
            gen = pd.to_numeric(raw_ts[solar_col], errors="coerce")
            if gen.notna().any():
                initial_cap = max(cap_sol, 1.0)
                gen_filled = gen.copy()
                if gen_filled.isna().any() and country in gapfill:
                    gf = gapfill[country]["solar"].reindex(raw_ts.index) * initial_cap
                    gen_filled = gen_filled.fillna(gf)
                    gapfill_meta.append({
                        "country": country, "series": "solar", "source": f"openmeteo_era5_{country.lower()}",
                        "filled_hours": int(gen.isna().sum()),
                    })
                gen_filled = _check_and_fill_series(gen_filled, f"{country}:solar_gen")
                max_gen = float(gen_filled.max())
                if max_gen > cap_sol * 1.001:
                    capacity_fallbacks.append({
                        "country": country, "carrier": "solar",
                        "kind": "capacity_raised_to_observed_peak_mw", "from": cap_sol, "to": round(max_gen, 3),
                    })
                    cap_sol = max_gen
                solar_country = (gen_filled / cap_sol).clip(0.0, 1.0) if cap_sol > 0 else pd.Series(0.0, index=raw_ts.index)
            else:
                if cap_sol > 0.0:
                    raise ValueError(f"Solarzeitreihe leer für {country} (fail-closed)")
                solar_country = pd.Series(0.0, index=raw_ts.index)
        cap["solar"] = cap_sol

        # Auf Zonen verteilen
        for zid, _cc, lw, ww, sw in cc_zones:
            load_cols[zid] = load_country * lw
            wind_on_cols[zid] = wind_on_country
            wind_off_cols[zid] = wind_off_country
            solar_cols[zid] = solar_country
            for carrier in CARRIERS:
                if carrier == "solar":
                    factor = sw
                elif carrier in ("wind_onshore", "wind_offshore"):
                    factor = ww
                else:
                    factor = lw
                capacities_zone[zid][carrier] = float(cap[carrier]) * factor

    idx = raw_ts.index
    used_countries = {v[0] for v in weights.values()}
    capacity_years = {k: v for k, v in capacity_years.items() if k in used_countries}
    capacity_fallbacks = [x for x in capacity_fallbacks if x.get("country") in used_countries]
    return {
        "load_mw": pd.DataFrame(load_cols, index=idx),
        "wind_onshore_pu": pd.DataFrame(wind_on_cols, index=idx),
        "wind_offshore_pu": pd.DataFrame(wind_off_cols, index=idx),
        "solar_pu": pd.DataFrame(solar_cols, index=idx),
        "capacities_mw": pd.DataFrame.from_dict(capacities_zone, orient="index").loc[zones, CARRIERS],
        "capacity_years": capacity_years,
        "capacity_fallbacks": capacity_fallbacks,
        "gapfill_meta": gapfill_meta,
    }
