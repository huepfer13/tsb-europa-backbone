#!/usr/bin/env python3
"""M1: Reproduzierbare Monte-Carlo-Unsicherheitsanalyse für den P1-Referenzkorridor.

Nur Python-Standardbibliothek. Liest config/model_runs.json und data/cost_model.json,
reproduziert die deterministischen Punktwerte (inkl. all_on_with_risk_buffer) und
erzeugt P10/P50/P90, P(NKI>0), Break-even-Schwellen und Rangkorrelationen in
data/uncertainty_summary.json.

Aufruf: python3 scripts/run_uncertainty.py [--config ...] [--output ...]
"""
from __future__ import annotations

import argparse
import json
import math
import random
import statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


# ---------------------------------------------------------------------------
# Verteilungen (Inverse CDF) – Standardbibliothek
# ---------------------------------------------------------------------------
def tri_ppf(u: float, low: float, mode: float, high: float) -> float:
    c = (mode - low) / (high - low)
    if u <= c:
        return low + math.sqrt(max(0.0, u * (high - low) * (mode - low)))
    return high - math.sqrt(max(0.0, (1 - u) * (high - low) * (high - mode)))


def betacf(a: float, b: float, x: float) -> float:
    MAXIT, EPS, FPMIN = 200, 3e-12, 1e-300
    qab, qap, qam = a + b, a + 1.0, a - 1.0
    c = 1.0
    d = 1.0 - qab * x / qap
    if abs(d) < FPMIN:
        d = FPMIN
    d = 1.0 / d
    h = d
    for m in range(1, MAXIT + 1):
        m2 = 2 * m
        aa = m * (b - m) * x / ((qam + m2) * (a + m2))
        d = 1.0 + aa * d
        if abs(d) < FPMIN:
            d = FPMIN
        c = 1.0 + aa / c
        if abs(c) < FPMIN:
            c = FPMIN
        d = 1.0 / d
        h *= d * c
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
        d = 1.0 + aa * d
        if abs(d) < FPMIN:
            d = FPMIN
        c = 1.0 + aa / c
        if abs(c) < FPMIN:
            c = FPMIN
        d = 1.0 / d
        delta = d * c
        h *= delta
        if abs(delta - 1.0) < EPS:
            break
    return h


def betainc(a: float, b: float, x: float) -> float:
    if x <= 0.0:
        return 0.0
    if x >= 1.0:
        return 1.0
    bt = math.exp(math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b) + a * math.log(x) + b * math.log(1.0 - x))
    if x < (a + 1.0) / (a + b + 2.0):
        return bt * betacf(a, b, x) / a
    return 1.0 - bt * betacf(b, a, 1.0 - x) / b


def beta_ppf(u: float, a: float, b: float) -> float:
    lo, hi = 0.0, 1.0
    for _ in range(48):
        mid = (lo + hi) / 2.0
        if betainc(a, b, mid) < u:
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2.0


def inv_var(spec: dict, u: float) -> float:
    dist = spec["dist"]
    if dist == "triangular":
        return tri_ppf(u, spec["low"], spec["mode"], spec["high"])
    if dist == "uniform":
        return spec["low"] + u * (spec["high"] - spec["low"])
    if dist == "beta":
        x = beta_ppf(u, spec["alpha"], spec["beta"])
        lo, hi = spec.get("clip", [None, None])
        if lo is not None:
            x = max(lo, x)
        if hi is not None:
            x = min(hi, x)
        return x * spec.get("scale", 1.0)
    raise ValueError(f"Unbekannte Verteilung: {dist}")


def quantile(sorted_vals: list[float], q: float) -> float:
    if not sorted_vals:
        return float("nan")
    pos = (len(sorted_vals) - 1) * q
    lo = int(math.floor(pos))
    hi = int(math.ceil(pos))
    if lo == hi:
        return sorted_vals[lo]
    return sorted_vals[lo] + (sorted_vals[hi] - sorted_vals[lo]) * (pos - lo)


def pct(vals: list[float], q: float) -> float:
    return quantile(sorted(vals), q)


