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

  var VERSION = '2.3.0';

  function num(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function round6(value) {
    return Math.round((Number(value) + Number.EPSILON) * 1e6) / 1e6;
  }

  function normalizeFinancingMode(value) {
    var mode = String(value === undefined || value === null ? '' : value);
    if (mode === 'debt_reducing_grant' || mode === 'grant_reduces_debt') return 'debt_reducing_grant';
    return 'contract_base';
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
    var grantSharePct = Math.max(0, Math.min(100, num(params.grantSharePct, 10)));
    var debtSharePct = Math.max(0, Math.min(100, num(params.debtSharePct, 40)));
    var financingMode = normalizeFinancingMode(params.financingMode);
    var grantAmount = totalCapex * (grantSharePct / 100);
    var debtBase = financingMode === 'debt_reducing_grant'
      ? Math.max(0, totalCapex - grantAmount)
      : totalCapex;
    var debtAmount = debtBase * (debtSharePct / 100);
    var equityAndAnchorAmount = Math.max(0, totalCapex - grantAmount - debtAmount);
    var financingSurplusMio = Math.max(0, grantAmount + debtAmount - totalCapex);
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
    var opexAnnual = grossInfraCapex * (params.opexPct / 100) + num(params.energyCostMio, 0);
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
      financingMode: financingMode,
      financing_mode: financingMode,
      debtBase: round6(debtBase),
      t2_bond_eligible: bankable && !anyLocked,
      pension_fund_core_band: minDscr !== null ? (minDscr >= 1.25 - 1e-12 && !anyLocked) : true,
      t2RefinancingReady: bankable && !anyLocked,
      t2_refinancing_ready: bankable && !anyLocked,
      t2PensionTargetReady: minDscr !== null ? (minDscr >= 1.25 - 1e-12 && !anyLocked) : true,
      t2_pension_target_ready: minDscr !== null ? (minDscr >= 1.25 - 1e-12 && !anyLocked) : true,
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
      financingSurplusMio: round6(financingSurplusMio),
      financing_surplus_mio_eur: round6(financingSurplusMio),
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
      dscrYear1: firstOp ? round6(firstOp.dscr) : null,
      dscr_year1: firstOp ? round6(firstOp.dscr) : null,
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
    var financingMode = normalizeFinancingMode(o.financingMode !== undefined ? o.financingMode : o.financing_mode);
    var takeOrPayUpliftPct = Math.max(0, o.takeOrPayUpliftPct !== undefined
      ? num(o.takeOrPayUpliftPct, 0)
      : num(o.take_or_pay_uplift_pct, 0));
    var takeOrPayFactor = 1 + takeOrPayUpliftPct / 100;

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
    var capCfg = c.capacity_coupling || {};
    var edgeCapacityLkwPerDay = num(capCfg.edge_capacity_trucks_per_day, 5760);
    var capacityTracks = Math.max(1, num(o.tracks !== undefined ? o.tracks : capCfg.tracks, 1));
    var availabilityFactor = Math.max(0, num(o.availabilityFactor !== undefined ? o.availabilityFactor : capCfg.availability_factor, 1));
    var effectiveCapacityLkwPerDay = edgeCapacityLkwPerDay * capacityTracks * availabilityFactor;
    var capacityCouplingMode = o.capacityCouplingMode !== undefined ? String(o.capacityCouplingMode) : (capCfg.capacity_coupling_mode || 'capped_to_effective_capacity');
    var unconstrainedDemandLabel = capCfg.unconstrained_demand_label || 'unconstrained_theoretical_demand';

    var pvFactor = (1 - Math.pow(1 + r, -horizon)) / r;

    var muCapexCfg = c.multi_utility_capex || {};
    var muCapexScale = length / 150;
    var muCapexPv = opts.pv
      ? (num(muCapexCfg.pv_modules_eur, 75000000) + num(muCapexCfg.battery_storage_eur, 120000000) + num(muCapexCfg.grid_connection_eur, 15000000)) * muCapexScale / 1e6
      : 0;
    var muCapexFiber = opts.fiber ? num(muCapexCfg.fiber_conduit_eur, 5000000) * muCapexScale / 1e6 : 0;
    var muCapexTotal = muCapexPv + muCapexFiber;
    var energyCfg = c.energy_balance_params || {};
    var tractionKwhPerKm = num(energyCfg.traction_kwh_per_km, 3.3);
    var auxiliaryPct = num(energyCfg.auxiliary_pct, 15);
    var electricityPrice = num(energyCfg.electricity_price_eur_per_kwh, 0.14);
    var pvYieldKwhPerKwp = num(energyCfg.pv_yield_kwh_per_kwp_year, 950);
    var pvMwpPerKm = num(mu.pv && mu.pv.mwp_per_km, 1.0);
    var grossCapex = length * capexPerKm + nodes * nodeCost + muCapexTotal;
    var cofin = 0;
    if (opts.hvdc && mu.hvdc) cofin = length * num(mu.hvdc.cofinancing_mio_per_km, 0);
    var netCapex = grossCapex - cofin;
    var grossServedLkw = Math.min(trucksPerDay * (shiftPct / 100), effectiveCapacityLkwPerDay);
    var baseEnergyKwh = grossServedLkw * operatingDays * length * tractionKwhPerKm * (1 + auxiliaryPct / 100);
    var baseEnergyCostMio = baseEnergyKwh * electricityPrice / 1e6;
    var opexNonEnergy = grossCapex * (tsbOpexPct / 100);
    var opex = opexNonEnergy + baseEnergyCostMio;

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

    function demandState(shift) {
      var requestedLkw = trucksPerDay * (shift / 100);
      var uncapped = capacityCouplingMode === 'unconstrained';
      var servedLkw = uncapped ? requestedLkw : Math.min(requestedLkw, effectiveCapacityLkwPerDay);
      var spillLkw = Math.max(0, requestedLkw - effectiveCapacityLkwPerDay);
      if (uncapped) spillLkw = Math.max(0, requestedLkw - effectiveCapacityLkwPerDay);
      var utilizationPct = effectiveCapacityLkwPerDay > 0 ? (servedLkw / effectiveCapacityLkwPerDay) * 100 : null;
      var demandToCapacityPct = effectiveCapacityLkwPerDay > 0 ? (requestedLkw / effectiveCapacityLkwPerDay) * 100 : null;
      return {
        requestedLkwPerDay: requestedLkw,
        servedLkwPerDay: servedLkw,
        spilledLkwPerDay: spillLkw,
        tripsPerYear: servedLkw * operatingDays,
        capacityUtilizationPct: utilizationPct,
        demandToCapacityPct: demandToCapacityPct,
        spillSharePct: requestedLkw > 0 ? (spillLkw / requestedLkw) * 100 : 0
      };
    }
    function tollForServed(demand) {
      return demand.tripsPerYear * length * (routePrice / 100) / 1e6 * takeOrPayFactor;
    }
    function tripsFor(shift) {
      return demandState(shift).tripsPerYear;
    }
    function revenueFor(trips) {
      var baseRev = trips * length * (routePrice / 100) / 1e6 * takeOrPayFactor;
      return baseRev + pvRev + fiberRev + hvdcLeaseRev;
    }
    function annualBenefitFor(trips) {
      return trips * length * (co2Factor * co2Price + externalFactor) / 1e6;
    }
    function annualBenefitWithoutExternalFor(trips) {
      return trips * length * (co2Factor * co2Price) / 1e6;
    }
    function energyBalanceFor(trips, opexValue) {
      var tractionKwh = trips * length * tractionKwhPerKm;
      var auxiliaryKwh = tractionKwh * (auxiliaryPct / 100);
      var totalKwh = tractionKwh + auxiliaryKwh;
      var pvPotentialKwh = length * pvMwpPerKm * 1000 * pvYieldKwhPerKwp;
      var pvKwh = opts.pv ? pvPotentialKwh : 0;
      var coverage = totalKwh > 0 ? pvKwh / totalKwh : null;
      var energyCostMio = totalKwh * electricityPrice / 1e6;
      return {
        traction_kwh_per_km: tractionKwhPerKm,
        auxiliary_pct: auxiliaryPct,
        electricity_price_eur_per_kwh: electricityPrice,
        pv_yield_kwh_per_kwp_year: pvYieldKwhPerKwp,
        traction_kwh_per_year: round6(tractionKwh),
        auxiliary_kwh_per_year: round6(auxiliaryKwh),
        total_demand_kwh_per_year: round6(totalKwh),
        pv_potential_kwh_per_year: round6(pvPotentialKwh),
        pv_yield_kwh_per_year: round6(pvKwh),
        annual_coverage_ratio: coverage === null ? null : round6(coverage),
        unverified_annual_ratio: coverage === null ? null : round6(coverage),
        self_consumption_mode: energyCfg.self_consumption_mode || 'time_resolved_pending',
        energy_cost_mio_eur_per_year: round6(energyCostMio),
        opex_mio_eur_per_year: round6(opexValue),
        opex_non_energy_mio_eur_per_year: round6(opexValue - energyCostMio),
        energy_cost_in_opex: true,
        electricity_price_sensitivity_eur_per_kwh: [0.06, 0.14],
        energy_cost_at_low_price_mio_eur_per_year: round6(totalKwh * 0.06 / 1e6),
        energy_cost_vs_opex_ratio: opexValue > 0 ? round6(energyCostMio / opexValue) : null,
        energy_cost_exceeds_opex: energyCostMio > opexValue,
        warning: energyCfg.warning || ''
      };
    }
    var multiUtilityCapex = {
      status: muCapexCfg.status || '[Modellannahme]',
      pv_modules_eur: round6(opts.pv ? num(muCapexCfg.pv_modules_eur, 75000000) * muCapexScale : 0),
      battery_storage_eur: round6(opts.pv ? num(muCapexCfg.battery_storage_eur, 120000000) * muCapexScale : 0),
      grid_connection_eur: round6(opts.pv ? num(muCapexCfg.grid_connection_eur, 15000000) * muCapexScale : 0),
      fiber_conduit_eur: round6(opts.fiber ? num(muCapexCfg.fiber_conduit_eur, 5000000) * muCapexScale : 0),
      total_active_eur: round6(muCapexTotal * 1e6),
      included_in_gross_capex: true,
      note: muCapexCfg.note || ''
    };
    var cofinancingAccounting = {
      hvdc_is_welfare_resource_saving: false,
      hvdc_is_financing_transfer: true,
      opex_base: 'gross_capex',
      note: '[Modellannahme] HGÜ-Kofinanzierung ist eine Finanzierungs-/Transfergröße und senkt die Instandhaltungs-OPEX nicht.'
    };

    // --- Volkswirtschaft: Brutto-Referenzfall (ohne Abzüge, ohne Bauzeit, ohne Ramp-up) ---
    var grossDemand = demandState(shiftPct);
    var grossTrips = grossDemand.tripsPerYear;
    var tollRevenueGross = tollForServed(grossDemand);
    var revenue = revenueFor(grossTrips);
    var surplus = revenue - opex;
    var payback = surplus > 0 ? netCapex / surplus : null;
    var co2T = grossTrips * length * co2Factor;
    var annualBenefit = annualBenefitFor(grossTrips);
    var annualBenefitNoExt = annualBenefitWithoutExternalFor(grossTrips);
    var pvBenefits = annualBenefit * pvFactor;
    var pvBenefitsNoExt = annualBenefitNoExt * pvFactor;
    var pvCosts = grossCapex + opex * pvFactor;
    var nki = pvBenefits - pvCosts;
    var bcr = pvCosts > 0 ? pvBenefits / pvCosts : null;
    var nkiWithoutExternal = pvBenefitsNoExt - pvCosts;
    var bcrWithoutExternal = pvCosts > 0 ? pvBenefitsNoExt / pvCosts : null;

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
    var honestDemand = demandState(honestShiftPct);
    var honestTrips = honestDemand.tripsPerYear;
    var honestTollRevenue = tollForServed(honestDemand);
    var honestRevenue = revenueFor(honestTrips);
    var honestSurplus = honestRevenue - opex;
    var honestPayback = honestSurplus > 0 ? netCapex / honestSurplus : null;
    var honestAnnualBenefit = annualBenefitFor(honestTrips);
    var honestAnnualBenefitNoExt = annualBenefitWithoutExternalFor(honestTrips);
    var constructionYears = opts.construction ? Math.max(0, num(realism.construction_years, 3.5)) : 0;
    var rampUpYears = opts.rampUp ? Math.max(1, num(realism.ramp_up_years, 3)) : 0;
    var curve = normalizeCurve(finCfg.construction_curve);
    var nBuild = opts.construction ? curve.length : 0;
    var pvCapexHonest = grossCapex;
    if (opts.construction) {
      pvCapexHonest = 0;
      for (var ci = 0; ci < curve.length; ci++) {
        pvCapexHonest += grossCapex * curve[ci] / Math.pow(1 + r, ci);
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
    var pvBenefitsHonestNoExt = honestAnnualBenefitNoExt * honestPvFactor;
    var pvOpexHonest = opex * honestPvFactor;
    var pvCostsHonest = pvCapexHonest + pvOpexHonest;
    var nkiHonest = pvBenefitsHonest - pvCostsHonest;
    var bcrHonest = pvCostsHonest > 0 ? pvBenefitsHonest / pvCostsHonest : null;
    var nkiHonestWithoutExternal = pvBenefitsHonestNoExt - pvCostsHonest;
    var bcrHonestWithoutExternal = pvCostsHonest > 0 ? pvBenefitsHonestNoExt / pvCostsHonest : null;

    // --- TCO: undiskontiert vs. diskontiert (1,8 %) und symmetrische OPEX-Sensitivität ---
    var rail = c.rail_reference || {};
    var railCapex = num(rail.capex_base_mio_eur, 6800);
    var railOpexPct = num(rail.opex_pct_capex, 4.5);
    var railOpex = railCapex * (railOpexPct / 100);
    var privateRevenues = pvRev + fiberRev;
    var fleetCapexTco = num(fleetCfg.fleet_capex_mio_eur, num(fleetCfg.fleet_units_base, 500) * num(fleetCfg.fleet_unit_cost_mio_eur, 0.6));
    var ctrlShareTco = num(fleetCfg.control_power_electronics_share_infra_capex, 0.10);
    var statorShareTco = num(fleetCfg.stator_components_share_infra_capex, 0.08);
    var recapexUndiscountedTco = 2 * fleetCapexTco + (2 * ctrlShareTco + statorShareTco) * grossCapex;
    var recapexDiscountedTco = (fleetCapexTco + ctrlShareTco * grossCapex) / Math.pow(1 + r, 20)
      + (fleetCapexTco + ctrlShareTco * grossCapex) / Math.pow(1 + r, 40)
      + (statorShareTco * grossCapex) / Math.pow(1 + r, 30);
    // B-02/B-04: Ressourcenkostenbasis grossCapex; Initialflotte genau 1x (t=0), Ersatz Jahre 20/40 = 2x.
    var tcoTsb = grossCapex + fleetCapexTco + horizon * opex + recapexUndiscountedTco;
    var tcoRail = num(rail.tco_60_mio_eur, railCapex + horizon * railOpex);
    var tcoAdv = tcoRail - tcoTsb;
    var tcoTsbDiscounted = grossCapex + fleetCapexTco + opex * pvFactor + recapexDiscountedTco;
    var tcoRailDiscounted = railCapex + railOpex * pvFactor;
    var tcoAdvDiscounted = tcoRailDiscounted - tcoTsbDiscounted;
    var symRate = tsbOpexPct / 100;
    var tcoTsbSymmetric = grossCapex + fleetCapexTco + horizon * grossCapex * symRate + recapexUndiscountedTco;
    var tcoRailSymmetric = railCapex + horizon * railCapex * symRate;
    var tcoAdvSymmetricOpex = tcoRailSymmetric - tcoTsbSymmetric;
    var tcoTsbSymmetricDiscounted = grossCapex + fleetCapexTco + grossCapex * symRate * pvFactor + recapexDiscountedTco;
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
      financingMode: financingMode,
      takeOrPayUpliftPct: takeOrPayUpliftPct,
      hvdcLeaseRevenueMioEur: hvdcLeaseRev,
      constructionYears: curve.length,
      fleetCapexMioEur: fleetCapex,
      opexPctCapex: tsbOpexPct,
      constructionCurve: curve.slice()
    };
    function buildFinancial(dedPct, rampYears) {
      var finDemand = demandState(shiftPct * Math.max(0, 1 - dedPct / 100));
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
        financingMode: finAssumptions.financingMode,
        debtSharePct: finAssumptions.debtSharePct,
        debtInterestRate: finAssumptions.debtInterestRate,
        debtTenorYears: finAssumptions.debtTenorYears,
        corporateTaxRate: finAssumptions.corporateTaxRate,
        lockupDscrThreshold: finAssumptions.lockupDscrThreshold,
        minDscrCovenant: finAssumptions.minDscrCovenant,
        opexPct: tsbOpexPct,
        energyCostMio: baseEnergyCostMio,
        decommPctInfra: o.decommissioningReservePctInfraCapex !== undefined
          ? num(o.decommissioningReservePctInfraCapex, 0.15)
          : num(finCfg.decommissioning_reserve_pct_infra_capex, 0.15),
        ctrlShare: num(fleetCfg.control_power_electronics_share_infra_capex, 0.10),
        statorShare: num(fleetCfg.stator_components_share_infra_capex, 0.08),
        tollRevenue: tollForServed(finDemand),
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
      capacity: {
        couplingMode: capacityCouplingMode,
        unconstrainedDemandLabel: unconstrainedDemandLabel,
        edgeCapacityLkwPerDay: edgeCapacityLkwPerDay,
        tracks: capacityTracks,
        availabilityFactor: availabilityFactor,
        effectiveCapacityLkwPerDay: effectiveCapacityLkwPerDay,
        operatingDaysPerYear: operatingDays,
        annualCapacityTrips: effectiveCapacityLkwPerDay * operatingDays,
        requestedShiftedLkwPerDay: grossDemand.requestedLkwPerDay,
        servedLkwPerDay: grossDemand.servedLkwPerDay,
        spilledLkwPerDay: grossDemand.spilledLkwPerDay,
        capacityUtilizationPct: grossDemand.capacityUtilizationPct,
        demandToCapacityPct: grossDemand.demandToCapacityPct,
        spillSharePct: grossDemand.spillSharePct
      },
      requestedShiftedLkwPerDay: grossDemand.requestedLkwPerDay,
      servedLkwPerDay: grossDemand.servedLkwPerDay,
      spilledLkwPerDay: grossDemand.spilledLkwPerDay,
      capacityUtilizationPct: grossDemand.capacityUtilizationPct,
      gross: {
        capex: grossCapex,
        multiUtilityCapex: muCapexTotal,
        cofinancing: cofin,
        netCapex: netCapex,
        netCapexPerKm: netCapex / length,
        opex: opex,
        trips: grossTrips,
        requestedLkwPerDay: grossDemand.requestedLkwPerDay,
        servedLkwPerDay: grossDemand.servedLkwPerDay,
        spilledLkwPerDay: grossDemand.spilledLkwPerDay,
        effectiveCapacityLkwPerDay: effectiveCapacityLkwPerDay,
        capacityUtilizationPct: grossDemand.capacityUtilizationPct,
        demandToCapacityPct: grossDemand.demandToCapacityPct,
        spillSharePct: grossDemand.spillSharePct,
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
        bcr: bcr,
        nki_without_external_costs: nkiWithoutExternal,
        bcr_without_external_costs: bcrWithoutExternal,
        pvBenefits_no_external: pvBenefitsNoExt,
        energy_balance: energyBalanceFor(grossTrips, opex)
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
        requestedLkwPerDay: honestDemand.requestedLkwPerDay,
        servedLkwPerDay: honestDemand.servedLkwPerDay,
        spilledLkwPerDay: honestDemand.spilledLkwPerDay,
        effectiveCapacityLkwPerDay: effectiveCapacityLkwPerDay,
        capacityUtilizationPct: honestDemand.capacityUtilizationPct,
        demandToCapacityPct: honestDemand.demandToCapacityPct,
        spillSharePct: honestDemand.spillSharePct,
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
        bcr: bcrHonest,
        nki_without_external_costs: nkiHonestWithoutExternal,
        bcr_without_external_costs: bcrHonestWithoutExternal,
        pvBenefits_no_external: pvBenefitsHonestNoExt,
        energy_balance: energyBalanceFor(honestTrips, opex)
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
        privateRevenues: privateRevenues,
        railBaselineCapex: railCapex,
        railCapexMeanSensitivity: num(rail.capex_mean_mio_eur, 6800),
        railCapexRiskMax: num(rail.capex_risk_max_mio_eur, 8000),
        includesFleetAndRecapex: true,
        fleet_purchase_count: 3,
        initial_fleet_counted_once: true,
        excludesPrivateRevenues: true,
        passengerBenefitBoundary: 'Infrastruktur-Lebenszykluskosten-Vergleich ohne Personenverkehrsnutzen der Schiene'
      },
      financial: financial,
      energy_balance: energyBalanceFor(grossTrips, opex),
      multi_utility_capex: multiUtilityCapex,
      cofinancing_accounting: cofinancingAccounting,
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
    var b0Length = num(bc.length_km, 112.5);
    var tb = bc.traffic_basis || {};
    var flows = tb.section_trucks_per_day && typeof tb.section_trucks_per_day === 'object' ? tb.section_trucks_per_day : {};
    var flowLengths = tb.section_lengths_km && typeof tb.section_lengths_km === 'object' ? tb.section_lengths_km : {};
    var flowKeys = Object.keys(flows);
    var flowsValid = flowKeys.length > 0 && flowKeys.every(function (k) {
      return Number.isFinite(Number(flows[k])) && Number(flows[k]) >= 0 &&
        Number.isFinite(Number(flowLengths[k])) && Number(flowLengths[k]) > 0;
    });
    var sectionTruckKmPerDay = flowsValid
      ? flowKeys.reduce(function (s, k) { return s + Number(flows[k]) * Number(flowLengths[k]); }, 0)
      : null;
    // Traffic basis is sum of section flows (LKW-km/day), not an OD matrix where
    // every truck traverses all 112.5 km. Convert to full-length equivalents so
    // revenue, toll, energy and external benefits scale by actual truck-km.
    var effectiveTrucksPerDay = sectionTruckKmPerDay !== null
      ? sectionTruckKmPerDay / b0Length
      : num(bc.trucks_per_day_2026, 8500);
    var trafficBasisMeta = {
      method: sectionTruckKmPerDay !== null ? 'section_flow_length_weighted' : 'fallback_full_length',
      declared_section_sum_trucks_per_day: flowKeys.length ? flowKeys.reduce(function (s, k) { return s + Number(flows[k] || 0); }, 0) : num(bc.trucks_per_day_2026, 8500),
      section_truck_km_per_day: sectionTruckKmPerDay !== null ? Math.round(sectionTruckKmPerDay * 1e4) / 1e4 : null,
      length_km: b0Length,
      length_weighted_full_length_trucks_per_day: Math.round(effectiveTrucksPerDay * 1e4) / 1e4,
      note: '[Modellannahme] Abschnittsflüsse (LKW/Tag je Abschnitt x Abschnittslänge) werden auf volle Korridorlänge umgerechnet; kein OD-Modell.'
    };
    var riskBufferPct = Math.max(0, num(input && input.riskBufferPct !== undefined ? input.riskBufferPct : 0, 0));
    var riskFactor = 1 + riskBufferPct / 100;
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
        length_km: b0Length,
        nodes: num(bc.nodes, 3),
        node_cost_mio_eur: num(bc.node_cost_mio_eur, 150) * riskFactor,
        trucks_per_day_2026: effectiveTrucksPerDay,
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
          capex_mio_per_km: { default: num(bc.capex_mio_per_km, 21.25) * riskFactor },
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
      risk_buffer_pct: riskBufferPct,
      declared_risk_buffer_pct: num(bc.risk_buffer_pct, 25),
      risk_buffer_included_in_base: riskBufferPct > 0,
      traffic_basis: trafficBasisMeta,
      note: bc.note || ''
    };
    return result;
  }

  function summarizeBankabilityFinancial(fin, meta) {
    var out = {
      totalCapex: fin.totalCapex,
      debtBase: fin.debtBase,
      debtAmount: fin.debtAmount,
      grantAmount: fin.grantAmount,
      equityAndAnchorAmount: fin.equityAndAnchorAmount,
      financingSurplusMio: fin.financingSurplusMio,
      financing_surplus_mio_eur: fin.financing_surplus_mio_eur,
      annualDebtService: fin.annualDebtService,
      ebitdaYear1: fin.ebitdaYear1,
      dscrYear1: fin.dscrYear1,
      minDscr: fin.minDscr,
      dscrStatus: fin.dscrStatus,
      bankable: fin.bankable,
      distributionLocked: fin.distributionLocked,
      covenantBreach: fin.covenantBreach,
      t2_bond_eligible: fin.t2_bond_eligible,
      pension_fund_core_band: fin.pension_fund_core_band,
      t2RefinancingReady: fin.t2RefinancingReady,
      t2PensionTargetReady: fin.t2PensionTargetReady,
      fnpvC: fin.fnpvC,
      firrPct: fin.firrPct,
      fundingGapMioEur: fin.fundingGapMioEur,
      fundingGapPct: fin.fundingGapPct,
      debtServiceShortfallMioEur: fin.debtServiceShortfallMioEur,
      fcfeYear1: fin.fcfeYear1
    };
    if (meta) {
      Object.keys(meta).forEach(function (k) { out[k] = meta[k]; });
    }
    return out;
  }

  function computeBankabilitySensitivity(costModel, input) {
    if (!costModel || !costModel.calculator) {
      throw new Error('economics: costModel.calculator erforderlich');
    }
    var o = input || {};
    var finCfg = costModel.calculator.financial || {};
    var covenant = num(finCfg.min_dscr_covenant, 1.20);
    var lockThreshold = num(finCfg.lockup_dscr_threshold, 1.00);
    var pensionTarget = num(o.pensionTargetDscr, 1.25);
    var grantGrid = Array.isArray(o.grantSharePcts) ? o.grantSharePcts.slice() : [10, 30, 50, 70, 85];
    var leaseGrid = Array.isArray(o.hvdcLeaseMioEurGrid) ? o.hvdcLeaseMioEurGrid.slice() : [0, 30, 60];
    var topupGrid = Array.isArray(o.takeOrPayUpliftPctGrid) ? o.takeOrPayUpliftPctGrid.slice() : [0, 10, 15, 20];
    var b0 = costModel.baulos0_business_case || {};
    var b0LeaseDefault = num(b0.multi_utility && b0.multi_utility.hgdc_lease_mio_per_km_year, 0) * num(b0.length_km, 112.5);

    function ceil4(value) {
      return Math.ceil(value * 10000 - 1e-9) / 10000;
    }

    function bisectPercent(pred, lo, hi, maxIter) {
      if (pred(hi)) {
        if (pred(lo)) return lo;
        var a = lo;
        var b = hi;
        for (var i = 0; i < (maxIter || 80); i++) {
          var mid = (a + b) / 2;
          if (pred(mid)) b = mid; else a = mid;
        }
        return b;
      }
      return null;
    }

    function buildCase(caseId, label, isB0, baseOpts, defaultLease) {
      function finWith(overrides) {
        if (isB0) return computeBaulos0BusinessCase(costModel, overrides).financial.honest;
        return computeProjectEconomics(costModel, Object.assign({}, baseOpts, overrides)).financial.honest;
      }
      function metaFor(overrides) {
        var merged = Object.assign({
          grantSharePct: 10,
          financingMode: 'contract_base',
          hvdcLeaseRevenueMioEur: defaultLease,
          takeOrPayUpliftPct: 0
        }, overrides || {});
        return {
          grant_share_pct: merged.grantSharePct,
          financing_mode: merged.financingMode,
          hvdc_lease_mio_eur: merged.hvdcLeaseRevenueMioEur,
          take_or_pay_uplift_pct: merged.takeOrPayUpliftPct
        };
      }
      function row(overrides, extra) {
        var merged = Object.assign({
          grantSharePct: 10,
          financingMode: 'contract_base',
          hvdcLeaseRevenueMioEur: defaultLease,
          takeOrPayUpliftPct: 0
        }, overrides || {});
        return summarizeBankabilityFinancial(finWith(merged), Object.assign(metaFor(merged), extra || {}));
      }
      function ready(overrides) {
        return finWith(overrides).t2RefinancingReady === true;
      }
      var reference = row({}, { scenario: 'reference' });
      var specRows = grantGrid.map(function (g) {
        return row({ grantSharePct: g, financingMode: 'contract_base' }, { scenario: 'grant_share_contract_base' });
      });
      var debtRows = grantGrid.map(function (g) {
        return row({ grantSharePct: g, financingMode: 'debt_reducing_grant' }, { scenario: 'debt_reducing_grant' });
      });
      var breakevenGrant = bisectPercent(function (g) {
        return ready({ grantSharePct: g, financingMode: 'debt_reducing_grant' });
      }, 0, 100, 80);
      var leaseRows = leaseGrid.map(function (l) {
        return row({ hvdcLeaseRevenueMioEur: l }, { scenario: 'hvdc_lease_path' });
      });
      var breakevenLease = bisectPercent(function (l) {
        return ready({ hvdcLeaseRevenueMioEur: l });
      }, 0, 500, 80);
      var topupRows = topupGrid.map(function (t) {
        return row({ takeOrPayUpliftPct: t }, { scenario: 'take_or_pay_floor' });
      });
      var breakevenTopup = bisectPercent(function (t) {
        return ready({ takeOrPayUpliftPct: t });
      }, 0, 300, 80);
      var combinedDefs = isB0
        ? [
          { label: 'default_lease_plus_take_or_pay_15', overrides: { hvdcLeaseRevenueMioEur: defaultLease, takeOrPayUpliftPct: 15 } },
          { label: 'lease_30_plus_take_or_pay_15', overrides: { hvdcLeaseRevenueMioEur: 30, takeOrPayUpliftPct: 15 } },
          { label: 'debt_reducing_grant_70_plus_lease_30_plus_take_or_pay_15', overrides: { financingMode: 'debt_reducing_grant', grantSharePct: 70, hvdcLeaseRevenueMioEur: 30, takeOrPayUpliftPct: 15 } },
          { label: 'debt_reducing_grant_85_plus_lease_60_plus_take_or_pay_20', overrides: { financingMode: 'debt_reducing_grant', grantSharePct: 85, hvdcLeaseRevenueMioEur: 60, takeOrPayUpliftPct: 20 } }
        ]
        : [
          { label: 'lease_30_plus_take_or_pay_15', overrides: { hvdcLeaseRevenueMioEur: 30, takeOrPayUpliftPct: 15 } },
          { label: 'lease_60_plus_take_or_pay_20', overrides: { hvdcLeaseRevenueMioEur: 60, takeOrPayUpliftPct: 20 } },
          { label: 'debt_reducing_grant_50_plus_lease_30_plus_take_or_pay_15', overrides: { financingMode: 'debt_reducing_grant', grantSharePct: 50, hvdcLeaseRevenueMioEur: 30, takeOrPayUpliftPct: 15 } }
        ];
      var combinedRows = combinedDefs.map(function (def) {
        return row(def.overrides, { scenario: 'combined', label: def.label });
      });
      return {
        id: caseId,
        label: label,
        default_hvdc_lease_mio_eur: round6(defaultLease),
        reference: reference,
        grant_sensitivity: {
          contract_base: specRows,
          debt_reducing_grant: debtRows,
          breakeven_grant_pct_dscr_1_2: breakevenGrant !== null ? ceil4(breakevenGrant) : null,
          note: 'contract_base: debtAmount = totalCapex x debtSharePct (W1-Referenz, Zuschuss hebt DSCR nicht). debt_reducing_grant: debtBase = max(0, totalCapex - grantAmount); debtAmount = debtBase x debtSharePct. Aliase: spec_total_capex = contract_base, grant_reduces_debt = debt_reducing_grant.'
        },
        hvdc_lease_path: leaseRows,
        breakeven_hvdc_lease_mio_eur_dscr_1_2: breakevenLease !== null ? ceil4(breakevenLease) : null,
        take_or_pay_floor: topupRows,
        breakeven_take_or_pay_uplift_pct_dscr_1_2: breakevenTopup !== null ? ceil4(breakevenTopup) : null,
        combined_path: combinedRows
      };
    }

    return {
      version: VERSION,
      threshold: {
        min_dscr_covenant: covenant,
        lockup_dscr_threshold: lockThreshold,
        pension_target_dscr: pensionTarget,
        t2_rule: 'minDscr >= min_dscr_covenant && distribution_locked === false',
        t2_pension_rule: 'minDscr >= pension_target_dscr && distribution_locked === false'
      },
      cases: {
        p1_base_honest: buildCase('p1_base_honest', 'P1 Basis ehrlich (ohne Multi-Utility)', false, { realistic: true }, 0),
        p1_all_on_honest: buildCase('p1_all_on_honest', 'P1 All-on ehrlich (PV + HVDC-Kofinanzierung + Fiber)', false, { pv: true, hvdc: true, fiber: true, realistic: true }, 0),
        baulos0_honest: buildCase('baulos0_honest', 'Baulos 0 ehrlich (112,5 km, inkl. Default-HGÜ-Pacht)', true, {}, b0LeaseDefault)
      },
      note: '[Modellannahme] W5-Sensitivitaetsmatrix fuer die DSCR-Schwelle 1,20 (Bankability) und 1,25 (Pensionsfonds-/T2-Zielband). Alle Werte deterministisch aus js/economics.js; debt_reducing_grant ist eine separate Finanzierungsvariante, die W1-Referenzformel contract_base bleibt unveraendert.'
    };
  }

  function computeShipperTariff(costModel, input) {
    if (!costModel || !costModel.calculator || !costModel.calculator.shipper_tariff) {
      throw new Error('economics: costModel.calculator.shipper_tariff erforderlich');
    }
    var tariff = costModel.calculator.shipper_tariff;
    var comp = tariff.components || {};
    var slotCfg = tariff.slot_ct_per_km || comp.slot_toll_ct_per_km || comp.slot_ct_per_km || {};
    var tracCfg = tariff.traction_and_control_ct_per_km || comp.traction_and_control_ct_per_km || {};
    var handCfg = tariff.terminal_handling_eur_per_container || comp.terminal_handling_eur_per_container || {};
    var o = input || {};
    var slotDefault = o.slotCtPerKm !== undefined ? num(o.slotCtPerKm, 26) : num(slotCfg.default, 26);
    var slotRangeRaw = slotCfg.range || slotCfg.range_ct_per_km;
    var slotRange = Array.isArray(slotRangeRaw) ? slotRangeRaw.map(function (v) { return num(v, 0); }) : [20, 35];
    var tractionDefault = o.tractionCtPerKm !== undefined ? num(o.tractionCtPerKm, 18) : num(tracCfg.default, 18);
    var tractionRangeRaw = tracCfg.range || tracCfg.range_ct_per_km;
    var tractionRange = Array.isArray(tractionRangeRaw) ? tractionRangeRaw.map(function (v) { return num(v, 0); }) : [14, 28];
    var handlingDefault = o.handlingEurPerContainer !== undefined ? num(o.handlingEurPerContainer, 35) : num(handCfg.default, 35);
    var handlingRangeRaw = handCfg.range || handCfg.range_eur;
    var handlingRange = Array.isArray(handlingRangeRaw) ? handlingRangeRaw.map(function (v) { return num(v, 0); }) : [25, 55];
    var tiers = (tariff.rebate_and_commitment && Array.isArray(tariff.rebate_and_commitment.take_or_pay_tiers))
      ? tariff.rebate_and_commitment.take_or_pay_tiers
      : [{ tier: 'spot', min_share_pct: 0, slot_discount_pct: 0 }];
    var road = tariff.road_benchmark_2026 || {};
    var roadRange = Array.isArray(road.all_in_truck_indicative_eur_per_km) ? road.all_in_truck_indicative_eur_per_km.map(function (v) { return num(v, 0); }) : [1.35, 1.40];
    var roadLow = roadRange[0];
    var roadHigh = roadRange[1];
    var roadMid = (roadLow + roadHigh) / 2;
    var dieselTollClass1 = num(road.toll_euro6_5ax_co2_class1_ct_per_km, 34.8);
    var dieselTollClass4 = num(road.toll_euro6_co2_class4_ct_per_km, 26.9);
    var eTruckToll = num(road.e_truck_toll_ct_per_km, 0);
    var eTruckTollUntil = road.e_truck_toll_until || '2031-06-30';
    var eTruckAfterRaw = o.afterWindowTollCtPerKm !== undefined ? o.afterWindowTollCtPerKm : road.e_truck_toll_after_window_ct_per_km;
    var eTruckTollAfterWindow = (eTruckAfterRaw === null || eTruckAfterRaw === undefined) ? null : num(eTruckAfterRaw, dieselTollClass1);
    var asOfDate = o.asOfDate !== undefined ? String(o.asOfDate) : '2026-12-25';
    var eTruckTollAdvantageActive = eTruckToll < dieselTollClass1 && asOfDate <= eTruckTollUntil;
    var postWindowTollPending = !eTruckTollAdvantageActive && eTruckTollAfterWindow === null;
    var eTruckBenchmarkMode = eTruckTollAdvantageActive ? 'toll_exempt' : (postWindowTollPending ? 'pending' : 'post_window_sensitivity');
    var eTruckTollEffective = eTruckTollAdvantageActive ? eTruckToll : eTruckTollAfterWindow;
    var eTruckLow = eTruckTollEffective === null ? null : roadLow - (dieselTollClass1 - eTruckTollEffective) / 100;
    var eTruckHigh = eTruckTollEffective === null ? null : roadHigh - (dieselTollClass1 - eTruckTollEffective) / 100;
    var eTruckMid = eTruckLow === null ? null : (eTruckLow + eTruckHigh) / 2;
    var p1Length = num(costModel.calculator && costModel.calculator.length_km, 150);
    var b0Length = num(costModel.baulos0_business_case && costModel.baulos0_business_case.length_km, 112.5);

    function breakEven(roadEurPerKm, effectiveSlotCt, tractionCt, handlingEur) {
      if (roadEurPerKm === null || roadEurPerKm === undefined) return null;
      var denominator = roadEurPerKm - (effectiveSlotCt + tractionCt) / 100;
      if (denominator <= 0) return null;
      return round6(handlingEur / denominator);
    }

    function savingsPct(allInCt, benchmarkEurPerKm) {
      if (benchmarkEurPerKm === null || benchmarkEurPerKm === undefined || benchmarkEurPerKm <= 0) return null;
      return round6((1 - (allInCt / 100) / benchmarkEurPerKm) * 100);
    }

    function corridorFor(lengthKm) {
      var tierRows = [];
      for (var i = 0; i < tiers.length; i++) {
        var tier = tiers[i] || {};
        var tierId = tier.tier || tier.id || ('tier_' + i);
        var discount = Math.max(0, Math.min(100, num(tier.slot_discount_pct, 0)));
        var effectiveSlot = slotDefault * (1 - discount / 100);
        var handlingPerKmCt = lengthKm > 0 ? handlingDefault * 100 / lengthKm : 0;
        var allInCt = effectiveSlot + tractionDefault + handlingPerKmCt;
        var lineHaulEur = (effectiveSlot + tractionDefault) * lengthKm / 100;
        var totalEur = lineHaulEur + handlingDefault;
        var dieselBe = {
          low: breakEven(roadLow, effectiveSlot, tractionDefault, handlingDefault),
          mid: breakEven(roadMid, effectiveSlot, tractionDefault, handlingDefault),
          high: breakEven(roadHigh, effectiveSlot, tractionDefault, handlingDefault)
        };
        var eTruckBe = {
          low: breakEven(eTruckLow, effectiveSlot, tractionDefault, handlingDefault),
          mid: breakEven(eTruckMid, effectiveSlot, tractionDefault, handlingDefault),
          high: breakEven(eTruckHigh, effectiveSlot, tractionDefault, handlingDefault)
        };
        tierRows.push({
          tier: tierId,
          id: tierId,
          min_share_pct: num(tier.min_share_pct, 0),
          slot_discount_pct: discount,
          effective_slot_ct_per_km: round6(effectiveSlot),
          slotNetCtPerKm: round6(effectiveSlot),
          tractionCtPerKm: round6(tractionDefault),
          terminalHandlingEur: round6(handlingDefault),
          handlingCtPerKm: round6(handlingPerKmCt),
          all_in_ct_per_km: round6(allInCt),
          allInCtPerKm: round6(allInCt),
          all_in_eur_per_km: round6(allInCt / 100),
          allInEurPerKm: round6(allInCt / 100),
          deltaVsRoadToll2026CtPerKm: round6(effectiveSlot - dieselTollClass1),
          deltaVsRoadToll2026Class4CtPerKm: round6(effectiveSlot - dieselTollClass4),
          deltaVsETruckTollCtPerKm: eTruckTollEffective === null ? null : round6(effectiveSlot - eTruckTollEffective),
          eTruckTollAdvantageActive: eTruckTollAdvantageActive,
          postWindowTollPending: postWindowTollPending,
          e_truck_benchmark: eTruckBenchmarkMode,
          line_haul_eur_per_container: round6(lineHaulEur),
          terminal_handling_eur_per_container: round6(handlingDefault),
          total_eur_per_container: round6(totalEur),
          totalEurPerContainer: round6(totalEur),
          savings_vs_diesel_mid_pct: savingsPct(allInCt, roadMid),
          savings_vs_e_truck_toll_exempt_mid_pct: savingsPct(allInCt, eTruckMid),
          savings_vs_e_truck_benchmark_mid_pct: savingsPct(allInCt, eTruckMid),
          break_even_distance_km: { diesel: dieselBe, e_truck_toll_exempt: eTruckBe, e_truck_benchmark: eTruckBe }
        });
      }
      var defaultRow = tierRows.find(function (r) { return r.tier === 'spot'; }) || tierRows[0];
      var handlingCtPerKm = lengthKm > 0 ? handlingDefault * 100 / lengthKm : 0;
      return {
        length_km: round6(lengthKm),
        lengthKm: round6(lengthKm),
        components_ct_per_km: {
          slot_toll_ct_per_km: round6(slotDefault),
          traction_and_control_ct_per_km: round6(tractionDefault),
          terminal_handling_per_km_ct: round6(handlingCtPerKm)
        },
        slotNetCtPerKm: defaultRow ? defaultRow.slotNetCtPerKm : round6(slotDefault),
        tractionCtPerKm: round6(tractionDefault),
        terminalHandlingEur: round6(handlingDefault),
        handlingCtPerKm: round6(handlingCtPerKm),
        allInCtPerKm: defaultRow ? defaultRow.allInCtPerKm : null,
        allInEurPerKm: defaultRow ? defaultRow.allInEurPerKm : null,
        deltaVsRoadToll2026CtPerKm: defaultRow ? defaultRow.deltaVsRoadToll2026CtPerKm : null,
        deltaVsRoadToll2026Class4CtPerKm: defaultRow ? defaultRow.deltaVsRoadToll2026Class4CtPerKm : null,
        deltaVsETruckTollCtPerKm: defaultRow ? defaultRow.deltaVsETruckTollCtPerKm : null,
        eTruckTollAdvantageActive: eTruckTollAdvantageActive,
        postWindowTollPending: postWindowTollPending,
        e_truck_benchmark: eTruckBenchmarkMode,
        all_in_spot_ct_per_km: defaultRow ? defaultRow.all_in_ct_per_km : null,
        all_in_spot_eur_per_km: defaultRow ? defaultRow.all_in_eur_per_km : null,
        tiers: tierRows
      };
    }

    // Break-even sensitivity envelope across handling, traction and road range (all tiers, default slot).
    var dieselMin = Infinity;
    var dieselMax = -Infinity;
    var eTruckMin = Infinity;
    var eTruckMax = -Infinity;
    for (var hi = 0; hi < handlingRange.length; hi++) {
      for (var ti = 0; ti < tractionRange.length; ti++) {
        for (var ri = 0; ri < 2; ri++) {
          var roadD = ri === 0 ? roadLow : roadHigh;
          var roadE = ri === 0 ? eTruckLow : eTruckHigh;
          for (var tj = 0; tj < tiers.length; tj++) {
            var disc = Math.max(0, Math.min(100, num(tiers[tj] && tiers[tj].slot_discount_pct, 0)));
            var effSlot = slotDefault * (1 - disc / 100);
            var beD = breakEven(roadD, effSlot, tractionRange[ti], handlingRange[hi]);
            var beE = breakEven(roadE, effSlot, tractionRange[ti], handlingRange[hi]);
            if (beD !== null) { if (beD < dieselMin) dieselMin = beD; if (beD > dieselMax) dieselMax = beD; }
            if (beE !== null) { if (beE < eTruckMin) eTruckMin = beE; if (beE > eTruckMax) eTruckMax = beE; }
          }
        }
      }
    }

    var p1Corridor = corridorFor(p1Length);
    var b0Corridor = corridorFor(b0Length);
    var requestedLength = o.lengthKm !== undefined ? num(o.lengthKm, p1Length) : p1Length;
    var flatCorridor = corridorFor(requestedLength);
    return {
      version: VERSION,
      currency: tariff.currency || 'EUR',
      unit: tariff.unit || 'per_container_km',
      status: tariff.status || '',
      lengthKm: round6(requestedLength),
      slotNetCtPerKm: flatCorridor.slotNetCtPerKm,
      tractionCtPerKm: flatCorridor.tractionCtPerKm,
      terminalHandlingEur: flatCorridor.terminalHandlingEur,
      handlingCtPerKm: flatCorridor.handlingCtPerKm,
      handlingEurPerKm: round6(requestedLength > 0 ? handlingDefault / requestedLength : 0),
      allInCtPerKm: flatCorridor.allInCtPerKm,
      allInEurPerKm: flatCorridor.allInEurPerKm,
      all_in_spot_ct_per_km: flatCorridor.all_in_spot_ct_per_km,
      all_in_spot_eur_per_km: flatCorridor.all_in_spot_eur_per_km,
      effective_slot_ct_per_km: flatCorridor.slotNetCtPerKm,
      terminal_handling_per_km_ct: flatCorridor.handlingCtPerKm,
      deltaVsRoadToll2026CtPerKm: flatCorridor.deltaVsRoadToll2026CtPerKm,
      deltaVsRoadToll2026Class4CtPerKm: flatCorridor.deltaVsRoadToll2026Class4CtPerKm,
      deltaVsETruckTollCtPerKm: flatCorridor.deltaVsETruckTollCtPerKm,
      eTruckTollAdvantageActive: eTruckTollAdvantageActive,
      postWindowTollPending: postWindowTollPending,
      eTruckTollAdvantageCtPerKm: eTruckTollEffective === null ? null : round6(dieselTollClass1 - eTruckTollEffective),
      eTruckTollEffectiveCtPerKm: eTruckTollEffective === null ? null : round6(eTruckTollEffective),
      eTruckTollAfterWindowCtPerKm: eTruckTollAfterWindow === null ? null : round6(eTruckTollAfterWindow),
      eTruckBenchmarkMode: eTruckBenchmarkMode,
      horizon_treatment: tariff.horizon_treatment ? JSON.parse(JSON.stringify(tariff.horizon_treatment)) : null,
      eTruckTollUntil: eTruckTollUntil,
      asOfDate: asOfDate,
      tiers: flatCorridor.tiers,
      components_default: {
        slot_toll_ct_per_km: round6(slotDefault),
        slot_range_ct_per_km: slotRange.slice(),
        traction_and_control_ct_per_km: round6(tractionDefault),
        traction_range_ct_per_km: tractionRange.slice(),
        terminal_handling_eur_per_container: round6(handlingDefault),
        terminal_handling_range_eur: handlingRange.slice()
      },
      rebate_and_commitment: {
        channel: tariff.rebate_and_commitment && tariff.rebate_and_commitment.channel,
        no_parallel_rebate_expense: tariff.rebate_and_commitment && tariff.rebate_and_commitment.no_parallel_rebate_expense === true,
        take_or_pay_tiers: tiers.map(function (t) { return Object.assign({}, t); })
      },
      corridors: {
        p1_150_km: p1Corridor,
        baulos0_112_5_km: b0Corridor
      },
      road_benchmark: {
        toll_euro6_5ax_co2_class1_ct_per_km: dieselTollClass1,
        toll_euro6_co2_class4_ct_per_km: dieselTollClass4,
        e_truck_toll_until: eTruckTollUntil,
        e_truck_toll_ct_per_km: eTruckToll,
        e_truck_toll_after_window_ct_per_km: eTruckTollAfterWindow === null ? null : round6(eTruckTollAfterWindow),
        e_truck_toll_after_window_sensitivity_ct_per_km: road.e_truck_toll_after_window_sensitivity_ct_per_km !== undefined ? num(road.e_truck_toll_after_window_sensitivity_ct_per_km, dieselTollClass4) : null,
        eTruckTollAdvantageActive: eTruckTollAdvantageActive,
        postWindowTollPending: postWindowTollPending,
        eTruckBenchmarkMode: eTruckBenchmarkMode,
        eTruckTollEffectiveCtPerKm: eTruckTollEffective === null ? null : round6(eTruckTollEffective),
        eTruckTollAdvantageCtPerKm: eTruckTollEffective === null ? null : round6(dieselTollClass1 - eTruckTollEffective),
        all_in_truck_indicative_eur_per_km: [roadLow, roadHigh],
        e_truck_benchmark_all_in_derived_eur_per_km: eTruckLow === null ? null : [round6(eTruckLow), round6(eTruckHigh)],
        e_truck_toll_exempt_all_in_derived_eur_per_km: eTruckLow === null ? null : [round6(eTruckLow), round6(eTruckHigh)],
        note: road.note || ''
      },
      e_truck_counter_check: {
        e_truck_toll_exempt_until: eTruckTollUntil,
        eTruckTollAdvantageActive: eTruckTollAdvantageActive,
        postWindowTollPending: postWindowTollPending,
        e_truck_benchmark: eTruckBenchmarkMode,
        e_truck_toll_effective_ct_per_km: eTruckTollEffective === null ? null : round6(eTruckTollEffective),
        e_truck_toll_after_window_ct_per_km: eTruckTollAfterWindow === null ? null : round6(eTruckTollAfterWindow),
        tsb_slot_default_ct_per_km: round6(slotDefault),
        slot_minus_diesel_toll_class1_ct_per_km: round6(slotDefault - dieselTollClass1),
        slot_minus_diesel_toll_class4_ct_per_km: round6(slotDefault - dieselTollClass4),
        slot_minus_e_truck_toll_ct_per_km: eTruckTollEffective === null ? null : round6(slotDefault - eTruckTollEffective),
        derived_e_truck_all_in_eur_per_km_range: eTruckLow === null ? null : [round6(eTruckLow), round6(eTruckHigh)],
        post_window_sensitivity_ct_per_km: road.e_truck_toll_after_window_sensitivity_ct_per_km !== undefined ? num(road.e_truck_toll_after_window_sensitivity_ct_per_km, dieselTollClass4) : null,
        assumption: '[Modellannahme] E-Lkw-All-in = Lkw-All-in − (Diesel-Maut Klasse 1 − effektiver E-Lkw-Mautsatz); im Fenster bis 2031-06-30 ist der E-Lkw-Satz 0, danach gilt der Post-Window-Satz (Default null = offen, Delta/Break-even null); kein separates E-Lkw-Gesamtkostenmodell.'
      },
      break_even_distance_km: {
        formula: 'd = terminal_handling_eur_per_container / (road_all_in_eur_per_km − (effective_slot_ct + traction_ct) / 100)',
        note: '[Modellannahme] Korridor-Distanz, ab der der TSB-All-in-Tarif je Container-km unter dem Lkw-All-in liegt; ohne Vor-/Nachlauf, externe Effekte und Slot-Garantiebewertung.',
        sensitivity_envelope_all_tiers: {
          diesel: { min: dieselMin === Infinity ? null : round6(dieselMin), max: dieselMax === -Infinity ? null : round6(dieselMax) },
          e_truck_toll_exempt: { min: eTruckMin === Infinity ? null : round6(eTruckMin), max: eTruckMax === -Infinity ? null : round6(eTruckMax) },
          e_truck_benchmark: { min: eTruckMin === Infinity ? null : round6(eTruckMin), max: eTruckMax === -Infinity ? null : round6(eTruckMax) },
          benchmark_mode: eTruckBenchmarkMode
        }
      }
    };
  }

  return {
    VERSION: VERSION,
    computeProjectEconomics: computeProjectEconomics,
    buildCashflowLedger: buildCashflowLedger,
    computeBaulos0BusinessCase: computeBaulos0BusinessCase,
    computeBankabilitySensitivity: computeBankabilitySensitivity,
    computeShipperTariff: computeShipperTariff
  };
});
