/* ==========================================================================
   TSB Europa-Backbone – Wirtschaftlichkeitskern (Welle W1/W2)
   Reine UMD-Funktion (Browser + Node-Tests), keine DOM-Abhängigkeiten.
   Strikte Trennung:
     - Volkswirtschaft (economic): NKI = PV(Nutzen) − PV(Kosten) in Mio. €,
       BCR = PV(Nutzen) / PV(Kosten) (dimensionslos), Schattenpreise nur hier.
     - Betriebswirtschaft (financial): realer Cashflow-Wasserfall mit Mio. €,
       FNPV(C) bei 4,0 % (EC CBA Guide), FIRR, DSCR, Cash-Trap, Funding Gap.
   Der ehrliche Modus rechnet Rebound-/Netzabzüge, Bauzeit-Kurve (4 Jahre)
   und optionalen Ramp-up ein; OPEX/Erlöse/Nutzen starten erst ab Betriebsjahr 1.
   ========================================================================== */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TSBEconomics = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '2.0.0';

  function num(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function round6(value) {
    return Math.round((Number(value) + Number.EPSILON) * 1e6) / 1e6;
  }

  function normalizeCurve(curve) {
    var arr = Array.isArray(curve) && curve.length
      ? curve.map(function (v) { return Math.max(0, num(v, 0)); })
      : [0.20, 0.35, 0.30, 0.15];
    var sum = arr.reduce(function (a, b) { return a + b; }, 0);
    if (!(sum > 0)) return [1];
    return arr.map(function (v) { return v / sum; });
  }

  function computeFinancialScenario(params) {
    var horizon = params.horizon;
    var rFin = params.discountRateFin;
    var curve = normalizeCurve(params.constructionCurve);
    var nBuild = curve.length;
    var totalCapex = params.totalCapex;
    var grossInfraCapex = params.grossInfraCapex;
    var netInfraCapex = params.netInfraCapex;
    var fleetCapex = params.fleetCapex;
    var grantAmount = totalCapex * (params.grantSharePct / 100);
    var debtAmount = totalCapex * (params.debtSharePct / 100);
    var equityAndAnchorAmount = totalCapex - grantAmount - debtAmount;
    var rDebt = params.debtInterestRate;
    var tenor = Math.max(0, Math.floor(params.debtTenorYears));
    var annuity = 0;
    if (debtAmount > 0 && tenor > 0) {
      if (Math.abs(rDebt) < 1e-12) {
        annuity = debtAmount / tenor;
      } else {
        var pow = Math.pow(1 + rDebt, tenor);
        annuity = debtAmount * (rDebt * pow) / (pow - 1);
      }
    }
    var opexAnnual = netInfraCapex * (params.opexPct / 100);
    var decommAnnual = grossInfraCapex * (params.decommPctInfra / 100);
    var depInfra = horizon > 0 ? netInfraCapex / horizon : 0;
    var depFleet = params.fleetLifespanYears > 0 ? fleetCapex / params.fleetLifespanYears : 0;
    var ctrlRecapex = grossInfraCapex * params.ctrlShare;
    var statorRecapex = grossInfraCapex * params.statorShare;
    var rows = [];
    var i;
    for (i = 0; i < nBuild; i++) {
      var capT = totalCapex * curve[i];
      rows.push({
        t: i,
        operating_year: 0,
        phase: 'construction',
        capex: capT,
        recapex: 0,
        revenue: 0,
        opex: 0,
        ebitda: 0,
        tax: 0,
        cfads: 0,
        debt_service: 0,
        interest: 0,
        principal: 0,
        dscr: null,
        decomm: 0,
        fcfe: 0,
        distribution_locked: false,
        project_cashflow: -capT
      });
    }
    var debtBalance = debtAmount;
    var lossCarryforward = 0;
    var dscrs = [];
    var minDscr = null;
    var minDscrYear = null;
    var anyLocked = false;
    var totalFcfe = 0;
    var totalFcfeDebtPeriod = 0;
    var totalTax = 0;
    var debtServiceShortfall = 0;
    var pvCapex = 0;
    var pvNetRevenue = 0;
    var fnpvC = 0;
    for (i = 0; i < rows.length; i++) {
      var rc = rows[i];
      pvCapex += (rc.capex + rc.recapex) / Math.pow(1 + rFin, rc.t);
      fnpvC += rc.project_cashflow / Math.pow(1 + rFin, rc.t);
    }
    for (var opY = 1; opY <= horizon; opY++) {
      var t = nBuild + opY - 1;
      var rampWeight = params.rampUpYears > 0 ? Math.min(1, opY / params.rampUpYears) : 1;
      var revenue = params.tollRevenue * rampWeight + params.pvRevenue + params.fiberRevenue + params.hvdcLeaseRevenue;
      var opex = opexAnnual;
      var ebitda = revenue - opex;
      var recapex = 0;
      if (opY === 20 || opY === 40) recapex += fleetCapex + ctrlRecapex;
      if (opY === 30) recapex += statorRecapex;
      var interest = 0;
      var principal = 0;
      var ds = 0;
      if (opY <= tenor && debtBalance > 1e-9) {
        interest = debtBalance * rDebt;
        principal = Math.min(debtBalance, annuity - interest);
        if (principal < 0) principal = 0;
        ds = interest + principal;
        debtBalance -= principal;
        if (debtBalance < 1e-9) debtBalance = 0;
      }
      var ebt = ebitda - depInfra - depFleet - interest;
      var tax = 0;
      if (ebt < 0) {
        lossCarryforward += -ebt;
      } else {
        var taxable = Math.max(0, ebt - lossCarryforward);
        lossCarryforward = Math.max(0, lossCarryforward - ebt);
        tax = taxable * params.corporateTaxRate;
      }
      var cfads = ebitda - tax;
      var reservesAndDecomm = recapex + decommAnnual;
      var dscr = ds > 0 ? cfads / ds : null;
      if (dscr !== null) {
        dscrs.push(dscr);
        if (minDscr === null || dscr < minDscr) { minDscr = dscr; minDscrYear = opY; }
      }
      var dscrStatus = dscr === null
        ? 'no_debt'
        : (dscr < params.lockupDscrThreshold
          ? 'breach'
          : (dscr < params.minDscrCovenant ? 'watch_below_covenant' : 'bankable'));
      var lockedYear = dscr !== null && dscr < params.lockupDscrThreshold;
      if (lockedYear) anyLocked = true;
      var fcfe = lockedYear ? 0 : Math.max(0, cfads - ds - reservesAndDecomm);
      var shortfallYear = dscrStatus === 'breach' ? Math.max(0, ds - cfads) : 0;
      debtServiceShortfall += shortfallYear;
      var projectCf = ebitda - tax - recapex - decommAnnual;
      var row = {
        t: t,
        operating_year: opY,
        phase: 'operation',
        capex: 0,
        recapex: recapex,
        revenue: revenue,
        toll_revenue: params.tollRevenue * rampWeight,
        dark_fiber_revenue: params.fiberRevenue,
        pv_energy_value: params.pvRevenue,
        hvdc_lease_revenue: params.hvdcLeaseRevenue,
        opex: opex,
        ebitda: ebitda,
        tax: tax,
        cfads: cfads,
        debt_service: ds,
        interest: interest,
        principal: principal,
        dscr: dscr,
        dscr_status: dscrStatus,
        decomm: decommAnnual,
        reserves_and_decomm: reservesAndDecomm,
        fcfe: fcfe,
        distribution_locked: lockedYear,
        debt_service_shortfall: shortfallYear,
        project_cashflow: projectCf
      };
      rows.push(row);
      pvCapex += (row.capex + row.recapex) / Math.pow(1 + rFin, t);
      pvNetRevenue += (ebitda - tax - decommAnnual) / Math.pow(1 + rFin, t);
      fnpvC += projectCf / Math.pow(1 + rFin, t);
      totalFcfe += fcfe;
      if (opY <= tenor) totalFcfeDebtPeriod += fcfe;
      totalTax += tax;
    }
    var fundingGapMio = Math.max(0, pvCapex - pvNetRevenue);
    var fundingGapPct = pvCapex > 0 ? Math.max(0, Math.min(100, (fundingGapMio / pvCapex) * 100)) : 0;

    function npvAt(rate) {
      var sum = 0;
      for (var k = 0; k < rows.length; k++) {
        var rr = rows[k];
        sum += rr.project_cashflow / Math.pow(1 + rate, rr.t);
      }
      return sum;
    }
    var firr = null;
    var lo = -0.15;
    var hi = 0.30;
    var flo = npvAt(lo);
    var fhi = npvAt(hi);
    if (Number.isFinite(flo) && Number.isFinite(fhi) && flo * fhi <= 0) {
      if (Math.abs(flo) < 1e-12) firr = lo;
      else if (Math.abs(fhi) < 1e-12) firr = hi;
      else {
        for (var iter = 0; iter < 120; iter++) {
          var mid = (lo + hi) / 2;
          var fmid = npvAt(mid);
          if (flo * fmid <= 0) { hi = mid; fhi = fmid; }
          else { lo = mid; flo = fmid; }
        }
        firr = (lo + hi) / 2;
      }
    }
    var avgDscr = dscrs.length ? dscrs.reduce(function (a, b) { return a + b; }, 0) / dscrs.length : null;
    var firstOp = rows[nBuild] || null;
    var summaryStatus = minDscr === null
      ? 'no_debt'
      : (minDscr < params.lockupDscrThreshold ? 'breach' : (minDscr < params.minDscrCovenant ? 'watch_below_covenant' : 'bankable'));
    var bankable = minDscr !== null ? minDscr >= params.minDscrCovenant - 1e-12 : true;
    var covenantBreach = minDscr !== null && minDscr < params.minDscrCovenant - 1e-12;
    var minDscrR = minDscr !== null ? round6(minDscr) : null;
    var avgDscrR = avgDscr !== null ? round6(avgDscr) : null;
    var fnpvCR = round6(fnpvC);
    var firrPctR = firr !== null ? round6(firr * 100) : null;
    var fundingGapMioR = round6(fundingGapMio);
    var fundingGapPctR = round6(fundingGapPct);
    var shortfallR = round6(debtServiceShortfall);
    return {
      dscrStatus: summaryStatus,
      dscr_status: summaryStatus,
      distributionLocked: anyLocked,
      distribution_locked: anyLocked,
      covenantBreach: covenantBreach,
      covenant_breach: covenantBreach,
      min_dscr: minDscrR,
      avg_dscr: avgDscrR,
      fnpv_c: fnpvCR,
      firr_pct: firrPctR,
      funding_gap_mio_eur: fundingGapMioR,
      funding_gap_pct: fundingGapPctR,
      debt_service_shortfall_mio_eur: shortfallR,
      totalCapex: round6(totalCapex),
      netInfraCapex: round6(netInfraCapex),
      fleetCapex: round6(fleetCapex),
      grossInfraCapex: round6(grossInfraCapex),
      debtAmount: round6(debtAmount),
      grantAmount: round6(grantAmount),
      equityAndAnchorAmount: round6(equityAndAnchorAmount),
      annualDebtService: round6(annuity),
      annualOpex: round6(opexAnnual),
      annualDecommissioningReserve: round6(decommAnnual),
      minDscr: minDscrR,
      minDscrYear: minDscrYear,
      avgDscr: avgDscrR,
      bankable: bankable,
      distributionLocked: anyLocked,
      fnpvC: fnpvCR,
      firrPct: firrPctR,
      fundingGapMioEur: fundingGapMioR,
      fundingGapPct: fundingGapPctR,
      pvCapex: round6(pvCapex),
      pvNetRevenue: round6(pvNetRevenue),
      ebitdaYear1: firstOp ? round6(firstOp.ebitda) : null,
      cfadsYear1: firstOp ? round6(firstOp.cfads) : null,
      fcfeYear1: firstOp ? round6(firstOp.fcfe) : null,
      fcfeDebtPeriod: round6(totalFcfeDebtPeriod),
      fcfeDebtPeriodYear1: firstOp ? round6(firstOp.fcfe) : null,
      fcfePostDebt: round6(totalFcfe - totalFcfeDebtPeriod),
      totalFcfe: round6(totalFcfe),
      totalTax: round6(totalTax),
      debtServiceShortfallMioEur: shortfallR,
      cashflowSchedule: rows
    };
  }

  function computeProjectEconomics(costModel, input) {
    if (!costModel || !costModel.calculator) {
      throw new Error('economics: costModel.calculator erforderlich');
    }
    var c = costModel.calculator;
    var mu = costModel.multi_utility || {};
    var realism = c.realism || {};
    var finCfg = c.financial || {};
    var fleetCfg = c.fleet_and_recapex || {};
    var o = input || {};
    var sliders = c.sliders || {};

    var capexPerKm = num(
      o.capexMioPerKm !== undefined ? o.capexMioPerKm : o.capex,
      num(sliders.capex_mio_per_km && sliders.capex_mio_per_km.default, 22.5)
    );
    var shiftPct = num(
      o.shiftPct !== undefined ? o.shiftPct : o.shift,
      num(sliders.shift_pct && sliders.shift_pct.default, 70)
    );
    var co2Price = num(
      o.co2PriceEurPerT !== undefined ? o.co2PriceEurPerT : o.co2,
      num(sliders.co2_price_eur_per_t && sliders.co2_price_eur_per_t.default, 300)
    );
    var routePrice = num(
      o.routePriceCtPerKm !== undefined ? o.routePriceCtPerKm : o.price,
      num(sliders.route_price_ct_per_km && sliders.route_price_ct_per_km.default, 26)
    );
    var opts = {
      pv: o.pv === true,
      hvdc: o.hvdc === true,
      fiber: o.fiber === true,
      realistic: o.realistic === true,
      construction: o.construction === true,
      rampUp: o.rampUp === true
    };

    var length = num(c.length_km, 150);
    var nodes = num(c.nodes, 2);
    var nodeCost = num(c.node_cost_mio_eur, 150);
    var horizon = num(c.horizon_years, 60);
    var r = num(c.discount_rate, 0.018);
    var tsbOpexPct = num(c.tsb_opex_pct_capex, 2.2);
    var co2Factor = num(c.co2_saved_t_per_truck_km, 0.00072);
    var externalFactor = num(c.external_cost_saved_eur_per_truck_km, 0.12);
    var trucksPerDay = num(c.trucks_per_day_2026, 15500);
    var operatingDays = num(c.operating_days_per_year, 350);

    var pvFactor = (1 - Math.pow(1 + r, -horizon)) / r;

    var grossCapex = length * capexPerKm + nodes * nodeCost;
    var cofin = 0;
    if (opts.hvdc && mu.hvdc) cofin = length * num(mu.hvdc.cofinancing_mio_per_km, 0);
    var netCapex = grossCapex - cofin;
    var opex = netCapex * (tsbOpexPct / 100);

    var pvRev = 0;
    if (opts.pv && mu.pv) {
      pvRev = length * num(mu.pv.mwp_per_km, 0) * num(mu.pv.full_load_hours, 0) * num(mu.pv.value_eur_per_kwh, 0) / 1000;
    }
    var fiberRev = 0;
    if (opts.fiber && mu.dark_fiber) {
      fiberRev = length * num(mu.dark_fiber.lease_eur_per_km_year, 0) / 1e6;
    }
    var hvdcLeasePerKm = o.hvdcLeaseMioPerKm !== undefined
      ? num(o.hvdcLeaseMioPerKm, 0)
      : num(mu.hvdc && (mu.hvdc.lease_mio_per_km_year !== undefined ? mu.hvdc.lease_mio_per_km_year : mu.hvdc.lease_mio_eur_per_km_year), 0);
    var hvdcLeaseRev = o.hvdcLeaseRevenueMioEur !== undefined
      ? num(o.hvdcLeaseRevenueMioEur, 0)
      : length * hvdcLeasePerKm;

    function tripsFor(shift) {
      return trucksPerDay * operatingDays * (shift / 100);
    }
    function revenueFor(trips) {
      var baseRev = trips * length * (routePrice / 100) / 1e6;
      return baseRev + pvRev + fiberRev + hvdcLeaseRev;
    }
    function annualBenefitFor(trips) {
      return trips * length * (co2Factor * co2Price + externalFactor) / 1e6;
    }

    // --- Volkswirtschaft: Brutto-Referenzfall (ohne Abzüge, ohne Bauzeit, ohne Ramp-up) ---
    var grossTrips = tripsFor(shiftPct);
    var tollRevenueGross = grossTrips * length * (routePrice / 100) / 1e6;
    var revenue = revenueFor(grossTrips);
    var surplus = revenue - opex;
    var payback = surplus > 0 ? netCapex / surplus : null;
    var co2T = grossTrips * length * co2Factor;
    var annualBenefit = annualBenefitFor(grossTrips);
    var pvBenefits = annualBenefit * pvFactor;
    var pvCosts = netCapex + opex * pvFactor;
    var nki = pvBenefits - pvCosts;
    var bcr = pvCosts > 0 ? pvBenefits / pvCosts : null;

    // --- Ehrlicher Modus (Abzüge, Bauzeit-Kurve, optionaler Ramp-up) ---
    var reboundPctInput = o.reboundPct !== undefined ? Math.max(0, num(o.reboundPct, 0)) : null;
    var networkPctInput = o.networkDeductionPct !== undefined ? Math.max(0, num(o.networkDeductionPct, 0)) : null;
    var deductionPct = 0;
    var deductionSource = 'gross';
    if (o.deductionPct !== undefined) {
      deductionPct = Math.max(0, num(o.deductionPct, 0));
      deductionSource = 'explicit_deduction_pct';
    } else if (reboundPctInput !== null || networkPctInput !== null) {
      deductionPct = (reboundPctInput || 0) + (networkPctInput || 0);
      deductionSource = 'rebound_plus_network';
    } else if (opts.realistic) {
      deductionPct = Math.max(0, num(realism.stage9_deduction_pct, 13.36));
      deductionSource = 'stage9_reference';
    }
    var shiftFactor = Math.max(0, 1 - deductionPct / 100);
    var honestShiftPct = shiftPct * shiftFactor;
    var honestTrips = tripsFor(honestShiftPct);
    var honestTollRevenue = tollRevenueGross * shiftFactor;
    var honestRevenue = revenueFor(honestTrips);
    var honestSurplus = honestRevenue - opex;
    var honestPayback = honestSurplus > 0 ? netCapex / honestSurplus : null;
    var honestAnnualBenefit = annualBenefitFor(honestTrips);
    var constructionYears = opts.construction ? Math.max(0, num(realism.construction_years, 3.5)) : 0;
    var rampUpYears = opts.rampUp ? Math.max(1, num(realism.ramp_up_years, 3)) : 0;
    var curve = normalizeCurve(finCfg.construction_curve);
    var nBuild = opts.construction ? curve.length : 0;
    var pvCapexHonest = netCapex;
    if (opts.construction) {
      pvCapexHonest = 0;
      for (var ci = 0; ci < curve.length; ci++) {
        pvCapexHonest += netCapex * curve[ci] / Math.pow(1 + r, ci);
      }
    }
    var honestPvFactor = 0;
    if (opts.construction || rampUpYears > 0) {
      for (var year = 1; year <= horizon; year++) {
        var rampWeight = rampUpYears > 0 ? Math.min(1, year / rampUpYears) : 1;
        var tYear = nBuild + year - 1;
        if (!opts.construction) tYear = year;
        honestPvFactor += rampWeight / Math.pow(1 + r, tYear);
      }
    } else {
      honestPvFactor = pvFactor;
    }
    var pvBenefitsHonest = honestAnnualBenefit * honestPvFactor;
    var pvOpexHonest = opex * honestPvFactor;
    var pvCostsHonest = pvCapexHonest + pvOpexHonest;
    var nkiHonest = pvBenefitsHonest - pvCostsHonest;
    var bcrHonest = pvCostsHonest > 0 ? pvBenefitsHonest / pvCostsHonest : null;

    // --- TCO: undiskontiert vs. diskontiert (1,8 %) und symmetrische OPEX-Sensitivität ---
    var rail = c.rail_reference || {};
    var railCapex = num(rail.capex_base_mio_eur, 6800);
    var railOpexPct = num(rail.opex_pct_capex, 4.5);
    var railOpex = railCapex * (railOpexPct / 100);
    var privateRevenues = pvRev + fiberRev;
    var tcoTsb = netCapex + horizon * opex - horizon * privateRevenues;
    var tcoRail = num(rail.tco_60_mio_eur, railCapex + horizon * railOpex);
    var tcoAdv = tcoRail - tcoTsb;
    var tcoTsbDiscounted = netCapex + opex * pvFactor - privateRevenues * pvFactor;
    var tcoRailDiscounted = railCapex + railOpex * pvFactor;
    var tcoAdvDiscounted = tcoRailDiscounted - tcoTsbDiscounted;
    var symRate = tsbOpexPct / 100;
    var tcoTsbSymmetric = netCapex + horizon * netCapex * symRate - horizon * privateRevenues;
    var tcoRailSymmetric = railCapex + horizon * railCapex * symRate;
    var tcoAdvSymmetricOpex = tcoRailSymmetric - tcoTsbSymmetric;
    var tcoTsbSymmetricDiscounted = netCapex + netCapex * symRate * pvFactor - privateRevenues * pvFactor;
    var tcoRailSymmetricDiscounted = railCapex + railCapex * symRate * pvFactor;
    var tcoAdvSymmetricOpexDiscounted = tcoRailSymmetricDiscounted - tcoTsbSymmetricDiscounted;

    // --- Betriebswirtschaftlicher Cashflow-Wasserfall (Welle W1/W2) ---
    var fleetCapex = num(fleetCfg.fleet_capex_mio_eur, num(fleetCfg.fleet_units_base, 500) * num(fleetCfg.fleet_unit_cost_mio_eur, 0.6));
    var finAssumptions = {
      discountRateFin: o.discountRateFin !== undefined ? num(o.discountRateFin, 0.04) : num(finCfg.discount_rate_fin, 0.04),
      debtSharePct: o.debtSharePct !== undefined ? num(o.debtSharePct, 40) : num(finCfg.debt_share_pct, 40),
      debtInterestRate: o.debtInterestRate !== undefined ? num(o.debtInterestRate, 0.04) : num(finCfg.debt_interest_rate, 0.04),
      debtTenorYears: o.debtTenorYears !== undefined ? num(o.debtTenorYears, 30) : num(finCfg.debt_tenor_years, 30),
      grantSharePct: o.grantSharePct !== undefined ? num(o.grantSharePct, 10) : num(finCfg.grant_share_pct, 10),
      equitySharePct: num(finCfg.equity_share_pct, 35),
      subordinatedAnchorSharePct: num(finCfg.subordinated_anchor_share_pct, 15),
      minDscrCovenant: o.minDscrCovenant !== undefined ? num(o.minDscrCovenant, 1.20) : num(finCfg.min_dscr_covenant, 1.20),
      lockupDscrThreshold: num(finCfg.lockup_dscr_threshold, 1.00),
      corporateTaxRate: o.corporateTaxRate !== undefined ? num(o.corporateTaxRate, 0.30) : num(finCfg.corporate_tax_rate, 0.30),
      constructionYears: curve.length,
      fleetCapexMioEur: fleetCapex,
      opexPctCapex: tsbOpexPct,
      constructionCurve: curve.slice()
    };
    function buildFinancial(dedPct, rampYears) {
      return computeFinancialScenario({
        horizon: horizon,
        discountRateFin: finAssumptions.discountRateFin,
        constructionCurve: curve,
        totalCapex: netCapex + fleetCapex,
        grossInfraCapex: grossCapex,
        netInfraCapex: netCapex,
        fleetCapex: fleetCapex,
        fleetLifespanYears: num(fleetCfg.fleet_lifespan_years, 20),
        grantSharePct: finAssumptions.grantSharePct,
        debtSharePct: finAssumptions.debtSharePct,
        debtInterestRate: finAssumptions.debtInterestRate,
        debtTenorYears: finAssumptions.debtTenorYears,
        corporateTaxRate: finAssumptions.corporateTaxRate,
        lockupDscrThreshold: finAssumptions.lockupDscrThreshold,
        minDscrCovenant: finAssumptions.minDscrCovenant,
        opexPct: tsbOpexPct,
        decommPctInfra: o.decommissioningReservePctInfraCapex !== undefined
          ? num(o.decommissioningReservePctInfraCapex, 0.15)
          : num(finCfg.decommissioning_reserve_pct_infra_capex, 0.15),
        ctrlShare: num(fleetCfg.control_power_electronics_share_infra_capex, 0.10),
        statorShare: num(fleetCfg.stator_components_share_infra_capex, 0.08),
        tollRevenue: tollRevenueGross * Math.max(0, 1 - dedPct / 100),
        pvRevenue: pvRev,
        fiberRevenue: fiberRev,
        hvdcLeaseRevenue: hvdcLeaseRev,
        rampUpYears: rampYears
      });
    }
    var financial = {
      assumptions: finAssumptions,
      gross: buildFinancial(0, 0),
      honest: buildFinancial(deductionPct, rampUpYears)
    };
    financial.cashflowSchedule = financial.honest.cashflowSchedule;

    return {
      version: VERSION,
      inputs: {
        capexMioPerKm: capexPerKm,
        shiftPct: shiftPct,
        co2PriceEurPerT: co2Price,
        routePriceCtPerKm: routePrice
      },
      options: opts,
      gross: {
        capex: grossCapex,
        cofinancing: cofin,
        netCapex: netCapex,
        netCapexPerKm: netCapex / length,
        opex: opex,
        trips: grossTrips,
        revenue: revenue,
        tollRevenue: tollRevenueGross,
        surplus: surplus,
        payback: payback,
        co2T: co2T,
        annualBenefit: annualBenefit,
        pvFactor: pvFactor,
        pvBenefits: pvBenefits,
        pvCosts: pvCosts,
        nki: nki,
        bcr: bcr
      },
      honest: {
        netCapex: netCapex,
        opex: opex,
        deductionPct: deductionPct,
        deductionSource: deductionSource,
        reboundedBenefitPct: deductionPct,
        constructionYears: constructionYears,
        buildingPeriods: nBuild,
        rampUpYears: rampUpYears,
        effectiveShiftPct: honestShiftPct,
        trips: honestTrips,
        revenue: honestRevenue,
        tollRevenue: honestTollRevenue,
        surplus: honestSurplus,
        payback: honestPayback,
        annualBenefit: honestAnnualBenefit,
        pvFactor: honestPvFactor,
        pvCapex: pvCapexHonest,
        pvOpex: pvOpexHonest,
        pvBenefits: pvBenefitsHonest,
        pvCosts: pvCostsHonest,
        nki: nkiHonest,
        bcr: bcrHonest
      },
      tco: {
        pvFactor: pvFactor,
        tsbUndiscounted: tcoTsb,
        railUndiscounted: tcoRail,
        advantageUndiscounted: tcoAdv,
        tsbDiscounted: tcoTsbDiscounted,
        railDiscounted: tcoRailDiscounted,
        advantageDiscounted: tcoAdvDiscounted,
        symmetricOpexPct: tsbOpexPct,
        tsbSymmetricOpex: tcoTsbSymmetric,
        railSymmetricOpex: tcoRailSymmetric,
        advantageSymmetricOpex: tcoAdvSymmetricOpex,
        tsbSymmetricOpexDiscounted: tcoTsbSymmetricDiscounted,
        railSymmetricOpexDiscounted: tcoRailSymmetricDiscounted,
        advantageSymmetricOpexDiscounted: tcoAdvSymmetricOpexDiscounted,
        privateRevenues: privateRevenues
      },
      financial: financial,
      cashflowSchedule: financial.honest.cashflowSchedule,
      // Kompatibilitätsfelder für bestehende Aufrufer
      grossCapex: grossCapex,
      cofin: cofin,
      capex: netCapex,
      netCapexPerKm: netCapex / length,
      opex: opex,
      trips: grossTrips,
      pvRev: pvRev,
      fiberRev: fiberRev,
      hvdcLeaseRev: hvdcLeaseRev,
      revenue: revenue,
      surplus: surplus,
      payback: payback,
      tcoTsb: tcoTsb,
      tcoRail: tcoRail,
      tcoAdv: tcoAdv,
      co2T: co2T,
      annualBenefit: annualBenefit,
      pvFactor: pvFactor,
      pvBenefits: pvBenefits,
      pvCosts: pvCosts,
      nki: nki,
      bcr: bcr
    };
  }

  function buildCashflowLedger(economicsResult, options) {
    if (!economicsResult || !economicsResult.financial) {
      throw new Error('economics: buildCashflowLedger benötigt computeProjectEconomics-Ergebnis');
    }
    var opts = options || {};
    var scenario = opts.scenario === 'gross' ? 'gross' : 'honest';
    var fin = economicsResult.financial[scenario];
    if (!fin || !Array.isArray(fin.cashflowSchedule)) {
      throw new Error('economics: financial-' + scenario + ' Szenario fehlt');
    }
    var requestedYear = opts.operatingYear !== undefined ? num(opts.operatingYear, 1) : 1;
    var rows = fin.cashflowSchedule.filter(function (r) { return r.phase === 'operation'; });
    var row = rows.find(function (r) { return r.operating_year === requestedYear; }) || rows[0];
    if (!row) throw new Error('economics: keine Betriebsjahres-Zeile verfügbar');
    var pvRev = num(economicsResult.pvRev, 0);
    var fiberRev = num(economicsResult.fiberRev, 0);
    var hvdcLeaseRev = num(economicsResult.hvdcLeaseRev, 0);
    var tollRevenue = row.toll_revenue !== undefined
      ? row.toll_revenue
      : Math.max(0, row.revenue - pvRev - fiberRev - hvdcLeaseRev);
    var reserves = row.reserves_and_decomm !== undefined
      ? num(row.reserves_and_decomm, 0)
      : num(row.decomm, 0) + num(row.recapex, 0);
    return {
      scenario: scenario,
      operating_year: row.operating_year,
      toll_revenue: round6(tollRevenue),
      dark_fiber_revenue: round6(num(row.dark_fiber_revenue, fiberRev)),
      transport_opex: round6(-row.opex),
      pv_energy_value: round6(num(row.pv_energy_value, pvRev)),
      hvdc_lease_revenue: round6(num(row.hvdc_lease_revenue, hvdcLeaseRev)),
      senior_debt_service: round6(row.debt_service),
      reserves_and_decomm: round6(reserves),
      recapex: round6(row.recapex),
      decomm: round6(row.decomm),
      cfads: round6(row.cfads),
      ebitda: round6(row.ebitda),
      tax: round6(row.tax),
      dscr: row.dscr,
      dscr_status: row.dscr_status,
      distribution_locked: row.distribution_locked,
      debt_service_shortfall: round6(row.debt_service_shortfall)
    };
  }

  function computeBaulos0BusinessCase(costModel, input) {
    if (!costModel || !costModel.baulos0_business_case) {
      throw new Error('economics: costModel.baulos0_business_case erforderlich');
    }
    var bc = costModel.baulos0_business_case;
    var mu = bc.multi_utility || {};
    var synthetic = {
      multi_utility: {
        pv: {
          mwp_per_km: num(mu.pv_mwp_per_km, 1.0),
          full_load_hours: num(mu.pv_full_load_hours, 950),
          value_eur_per_kwh: num(mu.pv_value_eur_per_kwh, 0.14)
        },
        hvdc: {
          cofinancing_mio_per_km: num(mu.hgdc_cofinancing_mio_per_km, 2.0),
          lease_mio_per_km_year: num(mu.hgdc_lease_mio_per_km_year, 0)
        },
        dark_fiber: {
          lease_eur_per_km_year: num(mu.dark_fiber_lease_eur_per_km_year, 40000)
        }
      },
      calculator: {
        length_km: num(bc.length_km, 112.5),
        nodes: num(bc.nodes, 3),
        node_cost_mio_eur: num(bc.node_cost_mio_eur, 150),
        trucks_per_day_2026: num(bc.trucks_per_day_2026, 8500),
        operating_days_per_year: num(bc.operating_days_per_year, 350),
        tsb_opex_pct_capex: num(bc.opex_pct_capex, 2.2),
        reference_opex_pct_capex: num(bc.reference_opex_pct_capex, 4.5),
        horizon_years: num(bc.horizon_years, 60),
        discount_rate: num(bc.discount_rate, 0.018),
        co2_saved_t_per_truck_km: num(bc.co2_saved_t_per_truck_km, 0.00072),
        external_cost_saved_eur_per_truck_km: num(bc.external_cost_saved_eur_per_truck_km, 0.12),
        realism: bc.realism || {},
        fleet_and_recapex: bc.fleet_and_recapex || {},
        financial: bc.financial || {},
        rail_reference: bc.rail_reference || (costModel.calculator && costModel.calculator.rail_reference) || {},
        sliders: {
          capex_mio_per_km: { default: num(bc.capex_mio_per_km, 21.25) },
          shift_pct: { default: num(bc.shift_pct, 60) },
          co2_price_eur_per_t: { default: num(bc.co2_price_eur_per_t, 300) },
          route_price_ct_per_km: { default: num(bc.route_price_ct_per_km, 26) }
        }
      }
    };
    var opts = Object.assign({ pv: true, hvdc: true, fiber: true, realistic: true, construction: true }, input || {});
    var result = computeProjectEconomics(synthetic, opts);
    result.business_case = {
      id: 'baulos0_business_case',
      separated_from_p1: true,
      length_km: synthetic.calculator.length_km,
      sections_km: bc.sections_km,
      peak_vehicles: num(bc.fleet_and_recapex && bc.fleet_and_recapex.fleet_units_base, 0),
      fleet_capex_mio_eur: num(bc.fleet_and_recapex && bc.fleet_and_recapex.fleet_capex_mio_eur, 0),
      pilot_cost_adjustment_mio_per_km_range: Array.isArray(bc.pilot_cost_adjustment_mio_per_km_range) ? bc.pilot_cost_adjustment_mio_per_km_range.slice() : null,
      risk_buffer_pct: num(bc.risk_buffer_pct, 25),
      note: bc.note || ''
    };
    return result;
  }

  return {
    VERSION: VERSION,
    computeProjectEconomics: computeProjectEconomics,
    buildCashflowLedger: buildCashflowLedger,
    computeBaulos0BusinessCase: computeBaulos0BusinessCase
  };
});
