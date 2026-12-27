#!/usr/bin/env python3
"""Offline export of PyPSA-Eur 8760h calibration results into the TSB surrogate SSOT.

Real mode (requires the pinned environment from calibration/pypsa/environment.yml):
    python3 calibration/pypsa/export_surrogate.py \
        --baseline results/baseline_nep.nc \
        --joint results/joint_tsb_hvdc.nc \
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
DEFAULT_BASELINE = ROOT / "calibration/pypsa/results/baseline_nep.nc"
DEFAULT_JOINT = ROOT / "calibration/pypsa/results/joint_tsb_hvdc.nc"
DEFAULT_OUT = ROOT / "data/calibration_surrogate.json"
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
            savings_base = b_red - j_base
            factor = band_pct / 100.0
            j_min = j_base + savings_base * factor
            j_max = j_base - savings_base * factor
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

    pypsa_version = (args.pypsa_eur_version or os.environ.get("PYPSA_EUR_VERSION") or "").strip()
    if not pypsa_version:
        raise SystemExit("FEHLER: --pypsa-eur-version (oder ENV PYPSA_EUR_VERSION) ist für einen echten Lauf erforderlich")
    solver = (args.solver or "").strip()
    if not solver:
        raise SystemExit("FEHLER: --solver darf nicht leer sein")
    baseline_path = Path(args.baseline).resolve() if args.baseline else DEFAULT_BASELINE
    joint_path = Path(args.joint).resolve() if args.joint else DEFAULT_JOINT
    out_path = Path(args.out).resolve() if args.out else DEFAULT_OUT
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