# ---------------------------------------------------------------------------
# Deterministisches Modell (identisch zu cost_model.json / paper.js)
# ---------------------------------------------------------------------------
def compute_metrics(calc: dict, mu: dict, v: dict, scen: dict) -> dict:
    length = calc["length_km"]
    # Risiko-Puffer einheitlich auf den gesamten Basis-CAPEX inkl. Knoten
    # (P1: (150 km × 22,5 + 2 × 150) × 1,25 = 4.593,75 Mio. €; identisch zu Tabelle/Rechner/Doku).
    gross = (length * v["capex_mio_per_km"] + calc["nodes"] * calc["node_cost_mio_eur"]) * scen["risk_buffer"]
    cofin = length * mu["hvdc"]["cofinancing_mio_per_km"] * v["mu_hvdc_factor"] if scen["hvdc"] else 0.0
    net = max(1.0, gross - cofin)
    opex_rate = v["opex_pct"] / 100.0
    opex = net * opex_rate
    trips = calc["trucks_per_day_2026"] * calc["operating_days_per_year"] * (v["shift_pct"] / 100.0)
    pv_rev = (length * mu["pv"]["mwp_per_km"] * v["mu_pv_factor"] * mu["pv"]["full_load_hours"] * mu["pv"]["value_eur_per_kwh"] / 1000.0) if scen["pv"] else 0.0
    fiber_rev = (length * mu["dark_fiber"]["lease_eur_per_km_year"] * v["mu_fiber_factor"] / 1e6) if scen["fiber"] else 0.0
    base_rev = trips * length * (v["route_price_ct_per_km"] / 100.0) / 1e6
    revenue = base_rev + pv_rev + fiber_rev
    surplus = revenue - opex
    payback = net / surplus if surplus > 0 else None
    tco = net + calc["horizon_years"] * opex - calc["horizon_years"] * (pv_rev + fiber_rev)
    co2_t = trips * length * calc["co2_saved_t_per_truck_km"]
    annual_benefit = trips * length * (calc["co2_saved_t_per_truck_km"] * v["co2_price_eur_per_t"] + calc["external_cost_saved_eur_per_truck_km"]) / 1e6
    r = v["discount_rate"]
    pv_factor = (1 - (1 + r) ** (-calc["horizon_years"])) / r
    pv_benefits = annual_benefit * pv_factor
    pv_costs = net + opex * pv_factor
    nki = pv_benefits - pv_costs
    return {
        "capex_gross_mio_eur": gross, "cofinancing_mio_eur": cofin, "capex_net_mio_eur": net,
        "annual_opex_mio_eur": opex, "pv_revenue_mio_eur": pv_rev, "fiber_revenue_mio_eur": fiber_rev,
        "total_revenue_mio_eur": revenue, "surplus_mio_eur": surplus, "simple_payback_years": payback,
        "tco_tsb_60_mio_eur": tco, "tco_advantage_mio_eur": calc["rail_reference"]["tco_60_mio_eur"] - tco,
        "co2_saved_t_per_year": co2_t, "annual_benefit_mio_eur": annual_benefit, "pv_factor": pv_factor,
        "nki_pv_60_mio_eur": nki,
    }


def baseline_vars(cfg: dict) -> dict:
    v = {}
    for name, spec in cfg["variables"].items():
        if spec["dist"] == "triangular":
            v[name] = spec["mode"]
        elif spec["dist"] == "uniform":
            # Rechen-Baseline: 1,8 % Diskontsatz, 2,2 % OPEX; ueber Config-Overrides gesetzt
            v[name] = spec["low"]
        elif spec["dist"] == "beta":
            v[name] = spec["alpha"] / (spec["alpha"] + spec["beta"]) * spec.get("scale", 1.0)
    v.update({"opex_pct": 2.2, "discount_rate": 0.018, "shift_pct": 70.0, "route_price_ct_per_km": 26.0,
              "co2_price_eur_per_t": 300.0, "capex_mio_per_km": 22.5, "mu_hvdc_factor": 1.0,
              "mu_pv_factor": 1.0, "mu_fiber_factor": 1.0})
    return v


# ---------------------------------------------------------------------------
# Sampling: LHS + korrelierte Normalen (Cholesky)
# ---------------------------------------------------------------------------
def cholesky(matrix: list[list[float]]) -> list[list[float]]:
    n = len(matrix)
    L = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(i + 1):
            s = sum(L[i][k] * L[j][k] for k in range(j))
            if i == j:
                val = matrix[i][i] - s
                if val <= 1e-12:
                    raise ValueError("Korrelationsmatrix nicht positiv definit")
                L[i][j] = math.sqrt(val)
            else:
                L[i][j] = (matrix[i][j] - s) / L[j][j]
    return L


def sample_variables(cfg: dict) -> list[dict]:
    rng = random.Random(cfg["seed"])
    n = cfg["n_samples"]
    order = cfg["correlation_order"]
    L = cholesky(cfg["correlation_matrix"])
    k = len(order)
    nd = statistics.NormalDist()
    # Korrelierte Normalen + Latin-Hypercube-Rangtransformation
    cols = [[] for _ in range(k)]
    for _ in range(n):
        z = [rng.gauss(0.0, 1.0) for _ in range(k)]
        corr = [sum(L[i][j] * z[j] for j in range(i + 1)) for i in range(k)]
        for i in range(k):
            cols[i].append(corr[i])
    samples = [dict() for _ in range(n)]
    for i, name in enumerate(order):
        col = cols[i]
        ranks = sorted(range(n), key=lambda idx: col[idx])
        u_strata = [(r + rng.random()) / n for r in range(n)]
        us = [0.0] * n
        for r, idx in enumerate(ranks):
            us[idx] = u_strata[r]
        spec = cfg["variables"][name]
        for idx in range(n):
            samples[idx][name] = inv_var(spec, us[idx])
    return samples


