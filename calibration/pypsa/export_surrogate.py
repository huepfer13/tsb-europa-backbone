#!/usr/bin/env python3
"""Offline export of PyPSA-Eur 8760h calibration results into the TSB surrogate SSOT.

Real mode (requires the pinned environment from calibration/pypsa/environment.yml):
    python3 calibration/pypsa/export_surrogate.py \
        --baseline calibration/pypsa/outputs/baseline_nep.nc \
        --joint calibration/pypsa/outputs/joint_tsb_stage5.nc \
        --pypsa-eur-version v2025.x
reads the two solved PyPSA-Eur NetCDF results, deterministically derives the
redispatch savings band (min/base/max), curtailment reduction and remaining
reverse-CBA gap, hashes the inputs and writes data/calibration_surrogate.json
with status="calibrated".

Dry-run mode (stdlib only, no PyPSA/xarray needed; used by CI):
    python3 calibration/pypsa/export_surrogate.py --dry-run
reads calibration/pypsa/tests/fixture_summary.json (synthetic fixture), computes
the same deterministic summary and prints OK WITHOUT touching
data/calibration_surrogate.json. Pass --out <path> explicitly to write the
synthetic result somewhere (e.g. in a unit test).

NetCDF summary contract (documented in calibration/pypsa/README.md):
  baseline_nep.nc:
    - scalar variable/attr redispatch_mio_a
    - scalar variable/attr curtailment_gwh_a
  joint_tsb_hvdc.nc:
    - scalar variable/attr redispatch_mio_a (or redispatch_mio_a_base)
    - scalar variable/attr curtailment_gwh_a
    - optional scalar variables/attrs redispatch_mio_a_min/_max; if absent the
      savings band is derived from tsb_calibration.sensitivity_band_pct in the
      YAML config (default 20 %).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import os
import sys
from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
DEFAULT_CONFIG = ROOT / "calibration/pypsa/config.tsb_23zones.yaml"
DEFAULT_FIXTURE = ROOT / "calibration/pypsa/tests/fixture_summary.json"
DEFAULT_BASELINE = ROOT / "calibration/pypsa/outputs/baseline_nep.nc"
DEFAULT_JOINT = ROOT / "calibration/pypsa/outputs/joint_tsb_stage5.nc"
DEFAULT_OUT = ROOT / "data/calibration_surrogate.json"
DEFAULT_MANIFEST = ROOT / "calibration/pypsa/input_manifest.json"
CANONICAL_METRICS = ROOT / "data/canonical_metrics.json"
TRAFFIC_DEFAULT = {
    "status": "not_started",
    "corridor": "A3_A6_Sengenthal_Feucht_Nuernberg_Regensburg",
    "shift_curves": [],
}


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def artifact_digest(input_paths: list[Path]) -> str:
    """SHA-256 over newline-joined SHA-256 digests of the ordered input artifacts."""
    parts = [sha256_file(p) for p in input_paths]
    h = hashlib.sha256()
    h.update(("\n".join(parts) + "\n").encode("ascii"))
    return h.hexdigest()


def round2(value: float) -> float:
    return float(Decimal(str(round(float(value), 10))).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def round1(value: float) -> float:
    return float(Decimal(str(round(float(value), 10))).quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))


def round3(value: float) -> float:
    return float(Decimal(str(round(float(value), 10))).quantize(Decimal("0.001"), rounding=ROUND_HALF_UP))


def require_finite(value, label: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"{label} muss eine Zahl sein, erhalten: {value!r}")
    out = float(value)
    if not math.isfinite(out):
        raise ValueError(f"{label} muss endlich sein, erhalten: {value!r}")
    return out


def load_reference_gap() -> float:
    data = json.loads(CANONICAL_METRICS.read_text(encoding="utf-8"))
    try:
        value = data["reverse_cba"]["annual_benefit_gap_to_bcr_1_mio_a"]["pareto_ccc_bc"]
    except (KeyError, TypeError) as exc:
        raise RuntimeError("reverse_cba.annual_benefit_gap_to_bcr_1_mio_a.pareto_ccc_bc fehlt in canonical_metrics.json") from exc
    return round1(require_finite(value, "reverse_cba reference gap"))


def compute_surrogate(
    *,
    baseline_redispatch: float,
    baseline_curtailment: float,
    joint_redispatch: dict,
    joint_curtailment: float,
    reference_gap: float,
    pypsa_eur_version: str,
    solver: str,
    weather_year: int,
    run_timestamp_utc: str,
    config_sha256: str,
    artifact_sha256: str,
    traffic: dict | None = None,
) -> dict:
    b_red = require_finite(baseline_redispatch, "baseline redispatch")
    b_curt = require_finite(baseline_curtailment, "baseline curtailment")
    j_base = require_finite(joint_redispatch["base"], "joint redispatch base")
    j_min = require_finite(joint_redispatch["min"], "joint redispatch min")
    j_max = require_finite(joint_redispatch["max"], "joint redispatch max")
    j_curt = require_finite(joint_curtailment, "joint curtailment")
    if not (j_min <= j_base <= j_max):
        raise ValueError("joint redispatch muss min <= base <= max erfüllen")
    savings_min = round2(b_red - j_max)
    savings_base = round2(b_red - j_base)
    savings_max = round2(b_red - j_min)
    if not (savings_min <= savings_base <= savings_max):
        raise ValueError("Redispatch-Einsparung muss min <= base <= max erfüllen")
    curtailment_reduction = round2(b_curt - j_curt)
    remaining_gap = round1(reference_gap - savings_base)
    return {
        "schema_version": "1.0.0",
        "status": "calibrated",
        "provenance": {
            "pypsa_eur_version": pypsa_eur_version,
            "solver": solver,
            "weather_year": int(weather_year),
            "config_sha256": config_sha256,
            "run_timestamp_utc": run_timestamp_utc,
            "artifact_sha256": artifact_sha256,
        },
        "power_8760h": {
            "zones_count": 23,
            "baseline_redispatch_mio_a": round2(b_red),
            "tsb_hvdc_redispatch_savings_mio_a": {
                "min": savings_min,
                "base": savings_base,
                "max": savings_max,
            },
            "curtailment_reduction_gwh_a": curtailment_reduction,
            "reverse_cba_reference_gap_mio_a": reference_gap,
            "reverse_cba_gap_remaining_mio_a": remaining_gap,
        },
        "traffic_baulos0_sumo": traffic if traffic is not None else dict(TRAFFIC_DEFAULT),
    }


def _extract_fixture(fixture_path: Path) -> dict:
    raw = json.loads(fixture_path.read_text(encoding="utf-8"))
    baseline = raw["baseline_nep"]
    joint = raw["joint_tsb_hvdc"]
    joint_band = joint["redispatch_mio_a"]
    return {
        "baseline_redispatch": require_finite(baseline["redispatch_mio_a"], "fixture baseline redispatch"),
        "baseline_curtailment": require_finite(baseline["curtailment_gwh_a"], "fixture baseline curtailment"),
        "joint_redispatch": {
            "min": require_finite(joint_band["min"], "fixture joint redispatch min"),
            "base": require_finite(joint_band["base"], "fixture joint redispatch base"),
            "max": require_finite(joint_band["max"], "fixture joint redispatch max"),
        },
        "joint_curtailment": require_finite(joint["curtailment_gwh_a"], "fixture joint curtailment"),
        "pypsa_eur_version": str(raw.get("pypsa_eur_version") or "").strip(),
        "solver": str(raw.get("solver") or "").strip(),
        "weather_year": int(raw.get("weather_year", 2019)),
        "run_timestamp_utc": str(raw.get("run_timestamp_utc") or "").strip(),
    }


def _fallback_joint_band(baseline_redispatch: float, joint_base: float, band_pct: float) -> tuple[float, float]:
    """Symmetric sensitivity band around joint_base; savings stay ordered for either sign."""
    savings_base = baseline_redispatch - joint_base
    half_band = abs(savings_base) * (band_pct / 100.0)
    return joint_base - half_band, joint_base + half_band


def _read_config_band_pct(config_path: Path) -> float:
    try:
        import yaml  # type: ignore
    except ImportError:
        return 20.0
    parsed = yaml.safe_load(config_path.read_text(encoding="utf-8")) or {}
    band = (((parsed.get("tsb_calibration") or {}).get("sensitivity_band_pct")) or 20.0)
    return require_finite(band, "tsb_calibration.sensitivity_band_pct")


def _get_scalar(ds, names: list[str], label: str) -> float:
    for name in names:
        if name in ds.variables:
            arr = ds[name]
            if int(arr.size) != 1:
                raise ValueError(f"{label}: Variable {name} muss skalar sein (size={arr.size})")
            value = arr.values.reshape(-1)[0]
            return require_finite(float(value), f"{label}.{name}")
        if name in ds.attrs:
            return require_finite(ds.attrs[name], f"{label}.attrs[{name}]")
    raise KeyError(f"{label}: keine der erwarteten skalaren Variablen {names} gefunden")


def _extract_netcdf(baseline_path: Path, joint_path: Path, config_path: Path) -> dict:
    try:
        import xarray as xr  # type: ignore
    except ImportError as exc:  # pragma: no cover - only reached in real offline mode
        raise RuntimeError(
            "xarray/netcdf4 fehlen. Bitte die gepinnte Umgebung aus calibration/pypsa/environment.yml installieren."
        ) from exc
    if not baseline_path.exists() or not joint_path.exists():
        raise FileNotFoundError(
            f"NetCDF-Ergebnisse fehlen: {baseline_path} / {joint_path} (zuerst PyPSA-Eur-Läufe ausführen)"
        )
    band_pct = _read_config_band_pct(config_path)  # pragma: no cover
    with xr.open_dataset(baseline_path) as base_ds:  # pragma: no cover
        b_red = _get_scalar(base_ds, ["redispatch_mio_a", "redispatch_cost_mio_a"], "baseline_nep")
        b_curt = _get_scalar(base_ds, ["curtailment_gwh_a", "curtailment_gwh"], "baseline_nep")
    with xr.open_dataset(joint_path) as joint_ds:  # pragma: no cover
        j_base = _get_scalar(joint_ds, ["redispatch_mio_a_base", "redispatch_mio_a", "redispatch_cost_mio_a"], "joint_tsb_hvdc")
        j_curt = _get_scalar(joint_ds, ["curtailment_gwh_a", "curtailment_gwh"], "joint_tsb_hvdc")
        try:
            j_min = _get_scalar(joint_ds, ["redispatch_mio_a_min"], "joint_tsb_hvdc")
            j_max = _get_scalar(joint_ds, ["redispatch_mio_a_max"], "joint_tsb_hvdc")
        except KeyError:
            j_min, j_max = _fallback_joint_band(b_red, j_base, band_pct)
        return {
            "baseline_redispatch": b_red,
            "baseline_curtailment": b_curt,
            "joint_redispatch": {"min": j_min, "base": j_base, "max": j_max},
            "joint_curtailment": j_curt,
        }


def load_existing_traffic(out_path: Path) -> dict:
    try:
        data = json.loads(out_path.read_text(encoding="utf-8"))
        traffic = data.get("traffic_baulos0_sumo")
        if isinstance(traffic, dict) and {"status", "corridor", "shift_curves"} <= set(traffic.keys()):
            return traffic
    except Exception:
        pass
    return dict(TRAFFIC_DEFAULT)


def write_output(path: Path, surrogate: dict) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(surrogate, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def validate_calibrated_surrogate(surrogate: dict, config_path: Path, reference_gap: float) -> None:
    if surrogate.get("schema_version") != "1.0.0":
        raise ValueError("schema_version muss 1.0.0 sein")
    if surrogate.get("status") != "calibrated":
        raise ValueError("status muss calibrated sein")
    prov = surrogate["provenance"]
    for key in ("pypsa_eur_version", "solver", "run_timestamp_utc", "artifact_sha256"):
        value = prov.get(key)
        if not isinstance(value, str) or not value.strip():
            raise ValueError(f"provenance.{key} muss nicht-leer sein")
    if prov.get("weather_year") != 2019:
        raise ValueError("provenance.weather_year muss 2019 sein")
    if prov.get("config_sha256") != sha256_file(config_path):
        raise ValueError("provenance.config_sha256 passt nicht zur config.tsb_23zones.yaml")
    p = surrogate["power_8760h"]
    savings = p["tsb_hvdc_redispatch_savings_mio_a"]
    base = require_finite(savings.get("base"), "savings.base")
    require_finite(savings.get("min"), "savings.min")
    require_finite(savings.get("max"), "savings.max")
    require_finite(p.get("baseline_redispatch_mio_a"), "baseline_redispatch_mio_a")
    require_finite(p.get("curtailment_reduction_gwh_a"), "curtailment_reduction_gwh_a")
    remaining = require_finite(p.get("reverse_cba_gap_remaining_mio_a"), "reverse_cba_gap_remaining_mio_a")
    ref = require_finite(p.get("reverse_cba_reference_gap_mio_a"), "reverse_cba_reference_gap_mio_a")
    if abs(ref - reference_gap) > 1e-9:
        raise ValueError("reverse_cba_reference_gap_mio_a weicht von canonical_metrics.json ab")
    expected = round1(ref - base)
    if abs(remaining - expected) > 1e-9:
        raise ValueError(f"reverse_cba_gap_remaining_mio_a={remaining} != round({ref} - {base}, 1)={expected}")


POWER_GRID_METRICS = [
    "redispatch_relief_gwh_a", "redispatch_relief_mio_a", "system_cost_delta_mio_a",
    "curtailment_reduction_gwh_a", "pv_self_consumption_8760h_pct", "pv_load_coverage_8760h_pct",
    "max_loading_ac_n0_pct", "max_loading_ac_n1_pct", "max_loading_converter_n0_pct",
    "max_loading_converter_n1_pct", "n1_overloaded_hours_count", "n1_worst_contingency_id",
]


def _has_23zone_outputs(baseline_path: Path, joint_path: Path) -> bool:
    try:
        import xarray as xr  # type: ignore
        with xr.open_dataset(joint_path) as ds:
            return "redispatch_relief_gwh_a" in ds.variables or "redispatch_relief_gwh_a" in ds.attrs
    except Exception:
        return False


def _get_optional_scalar(ds, name: str):
    if name in ds.variables and int(ds[name].size) == 1:
        return ds[name].values.reshape(-1)[0].item()
    if name in ds.attrs:
        return ds.attrs[name]
    return None


def build_power_grid_block(
    *,
    baseline_path: Path,
    joint_path: Path,
    manifest_path: Path,
    config_path: Path,
    summary_path: Path,
    service_commit: str | None = None,
) -> dict:
    """Builds the new power_grid_pypsa block from 23-zone NetCDF outputs + run summary."""
    try:
        import xarray as xr  # type: ignore
    except ImportError as exc:
        raise RuntimeError("xarray/netcdf4 fehlen für den 23-Zonen-Export") from exc
    if not baseline_path.exists() or not joint_path.exists():
        raise FileNotFoundError(f"23-Zonen-NetCDF fehlt: {baseline_path} / {joint_path}")
    if not manifest_path.exists():
        raise FileNotFoundError(f"input_manifest.json fehlt: {manifest_path}")
    if not summary_path.exists():
        raise FileNotFoundError(f"PyPSA-23-Zonen-Summary fehlt: {summary_path}")
    summary = json.loads(summary_path.read_text(encoding="utf-8"))
    prov_s = summary.get("provenance") or {}
    if summary.get("model_class") != "pypsa_23zone_overlay":
        raise ValueError("Summary model_class muss pypsa_23zone_overlay sein")
    if summary.get("scope") != "23_zone_8760h_dc_lopf_not_full_pypsa_eur":
        raise ValueError("Summary scope ungueltig")
    manifest_sha = sha256_file(manifest_path)
    if prov_s.get("input_manifest_sha256") != manifest_sha:
        raise ValueError("Summary input_manifest_sha256 passt nicht zu input_manifest.json")
    if prov_s.get("baseline_nc_sha256") and prov_s["baseline_nc_sha256"] != sha256_file(baseline_path):
        raise ValueError("baseline_nep.nc weicht von der im Lauf protokollierten SHA-256 ab")
    if prov_s.get("joint_nc_sha256") and prov_s["joint_nc_sha256"] != sha256_file(joint_path):
        raise ValueError("joint_tsb_stage5.nc weicht von der im Lauf protokollierten SHA-256 ab")

    summary_metrics = summary.get("metrics")
    if not isinstance(summary_metrics, dict):
        raise ValueError("Summary metrics fehlen")
    summary_baseline = summary.get("baseline") or {}
    summary_joint = summary.get("joint") or {}
    if not isinstance(summary_baseline, dict) or not isinstance(summary_joint, dict):
        raise ValueError("Summary baseline/joint fehlen")

    with xr.open_dataset(baseline_path) as base_ds:
        for key in ("redispatch_gwh_a", "redispatch_mio_a", "curtailment_gwh_a", "system_cost_mio_a"):
            raw = _get_optional_scalar(base_ds, key)
            if raw is None or isinstance(raw, (str, bool)):
                raise ValueError(f"baseline_nep.nc: Skalar {key} fehlt")
            value = require_finite(float(raw), f"baseline_nep.nc.{key}")
            expected = require_finite(summary_baseline.get(key), f"summary.baseline.{key}")
            if abs(value - expected) > 1e-3:
                raise ValueError(
                    f"baseline_nep.nc.{key}={value} inkonsistent zu Summary ({expected})"
                )

    with xr.open_dataset(joint_path) as ds:
        raw_metrics: dict[str, Any] = {}
        for key in POWER_GRID_METRICS:
            raw_metrics[key] = _get_optional_scalar(ds, key)
        metrics: dict[str, Any] = {}
        for key in POWER_GRID_METRICS:
            value = raw_metrics[key]
            if key == "n1_worst_contingency_id":
                if value is None:
                    raise ValueError("joint_tsb_stage5.nc: n1_worst_contingency_id fehlt (N-1-Lauf vollständig ausführen)")
                metrics[key] = str(value)
                continue
            if value is None:
                raise ValueError(f"joint_tsb_stage5.nc: Skalar {key} fehlt (N-1-Lauf vollständig ausführen)")
            numeric = require_finite(float(value), f"joint_tsb_stage5.nc.{key}")
            if key == "n1_overloaded_hours_count":
                rounded = int(round(numeric))
                if abs(numeric - rounded) > 1e-6:
                    raise ValueError("joint_tsb_stage5.nc.n1_overloaded_hours_count muss ganzzahlig sein")
                metrics[key] = rounded
            elif key in {
                "redispatch_relief_gwh_a", "redispatch_relief_mio_a",
                "system_cost_delta_mio_a", "curtailment_reduction_gwh_a",
            }:
                metrics[key] = round3(numeric)
            else:
                metrics[key] = round2(numeric)
        for key in ("redispatch_gwh_a", "redispatch_mio_a", "curtailment_gwh_a",
                    "system_cost_mio_a", "pv_self_consumption_8760h_pct",
                    "pv_load_coverage_8760h_pct", "max_loading_ac_n0_pct",
                    "max_loading_converter_n0_pct"):
            raw = _get_optional_scalar(ds, key)
            if raw is None or isinstance(raw, (str, bool)):
                raise ValueError(f"joint_tsb_stage5.nc: Skalar {key} fehlt")
            value = require_finite(float(raw), f"joint_tsb_stage5.nc.{key}")
            expected = require_finite(summary_joint.get(key), f"summary.joint.{key}")
            if abs(value - expected) > 1e-3:
                raise ValueError(
                    f"joint_tsb_stage5.nc.{key}={value} inkonsistent zu Summary ({expected})"
                )

    for key, formatted in metrics.items():
        if key == "n1_worst_contingency_id":
            expected = summary_metrics.get(key)
            if str(expected) != formatted:
                raise ValueError(
                    f"Summary metrics.{key}={expected!r} inkonsistent zu NetCDF ({formatted!r})"
                )
            continue
        expected_raw = summary_metrics.get(key)
        if expected_raw is None or isinstance(expected_raw, bool):
            raise ValueError(f"Summary metrics.{key} fehlt")
        expected = float(expected_raw)
        if abs(expected - float(formatted)) > 1e-6:
            raise ValueError(
                f"Summary metrics.{key}={expected} inkonsistent zu NetCDF ({formatted})"
            )

    expected_mio = round3(metrics["redispatch_relief_gwh_a"] * 0.12)
    if abs(metrics["redispatch_relief_mio_a"] - expected_mio) > 1e-6:
        raise ValueError(
            f"redispatch_relief_mio_a={metrics['redispatch_relief_mio_a']} != "
            f"round(redispatch_relief_gwh_a*0.12,3)={expected_mio}"
        )

    pypsa_version = str(prov_s.get("pypsa_version") or "").strip()
    if not pypsa_version:
        raise ValueError("provenance.pypsa_version fehlt im Summary")
    generated_at = str(prov_s.get("generated_at_utc") or "").strip()
    if not generated_at:
        raise ValueError("provenance.generated_at_utc fehlt im Summary")
    artifact_sha = artifact_digest([config_path, manifest_path, baseline_path, joint_path])
    return {
        "status": "calibrated",
        "model_class": "pypsa_23zone_overlay",
        "scope": "23_zone_8760h_dc_lopf_not_full_pypsa_eur",
        "provenance": {
            "pypsa_version": pypsa_version,
            "solver": str(prov_s.get("solver") or "highs"),
            "solver_method": str(prov_s.get("solver_method") or "dual_simplex"),
            "weather_year": int(prov_s.get("weather_year", 2019)),
            "snapshots": int(prov_s.get("snapshots", 8760)),
            "seed": int(prov_s.get("seed", 20261227)),
            "input_manifest_sha256": manifest_sha,
            "artifact_sha256": artifact_sha,
            "generated_at_utc": generated_at,
        },
        "metrics": metrics,
    }


def validate_power_grid_block(block: dict, *, baseline_path: Path, joint_path: Path,
                              manifest_path: Path, config_path: Path) -> None:
    if block.get("status") != "calibrated":
        raise ValueError("power_grid_pypsa.status muss calibrated sein")
    if block.get("model_class") != "pypsa_23zone_overlay":
        raise ValueError("power_grid_pypsa.model_class ungueltig")
    if block.get("scope") != "23_zone_8760h_dc_lopf_not_full_pypsa_eur":
        raise ValueError("power_grid_pypsa.scope ungueltig")
    prov = block.get("provenance") or {}
    if prov.get("input_manifest_sha256") != sha256_file(manifest_path):
        raise ValueError("power_grid_pypsa input_manifest_sha256 inkonsistent")
    if prov.get("artifact_sha256") != artifact_digest([config_path, manifest_path, baseline_path, joint_path]):
        raise ValueError("power_grid_pypsa artifact_sha256 inkonsistent")
    metrics = block.get("metrics") or {}
    if set(metrics.keys()) != set(POWER_GRID_METRICS):
        raise ValueError("power_grid_pypsa metrics Keys ungueltig")
    for key in POWER_GRID_METRICS:
        if key == "n1_worst_contingency_id":
            if not (metrics[key] is None or (isinstance(metrics[key], str) and metrics[key].strip())):
                raise ValueError("power_grid_pypsa n1_worst_contingency_id ungueltig")
        else:
            require_finite(metrics[key], f"power_grid_pypsa.metrics.{key}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Export PyPSA-Eur calibration results into data/calibration_surrogate.json")
    parser.add_argument("--dry-run", action="store_true", help="synthetische Fixture verwenden, ohne PyPSA/xarray und ohne SSOT zu schreiben")
    parser.add_argument("--baseline", default=None, help="Pfad zu baseline_nep.nc (Real-Modus)")
    parser.add_argument("--joint", default=None, help="Pfad zu joint_tsb_hvdc.nc (Real-Modus)")
    parser.add_argument("--config", default=str(DEFAULT_CONFIG), help="Pfad zur PyPSA-Eur-Konfiguration")
    parser.add_argument("--fixture", default=str(DEFAULT_FIXTURE), help="Pfad zur synthetischen Fixture (--dry-run)")
    parser.add_argument("--out", default=None, help="Zielpfad (Real-Modus default data/calibration_surrogate.json; --dry-run nur bei expliziter Angabe)")
    parser.add_argument("--pypsa-eur-version", default=None, help="PyPSA-Eur-Version/Commit des realen Laufs (oder ENV PYPSA_EUR_VERSION)")
    parser.add_argument("--solver", default="highs", help="Solver-Name für provenance (default: highs)")
    parser.add_argument("--run-timestamp-utc", default=None, help="ISO-8601-Zeitstempel des Laufs (default: jetzt UTC)")
    parser.add_argument("--weather-year", type=int, default=2019)
    parser.add_argument("--print-json", action="store_true", help="Surrogat-JSON auf stdout ausgeben")
    parser.add_argument("--model", choices=["auto", "pypsa-23zone", "pypsa-eur"], default="auto",
                        help="Exportmodell (auto erkennt 23-Zonen-NetCDF-Skalare)")
    parser.add_argument("--summary", default=None,
                        help="Pfad zur pypsa_23zone_summary.json (23-Zonen-Modell)")
    parser.add_argument("--manifest", default=str(DEFAULT_MANIFEST),
                        help="Pfad zur input_manifest.json (23-Zonen-Modell)")
    args = parser.parse_args(argv)

    config_path = Path(args.config).resolve()
    if not config_path.exists():
        raise SystemExit(f"FEHLER: Konfiguration fehlt: {config_path}")
    config_sha = sha256_file(config_path)
    reference_gap = load_reference_gap()

    if args.dry_run:
        fixture_path = Path(args.fixture).resolve()
        if not fixture_path.exists():
            raise SystemExit(f"FEHLER: Fixture fehlt: {fixture_path}")
        extracted = _extract_fixture(fixture_path)
        artifact_sha = artifact_digest([config_path, fixture_path])
        surrogate = compute_surrogate(
            baseline_redispatch=extracted["baseline_redispatch"],
            baseline_curtailment=extracted["baseline_curtailment"],
            joint_redispatch=extracted["joint_redispatch"],
            joint_curtailment=extracted["joint_curtailment"],
            reference_gap=reference_gap,
            pypsa_eur_version=extracted["pypsa_eur_version"],
            solver=extracted["solver"],
            weather_year=extracted["weather_year"],
            run_timestamp_utc=extracted["run_timestamp_utc"],
            config_sha256=config_sha,
            artifact_sha256=artifact_sha,
            traffic=dict(TRAFFIC_DEFAULT),
        )
        validate_calibrated_surrogate(surrogate, config_path, reference_gap)
        if args.out:
            out_path = Path(args.out).resolve()
            write_output(out_path, surrogate)
        if args.print_json:
            print(json.dumps(surrogate, ensure_ascii=False, indent=2))
        p = surrogate["power_8760h"]
        print(
            f"OK: export_surrogate.py --dry-run (synthetische Fixture, keine SSOT-Änderung) · "
            f"Redispatch-Einsparung {p['tsb_hvdc_redispatch_savings_mio_a']['min']}–{p['tsb_hvdc_redispatch_savings_mio_a']['max']} Mio. €/a "
            f"(base {p['tsb_hvdc_redispatch_savings_mio_a']['base']}) · Curtailment −{p['curtailment_reduction_gwh_a']} GWh/a · "
            f"Restlücke {p['reverse_cba_gap_remaining_mio_a']} Mio. €/a"
        )
        return 0

    baseline_path = Path(args.baseline).resolve() if args.baseline else DEFAULT_BASELINE
    joint_path = Path(args.joint).resolve() if args.joint else DEFAULT_JOINT
    out_path = Path(args.out).resolve() if args.out else DEFAULT_OUT
    model = args.model
    if model == "auto":
        model = "pypsa-23zone" if (baseline_path.exists() and joint_path.exists() and _has_23zone_outputs(baseline_path, joint_path)) else "pypsa-eur"
    if model == "pypsa-23zone":
        manifest_path = Path(args.manifest).resolve()
        summary_path = Path(args.summary).resolve() if args.summary else (baseline_path.parent / "pypsa_23zone_summary.json")
        block = build_power_grid_block(
            baseline_path=baseline_path, joint_path=joint_path,
            manifest_path=manifest_path, config_path=config_path,
            summary_path=summary_path,
        )
        validate_power_grid_block(
            block, baseline_path=baseline_path, joint_path=joint_path,
            manifest_path=manifest_path, config_path=config_path,
        )
        if not out_path.exists():
            raise SystemExit(f"FEHLER: bestehende Surrogat-SSOT fehlt: {out_path}")
        full = json.loads(out_path.read_text(encoding="utf-8"))
        full_before = json.loads(json.dumps(full))
        full["power_grid_pypsa"] = block
        for key in full_before:
            if key != "power_grid_pypsa" and full.get(key) != full_before.get(key):
                raise RuntimeError(f"Interner Guard: Block {key} würde verändert")
        write_output(out_path, full)
        if args.print_json:
            print(json.dumps(block, ensure_ascii=False, indent=2))
        print(
            f"OK: power_grid_pypsa in {out_path} geschrieben (status=calibrated, "
            f"redispatch_relief={block['metrics']['redispatch_relief_mio_a']} Mio. €/a, "
            f"artifact_sha256={block['provenance']['artifact_sha256'][:12]}…)"
        )
        return 0

    pypsa_version = (args.pypsa_eur_version or os.environ.get("PYPSA_EUR_VERSION") or "").strip()
    if not pypsa_version:
        raise SystemExit("FEHLER: --pypsa-eur-version (oder ENV PYPSA_EUR_VERSION) ist für einen echten Lauf erforderlich")
    solver = (args.solver or "").strip()
    if not solver:
        raise SystemExit("FEHLER: --solver darf nicht leer sein")
    run_timestamp = (args.run_timestamp_utc or datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")).strip()
    extracted = _extract_netcdf(baseline_path, joint_path, config_path)
    artifact_sha = artifact_digest([config_path, baseline_path, joint_path])
    surrogate = compute_surrogate(
        baseline_redispatch=extracted["baseline_redispatch"],
        baseline_curtailment=extracted["baseline_curtailment"],
        joint_redispatch=extracted["joint_redispatch"],
        joint_curtailment=extracted["joint_curtailment"],
        reference_gap=reference_gap,
        pypsa_eur_version=pypsa_version,
        solver=solver,
        weather_year=args.weather_year,
        run_timestamp_utc=run_timestamp,
        config_sha256=config_sha,
        artifact_sha256=artifact_sha,
        traffic=load_existing_traffic(out_path),
    )
    validate_calibrated_surrogate(surrogate, config_path, reference_gap)
    write_output(out_path, surrogate)
    if args.print_json:
        print(json.dumps(surrogate, ensure_ascii=False, indent=2))
    print(f"OK: {out_path} geschrieben (status=calibrated, artifact_sha256={artifact_sha[:12]}…)")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except (ValueError, KeyError, RuntimeError, FileNotFoundError) as exc:
        print(f"FEHLER: {exc}", file=sys.stderr)
        raise SystemExit(1)
