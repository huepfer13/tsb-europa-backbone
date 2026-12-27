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
def _construction_curve(scen: dict) -> list[float]:
    curve = scen.get("construction_curve") or [0.20, 0.35, 0.30, 0.15]
    vals = [max(0.0, float(x)) for x in curve]
    total = sum(vals)
    if total <= 0:
        return [1.0]
    return [x / total for x in vals]


def _annuity(principal: float, rate: float, years: int) -> float:
    if principal <= 0 or years <= 0:
        return 0.0
    if abs(rate) < 1e-12:
        return principal / years
    factor = (1.0 + rate) ** years
    return principal * (rate * factor) / (factor - 1.0)


def compute_financial(calc: dict, mu: dict, v: dict, scen: dict, *,
                      gross: float, net: float, opex: float,
                      pv_rev: float, fiber_rev: float, base_toll_rev: float) -> dict:
    """Betriebswirtschaftlicher Cashflow-Wasserfall (identisch zu js/economics.js, 4 % real)."""
    fin_cfg = calc.get("financial") or {}
    fleet_cfg = calc.get("fleet_and_recapex") or {}
    horizon = int(calc["horizon_years"])
    r_fin = float(fin_cfg.get("discount_rate_fin", 0.04))
    curve = _construction_curve({"construction_curve": fin_cfg.get("construction_curve")})
    n_build = len(curve)
    fleet_capex = float(fleet_cfg.get("fleet_capex_mio_eur",
                        float(fleet_cfg.get("fleet_units_base", 500)) * float(fleet_cfg.get("fleet_unit_cost_mio_eur", 0.6))))
    total_capex = net + fleet_capex
    grant_share_pct = max(0.0, min(100.0, float(scen.get("grant_share_pct", fin_cfg.get("grant_share_pct", 10.0)))))
    raw_financing_mode = str(scen.get("financing_mode", "contract_base"))
    financing_mode = "debt_reducing_grant" if raw_financing_mode in ("debt_reducing_grant", "grant_reduces_debt") else "contract_base"
    grant_amount = total_capex * grant_share_pct / 100.0
    debt_base = max(0.0, total_capex - grant_amount) if financing_mode == "debt_reducing_grant" else total_capex
    debt_amount = debt_base * float(fin_cfg.get("debt_share_pct", 40.0)) / 100.0
    hvdc_lease = float(scen.get("hvdc_lease_mio_eur", 0.0))
    take_or_pay_uplift_pct = max(0.0, float(scen.get("take_or_pay_uplift_pct", 0.0)))
    r_debt = float(fin_cfg.get("debt_interest_rate", 0.04))
    tenor = max(0, int(fin_cfg.get("debt_tenor_years", 30)))
    annuity = _annuity(debt_amount, r_debt, tenor)
    gross_infra = gross
    decomm_annual = gross_infra * float(fin_cfg.get("decommissioning_reserve_pct_infra_capex", 0.15)) / 100.0
    dep_infra = net / horizon if horizon > 0 else 0.0
    fleet_life = float(fleet_cfg.get("fleet_lifespan_years", 20))
    dep_fleet = fleet_capex / fleet_life if fleet_life > 0 else 0.0
    ctrl_share = float(fleet_cfg.get("control_power_electronics_share_infra_capex", 0.10))
    stator_share = float(fleet_cfg.get("stator_components_share_infra_capex", 0.08))
    tax_rate = float(fin_cfg.get("corporate_tax_rate", 0.30))
    lockup = float(fin_cfg.get("lockup_dscr_threshold", 1.0))
    covenant = float(fin_cfg.get("min_dscr_covenant", 1.2))
    toll_revenue = base_toll_rev * (1.0 + take_or_pay_uplift_pct / 100.0)
    ramp_years = float(scen.get("ramp_up_years", 0) or 0)
    rows = []
    for t in range(n_build):
        rows.append({"t": t, "project_cashflow": -total_capex * curve[t], "capex": total_capex * curve[t], "recapex": 0.0})
    debt_balance = debt_amount
    loss_cf = 0.0
    min_dscr = None
    dscr_y1 = None
    any_locked = False
    debt_shortfall = 0.0
    pv_capex = sum((total_capex * curve[t]) / ((1.0 + r_fin) ** t) for t in range(n_build))
    pv_net_rev = 0.0
    fnpv = sum(-total_capex * curve[t] / ((1.0 + r_fin) ** t) for t in range(n_build))
    total_fcfe = 0.0
    for op_y in range(1, horizon + 1):
        t = n_build + op_y - 1
        ramp_weight = min(1.0, op_y / ramp_years) if ramp_years > 0 else 1.0
        revenue = toll_revenue * ramp_weight + pv_rev + fiber_rev + hvdc_lease
        ebitda = revenue - opex
        recapex = 0.0
        if op_y == 20 or op_y == 40:
            recapex += fleet_capex + gross_infra * ctrl_share
        if op_y == 30:
            recapex += gross_infra * stator_share
        interest = 0.0
        principal = 0.0
        ds = 0.0
        if op_y <= tenor and debt_balance > 1e-9:
            interest = debt_balance * r_debt
            principal = min(debt_balance, annuity - interest)
            if principal < 0:
                principal = 0.0
            ds = interest + principal
            debt_balance -= principal
            if debt_balance < 1e-9:
                debt_balance = 0.0
        ebt = ebitda - dep_infra - dep_fleet - interest
        if ebt < 0:
            loss_cf += -ebt
            tax = 0.0
        else:
            taxable = max(0.0, ebt - loss_cf)
            loss_cf = max(0.0, loss_cf - ebt)
            tax = taxable * tax_rate
        cfads = ebitda - tax
        reserves = recapex + decomm_annual
        if ds > 0:
            dscr = cfads / ds
            if min_dscr is None or dscr < min_dscr:
                min_dscr = dscr
            locked = dscr < lockup
            shortfall = max(0.0, ds - cfads) if dscr < lockup else 0.0
        else:
            dscr = None
            locked = False
            shortfall = 0.0
        if locked:
            any_locked = True
        fcfe = 0.0 if locked else max(0.0, cfads - ds - reserves)
        debt_shortfall += shortfall
        project_cf = ebitda - tax - recapex - decomm_annual
        pv_capex += recapex / ((1.0 + r_fin) ** t)
        pv_net_rev += (ebitda - tax - decomm_annual) / ((1.0 + r_fin) ** t)
        fnpv += project_cf / ((1.0 + r_fin) ** t)
        total_fcfe += fcfe
        if op_y == 1:
            ebitda_y1 = ebitda
            fcfe_y1 = fcfe
            dscr_y1 = dscr
    funding_gap = max(0.0, pv_capex - pv_net_rev)
    funding_gap_pct = max(0.0, min(100.0, (funding_gap / pv_capex * 100.0) if pv_capex > 0 else 0.0))
    if min_dscr is None:
        status = "no_debt"
        bankable = True
    elif min_dscr < lockup:
        status = "breach"
        bankable = False
    elif min_dscr < covenant:
        status = "watch_below_covenant"
        bankable = False
    else:
        status = "bankable"
        bankable = True
    return {
        "financing_mode": financing_mode,
        "grant_share_pct": grant_share_pct,
        "hvdc_lease_mio_eur": hvdc_lease,
        "take_or_pay_uplift_pct": take_or_pay_uplift_pct,
        "total_capex_mio_eur": total_capex,
        "fleet_capex_mio_eur": fleet_capex,
        "debt_base_mio_eur": debt_base,
        "debt_amount_mio_eur": debt_amount,
        "grant_amount_mio_eur": grant_amount,
        "annual_debt_service_mio_eur": annuity,
        "ebitda_year1_mio_eur": ebitda_y1,
        "dscr_year1": dscr_y1,
        "fcfe_year1_mio_eur": fcfe_y1,
        "min_dscr": min_dscr,
        "dscr_status": status,
        "bankable": bankable,
        "t2_bond_eligible": bankable and not any_locked,
        "pension_fund_core_band": (min_dscr is not None and min_dscr >= 1.25 and not any_locked) if min_dscr is not None else True,
        "t2_refinancing_ready": bankable and not any_locked,
        "t2_pension_target_ready": (min_dscr is not None and min_dscr >= 1.25 and not any_locked) if min_dscr is not None else True,
        "distribution_locked": any_locked,
        "fnpv_4_mio_eur": fnpv,
        "funding_gap_mio_eur": funding_gap,
        "funding_gap_pct": funding_gap_pct,
        "debt_service_shortfall_mio_eur": debt_shortfall,
        "total_fcfe_mio_eur": total_fcfe,
    }