def rank_list(vals: list[float]) -> list[float]:
    n = len(vals)
    order = sorted(range(n), key=lambda i: vals[i])
    ranks = [0.0] * n
    i = 0
    while i < n:
        j = i
        while j + 1 < n and vals[order[j + 1]] == vals[order[i]]:
            j += 1
        avg = (i + j) / 2.0 + 1.0
        for t in range(i, j + 1):
            ranks[order[t]] = avg
        i = j + 1
    return ranks


def pearson(x: list[float], y: list[float]) -> float:
    n = len(x)
    mx, my = sum(x) / n, sum(y) / n
    num = sum((a - mx) * (b - my) for a, b in zip(x, y))
    dx = math.sqrt(sum((a - mx) ** 2 for a in x))
    dy = math.sqrt(sum((b - my) ** 2 for b in y))
    return num / (dx * dy) if dx > 0 and dy > 0 else 0.0


def spearman(x: list[float], y: list[float]) -> float:
    return pearson(rank_list(x), rank_list(y))


# ---------------------------------------------------------------------------
# Break-even via Bisektion (deterministische Baseline)
# ---------------------------------------------------------------------------
def solve_threshold(fn, lo: float, hi: float, target: float = 0.0) -> float | None:
    f_lo, f_hi = fn(lo) - target, fn(hi) - target
    if f_lo == 0:
        return lo
    if f_hi == 0:
        return hi
    if f_lo * f_hi > 0:
        return None
    for _ in range(80):
        mid = (lo + hi) / 2.0
        if (fn(lo) - target) * (fn(mid) - target) <= 0:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2.0


