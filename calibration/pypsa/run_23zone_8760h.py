#!/usr/bin/env python3
"""Deterministischer 23-Zonen-PyPSA-8760h-Lauf (Baseline NEP vs. Joint TSB Stufe 5).

Modellklasse: pypsa_23zone_overlay (NICHT der volle PyPSA-Eur-Snakemake-Stack).
Liest Topologie aus data/power_grid.json und verifizierte 2019er-Zeitreihen aus
calibration/pypsa/input_manifest.json. Schreibt NetCDF-Artefakte und eine
JSON-Zusammenfassung mit SHA-256-Provenance.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import pypsa
import xarray as xr

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import zone_mapping as zm  # noqa: E402

DEFAULT_GRID = ROOT / "data" / "power_grid.json"
DEFAULT_MANIFEST = HERE / "input_manifest.json"
DEFAULT_OUT_DIR = HERE / "outputs"
STAGE5_SCRIPT = HERE / "extract_stage5_loads.mjs"

SEED = 20261227
# [Modellannahme] Redispatch-Kostensatz 120 EUR/MWh (kein kalibrierter
# Marktpreis; konsistent mit docs/07 und als Sensitivitaets-/Methodenannahme
# im Summary ausgewiesen). Nicht mit den LP-Grenzkosten zu verwechseln.
REDISPATCH_COST_EUR_PER_MWH = 120.0
VOLL_EUR_PER_MWH = 3000.0
CO2_PRICE_EUR_PER_T = 300.0
MAX_GAP_HOURS = 3
# HiGHS-Dual-Simplex ist für das 8760-h-LP deterministisch optimal und um
# Größenordnungen schneller als IPM+Crossover (Benchmark 720 h: 7,9 s vs.
# 665 s bei IPM+Crossover für 8760 h); vermeidet zudem Swap-Spitzen.
HIGHS_OPTIONS = {
    # threads=1 hält den Peak-RSS pro Szenario-Prozess klein (OOM-Härtung);
    # Dual-Simplex ist ohnehin seriell deterministisch.
    "threads": 1,
    "random_seed": SEED,
    "presolve": "on",
    "solver": "simplex",
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def load_and_verify_manifest(manifest_path: Path) -> tuple[dict[str, Any], str]:
    if not manifest_path.exists():
        raise FileNotFoundError(
            f"Manifest fehlt: {manifest_path}. Zuerst calibration/pypsa/fetch_inputs.py ausführen."
        )
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    for key, entry in manifest.get("files", {}).items():
        fpath = (manifest_path.parent / entry["rel_path"]).resolve()
        if not fpath.exists():
            raise FileNotFoundError(f"Eingabedatei fehlt ({key}): {fpath}")
        actual = sha256_file(fpath)
        if actual != entry["sha256"]:
            raise ValueError(
                f"SHA-256-Mismatch für {key}: erwartet {entry['sha256']}, erhalten {actual}"
            )
    return manifest, sha256_file(manifest_path)


def _extract_stage5_loads() -> dict[str, Any]:
    proc = subprocess.run(
        ["node", str(STAGE5_SCRIPT)], cwd=str(ROOT), capture_output=True, text=True, check=True
    )
    return json.loads(proc.stdout)


def _cost_table(costs_path: Path) -> dict[str, dict[str, float]]:
    df = pd.read_csv(costs_path)
    out: dict[str, dict[str, float]] = {}
    for tech, group in df.groupby(df["technology"].astype(str).str.lower()):
        params: dict[str, float] = {}
        for _, row in group.iterrows():
            try:
                val = float(row["value"])
            except (TypeError, ValueError):
                continue
            if np.isfinite(val):
                params[str(row["parameter"]).strip().lower()] = val
        out[str(tech).strip().lower()] = params
    return out


def marginal_costs(costs_path: Path) -> dict[str, float]:
    c = _cost_table(costs_path)

    def get(tech: str, param: str) -> float | None:
        return c.get(tech.lower(), {}).get(param.lower())

    def fuel_mc(fuel_tech: str, eff_tech: str, default_eff: float = 0.4) -> float:
        fuel = get(fuel_tech, "fuel") or 0.0
        co2 = get(fuel_tech, "co2 intensity") or 0.0
        eff = get(eff_tech, "efficiency") or default_eff
        vom = get(eff_tech, "vom") or 0.0
        return float(fuel / eff + vom + CO2_PRICE_EUR_PER_T * co2 / eff)

    gas_fuel = get("gas", "fuel")
    gas_co2 = get("gas", "co2 intensity")
    if gas_fuel is None:
        raise ValueError("technology-data: gas fuel fehlt")
    if gas_co2 is None:
        raise ValueError("technology-data: gas CO2 intensity fehlt")
    return {
        "solar": 0.0,
        "wind_onshore": 0.0,
        "wind_offshore": 0.0,
        "tsb_pv": 0.0,
        "hydro_ror": 0.0,
        "nuclear": fuel_mc("nuclear", "nuclear"),
        "lignite": fuel_mc("lignite", "lignite"),
        "hard_coal": fuel_mc("coal", "coal"),
        "gas": fuel_mc("gas", "CCGT"),
        "oil": fuel_mc("oil", "oil") if get("oil", "fuel") is not None else fuel_mc("gas", "CCGT"),
        "biomass": fuel_mc("biomass", "biomass"),
        "other": fuel_mc("gas", "CCGT"),
        "load_shedding": VOLL_EUR_PER_MWH,
    }


def load_2019_inputs(
    grid: dict[str, Any], manifest: dict[str, Any], manifest_dir: Path
) -> dict[str, Any]:
    ts_path = (manifest_dir / manifest["files"]["opsd_time_series"]["rel_path"]).resolve()
    cap_path = (manifest_dir / manifest["files"]["generation_capacity"]["rel_path"]).resolve()
    costs_path = (manifest_dir / manifest["files"]["technology_costs"]["rel_path"]).resolve()

    raw_ts = pd.read_csv(ts_path, index_col=0, parse_dates=True)
    if getattr(raw_ts.index, "tz", None) is not None:
        raw_ts.index = raw_ts.index.tz_convert("UTC").tz_localize(None)
    raw_ts = raw_ts.loc["2019-01-01 00:00:00":"2019-12-31 23:00:00"]
    if len(raw_ts) != 8760:
        raise ValueError(f"Erwartet 8760 Snapshots für 2019, erhalten: {len(raw_ts)}")

    zoned = zm.build_zone_inputs(raw_ts, grid, cap_path, manifest_dir, manifest)
    return {
        "raw_ts": raw_ts,
        "costs_path": costs_path,
        "marginal_costs": marginal_costs(costs_path),
        "stage5": _extract_stage5_loads(),
        **zoned,
    }


def _snapshots() -> pd.DatetimeIndex:
    return pd.date_range("2019-01-01 00:00", periods=8760, freq="h")


def _band_profile(snapshots: pd.DatetimeIndex) -> pd.Series:
    """[Modellannahme] flaches Werktags-/Wochenend-Bandlastprofil (Jahresmittel = 1)."""
    weekday = snapshots.dayofweek < 5
    raw = pd.Series(np.where(weekday, 1.15, 0.70), index=snapshots, dtype=float)
    return raw / raw.mean()


def _active_tsb_edges(grid: dict[str, Any], stage: int) -> list[dict[str, Any]]:
    return [e for e in grid.get("tsb_hvdc_edges", []) if int(e.get("stage", 0)) <= stage]


def _converter_maps(grid: dict[str, Any]) -> tuple[dict[str, str], dict[str, float]]:
    conv_zone = {c["id"]: c["zone"] for c in grid.get("converters", [])}
    conv_cap = {c["id"]: float(c.get("converter_gw", 0.0)) * 1000.0 for c in grid.get("converters", [])}
    return conv_zone, conv_cap


def _directed_link_ids(edge_id: str) -> tuple[str, str]:
    return f"{edge_id}__fwd", f"{edge_id}__rev"


def _link_converter_map(grid: dict[str, Any], mode: str, stage: int) -> dict[str, tuple[str, str]]:
    out: dict[str, tuple[str, str]] = {}
    for e in grid.get("hvdc_edges", []):
        fwd, rev = _directed_link_ids(e["id"])
        out[fwd] = (e["from"], e["to"])
        out[rev] = (e["to"], e["from"])
    if mode == "joint_tsb_stage5":
        for e in _active_tsb_edges(grid, stage):
            fwd, rev = _directed_link_ids(e["id"])
            out[fwd] = (e["from"], e["to"])
            out[rev] = (e["to"], e["from"])
    return out


def build_network(
    grid: dict[str, Any],
    inputs: dict[str, Any],
    mode: str,
    stage: int = 5,
    copperplate: bool = False,
    snapshots: pd.DatetimeIndex | None = None,
) -> tuple[pypsa.Network, dict[str, Any]]:
    """Baut das 23-Zonen-PyPSA-Netz (mode: 'baseline_nep' oder 'joint_tsb_stage5')."""
    n = pypsa.Network()
    snapshots = snapshots if snapshots is not None else _snapshots()
    nh = len(snapshots)
    n.set_snapshots(snapshots)
    conv_zone, conv_cap = _converter_maps(grid)
    zones = [z["id"] for z in grid["zones"]]

    for z in grid["zones"]:
        n.add("Bus", z["id"], v_nom=380.0, carrier="AC")

    for e in grid["ac_edges"]:
        s_nom = 1e6 if copperplate else float(e["capacity_gw"]) * 1000.0
        n.add(
            "Line", e["id"], bus0=e["from"], bus1=e["to"], s_nom=s_nom,
            x=max(1e-4, float(e.get("reactance_pu", 0.1))), r=1e-4, carrier="AC",
        )

    for e in grid.get("hvdc_edges", []):
        z0 = conv_zone.get(e["from"], e["from"])
        z1 = conv_zone.get(e["to"], e["to"])
        if z0 == z1:
            continue
        cap_mw = 1e6 if copperplate else min(
            float(e["capacity_gw"]) * 1000.0,
            conv_cap.get(e["from"], float(e["capacity_gw"]) * 1000.0),
            conv_cap.get(e["to"], float(e["capacity_gw"]) * 1000.0),
        )
        # Zwei gerichtete Links statt eines bidirektionalen Links mit
        # p_min_pu=-1: Bei p1=-eta*p0 würde ein negativer Fluss sonst Energie
        # erzeugen. So bleibt die Verlustabbildung in beide Richtungen korrekt
        # und die Konverterdurchsatzrestriktion linear formulierbar.
        fwd, rev = _directed_link_ids(e["id"])
        n.add(
            "Link", fwd, bus0=z0, bus1=z1, p_nom=cap_mw, p_min_pu=0.0,
            efficiency=0.98, carrier="hvdc",
        )
        n.add(
            "Link", rev, bus0=z1, bus1=z0, p_nom=cap_mw, p_min_pu=0.0,
            efficiency=0.98, carrier="hvdc",
        )

    # Lasten (Grundlast + optional TSB-Sektorlast)
    load_series: dict[str, pd.Series] = {}
    for zid in zones:
        name = f"load_{zid}"
        n.add("Load", name, bus=zid, p_set=0.0)
        load_series[name] = inputs["load_mw"][zid].astype(float).loc[snapshots].values

    meta: dict[str, Any] = {
        "mode": mode, "stage": stage, "copperplate": copperplate,
        "tsb_pv_generators": [], "tsb_loads": [], "tsb_batteries": [],
        "converter_link_map": _link_converter_map(grid, mode, stage),
    }

    if mode == "joint_tsb_stage5":
        band = _band_profile(snapshots)
        active_conv = [
            c for c in grid.get("converters", [])
            if c.get("kind") == "tsb_multi_terminal" and int(c.get("stage", 0)) <= stage
        ]
        zone_gw: dict[str, float] = {}
        for c in active_conv:
            zone_gw[c["zone"]] = zone_gw.get(c["zone"], 0.0) + float(c.get("converter_gw", 0.0))
        total_gw = sum(zone_gw.values()) or 1.0
        tsb_total_mw = float(inputs["stage5"]["tsb_load_mw"])
        for zid, gw in sorted(zone_gw.items()):
            name = f"tsb_load_{zid}"
            n.add("Load", name, bus=zid, p_set=0.0)
            load_series[name] = (band.values * tsb_total_mw * (gw / total_gw))
            meta["tsb_loads"].append(name)

    n.loads_t.p_set = pd.DataFrame(load_series, index=snapshots)

    # Erzeuger
    caps = inputs["capacities_mw"]
    mc = inputs["marginal_costs"]
    pmax_ts: dict[str, np.ndarray] = {}

    for zid in zones:
        for carrier in ("solar", "wind_onshore", "wind_offshore"):
            cap = float(caps.loc[zid, carrier])
            if cap <= 0:
                continue
            gname = f"{carrier}_{zid}"
            n.add(
                "Generator", gname, bus=zid, carrier=carrier, p_nom=cap,
                marginal_cost=0.0, p_max_pu=1.0,
            )
            prof = inputs[f"{carrier}_pu"][zid].astype(float).clip(0.0, 1.0).loc[snapshots].values
            pmax_ts[gname] = prof
        for carrier in ("nuclear", "lignite", "hard_coal", "gas", "oil", "biomass", "hydro_ror", "other"):
            cap = float(caps.loc[zid, carrier])
            if cap <= 0:
                continue
            n.add(
                "Generator", f"{carrier}_{zid}", bus=zid, carrier=carrier, p_nom=cap,
                marginal_cost=float(mc.get(carrier, 0.0)), p_max_pu=1.0,
            )
        if float(caps.loc[zid, "hydro_phs"]) > 0:
            n.add(
                "StorageUnit", f"phs_{zid}", bus=zid, carrier="hydro_phs",
                p_nom=float(caps.loc[zid, "hydro_phs"]), max_hours=4.0,
                efficiency_store=0.80, efficiency_dispatch=0.80,
                cyclic_state_of_charge=True, marginal_cost=0.0,
            )
        n.add(
            "Generator", f"load_shedding_{zid}", bus=zid, carrier="load_shedding",
            p_nom=1e5, marginal_cost=VOLL_EUR_PER_MWH,
        )

    if mode == "joint_tsb_stage5":
        # TSB-HGÜ-Links, Fahrweg-PV, Terminalbatterien
        pv_zone: dict[str, float] = {}
        for e in _active_tsb_edges(grid, stage):
            z0 = conv_zone.get(e["from"], e["from"])
            z1 = conv_zone.get(e["to"], e["to"])
            if z0 != z1:
                cap_mw = 1e6 if copperplate else min(
                    float(e.get("hvdc_capacity_gw", 2.0)) * 1000.0,
                    conv_cap.get(e["from"], float(e.get("hvdc_capacity_gw", 2.0)) * 1000.0),
                    conv_cap.get(e["to"], float(e.get("hvdc_capacity_gw", 2.0)) * 1000.0),
                )
                fwd, rev = _directed_link_ids(e["id"])
                n.add(
                    "Link", fwd, bus0=z0, bus1=z1, p_nom=cap_mw,
                    p_min_pu=0.0, efficiency=0.985, carrier="tsb_hvdc",
                )
                n.add(
                    "Link", rev, bus0=z1, bus1=z0, p_nom=cap_mw,
                    p_min_pu=0.0, efficiency=0.985, carrier="tsb_hvdc",
                )
            pv_mwp = float(e.get("km", 0.0)) * float(e.get("pv_mwp_per_km", 1.0))
            if pv_mwp > 0:
                if z0 == z1:
                    pv_zone[z0] = pv_zone.get(z0, 0.0) + pv_mwp
                else:
                    pv_zone[z0] = pv_zone.get(z0, 0.0) + pv_mwp / 2.0
                    pv_zone[z1] = pv_zone.get(z1, 0.0) + pv_mwp / 2.0
        for idx, (zid, mwp) in enumerate(sorted(pv_zone.items())):
            gname = f"tsb_pv_{idx}_{zid}"
            n.add(
                "Generator", gname, bus=zid, carrier="tsb_pv", p_nom=mwp,
                marginal_cost=0.0, p_max_pu=1.0,
            )
            pmax_ts[gname] = inputs["solar_pu"][zid].astype(float).clip(0.0, 1.0).loc[snapshots].values
            meta["tsb_pv_generators"].append(gname)

        bat_zone: dict[str, float] = {}
        for c in active_conv:
            bat_zone[c["zone"]] = bat_zone.get(c["zone"], 0.0) + float(c.get("battery_mwh", 0.0))
        for zid, mwh in sorted(bat_zone.items()):
            if mwh <= 0:
                continue
            bname = f"tsb_batt_{zid}"
            n.add(
                "StorageUnit", bname, bus=zid, carrier="tsb_battery",
                p_nom=(mwh * 0.85) / 4.0, max_hours=4.0,
                efficiency_store=0.90, efficiency_dispatch=0.90,
                cyclic_state_of_charge=True, marginal_cost=0.0,
            )
            meta["tsb_batteries"].append(bname)

    if pmax_ts:
        n.generators_t.p_max_pu = pd.DataFrame(pmax_ts, index=snapshots)
    return n, meta


def _add_converter_constraints(
    n: pypsa.Network,
    model: Any,
    grid: dict[str, Any],
    link_map: dict[str, tuple[str, str]],
) -> None:
    """Begrenzt den Summendurchsatz je Konverter auf converter_gw (fail-closed).

    Die gerichteten Links sind nichtnegativ; damit ist die Summe der
    inzidenten Flüsse (abzüglich Linkverlust am Empfangsende) linear und kann
    als Kapazitätsnebenbedingung ergänzt werden. Ohne diese Restriktion würde
    ein Multi-Terminal-Konverter mit mehreren 2-GW-Kanten über seine
    converter_gw hinaus belastet.
    """
    caps = {
        c["id"]: float(c.get("converter_gw", 0.0)) * 1000.0
        for c in grid.get("converters", [])
        if float(c.get("converter_gw", 0.0)) > 0
    }
    present = set(n.links.index)
    terms: dict[str, list[tuple[str, float]]] = {}
    for link_id, (from_conv, to_conv) in link_map.items():
        if link_id not in present:
            continue
        eff = float(n.links.at[link_id, "efficiency"])
        if from_conv in caps:
            terms.setdefault(from_conv, []).append((link_id, 1.0))
        if to_conv in caps:
            terms.setdefault(to_conv, []).append((link_id, eff))
    if not terms:
        return
    p = model.variables["Link-p"]
    for cid, items in sorted(terms.items()):
        expr = None
        for link_id, coeff in items:
            term = p.sel(Link=link_id)
            if coeff != 1.0:
                term = term * coeff
            expr = term if expr is None else expr + term
        if expr is not None:
            model.add_constraints(expr <= caps[cid], name=f"Converter-cap-{cid}")


def _fold_bound_constraints(model: Any) -> int:
    """Faltet Einzelvariablen-Ungleichungen in Variablengrenzen.

    PyPSA legt für p_min/p_max je Snapshot und Bauteil eigene Zeilen an
    (Generator-fix-p-*, Line-fix-s-*, Link-fix-p-*, StorageUnit-fix-*). Das sind
    bei 8760 h mehrere Millionen Zeilen, die äquivalent als untere/obere
    Schranken der LP-Variablen abgebildet werden können. Das senkt den
    Speicherbedarf des LPs deutlich, ohne das Optimum zu verändern.
    """
    import xarray as xr  # local import to keep module import light

    var_labels: dict[str, np.ndarray] = {}
    max_label = -1
    for name, var in model.variables.items():
        labels = np.asarray(var.labels, dtype=np.int64)
        var_labels[name] = labels
        if labels.size:
            max_label = max(max_label, int(labels.max()))
    if max_label < 0:
        return 0
    lb_all = np.full(max_label + 1, -np.inf, dtype=float)
    ub_all = np.full(max_label + 1, np.inf, dtype=float)
    for name, var in model.variables.items():
        labels = var_labels[name]
        lo = np.asarray(var.lower, dtype=float)
        hi = np.asarray(var.upper, dtype=float)
        lo, hi = np.broadcast_arrays(lo, hi)
        mask = labels >= 0
        idx = labels[mask]
        lb_all[idx] = np.maximum(lb_all[idx], lo[mask])
        ub_all[idx] = np.minimum(ub_all[idx], hi[mask])

    folded = 0
    foldable: list[str] = []
    for cname, con in list(model.constraints.items()):
        coeffs = np.asarray(con.lhs.coeffs, dtype=float)
        if coeffs.ndim < 1 or coeffs.shape[-1] != 1:
            continue
        vars_arr = np.asarray(con.lhs.vars)
        if vars_arr.shape != coeffs.shape:
            continue
        v_flat = vars_arr[..., 0].ravel()
        c_flat = coeffs[..., 0].ravel()
        try:
            rhs = np.broadcast_to(np.asarray(con.rhs, dtype=float), coeffs.shape[:-1]).ravel()
            signs = np.broadcast_to(np.asarray(con.sign), coeffs.shape[:-1]).ravel()
        except ValueError:
            continue
        if np.any(v_flat < 0):
            continue
        if np.any(~np.isfinite(c_flat)) or np.any(c_flat == 0.0):
            continue
        if not np.all(np.isin(signs, ["<=", ">=", "=", "<", ">"])):
            continue
        if np.any(~np.isfinite(rhs)):
            continue
        # Fold into bounds.
        le = (signs == "<=") | (signs == "<")
        ge = (signs == ">=") | (signs == ">")
        eq = signs == "="
        # x = rhs / coeff; inequality direction depends on coefficient sign.
        bound_val = rhs / c_flat
        # coeff > 0
        pos = c_flat > 0
        neg = c_flat < 0
        ub_mask = (le & pos) | (ge & neg)
        lb_mask = (ge & pos) | (le & neg)
        np.maximum.at(lb_all, v_flat[lb_mask], bound_val[lb_mask])
        np.minimum.at(ub_all, v_flat[ub_mask], bound_val[ub_mask])
        if np.any(eq):
            np.maximum.at(lb_all, v_flat[eq], bound_val[eq])
            np.minimum.at(ub_all, v_flat[eq], bound_val[eq])
        foldable.append(cname)

    for cname in foldable:
        model.constraints.remove(cname)
        folded += 1
    if np.any(lb_all > ub_all + 1e-7):
        raise RuntimeError("Einzelvariablen-Grenzen nach Faltung inkonsistent (lb > ub)")
    for name, var in model.variables.items():
        labels = var_labels[name]
        mask = labels >= 0
        lo_vals = np.where(mask, lb_all[np.clip(labels, 0, max_label)], -np.inf)
        hi_vals = np.where(mask, ub_all[np.clip(labels, 0, max_label)], np.inf)
        coords = var.labels.coords
        dims = var.labels.dims
        var.lower = xr.DataArray(lo_vals.reshape(labels.shape), coords=coords, dims=dims)
        var.upper = xr.DataArray(hi_vals.reshape(labels.shape), coords=coords, dims=dims)
    return folded


def solve_lopf(
    n: pypsa.Network,
    label: str = "",
    *,
    grid: dict[str, Any] | None = None,
    link_map: dict[str, tuple[str, str]] | None = None,
    enforce_converter_limits: bool = False,
) -> float:
    """Memory-lean HiGHS-Dual-Simplex-Solve über das PyPSA/linopy-Modell.

    Vermeidet die Extraktion der Millionen Dualwerte (und der großen
    String-Label-Serien), die bei n.optimize() im Postsolve den RAM-Bedarf
    sprengen. Es werden ausschließlich die primalen Variablenwerte in das
    PyPSA-Netz zurückgeschrieben; Dualwerte werden nicht benötigt. Große
    Matsolve-Zwischenmatrizen und das Linopy-/Highs-Modell werden vor
    Netzwerk-Export und Cache-Schreiben freigegeben.
    """
    import gc
    import highspy
    from pypsa.optimization.optimize import assign_solution

    n.optimize.create_model()
    m = n.model
    if enforce_converter_limits and grid is not None and link_map is not None:
        _add_converter_constraints(n, m, grid, link_map)
    _fold_bound_constraints(m)
    m.matrices.clean_cached_properties()
    m.constraints.sanitize_zeros()
    m.constraints.sanitize_infinities()
    M = m.matrices
    vlabels = np.asarray(M.vlabels, dtype=np.int64).copy()
    lb = np.asarray(M.lb, dtype=float)
    ub = np.asarray(M.ub, dtype=float)
    cvec = np.asarray(M.c, dtype=float)
    bvec = np.asarray(M.b, dtype=float)
    sense = np.asarray(M.sense)
    A = M.A.tocsr() if M.A is not None else None
    h = highspy.Highs()
    for k, v in HIGHS_OPTIONS.items():
        h.setOptionValue(k, v)
    h.addVars(len(vlabels), lb, ub)
    h.changeColsCost(len(cvec), np.arange(len(cvec), dtype=np.int32), cvec)
    lower = upper = None
    if A is not None:
        lower = np.where(sense != "<", bvec, -np.inf)
        upper = np.where(sense != ">", bvec, np.inf)
        h.addRows(A.shape[0], lower, upper, A.nnz, A.indptr, A.indices, A.data)
    if m.objective.sense == "max":
        h.changeObjectiveSense(highspy.ObjSense.kMaximize)
    del A, lb, ub, cvec, bvec, sense, lower, upper, M
    m.matrices.clean_cached_properties()
    gc.collect()
    h.run()
    condition = h.modelStatusToString(h.getModelStatus()).lower()
    if condition != "optimal":
        raise RuntimeError(f"HiGHS-Optimierung fehlgeschlagen ({label}): status={condition}")
    objective = float(h.getObjectiveValue())
    col_value = np.asarray(h.getSolution().col_value, dtype=float)
    if len(col_value) != len(vlabels):
        raise RuntimeError(f"Lösungslänge {len(col_value)} != {len(vlabels)} Variablen")
    max_label = int(vlabels.max()) if len(vlabels) else -1
    lookup = np.full(max_label + 1, np.nan, dtype=float)
    lookup[vlabels] = col_value
    del col_value, vlabels
    for _name, var in m.variables.items():
        idx = np.asarray(var.labels, dtype=np.int64)
        vals = np.where(idx >= 0, lookup[np.clip(idx, 0, max_label)], np.nan)
        var.solution = xr.DataArray(vals.reshape(idx.shape), var.coords)
        del idx, vals
    del lookup
    m.objective._value = objective
    m.status = "ok"
    m.termination_condition = "optimal"
    assign_solution(n)
    n.objective = objective
    # Modell und Solverobjekt freigeben (vor NetCDF-Export/Checkpointing).
    n.model = None
    del m, h
    gc.collect()
    return objective


def _res_generators(n: pypsa.Network) -> list[str]:
    return [
        name for name, row in n.generators.iterrows()
        if row.get("carrier") in ("solar", "wind_onshore", "wind_offshore", "tsb_pv")
        and float(row.get("p_nom", 0.0)) > 0
    ]


def compute_curtailment_gwh(n: pypsa.Network) -> float:
    res = _res_generators(n)
    if not res:
        return 0.0
    avail = pd.DataFrame(index=n.snapshots)
    for name in res:
        cap = float(n.generators.at[name, "p_nom"])
        if name in n.generators_t.p_max_pu.columns:
            prof = n.generators_t.p_max_pu[name].astype(float)
        else:
            prof = float(n.generators.at[name, "p_max_pu"])
        avail[name] = cap * prof
    disp = n.generators_t.p.reindex(columns=res, fill_value=0.0)
    curtailed = (avail - disp).clip(lower=0.0).sum().sum() / 1000.0
    return float(max(0.0, curtailed))


def compute_redispatch_gwh(n_net: pypsa.Network, n_mkt: pypsa.Network) -> float:
    cols = [c for c in n_net.generators_t.p.columns if c in n_mkt.generators_t.p.columns]
    diff = (n_net.generators_t.p[cols] - n_mkt.generators_t.p[cols]).abs().sum().sum()
    return float(diff / 2000.0)


def compute_pv_metrics(n_joint: pypsa.Network, meta: dict[str, Any]) -> tuple[float, float]:
    pv_cols = [c for c in meta.get("tsb_pv_generators", []) if c in n_joint.generators_t.p.columns]
    load_cols = [c for c in meta.get("tsb_loads", []) if c in n_joint.loads_t.p_set.columns]
    if not pv_cols or not load_cols:
        return 0.0, 0.0
    load = n_joint.loads_t.p_set[load_cols].sum(axis=1)
    pv_disp = n_joint.generators_t.p[pv_cols].sum(axis=1)
    pv_avail = pd.Series(0.0, index=n_joint.snapshots)
    for name in pv_cols:
        cap = float(n_joint.generators.at[name, "p_nom"])
        if name in n_joint.generators_t.p_max_pu.columns:
            pv_avail = pv_avail + cap * n_joint.generators_t.p_max_pu[name].astype(float)
        else:
            pv_avail = pv_avail + cap * float(n_joint.generators.at[name, "p_max_pu"])
    batt_cols = [c for c in meta.get("tsb_batteries", []) if c in n_joint.storage_units_t.p.columns]
    batt_dis = (
        n_joint.storage_units_t.p[batt_cols].clip(lower=0.0).sum(axis=1)
        if batt_cols else pd.Series(0.0, index=n_joint.snapshots)
    )
    covered = np.minimum(load, pv_disp + batt_dis).sum()
    load_sum = float(load.sum())
    pv_sum = float(pv_avail.sum())
    coverage = 100.0 * float(covered) / load_sum if load_sum > 0 else 0.0
    self_cons = 100.0 * float(covered) / pv_sum if pv_sum > 0 else 0.0
    return float(max(0.0, min(100.0, self_cons))), float(max(0.0, min(100.0, coverage)))


def compute_ac_loading_series(n: pypsa.Network) -> pd.Series:
    if n.lines.empty or n.lines_t.p0.empty:
        return pd.Series(0.0, index=n.snapshots)
    s_nom = n.lines["s_nom"].replace(0.0, np.nan)
    ratios = n.lines_t.p0.abs().div(s_nom, axis=1) * 100.0
    return ratios.max(axis=1).fillna(0.0).clip(lower=0.0)


def compute_converter_loading_series(
    n: pypsa.Network, grid: dict[str, Any], link_map: dict[str, tuple[str, str]]
) -> pd.Series:
    caps = {c["id"]: float(c.get("converter_gw", 0.0)) * 1000.0 for c in grid.get("converters", [])}
    conv_flow = {cid: pd.Series(0.0, index=n.snapshots) for cid in caps}
    for link_id, (from_conv, to_conv) in link_map.items():
        if link_id not in n.links_t.p0.columns:
            continue
        flow = n.links_t.p0[link_id].abs()
        eff = float(n.links.at[link_id, "efficiency"]) if link_id in n.links.index else 1.0
        if from_conv in conv_flow:
            conv_flow[from_conv] = conv_flow[from_conv] + flow
        if to_conv in conv_flow:
            conv_flow[to_conv] = conv_flow[to_conv] + flow * eff
    max_series = pd.Series(0.0, index=n.snapshots)
    for cid, series in conv_flow.items():
        cap = caps.get(cid, 0.0)
        if cap <= 0:
            continue
        max_series = np.maximum(max_series, series / cap * 100.0)
    return max_series.clip(lower=0.0)


def top_stress_hours(inputs: dict[str, Any], n: int = 8, total: int = 24) -> set[pd.Timestamp]:
    snap = _snapshots()
    wind = inputs["wind_onshore_pu"]["DE_N"] + inputs["wind_offshore_pu"]["DE_N"]
    solar = inputs["solar_pu"]["DE_S"]
    total_load = inputs["load_mw"].sum(axis=1)
    chosen: set[pd.Timestamp] = set()
    for series in (wind, solar, total_load):
        vals = pd.Series(series.values, index=snap)
        chosen.update(vals.nlargest(n).index.tolist())
    if len(chosen) < total:
        vals = pd.Series(total_load.values, index=snap)
        for ts in vals.nlargest(200).index:
            chosen.add(ts)
            if len(chosen) >= total:
                break
    return set(sorted(chosen)[:total])


def run_n1_screening(
    grid: dict[str, Any],
    inputs: dict[str, Any],
    mode: str,
    stage: int,
    top_hours: set[pd.Timestamp],
) -> dict[str, Any]:
    critical_ac = [e["id"] for e in grid["ac_edges"] if e.get("coupling")]
    critical_links = [e["id"] for e in grid.get("hvdc_edges", []) if e["id"] in {"hvdc_suedlink", "hvdc_suedostlink"}]
    critical_conv = ["cv_nue", "cv_drs", "cv_prg"]
    link_map = _link_converter_map(grid, mode, stage)
    hours = pd.DatetimeIndex(sorted(top_hours))
    worst_ac = 0.0
    worst_conv = 0.0
    worst_id: str | None = None
    overloaded_hours = 0
    failed_contingencies: list[dict[str, str]] = []
    contingencies = [("line", cid) for cid in critical_ac] + [("link", cid) for cid in critical_links] + [("conv", cid) for cid in critical_conv]
    for kind, cid in contingencies:
        sub, _ = build_network(grid, inputs, mode=mode, stage=stage, copperplate=False, snapshots=hours)
        if kind == "line":
            if cid not in sub.lines.index:
                continue
            sub.lines.loc[cid, "s_nom"] = 0.0
        elif kind == "link":
            disabled = list(_directed_link_ids(cid))
            if not any(lid in sub.links.index for lid in disabled):
                continue
            for lid in disabled:
                if lid in sub.links.index:
                    sub.links.loc[lid, "p_nom"] = 0.0
        else:
            incident = [lid for lid, (a, b) in link_map.items() if a == cid or b == cid]
            if not any(lid in sub.links.index for lid in incident):
                continue
            for lid in incident:
                if lid in sub.links.index:
                    sub.links.loc[lid, "p_nom"] = 0.0
        try:
            solve_lopf(sub, f"N-1 {kind}:{cid}", grid=grid, link_map=link_map, enforce_converter_limits=True)
        except Exception as exc:  # fail-closed: never silently skip a contingency
            failed_contingencies.append({"contingency": f"{kind}:{cid}", "error": str(exc)})
            del sub
            continue
        ac_series = compute_ac_loading_series(sub)
        conv_series = compute_converter_loading_series(sub, grid, link_map)
        max_ac = float(ac_series.max()) if len(ac_series) else 0.0
        max_conv = float(conv_series.max()) if len(conv_series) else 0.0
        if max_ac > worst_ac:
            worst_ac = max_ac
            worst_id = cid
        if max_conv > worst_conv:
            worst_conv = max_conv
            if worst_id is None or max_conv > max(worst_ac, 0.0):
                worst_id = cid
        overloaded_hours += int(((ac_series > 100.05) | (conv_series > 100.05)).sum())
        del sub
    if failed_contingencies:
        raise RuntimeError(
            f"N-1-Screening unvollstaendig: {len(failed_contingencies)} Kontingenz(en) fehlgeschlagen: "
            + "; ".join(f"{x['contingency']}={x['error']}" for x in failed_contingencies[:5])
        )
    return {
        "max_loading_ac_n1_pct": round(worst_ac, 2),
        "max_loading_converter_n1_pct": round(worst_conv, 2),
        "n1_overloaded_hours_count": int(overloaded_hours),
        "n1_worst_contingency_id": worst_id,
    }


def _attach_scalars(nc_path: Path, scalars: dict[str, Any]) -> None:
    with xr.open_dataset(nc_path) as ds:
        ds = ds.load()
    for key, value in scalars.items():
        if isinstance(value, (int, float)) and not isinstance(value, bool) and np.isfinite(float(value)):
            ds[key] = xr.DataArray(float(value))
        elif value is not None:
            ds.attrs[key] = str(value)
    tmp = nc_path.with_suffix(".tmp.nc")
    ds.to_netcdf(tmp)
    tmp.replace(nc_path)


def _solve_network_case(
    grid: dict[str, Any],
    inputs: dict[str, Any],
    mode: str,
    copperplate: bool,
    stage: int,
    label: str,
    netcdf_path: Path | None = None,
    cache_dir: Path | None = None,
    reuse_cache: bool = False,
) -> dict[str, Any]:
    import pickle
    import time
    cache_file = (cache_dir / f"cache_{label}.pkl") if cache_dir is not None else None
    if reuse_cache and cache_file is not None and cache_file.exists():
        if netcdf_path is None or netcdf_path.exists():
            with cache_file.open("rb") as fh:
                cached = pickle.load(fh)
            print(f"REUSE {label} objective={cached['objective']:.3f}", flush=True)
            return cached
    print(f"START {label}", flush=True)
    t0 = time.time()
    n, meta = build_network(grid, inputs, mode=mode, stage=stage, copperplate=copperplate)
    obj = solve_lopf(
        n, label, grid=grid, link_map=meta["converter_link_map"],
        enforce_converter_limits=(not copperplate),
    )
    p_gen = n.generators_t.p.copy()
    curtailment = compute_curtailment_gwh(n)
    ac_series = compute_ac_loading_series(n)
    conv_series = compute_converter_loading_series(n, grid, meta["converter_link_map"])
    pv = compute_pv_metrics(n, meta) if mode == "joint_tsb_stage5" else (0.0, 0.0)
    if netcdf_path is not None:
        n.export_to_netcdf(str(netcdf_path))
    result = {
        "objective": obj,
        "p_gen": p_gen,
        "curtailment_gwh": curtailment,
        "max_ac_n0": float(ac_series.max()) if len(ac_series) else 0.0,
        "max_conv_n0": float(conv_series.max()) if len(conv_series) else 0.0,
        "pv_self": pv[0],
        "pv_cov": pv[1],
    }
    del n
    import gc
    gc.collect()
    if cache_file is not None:
        cache_dir.mkdir(parents=True, exist_ok=True)
        with cache_file.open("wb") as fh:
            pickle.dump(result, fh, protocol=pickle.HIGHEST_PROTOCOL)
    print(f"DONE {label} objective={obj:.3f} time={time.time() - t0:.1f}s", flush=True)
    return result


def _load_cache(path: Path) -> dict[str, Any]:
    import pickle
    if not path.exists():
        raise FileNotFoundError(
            f"Cache fehlt: {path}. Zuerst die vier Szenario-Schritte "
            "(baseline_mkt, baseline_net, joint_mkt, joint_net) als eigene Prozesse ausführen."
        )
    with path.open("rb") as fh:
        return pickle.load(fh)


def _run_n1_and_summary(args: argparse.Namespace, grid: dict[str, Any], inputs: dict[str, Any],
                        manifest_sha: str, run_timestamp: str) -> None:
    cache_dir = args.out_dir
    base_nc = args.out_dir / "baseline_nep.nc"
    joint_nc = args.out_dir / "joint_tsb_stage5.nc"
    for path in (base_nc, joint_nc):
        if not path.exists():
            raise FileNotFoundError(f"NetCDF-Artefakt fehlt: {path}")
    base_mkt = _load_cache(cache_dir / "cache_baseline_market.pkl")
    base_net = _load_cache(cache_dir / "cache_baseline_network.pkl")
    joint_mkt = _load_cache(cache_dir / "cache_joint_market.pkl")
    joint_net = _load_cache(cache_dir / "cache_joint_network.pkl")

    top_hours = top_stress_hours(inputs)
    n1_cache = args.out_dir / "cache_n1.json"
    if args.skip_n1:
        n1 = {
            "max_loading_ac_n1_pct": None, "max_loading_converter_n1_pct": None,
            "n1_overloaded_hours_count": None, "n1_worst_contingency_id": None,
        }
    elif args.reuse_cache and n1_cache.exists():
        n1 = json.loads(n1_cache.read_text(encoding="utf-8"))
        print("REUSE n1_screening", flush=True)
    else:
        print("START n1_screening", flush=True)
        n1 = run_n1_screening(grid, inputs, "joint_tsb_stage5", args.stage, top_hours)
        n1_cache.write_text(json.dumps(n1, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        print("DONE n1_screening", flush=True)

    rd_base_gwh = compute_redispatch_gwh(
        type("_N", (), {"generators_t": type("_T", (), {"p": base_net["p_gen"]})()})(),
        type("_N", (), {"generators_t": type("_T", (), {"p": base_mkt["p_gen"]})()})(),
    )
    rd_joint_gwh = compute_redispatch_gwh(
        type("_N", (), {"generators_t": type("_T", (), {"p": joint_net["p_gen"]})()})(),
        type("_N", (), {"generators_t": type("_T", (), {"p": joint_mkt["p_gen"]})()})(),
    )
    rd_relief_gwh = rd_base_gwh - rd_joint_gwh
    curt_base = base_net["curtailment_gwh"]
    curt_joint = joint_net["curtailment_gwh"]
    curt_reduction = curt_base - curt_joint
    pv_self, pv_cov = joint_net["pv_self"], joint_net["pv_cov"]
    max_ac_n0 = joint_net["max_ac_n0"]
    max_conv_n0 = joint_net["max_conv_n0"]
    obj_base_mkt = base_mkt["objective"]
    obj_base_net = base_net["objective"]
    obj_joint_mkt = joint_mkt["objective"]
    obj_joint_net = joint_net["objective"]

    base_metrics = {
        "redispatch_gwh_a": round(rd_base_gwh, 3),
        "redispatch_mio_a": round(rd_base_gwh * (REDISPATCH_COST_EUR_PER_MWH / 1000.0), 3),
        "curtailment_gwh_a": round(curt_base, 3),
        "system_cost_mio_a": round(obj_base_net / 1e6, 3),
    }
    joint_metrics = {
        "redispatch_gwh_a": round(rd_joint_gwh, 3),
        "redispatch_mio_a": round(rd_joint_gwh * (REDISPATCH_COST_EUR_PER_MWH / 1000.0), 3),
        "curtailment_gwh_a": round(curt_joint, 3),
        "system_cost_mio_a": round(obj_joint_net / 1e6, 3),
        "pv_self_consumption_8760h_pct": round(pv_self, 2),
        "pv_load_coverage_8760h_pct": round(pv_cov, 2),
        "max_loading_ac_n0_pct": round(max_ac_n0, 2),
        "max_loading_converter_n0_pct": round(max_conv_n0, 2),
        **{k: (round(v, 2) if isinstance(v, float) else v) for k, v in n1.items()},
    }
    metrics = {
        "redispatch_relief_gwh_a": round(rd_relief_gwh, 3),
        "redispatch_relief_mio_a": round(rd_relief_gwh * (REDISPATCH_COST_EUR_PER_MWH / 1000.0), 3),
        "system_cost_delta_mio_a": round((obj_base_net - obj_joint_net) / 1e6, 3),
        "curtailment_reduction_gwh_a": round(curt_reduction, 3),
        "pv_self_consumption_8760h_pct": round(pv_self, 2),
        "pv_load_coverage_8760h_pct": round(pv_cov, 2),
        "max_loading_ac_n0_pct": round(max_ac_n0, 2),
        "max_loading_ac_n1_pct": n1["max_loading_ac_n1_pct"],
        "max_loading_converter_n0_pct": round(max_conv_n0, 2),
        "max_loading_converter_n1_pct": n1["max_loading_converter_n1_pct"],
        "n1_overloaded_hours_count": n1["n1_overloaded_hours_count"],
        "n1_worst_contingency_id": n1["n1_worst_contingency_id"],
    }

    _attach_scalars(base_nc, base_metrics)
    _attach_scalars(joint_nc, {**joint_metrics, **metrics})

    summary = {
        "model_class": "pypsa_23zone_overlay",
        "scope": "23_zone_8760h_dc_lopf_not_full_pypsa_eur",
        "provenance": {
            "pypsa_version": str(pypsa.__version__),
            "solver": "highs",
            "solver_method": "dual_simplex" if HIGHS_OPTIONS.get("solver") == "simplex" else str(HIGHS_OPTIONS.get("solver")),
            "highs_options": dict(HIGHS_OPTIONS),
            "weather_year": 2019,
            "snapshots": 8760,
            "seed": SEED,
            "stage": args.stage,
            "input_manifest_sha256": manifest_sha,
            "grid_sha256": sha256_file(args.grid),
            "baseline_nc_sha256": sha256_file(base_nc),
            "joint_nc_sha256": sha256_file(joint_nc),
            "generated_at_utc": run_timestamp,
            "model_name": "pypsa_23zone_overlay",
            "not_full_pypsa_eur": True,
        },
        "assumptions": {
            "redispatch_cost_eur_per_mwh": REDISPATCH_COST_EUR_PER_MWH,
            "redispatch_cost_status": "[Modellannahme] 120 EUR/MWh (Sensitivitaets-/Methodenannahme, kein kalibrierter Marktpreis)",
            "voll_eur_per_mwh": VOLL_EUR_PER_MWH,
            "co2_price_eur_per_t": CO2_PRICE_EUR_PER_T,
            "n1_scope": "top-24-Stresstunden, kritische Kuppelleitungen/HGUE/Konverter; Fehler fail-closed",
        },
        "inputs": {
            "capacity_years": inputs["capacity_years"],
            "capacity_fallbacks": inputs["capacity_fallbacks"],
            "gapfill": inputs["gapfill_meta"],
            "stage5_traffic": inputs["stage5"],
        },
        "baseline": base_metrics,
        "joint": joint_metrics,
        "metrics": metrics,
        "objective_eur_a": {
            "baseline_market": round(obj_base_mkt, 3),
            "baseline_network": round(obj_base_net, 3),
            "joint_market": round(obj_joint_mkt, 3),
            "joint_network": round(obj_joint_net, 3),
        },
    }
    out_json = args.out_dir / "pypsa_23zone_summary.json"
    out_json.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"OK: {out_json} (artifact_sha256={sha256_file(out_json)[:12]}…)")


def main() -> None:
    parser = argparse.ArgumentParser(description="23-Zonen-PyPSA-8760h-Kalibrierungslauf (OOM-gehärtet, ein Szenario je Prozess)")
    parser.add_argument("--grid", type=Path, default=DEFAULT_GRID)
    parser.add_argument("--manifest", type=Path, default=DEFAULT_MANIFEST)
    parser.add_argument("--out-dir", type=Path, default=DEFAULT_OUT_DIR)
    parser.add_argument("--stage", type=int, default=5)
    parser.add_argument("--dry-run", action="store_true", help="Prüft nur Manifest, Netzaufbau & Schema")
    parser.add_argument("--skip-n1", action="store_true", help="N-1-Screening überspringen (nur Debug)")
    parser.add_argument("--run-timestamp-utc", default=None)
    parser.add_argument("--reuse-cache", action="store_true", help="Zwischenergebnisse aus outputs/cache_*.pkl wiederverwenden")
    parser.add_argument(
        "--scenario",
        choices=["baseline_mkt", "baseline_net", "joint_mkt", "joint_net", "n1_and_summary"],
        default=None,
        help="Genau ein Szenario in diesem Prozess rechnen (OOM-Härtung); "
             "n1_and_summary führt N-1-Screening + Summary aus.",
    )
    args = parser.parse_args()
    if not args.scenario and not args.dry_run:
        parser.error("--scenario ist erforderlich (oder --dry-run); "
                     "für alle Schritte sequenziell: calibration/pypsa/run_all_scenarios.sh")

    grid = json.loads(args.grid.read_text(encoding="utf-8"))
    manifest, manifest_sha = load_and_verify_manifest(args.manifest)
    inputs = load_2019_inputs(grid, manifest, args.manifest.parent)
    args.out_dir.mkdir(parents=True, exist_ok=True)

    if args.dry_run:
        n_base, meta_base = build_network(grid, inputs, mode="baseline_nep", stage=args.stage)
        n_joint, meta_joint = build_network(grid, inputs, mode="joint_tsb_stage5", stage=args.stage)
        print(
            f"DRY-RUN OK: {len(grid['zones'])} Zonen, {len(n_base.lines)} AC-Linien, "
            f"{len(n_base.links)} Basis-HGÜ-Links, {len(n_joint.links)} Joint-Links, "
            f"{len(n_joint.generators)} Generatoren, {len(n_joint.storage_units)} Speicher, "
            f"Manifest-SHA {manifest_sha[:12]}…, TSB-Last {inputs['stage5']['tsb_load_mw']} MW"
        )
        return

    run_timestamp = (args.run_timestamp_utc or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")).strip()
    cache_dir = args.out_dir
    sc = args.scenario
    if sc == "baseline_mkt":
        _solve_network_case(grid, inputs, "baseline_nep", True, args.stage, "baseline_market",
                            cache_dir=cache_dir, reuse_cache=args.reuse_cache)
    elif sc == "baseline_net":
        _solve_network_case(grid, inputs, "baseline_nep", False, args.stage, "baseline_network",
                            args.out_dir / "baseline_nep.nc", cache_dir=cache_dir, reuse_cache=args.reuse_cache)
    elif sc == "joint_mkt":
        _solve_network_case(grid, inputs, "joint_tsb_stage5", True, args.stage, "joint_market",
                            cache_dir=cache_dir, reuse_cache=args.reuse_cache)
    elif sc == "joint_net":
        _solve_network_case(grid, inputs, "joint_tsb_stage5", False, args.stage, "joint_network",
                            args.out_dir / "joint_tsb_stage5.nc", cache_dir=cache_dir, reuse_cache=args.reuse_cache)
    elif sc == "n1_and_summary":
        _run_n1_and_summary(args, grid, inputs, manifest_sha, run_timestamp)
    else:  # pragma: no cover - argparse choices makes this unreachable
        parser.error(f"Unbekanntes Szenario: {sc}")


if __name__ == "__main__":
    main()