def compute_metrics(calc: dict, mu: dict, v: dict, scen: dict) -> dict:
    length = calc["length_km"]
    # Risiko-Puffer einheitlich auf den gesamten Basis-CAPEX inkl. Knoten
    # (P1: (150 km × 22,5 + 2 × 150) × 1,25 = 4.593,75 Mio. €; identisch zu Tabelle/Rechner/Doku).
    base_gross = (length * v["capex_mio_per_km"] + calc["nodes"] * calc["node_cost_mio_eur"]) * scen["risk_buffer"]
    mu_capex_cfg = calc.get("multi_utility_capex") or {}
    mu_scale = length / 150.0
    mu_capex = 0.0
    if scen["pv"]:
        mu_capex += (float(mu_capex_cfg.get("pv_modules_eur", 75000000.0)) + float(mu_capex_cfg.get("battery_storage_eur", 120000000.0)) + float(mu_capex_cfg.get("grid_connection_eur", 15000000.0))) * mu_scale / 1e6
    if scen["fiber"]:
        mu_capex += float(mu_capex_cfg.get("fiber_conduit_eur", 5000000.0)) * mu_scale / 1e6
    gross = base_gross + mu_capex
    cofin = length * mu["hvdc"]["cofinancing_mio_per_km"] * v["mu_hvdc_factor"] if scen["hvdc"] else 0.0
    net = max(1.0, gross - cofin)
    cap_cfg = calc.get("capacity_coupling") or {}
    edge_cap_day = float(cap_cfg.get("edge_capacity_trucks_per_day", 5760.0)) * float(cap_cfg.get("tracks", 1))
    availability = float(cap_cfg.get("availability_factor", 1.0))
    effective_capacity = edge_cap_day * availability
    requested_lkw_day = calc["trucks_per_day_2026"] * (v["shift_pct"] / 100.0)
    served_lkw_day = min(requested_lkw_day, effective_capacity)
    spill_lkw_day = max(0.0, requested_lkw_day - effective_capacity)
    capacity_utilization_pct = (served_lkw_day / effective_capacity * 100.0) if effective_capacity > 0 else 0.0
    demand_to_capacity_pct = (requested_lkw_day / effective_capacity * 100.0) if effective_capacity > 0 else 0.0
    spill_share_pct = (spill_lkw_day / requested_lkw_day * 100.0) if requested_lkw_day > 0 else 0.0
    trips = served_lkw_day * calc["operating_days_per_year"]
    opex_rate = v["opex_pct"] / 100.0
    energy_cfg = calc.get("energy_balance_params") or {}
    traction_kwh_per_km = float(energy_cfg.get("traction_kwh_per_km", 3.3))
    auxiliary_pct = float(energy_cfg.get("auxiliary_pct", 15.0))
    electricity_price = float(energy_cfg.get("electricity_price_eur_per_kwh", 0.14))
    base_energy_cost = served_lkw_day * calc["operating_days_per_year"] * length * traction_kwh_per_km * (1.0 + auxiliary_pct / 100.0) * electricity_price / 1e6
    opex = gross * opex_rate + base_energy_cost
    pv_rev = (length * mu["pv"]["mwp_per_km"] * v["mu_pv_factor"] * mu["pv"]["full_load_hours"] * mu["pv"]["value_eur_per_kwh"] / 1000.0) if scen["pv"] else 0.0
    fiber_rev = (length * mu["dark_fiber"]["lease_eur_per_km_year"] * v["mu_fiber_factor"] / 1e6) if scen["fiber"] else 0.0
    base_rev = trips * length * (v["route_price_ct_per_km"] / 100.0) / 1e6
    take_or_pay_uplift_pct = max(0.0, float(scen.get("take_or_pay_uplift_pct", 0.0)))
    hvdc_lease = float(scen.get("hvdc_lease_mio_eur", 0.0))
    revenue = base_rev * (1.0 + take_or_pay_uplift_pct / 100.0) + pv_rev + fiber_rev + hvdc_lease
    surplus = revenue - opex
    payback = net / surplus if surplus > 0 else None
    fleet_cfg = calc.get("fleet_and_recapex") or {}
    fleet_capex = float(fleet_cfg.get("fleet_capex_mio_eur", float(fleet_cfg.get("fleet_units_base", 500)) * float(fleet_cfg.get("fleet_unit_cost_mio_eur", 0.6))))
    ctrl_share = float(fleet_cfg.get("control_power_electronics_share_infra_capex", 0.10))
    stator_share = float(fleet_cfg.get("stator_components_share_infra_capex", 0.08))
    recapex_undisc = 2.0 * fleet_capex + (2.0 * ctrl_share + stator_share) * gross
    r = v["discount_rate"]
    recapex_disc = (fleet_capex + ctrl_share * gross) / ((1 + r) ** 20) + (fleet_capex + ctrl_share * gross) / ((1 + r) ** 40) + (stator_share * gross) / ((1 + r) ** 30)
    horizon = calc["horizon_years"]
    # TCO inkl. Flotte/Re-CAPEX; private PV-/Fiber-Erloese werden NICHT abgezogen.
    tco = gross + fleet_capex + horizon * opex + recapex_undisc
    co2_t = trips * length * float(v.get("co2_saved_t_per_truck_km", calc["co2_saved_t_per_truck_km"]))
    co2_factor = float(v.get("co2_saved_t_per_truck_km", calc["co2_saved_t_per_truck_km"]))
    ext_factor = float(v.get("external_cost_eur_per_truck_km", calc["external_cost_saved_eur_per_truck_km"]))
    annual_benefit = trips * length * (co2_factor * v["co2_price_eur_per_t"] + ext_factor) / 1e6
    annual_benefit_noext = trips * length * (co2_factor * v["co2_price_eur_per_t"]) / 1e6
    pv_factor = (1 - (1 + r) ** (-horizon)) / r
    pv_benefits = annual_benefit * pv_factor
    pv_benefits_noext = annual_benefit_noext * pv_factor
    pv_costs = gross + opex * pv_factor
    nki = pv_benefits - pv_costs
    bcr = pv_benefits / pv_costs if pv_costs > 0 else None
    nki_without_external = pv_benefits_noext - pv_costs
    bcr_without_external = pv_benefits_noext / pv_costs if pv_costs > 0 else None

    # Infrastruktur-Lebenszykluskosten-Vergleich: NBS-Basis 5.600 Mio. EUR (Risiko-Max 8.000; Mittel 6.800 Sensitivitaet).
    rail_ref = calc["rail_reference"]
    rail_capex = float(rail_ref.get("capex_base_mio_eur", 5600.0))
    rail_opex_annual = rail_capex * float(rail_ref.get("opex_pct_capex", 4.5)) / 100.0
    if rail_ref.get("tco_60_mio_eur"):
        derived_annual = (float(rail_ref["tco_60_mio_eur"]) - rail_capex) / horizon
        if derived_annual > 0:
            rail_opex_annual = derived_annual
    tco_tsb_discounted = gross + fleet_capex + opex * pv_factor + recapex_disc
    tco_rail_discounted = rail_capex + rail_opex_annual * pv_factor
    tco_rail_60 = rail_capex + rail_opex_annual * horizon
    tco_adv_discounted = tco_rail_discounted - tco_tsb_discounted

    honest = scen.get("honest") is True
    if honest:
        deduction_pct = float(scen.get("deduction_pct", scen.get("rebound_pct", 0.0)))
        shift_factor = max(0.0, 1.0 - deduction_pct / 100.0)
        honest_requested = requested_lkw_day * shift_factor
        honest_served = min(honest_requested, effective_capacity)
        honest_spill = max(0.0, honest_requested - effective_capacity)
        honest_trips = honest_served * calc["operating_days_per_year"]
        honest_toll_rev = honest_trips * length * (v["route_price_ct_per_km"] / 100.0) / 1e6 * (1.0 + take_or_pay_uplift_pct / 100.0)
        honest_revenue = honest_toll_rev + pv_rev + fiber_rev + hvdc_lease
        honest_surplus = honest_revenue - opex
        payback = net / honest_surplus if honest_surplus > 0 else None
        honest_benefit = honest_trips * length * (co2_factor * v["co2_price_eur_per_t"] + ext_factor) / 1e6
        honest_benefit_noext = honest_trips * length * (co2_factor * v["co2_price_eur_per_t"]) / 1e6
        curve = _construction_curve(scen)
        construction = scen.get("construction", True)
        n_build = len(curve) if construction else 0
        ramp_years = float(scen.get("ramp_up_years", 0) or 0)
        if construction:
            pv_capex_honest = sum(gross * curve[t] / ((1 + r) ** t) for t in range(len(curve)))
        else:
            pv_capex_honest = gross
        pv_factor_honest = 0.0
        for year in range(1, calc["horizon_years"] + 1):
            ramp_weight = min(1.0, year / ramp_years) if ramp_years > 0 else 1.0
            t_year = n_build + year - 1 if construction else year
            pv_factor_honest += ramp_weight / ((1 + r) ** t_year)
        pv_benefits_honest = honest_benefit * pv_factor_honest
        pv_benefits_honest_noext = honest_benefit_noext * pv_factor_honest
        pv_opex_honest = opex * pv_factor_honest
        pv_costs_honest = pv_capex_honest + pv_opex_honest
        nki = pv_benefits_honest - pv_costs_honest
        bcr = pv_benefits_honest / pv_costs_honest if pv_costs_honest > 0 else None
        nki_without_external = pv_benefits_honest_noext - pv_costs_honest
        bcr_without_external = pv_benefits_honest_noext / pv_costs_honest if pv_costs_honest > 0 else None
        pv_benefits = pv_benefits_honest
        pv_costs = pv_costs_honest
        annual_benefit = honest_benefit
        revenue = honest_revenue
        surplus = honest_surplus
        tco_tsb_discounted = pv_capex_honest + fleet_capex + opex * pv_factor_honest + recapex_disc
        tco_adv_discounted = tco_rail_discounted - tco_tsb_discounted
    else:
        pv_capex_honest = net
        pv_factor_honest = pv_factor

    scen_deduction_pct = float(scen.get("deduction_pct", scen.get("rebound_pct", 0.0)))
    scen_requested = requested_lkw_day * max(0.0, 1.0 - scen_deduction_pct / 100.0)
    scen_served = min(scen_requested, effective_capacity)
    scen_trips = scen_served * calc["operating_days_per_year"]
    scen_base_toll = scen_trips * length * (v["route_price_ct_per_km"] / 100.0) / 1e6
    financial = compute_financial(
        calc, mu, v, scen,
        gross=gross, net=net, opex=opex, pv_rev=pv_rev, fiber_rev=fiber_rev,
        base_toll_rev=scen_base_toll
    )
    return {
        "capex_gross_mio_eur": gross, "cofinancing_mio_eur": cofin, "capex_net_mio_eur": net,
        "annual_opex_mio_eur": opex, "pv_revenue_mio_eur": pv_rev, "fiber_revenue_mio_eur": fiber_rev,
        "total_revenue_mio_eur": revenue, "surplus_mio_eur": surplus, "simple_payback_years": payback,
        "tco_tsb_60_mio_eur": tco, "tco_advantage_mio_eur": calc["rail_reference"]["tco_60_mio_eur"] - tco,
        "tco_tsb_60_discounted_mio_eur": tco_tsb_discounted,
        "tco_rail_60_discounted_mio_eur": tco_rail_discounted,
        "tco_advantage_discounted_mio_eur": tco_adv_discounted,
        "tco_rail_opex_60_mio_eur": tco_rail_60,
        "co2_saved_t_per_year": co2_t, "annual_benefit_mio_eur": annual_benefit,
        "pv_factor": pv_factor, "pv_factor_honest": pv_factor_honest,
        "pv_capex_honest_mio_eur": pv_capex_honest,
        "nki_pv_60_mio_eur": nki, "bcr_60": bcr,
        "nki_without_external_costs": nki_without_external, "bcr_without_external_costs": bcr_without_external,
        "honest_deduction_pct": float(scen.get("deduction_pct", scen.get("rebound_pct", 0.0))) if honest else 0.0,
        "honest_ramp_up_years": float(scen.get("ramp_up_years", 0) or 0) if honest else 0.0,
        "honest_construction_years": float(scen.get("construction_years", 0.0)) if honest else 0.0,
        "requested_lkw_per_day": requested_lkw_day,
        "served_lkw_per_day": served_lkw_day,
        "spilled_lkw_per_day": spill_lkw_day,
        "effective_capacity_lkw_per_day": effective_capacity,
        "capacity_utilization_pct": capacity_utilization_pct,
        "demand_to_capacity_pct": demand_to_capacity_pct,
        "spill_share_pct": spill_share_pct,
        "honest_requested_lkw_per_day": honest_requested if honest else None,
        "honest_served_lkw_per_day": honest_served if honest else None,
        "honest_spilled_lkw_per_day": honest_spill if honest else None,
        "energy_traction_kwh_per_year": round(served_lkw_day * calc["operating_days_per_year"] * length * 3.3, 3),
        "energy_total_kwh_per_year": round(served_lkw_day * calc["operating_days_per_year"] * length * 3.3 * 1.15, 3),
        "energy_pv_yield_kwh_per_year": round((length * 1000.0 * 950.0) if scen["pv"] else 0.0, 3),
        "energy_coverage_ratio": round(((length * 1000.0 * 950.0) / max(1.0, served_lkw_day * calc["operating_days_per_year"] * length * 3.3 * 1.15)) if scen["pv"] else 0.0, 6),
        "financial": financial,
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
        flat_got = {**got, **got["financial"]}
        for out_field, ref_field in chk["expected"].items():
            raw_val = flat_got[out_field]
            exp = ref[ref_field]
            if raw_val is None or exp is None:
                act = None
                diff = 0.0 if raw_val is None and exp is None else None
                ok = raw_val is None and exp is None
            else:
                act = round(raw_val, 3)
                diff = round(act - exp, 3)
                if out_field in ("simple_payback_years", "tco_tsb_60_mio_eur", "capex_net_mio_eur"):
                    tol = 0.11
                elif out_field in ("min_dscr",):
                    tol = 0.002
                elif out_field in ("fnpv_4_mio_eur", "funding_gap_pct", "ebitda_year1_mio_eur", "funding_gap_mio_eur", "total_capex_mio_eur"):
                    tol = 0.11
                elif out_field in ("bcr_60",):
                    tol = 0.003
                else:
                    tol = 0.06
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
    metric_keys = (
        "capex_net_mio_eur", "simple_payback_years", "tco_tsb_60_mio_eur", "nki_pv_60_mio_eur",
        "bcr_60", "nki_without_external_costs", "bcr_without_external_costs", "tco_advantage_mio_eur",
        "tco_tsb_60_discounted_mio_eur", "tco_rail_60_discounted_mio_eur", "tco_advantage_discounted_mio_eur",
        "fnpv_4_mio_eur", "min_dscr", "dscr_year1", "funding_gap_pct", "funding_gap_mio_eur",
        "ebitda_year1_mio_eur", "fcfe_year1_mio_eur"
    )
    for sname, scen in cfg["scenarios"].items():
        metrics = {k: [] for k in metric_keys}
        not_amortizable = 0
        payback_le_60 = 0
        fnpv_pos = 0
        dscr_bankable = 0
        dscr_watch = 0
        dscr_breach = 0
        locked_count = 0
        for s in samples:
            m = compute_metrics(calc, mu, s, scen)
            fin = m["financial"]
            flat = {
                **m,
                "fnpv_4_mio_eur": fin["fnpv_4_mio_eur"],
                "min_dscr": fin["min_dscr"] if fin["min_dscr"] is not None else 0.0,
                "dscr_year1": fin["dscr_year1"] if fin["dscr_year1"] is not None else 0.0,
                "funding_gap_pct": fin["funding_gap_pct"],
                "funding_gap_mio_eur": fin["funding_gap_mio_eur"],
                "ebitda_year1_mio_eur": fin["ebitda_year1_mio_eur"],
                "fcfe_year1_mio_eur": fin["fcfe_year1_mio_eur"],
            }
            if flat["fnpv_4_mio_eur"] > 0:
                fnpv_pos += 1
            if fin["dscr_status"] == "bankable":
                dscr_bankable += 1
            elif fin["dscr_status"] == "watch_below_covenant":
                dscr_watch += 1
            elif fin["dscr_status"] == "breach":
                dscr_breach += 1
            if fin["distribution_locked"]:
                locked_count += 1
            for k in metrics:
                if k == "simple_payback_years":
                    if flat[k] is None:
                        not_amortizable += 1
                        metrics[k].append(200.0)
                    else:
                        metrics[k].append(flat[k])
                        if flat[k] <= 60.0:
                            payback_le_60 += 1
                elif k == "bcr_60":
                    metrics[k].append(flat[k] if flat[k] is not None else 0.0)
                else:
                    metrics[k].append(flat[k])
        nki_vals = metrics["nki_pv_60_mio_eur"]
        fnpv_vals = metrics["fnpv_4_mio_eur"]
        dscr_vals = metrics["min_dscr"]
        stats = {}
        for k, vals in metrics.items():
            sv = sorted(vals)
            digits = 3 if k in ("min_dscr", "dscr_year1", "bcr_60", "bcr_without_external_costs") else 1
            stats[k] = {"p05": round(pct(sv, 0.05), digits), "p10": round(pct(sv, 0.10), digits),
                        "p25": round(pct(sv, 0.25), digits), "p50": round(pct(sv, 0.50), digits),
                        "p75": round(pct(sv, 0.75), digits), "p90": round(pct(sv, 0.90), digits),
                        "p95": round(pct(sv, 0.95), digits), "mean": round(sum(vals) / n, digits)}
        stats["simple_payback_years"]["share_not_amortizable"] = round(not_amortizable / n, 4)
        stats["simple_payback_years"]["prob_payback_within_60y"] = round(payback_le_60 / n, 4)
        stats["prob_nki_positive"] = round(sum(1 for x in nki_vals if x > 0) / n, 4)
        stats["prob_fnpv_positive"] = round(fnpv_pos / n, 4)
        stats["prob_dscr_ge_1_2"] = round(dscr_bankable / n, 4)
        stats["prob_dscr_watch_1_0_to_1_2"] = round(dscr_watch / n, 4)
        stats["prob_dscr_breach_lt_1_0"] = round(dscr_breach / n, 4)
        stats["share_distribution_locked"] = round(locked_count / n, 4)
        drivers = []
        drivers_fnpv = []
        for name in names:
            xs = [s[name] for s in samples]
            drivers.append({"driver": name, "spearman_rho_nki": round(spearman(xs, nki_vals), 3)})
            drivers_fnpv.append({"driver": name, "spearman_rho_fnpv": round(spearman(xs, fnpv_vals), 3)})
        drivers.sort(key=lambda d: abs(d["spearman_rho_nki"]), reverse=True)
        drivers_fnpv.sort(key=lambda d: abs(d["spearman_rho_fnpv"]), reverse=True)
        scenarios_out[sname] = {
            "label": scen["label"], "options": scen, "metrics": stats,
            "drivers_nki": drivers, "drivers_fnpv": drivers_fnpv
        }

    # 3. Break-even
    be = {
        "base": break_even(calc, mu, base, cfg["scenarios"]["base"]),
        "all_on": break_even(calc, mu, base, cfg["scenarios"]["all_on"]),
        "all_on_risk_buffer": break_even(calc, mu, base, cfg["scenarios"]["all_on_risk_buffer"]),
    }
    for honest_scen in ("honest_base", "honest_all_on", "honest_all_on_risk_buffer"):
        if honest_scen in cfg["scenarios"]:
            be[honest_scen] = break_even(calc, mu, base, cfg["scenarios"][honest_scen])

    # W5: deterministische Bankability-Sensitivitaet P1 All-on ehrlich (DSCR-Schwelle 1,20 / T2 1,25)
    w5_base = dict(cfg["scenarios"]["honest_all_on"])

    def w5_eval(over):
        sc = dict(w5_base)
        sc.update(over)
        return compute_metrics(calc, mu, base, sc)

    def w5_fin_summary(m):
        f = m["financial"]
        return {
            "grant_share_pct": f["grant_share_pct"], "financing_mode": f["financing_mode"],
            "hvdc_lease_mio_eur": f["hvdc_lease_mio_eur"], "take_or_pay_uplift_pct": f["take_or_pay_uplift_pct"],
            "debt_base_mio_eur": round(f["debt_base_mio_eur"], 3),
            "debt_amount_mio_eur": round(f["debt_amount_mio_eur"], 3),
            "annual_debt_service_mio_eur": round(f["annual_debt_service_mio_eur"], 3),
            "ebitda_year1_mio_eur": round(f["ebitda_year1_mio_eur"], 3),
            "dscr_year1": round(f["dscr_year1"], 6) if f["dscr_year1"] is not None else None,
            "min_dscr": round(f["min_dscr"], 6) if f["min_dscr"] is not None else None,
            "dscr_status": f["dscr_status"], "distribution_locked": f["distribution_locked"],
            "t2_bond_eligible": f["t2_bond_eligible"],
            "pension_fund_core_band": f["pension_fund_core_band"],
            "t2_refinancing_ready": f["t2_refinancing_ready"],
            "t2_pension_target_ready": f["t2_pension_target_ready"],
            "fnpv_4_mio_eur": round(f["fnpv_4_mio_eur"], 3),
            "funding_gap_pct": round(f["funding_gap_pct"], 3),
        }

    def w5_bisect(pred, lo, hi, iterations=70):
        if not pred(hi):
            return None
        if pred(lo):
            return lo
        a, b = lo, hi
        for _ in range(iterations):
            mid = (a + b) / 2.0
            if pred(mid):
                b = mid
            else:
                a = mid
        return math.ceil(b * 10000 - 1e-9) / 10000.0

    grant_grid = [10, 30, 50, 70, 85]
    lease_grid = [0, 30, 60]
    topup_grid = [0, 10, 15, 20]
    w5_sensitivity = {
        "case": "P1 All-on ehrlich (Basisvariablen)",
        "threshold": {"min_dscr_covenant": 1.2, "lockup_dscr_threshold": 1.0,
                      "t2_rule": "minDscr >= 1.20 && distribution_locked === false",
                      "t2_pension_target_dscr": 1.25},
        "reference": w5_fin_summary(w5_eval({})),
        "grant_sensitivity": {
            "contract_base": [w5_fin_summary(w5_eval({"grant_share_pct": g, "financing_mode": "contract_base"})) for g in grant_grid],
            "debt_reducing_grant": [w5_fin_summary(w5_eval({"grant_share_pct": g, "financing_mode": "debt_reducing_grant"})) for g in grant_grid],
            "breakeven_grant_pct_dscr_1_2": (lambda v: round(v, 6) if v is not None else None)(w5_bisect(lambda g: w5_eval({"grant_share_pct": g, "financing_mode": "debt_reducing_grant"})["financial"]["t2_bond_eligible"], 0.0, 100.0)),
            "note": "contract_base: debtAmount = totalCapex x debtSharePct (W1-Referenz). debt_reducing_grant: debtBase = max(0, totalCapex - grantAmount); Aliase spec_total_capex = contract_base, grant_reduces_debt = debt_reducing_grant.",
        },
        "hvdc_lease_path": [w5_fin_summary(w5_eval({"hvdc_lease_mio_eur": l})) for l in lease_grid],
        "breakeven_hvdc_lease_mio_eur_dscr_1_2": (lambda v: round(v, 6) if v is not None else None)(w5_bisect(lambda l: w5_eval({"hvdc_lease_mio_eur": l})["financial"]["t2_bond_eligible"], 0.0, 500.0)),
        "take_or_pay_floor": [w5_fin_summary(w5_eval({"take_or_pay_uplift_pct": t})) for t in topup_grid],
        "breakeven_take_or_pay_uplift_pct_dscr_1_2": (lambda v: round(v, 6) if v is not None else None)(w5_bisect(lambda t: w5_eval({"take_or_pay_uplift_pct": t})["financial"]["t2_bond_eligible"], 0.0, 300.0)),
        "combined_path": [
            {"label": "lease_30_plus_take_or_pay_15", **w5_fin_summary(w5_eval({"hvdc_lease_mio_eur": 30, "take_or_pay_uplift_pct": 15}))},
            {"label": "debt_reducing_grant_50_plus_lease_30_plus_take_or_pay_15", **w5_fin_summary(w5_eval({"financing_mode": "debt_reducing_grant", "grant_share_pct": 50, "hvdc_lease_mio_eur": 30, "take_or_pay_uplift_pct": 15}))},
        ],
    }

    summary = {
        "schema_version": cfg["schema_version"], "generated_by": "scripts/run_uncertainty.py",
        "config": "config/model_runs.json", "corridor": cfg["corridor"],
        "seed": cfg["seed"], "n_samples": cfg["n_samples"], "sampling": cfg["sampling"],
        "deterministic_check": {"passed": det_ok, "cases": checks},
        "input_summary": input_summary,
        "scenarios": scenarios_out,
        "break_even": be,
        "w5_sensitivity": w5_sensitivity,
        "interpretation_limits": [
            "Monte-Carlo-Pfade sind bedingte Szenario-Wahrscheinlichkeiten unter Annahmen, keine frequentistische Prognose.",
            "Das Verkehrsmodell ist eine transparente Szenario-Heuristik (kein Wardrop-/Queuing-Gleichgewicht).",
            "PTDF-basierte DC-Netzberechnung, N-1-LODF, EENS/VoLL und die Kopplungsrente sind in M2 umgesetzt (js/power_core.mjs, Tests tests/power_simulation.test.mjs).",
            "Die Bahnreferenz (CAPEX 5.600 Mio. € (Risiko-Max 8.000, Mittel 6.800), 4,5 % OPEX) bleibt als deterministischer Vergleichspunkt gesetzt; der diskontierte MC-TCO-Vergleich nutzt für TSB und Bahn denselben Diskontsatz je Pfad.",
            "Ehrliche MC-Szenarien integrieren Stufe-9-Abzug 13,36 % (Rebound 10 % + Trichter/Backpressure 3,36 %), 4 diskrete Baujahre (3,5 J. S-Kurve) und optional 3 Jahre Ramp-up; FNPV bei 4 % real und P(DSCR >= 1,2) stammen aus demselben Cashflow-Wasserfall wie js/economics.js."
        ]
    }
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Geschrieben: {out_path} | N={n} | Seed={cfg['seed']} | Deterministischer Check: {'OK' if det_ok else 'FEHLER'}")
    for c in checks:
        print("  check", c["scenario"], "passed=", c["passed"], {k: (v["computed"], v["expected"]) for k, v in c["fields"].items()})
    for sname, sc in scenarios_out.items():
        m = sc["metrics"]
        print(f"  {sname:26s} NKI P10/P50/P90 = {m['nki_pv_60_mio_eur']['p10']} / {m['nki_pv_60_mio_eur']['p50']} / {m['nki_pv_60_mio_eur']['p90']} | P(NKI>0)={m['prob_nki_positive']:.1%} | FNPV P50={m['fnpv_4_mio_eur']['p50']} | P(DSCR>=1.2)={m['prob_dscr_ge_1_2']:.1%} | CAPEX P50={m['capex_net_mio_eur']['p50']} | Payback P50={m['simple_payback_years']['p50']}")
    print("  Break-even base:", be["base"])
    print("  Break-even all_on_risk_buffer:", be["all_on_risk_buffer"])
    return 0 if det_ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