def break_even(calc: dict, mu: dict, base_v: dict, scen: dict) -> dict:
    def nki_with(**over):
        v = dict(base_v)
        v.update(over)
        return compute_metrics(calc, mu, v, scen)["nki_pv_60_mio_eur"]

    out = {
        "max_capex_mio_per_km_for_nki_zero": solve_threshold(lambda x: nki_with(capex_mio_per_km=x), 5.0, 80.0),
        "min_shift_pct_for_nki_zero": solve_threshold(lambda x: nki_with(shift_pct=x), 5.0, 95.0),
        "min_co2_price_eur_per_t_for_nki_zero": solve_threshold(lambda x: nki_with(co2_price_eur_per_t=x), 0.0, 1000.0),
        "max_discount_rate_for_nki_zero": solve_threshold(lambda x: nki_with(discount_rate=x), 0.001, 0.20),
    }
    def payback_with(**over):
        v = dict(base_v)
        v.update(over)
        return compute_metrics(calc, mu, v, scen)["simple_payback_years"]

    def payback_target(route_price):
        pb = payback_with(route_price_ct_per_km=route_price)
        return pb if pb is not None else 1e9
    out["min_route_price_ct_per_km_for_payback_60y"] = solve_threshold(lambda x: payback_target(x), 5.0, 120.0, target=60.0)
    return {k: (round(v, 4 if "discount" in k else 2) if v is not None else None) for k, v in out.items()}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", default=str(ROOT / "config/model_runs.json"))
    ap.add_argument("--output", default=None)
    args = ap.parse_args()
    cfg = json.loads(Path(args.config).read_text(encoding="utf-8"))
    cost = json.loads((ROOT / "data/cost_model.json").read_text(encoding="utf-8"))
    calc, mu, comp = cost["calculator"], cost["multi_utility"], cost["computed_results"]
    out_path = Path(args.output or (ROOT / cfg["output"]))
    base = baseline_vars(cfg)

    # 1. Deterministischer Reproduktions-Check
    checks = []
    for chk in cfg["deterministic_checks"]:
        scen = cfg["scenarios"][chk["scenario"]]
        got = compute_metrics(calc, mu, base, scen)
        ref = comp
        for part in chk["ref"].split("."):
            ref = ref[part]
        case = {"scenario": chk["scenario"], "reference": chk["ref"], "fields": {}}
        ok_all = True
        for out_field, ref_field in chk["expected"].items():
            exp, act = ref[ref_field], round(got[out_field], 3)
            diff = round(act - exp, 3)
            tol = 0.11 if out_field in ("simple_payback_years", "tco_tsb_60_mio_eur", "capex_net_mio_eur") else 0.06
            ok = abs(diff) <= tol
            ok_all = ok_all and ok
            case["fields"][out_field] = {"expected": exp, "computed": act, "delta": diff, "ok": ok}
        case["passed"] = ok_all
        checks.append(case)
    det_ok = all(c["passed"] for c in checks)

    # 2. Monte-Carlo
    samples = sample_variables(cfg)
    n = len(samples)
    names = list(cfg["variables"].keys())
    input_summary = {}
    for name in names:
        vals = sorted(s[name] for s in samples)
        input_summary[name] = {"p05": round(pct(vals, 0.05), 4), "p50": round(pct(vals, 0.50), 4),
                               "p95": round(pct(vals, 0.95), 4), "mean": round(sum(vals) / n, 4)}

    scenarios_out = {}
    for sname, scen in cfg["scenarios"].items():
        metrics = {k: [] for k in ("capex_net_mio_eur", "simple_payback_years", "tco_tsb_60_mio_eur", "nki_pv_60_mio_eur", "tco_advantage_mio_eur")}
        not_amortizable = 0
        payback_le_60 = 0
        for s in samples:
            m = compute_metrics(calc, mu, s, scen)
            for k in metrics:
                if k == "simple_payback_years":
                    if m[k] is None:
                        not_amortizable += 1
                        metrics[k].append(200.0)
                    else:
                        metrics[k].append(m[k])
                        if m[k] <= 60.0:
                            payback_le_60 += 1
                else:
                    metrics[k].append(m[k])
        nki_vals = metrics["nki_pv_60_mio_eur"]
        stats = {}
        for k, vals in metrics.items():
            sv = sorted(vals)
            stats[k] = {"p10": round(pct(sv, 0.10), 1), "p50": round(pct(sv, 0.50), 1), "p90": round(pct(sv, 0.90), 1), "mean": round(sum(vals) / n, 1)}
        stats["simple_payback_years"]["share_not_amortizable"] = round(not_amortizable / n, 4)
        stats["simple_payback_years"]["prob_payback_within_60y"] = round(payback_le_60 / n, 4)
        stats["prob_nki_positive"] = round(sum(1 for x in nki_vals if x > 0) / n, 4)
        drivers = []
        for name in names:
            xs = [s[name] for s in samples]
            drivers.append({"driver": name, "spearman_rho_nki": round(spearman(xs, nki_vals), 3)})
        drivers.sort(key=lambda d: abs(d["spearman_rho_nki"]), reverse=True)
        scenarios_out[sname] = {"label": scen["label"], "options": scen, "metrics": stats, "drivers_nki": drivers}

    # 3. Break-even
    be = {
        "base": break_even(calc, mu, base, cfg["scenarios"]["base"]),
        "all_on": break_even(calc, mu, base, cfg["scenarios"]["all_on"]),
        "all_on_risk_buffer": break_even(calc, mu, base, cfg["scenarios"]["all_on_risk_buffer"]),
    }

    summary = {
        "schema_version": cfg["schema_version"], "generated_by": "scripts/run_uncertainty.py",
        "config": "config/model_runs.json", "corridor": cfg["corridor"],
        "seed": cfg["seed"], "n_samples": cfg["n_samples"], "sampling": cfg["sampling"],
        "deterministic_check": {"passed": det_ok, "cases": checks},
        "input_summary": input_summary,
        "scenarios": scenarios_out,
        "break_even": be,
        "interpretation_limits": [
            "Monte-Carlo-Pfade sind bedingte Szenario-Wahrscheinlichkeiten unter Annahmen, keine frequentistische Prognose.",
            "Das Verkehrsmodell ist eine transparente Szenario-Heuristik (kein Wardrop-/Queuing-Gleichgewicht).",
            "PTDF-basierte DC-Netzberechnung, N-1-LODF, EENS/VoLL und die Kopplungsrente sind in M2 umgesetzt (js/power_core.mjs, Tests tests/power_simulation.test.mjs).",
            "Die Bahnreferenz (CAPEX 6.800 Mio. €, 4,5 % OPEX) bleibt als deterministischer Vergleichspunkt gesetzt."
        ]
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Geschrieben: {out_path} | N={n} | Seed={cfg['seed']} | Deterministischer Check: {'OK' if det_ok else 'FEHLER'}")
    for c in checks:
        print("  check", c["scenario"], "passed=", c["passed"], {k: (v["computed"], v["expected"]) for k, v in c["fields"].items()})
    for sname, sc in scenarios_out.items():
        m = sc["metrics"]
        print(f"  {sname:22s} NKI P10/P50/P90 = {m['nki_pv_60_mio_eur']['p10']} / {m['nki_pv_60_mio_eur']['p50']} / {m['nki_pv_60_mio_eur']['p90']} | P(NKI>0)={m['prob_nki_positive']:.1%} | CAPEX P50={m['capex_net_mio_eur']['p50']} | Payback P50={m['simple_payback_years']['p50']}")
    print("  Break-even base:", be["base"])
    print("  Break-even all_on_risk_buffer:", be["all_on_risk_buffer"])
    return 0 if det_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
