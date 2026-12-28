#!/usr/bin/env python3
"""Deterministisches Evidenzprotokoll der Systemstudie aus den Repo-SSOT-Daten.

Liest ausschließlich versionierte Daten unter data/ und schreibt thesis/evidence.json.
Verwendung:
  python3 scripts/build_thesis_evidence.py
  python3 scripts/build_thesis_evidence.py --check
"""
from __future__ import annotations

import argparse
import json
import statistics
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "thesis" / "evidence.json"


def load(rel: str) -> Any:
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def r(value: float, digits: int = 3) -> float:
    return round(float(value), digits)


def quantiles(values: list[float]) -> dict[str, float]:
    s = sorted(values)
    n = len(s)
    def pick(p: float) -> float:
        idx = min(n - 1, max(0, int(round(p * (n - 1)))))
        return s[idx]
    return {
        "min": r(s[0]), "p05": r(pick(0.05)), "p25": r(pick(0.25)),
        "median": r(statistics.median(s)), "p75": r(pick(0.75)),
        "p95": r(pick(0.95)), "max": r(s[-1]),
        "mean": r(statistics.fmean(s)),
    }


def compute_evidence() -> dict[str, Any]:
    sources = load("data/sources.json")
    canonical = load("data/canonical_metrics.json")
    cost = load("data/cost_model.json")
    unc = load("data/uncertainty_summary.json")
    game_runs = load("data/game_runs.json")["runs"]
    game_pareto = load("data/game_pareto.json")
    lca = load("data/sustainability_lca.json")
    surrogate = load("data/calibration_surrogate.json")

    # ---- Game / Strategy Lab (576 paths) ----
    run_rows = []
    for run in game_runs:
        run_rows.append({
            "path": run["path"],
            "nki_mio_eur": r(run["nki_mio_eur"]),
            "bcr": r(run["bcr"], 4),
            "min_dscr": None if run.get("min_dscr") is None else r(run["min_dscr"], 4),
            "funding_gap_pct": r(run["funding_gap_pct"], 2),
            "tco_diff_discounted_mio_eur": r(run["tco_diff_discounted_mio_eur"], 2),
            "is_pareto": bool(run.get("is_pareto")),
            "risk_flags": list(run.get("risk_flags") or []),
        })
    nkis = [x["nki_mio_eur"] for x in run_rows]
    bcrs = [x["bcr"] for x in run_rows]
    gaps = [x["funding_gap_pct"] for x in run_rows]
    choice_counts = []
    for i in range(5):
        counts: dict[str, int] = {}
        for row in run_rows:
            opt = row["path"].split(",")[i]
            counts[opt] = counts.get(opt, 0) + 1
        choice_counts.append({k: counts[k] for k in sorted(counts)})
    flag_counts: dict[str, int] = {}
    for row in run_rows:
        for flag in row["risk_flags"]:
            flag_counts[flag] = flag_counts.get(flag, 0) + 1
    top_paths = sorted(run_rows, key=lambda x: (-x["nki_mio_eur"], x["path"]))[:8]
    pareto_paths = sorted([x for x in run_rows if x["is_pareto"]], key=lambda x: (-x["nki_mio_eur"], x["path"]))
    bottom_paths = sorted(run_rows, key=lambda x: (x["nki_mio_eur"], x["path"]))[:3]
    lever_dominance = []
    for row in game_pareto.get("lever_dominance", []):
        lever_dominance.append({
            "round_index": row["round_index"],
            "options": [
                {
                    "option_id": o["option_id"],
                    "top_decile_share_pct": r(o["top_decile_share_pct"], 2),
                    "mean_delta_nki_mio_eur": r(o["mean_delta_nki_mio_eur"], 2),
                    "mean_delta_dscr": None if o.get("mean_delta_dscr") is None else r(o["mean_delta_dscr"], 4),
                    "is_no_regret": bool(o.get("is_no_regret")),
                }
                for o in row.get("options", [])
            ],
        })
    rollout = []
    for step in game_pareto.get("rollout_bridge", {}).get("steps", []):
        m = step["cumulative_metrics"]
        rollout.append({
            "step_index": step["step_index"],
            "chosen_option_id": step["chosen_option_id"],
            "nki_mio_eur": r(m["nki_mio_eur"]),
            "bcr": r(m["bcr"], 4),
            "min_dscr": r(m["min_dscr"], 4),
            "funding_gap_pct": r(m["funding_gap_pct"], 2),
            "tco_diff_discounted_mio_eur": r(m["tco_diff_discounted_mio_eur"], 2),
        })

    # ---- Uncertainty / Monte Carlo ----
    unc_out: dict[str, Any] = {
        "n_samples": unc["n_samples"],
        "seed": unc["seed"],
        "sampling": unc["sampling"],
        "deterministic_check_passed": bool(unc["deterministic_check"]["passed"]),
        "scenarios": {},
        "break_even": {},
        "w5": {},
    }
    for name in ("base", "honest_base", "honest_all_on", "honest_all_on_risk_buffer", "honest_all_on_rampup"):
        if name not in unc.get("scenarios", {}):
            continue
        m = unc["scenarios"][name]["metrics"]
        unc_out["scenarios"][name] = {
            "nki_mio_eur": {k: r(m["nki_pv_60_mio_eur"][k]) for k in ("p05", "p50", "p95", "mean")},
            "bcr": {k: r(m["bcr_60"][k], 4) for k in ("p05", "p50", "p95", "mean")},
            "min_dscr_p50": r(m["min_dscr"]["p50"], 4),
            "fnpv_4_mio_eur_p50": r(m["fnpv_4_mio_eur"]["p50"]),
            "funding_gap_pct_p50": r(m["funding_gap_pct"]["p50"], 2),
            "prob_nki_positive": r(m["prob_nki_positive"], 4),
            "prob_fnpv_positive": r(m["prob_fnpv_positive"], 4),
            "prob_dscr_ge_1_2": r(m["prob_dscr_ge_1_2"], 4),
            "prob_dscr_breach_lt_1_0": r(m["prob_dscr_breach_lt_1_0"], 4),
            "share_distribution_locked": r(m["share_distribution_locked"], 4),
        }
    for name in ("honest_base", "all_on", "honest_all_on", "honest_all_on_risk_buffer"):
        if name in unc.get("break_even", {}):
            be = unc["break_even"][name]
            unc_out["break_even"][name] = {
                "min_route_price_ct_per_km_for_payback_60y": be.get("min_route_price_ct_per_km_for_payback_60y"),
                "max_capex_mio_per_km_for_nki_zero": be.get("max_capex_mio_per_km_for_nki_zero"),
                "min_shift_pct_for_nki_zero": be.get("min_shift_pct_for_nki_zero"),
                "max_discount_rate_for_nki_zero": be.get("max_discount_rate_for_nki_zero"),
            }
    w5 = unc.get("w5_sensitivity", {})
    unc_out["w5"] = {
        "breakeven_hvdc_lease_mio_eur_dscr_1_2": w5.get("breakeven_hvdc_lease_mio_eur_dscr_1_2"),
        "breakeven_take_or_pay_uplift_pct_dscr_1_2": w5.get("breakeven_take_or_pay_uplift_pct_dscr_1_2"),
        "reference_min_dscr": (w5.get("reference") or {}).get("min_dscr"),
        "reference_funding_gap_pct": (w5.get("reference") or {}).get("funding_gap_pct"),
    }
    unc_out["input_summary"] = {
        k: {q: r(v[q], 3) for q in ("p05", "p50", "p95")}
        for k, v in unc.get("input_summary", {}).items()
    }

    # ---- Economics ----
    cr = cost["computed_results"]
    pref = cr["p1_reference_default"]
    pref_risk = cr["p1_reference_with_risk_buffer"]
    b0 = cost["baulos0_business_case"]["computed"]
    b0e = b0["economic_honest"]
    b0f = b0["financial_honest"]
    fin_base = cr["financial_reference"]["base_honest"]["financial"]
    fin_all_on = cr["financial_reference"]["all_on_honest"]["financial"]
    cost_out = {
        "p1_reference": {
            "capex_mio_eur": pref["capex_mio_eur"],
            "annual_opex_mio_eur": pref["annual_opex_mio_eur"],
            "revenue_mio_eur_per_year": pref["revenue_mio_eur_per_year"],
            "operating_surplus_mio_eur_per_year": pref["operating_surplus_mio_eur_per_year"],
            "tco_tsb_60_mio_eur": pref["tco_tsb_60_mio_eur"],
            "nki_pv_60_mio_eur": pref["nki_pv_60_mio_eur"],
            "bcr": pref["bcr"],
            "nki_without_external_costs": pref["nki_without_external_costs"],
            "bcr_without_external_costs": pref["bcr_without_external_costs"],
            "tco_advantage_discounted_mio_eur": pref["tco_advantage_discounted_mio_eur"],
            "served_lkw_per_day": pref["served_lkw_per_day"],
            "requested_lkw_per_day": pref["requested_lkw_per_day"],
            "spilled_lkw_per_day": pref["spilled_lkw_per_day"],
            "co2_saved_t_per_year": pref["co2_saved_t_per_year"],
            "co2_value_mio_eur_per_year": pref["co2_value_mio_eur_per_year"],
            "annual_nki_benefit_mio_eur": pref["annual_nki_benefit_mio_eur"],
            "pv_factor_60y": pref["pv_factor_60y"],
        },
        "p1_risk_buffer": {
            "capex_mio_eur": pref_risk["capex_mio_eur"],
            "nki_pv_60_mio_eur": pref_risk["nki_pv_60_mio_eur"],
            "bcr": pref_risk["bcr"],
            "nki_without_external_costs": pref_risk["nki_without_external_costs"],
            "tco_advantage_discounted_mio_eur": pref_risk["tco_advantage_discounted_mio_eur"],
        },
        "baulos0_honest": {
            "length_km": cost["baulos0_business_case"]["length_km"],
            "nki_mio_eur": r(b0e["nkiMioEur"]),
            "bcr": r(b0e["bcr"], 4),
            "capex_net_mio_eur": r(b0["financial_honest"]["netInfraCapex"]),
            "annual_opex_mio_eur": r(b0e["opexMioEur"]),
            "revenue_mio_eur_per_year": r(b0e["revenueMioEur"]),
            "trips_per_year": round(b0e["trips"]),
            "min_dscr": r(b0f["minDscr"], 4),
            "funding_gap_mio_eur": r(b0f["funding_gap_mio_eur"]),
            "funding_gap_pct": b0f["funding_gap_pct"],
            "pilot_logistics_nki_range_mio_eur": [
                r(b0["pilot_logistics_range"]["economic_honest_nki_low"]),
                r(b0["pilot_logistics_range"]["economic_honest_nki_high"]),
            ],
        },
        "financial_reference": {
            "base_min_dscr": fin_base["minDscr"],
            "base_funding_gap_pct": fin_base["fundingGapPct"],
            "all_on_min_dscr": fin_all_on["minDscr"],
            "all_on_funding_gap_pct": fin_all_on["fundingGapPct"],
        },
        "corridors": [
            {"id": c["id"], "length_km": c["length_km"], "capex_base_mio_eur": c["capex_base_mio_eur"],
             "capex_risk_buffer_mio_eur": c["capex_risk_buffer_mio_eur"], "annual_opex_mio_eur": c["annual_opex_mio_eur"]}
            for c in cost["corridors"] if c["id"] in ("P1", "P2", "P3")
        ],
        "multi_utility_examples": {
            "pv_mwp_per_km": cost["multi_utility"]["pv"]["mwp_per_km"],
            "pv_annual_generation_gwh_example": cost["multi_utility"]["pv"]["annual_generation_gwh_example"],
            "pv_annual_revenue_mio_eur_example": cost["multi_utility"]["pv"]["annual_revenue_mio_eur_example"],
            "hvdc_cofinancing_mio_per_km": cost["multi_utility"]["hvdc"]["cofinancing_mio_per_km"],
            "hvdc_capex_reduction_mio_eur_example": cost["multi_utility"]["hvdc"]["capex_reduction_mio_eur_example"],
            "hvdc_is_financing_transfer": cost["multi_utility"]["hvdc"]["is_welfare_resource_saving"],
        },
        "reverse_cba": canonical["reverse_cba"],
        "canonical_baseline": canonical["baseline"],
        "canonical_strategy_pareto": canonical["strategy_pareto"],
    }

    # ---- LCA ----
    lca_scen = lca["computed"]["scenarios"]
    lca_out = {
        "context": lca["computed"]["context"],
        "scenarios": {
            name: {
                "build_tco2e_per_km": v["build_tco2e_per_km"],
                "maintenance_tco2e_per_km": v["maintenance_tco2e_per_km"],
                "eol_tco2e_per_km": v["eol_tco2e_per_km"],
                "lifecycle_tco2e_per_km": v["lifecycle_tco2e_per_km"],
                "co2_payback_years": v.get("co2_payback_years"),
                "concrete_t_per_km": v["concrete_t_per_km"],
                "asphalt_t_per_km": v["asphalt_t_per_km"],
                "steel_t_per_km": v["steel_t_per_km"],
            }
            for name, v in lca_scen.items()
        },
        "soil_sealing_total_m2_per_km": {
            name: v["total_corridor_m2_per_km"]
            for name, v in lca["computed"]["soil_sealing"].items()
        },
        "soil_sealing_full_m2_per_km": {
            name: v["full_sealed_m2_per_km"]
            for name, v in lca["computed"]["soil_sealing"].items()
        },
    }

    # ---- EU-DEM ----
    variants = {v["id"]: v for v in cost.get("variants_summary", [])}
    dem_out = {}
    for vid in ("P1-B", "P2-B", "P3-B"):
        prof = load(f"data/dem_profiles/{vid}.json")
        p = prof["profile"]
        nominal = variants.get(vid, {}).get("length_km")
        dem_out[vid] = {
            "dem_length_km": r(p["length_km"], 3),
            "nominal_length_km": nominal,
            "delta_length_km": None if nominal is None else r(p["length_km"] - nominal, 3),
            "delta_length_pct": None if not nominal else r((p["length_km"] - nominal) / nominal * 100, 2),
            "max_grade_pct": r(p["max_grade_pct"], 3),
            "mean_grade_pct": r(p["mean_grade_pct"], 3),
            "min_curve_radius_m": r(p["min_curve_radius_m"], 1),
        }

    # ---- SUMO & PyPSA from surrogate ----
    traffic = surrogate.get("traffic_baulos0_sumo", {})
    sumo_out = {
        "status": traffic.get("status"),
        "corridor": traffic.get("corridor"),
        "sumo_version": (traffic.get("provenance") or {}).get("sumo_version"),
        "artifact_sha256": (traffic.get("provenance") or {}).get("artifact_sha256"),
        "osm_extract_sha256": (traffic.get("provenance") or {}).get("osm_extract_sha256"),
        "stations": traffic.get("counting_stations", []),
        "shift_curves": traffic.get("shift_curves", []),
        "interpretation": traffic.get("interpretation", {}),
    }
    pg = surrogate.get("power_grid_pypsa", {})
    pypsa_out = {
        "status": pg.get("status"),
        "model_class": pg.get("model_class"),
        "scope": pg.get("scope"),
        "provenance": pg.get("provenance", {}),
        "metrics": pg.get("metrics", {}),
        "full_stack_status": (surrogate.get("power_8760h") or {}).get("status") or surrogate.get("status"),
    }

    source_list = sources.get("sources", [])
    evidence = {
        "schema_version": "1.0.0",
        "sources": {
            "total": len(source_list),
            "ids": len({s.get("id") for s in source_list}),
            "types": {
                t: sum(1 for s in source_list if s.get("type") == t)
                for t in sorted({s.get("type") for s in source_list if s.get("type")})
            },
        },
        "canonical": {
            "evaluated_paths": canonical["provenance"]["evaluated_paths"],
            "tests_total": canonical["provenance"]["tests_total"],
            "charts_total": canonical["provenance"]["charts_total"],
            "languages": canonical["provenance"]["languages"],
        },
        "game": {
            "paths_total": len(run_rows),
            "pareto_count": len(pareto_paths),
            "dscr_defined_count": sum(1 for x in run_rows if x["min_dscr"] is not None),
            "dscr_debt_free_null_count": sum(1 for x in run_rows if x["min_dscr"] is None),
            "nki_mio_eur": quantiles(nkis),
            "bcr": quantiles(bcrs),
            "funding_gap_pct": quantiles(gaps),
            "choice_counts_per_round": choice_counts,
            "risk_flag_counts": dict(sorted(flag_counts.items())),
            "top_paths": top_paths,
            "bottom_paths": bottom_paths,
            "pareto_paths": pareto_paths,
            "lever_dominance": lever_dominance,
            "rollout_bridge": rollout,
            "no_regret_count": sum(1 for rnd in lever_dominance for o in rnd["options"] if o["is_no_regret"]),
        },
        "uncertainty": unc_out,
        "economics": cost_out,
        "lca": lca_out,
        "dem": dem_out,
        "sumo": sumo_out,
        "pypsa": pypsa_out,
    }
    return evidence


def main() -> int:
    parser = argparse.ArgumentParser(description="Erzeugt/prüft thesis/evidence.json aus den Repo-Daten")
    parser.add_argument("--check", action="store_true", help="nur prüfen, nicht schreiben")
    args = parser.parse_args()
    evidence = compute_evidence()
    text = json.dumps(evidence, ensure_ascii=False, indent=2) + "\n"
    if args.check:
        if not OUT.exists():
            print(f"FEHLER: {OUT} fehlt; zuerst scripts/build_thesis_evidence.py ausführen", file=sys.stderr)
            return 1
        if OUT.read_text(encoding="utf-8") != text:
            print("FEHLER: thesis/evidence.json ist nicht aktuell (scripts/build_thesis_evidence.py ausführen)", file=sys.stderr)
            return 1
        print(f"OK: {OUT.relative_to(ROOT)} deterministisch aktuell")
        return 0
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding="utf-8")
    print(f"OK: {OUT.relative_to(ROOT)} geschrieben ({len(text.split())} Tokens/Wörter)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
