/* ==========================================================================
   TSB Europa-Backbone – Wirtschaftlichkeitskern (NKI, BCR, TCO, ehrlicher Modus)
   Reine UMD-Funktion (Browser + Node-Tests), keine DOM-Abhängigkeiten.
   Trennt strikt:
     - NKI  = Netto-Kapitalwert in Mio. € (PV(Nutzen) − PV(Kosten))
     - BCR  = Nutzen-Kosten-Quotient (PV(Nutzen) / PV(Kosten), dimensionslos)
   Der ehrliche Modus rechnet optional Rebound-/Funnel-/Backpressure-Abzüge,
   3,5 Jahre Bauzeit (Nutzenstart verzögert) und einen optionalen Ramp-up ein.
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

  var VERSION = '1.0.0';

  function num(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function computeProjectEconomics(costModel, input) {
    if (!costModel || !costModel.calculator) {
      throw new Error('economics: costModel.calculator erforderlich');
    }
    var c = costModel.calculator;
    var mu = costModel.multi_utility || {};
    var realism = c.realism || {};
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

    function tripsFor(shift) {
      return trucksPerDay * operatingDays * (shift / 100);
    }
    function revenueFor(trips) {
      var baseRev = trips * length * (routePrice / 100) / 1e6;
      return baseRev + pvRev + fiberRev;
    }
    function annualBenefitFor(trips) {
      return trips * length * (co2Factor * co2Price + externalFactor) / 1e6;
    }

    // --- Brutto-Referenzfall (ohne Abzüge, ohne Bauzeit, ohne Ramp-up) ---
    var grossTrips = tripsFor(shiftPct);
    var revenue = revenueFor(grossTrips);
    var surplus = revenue - opex;
    var payback = surplus > 0 ? netCapex / surplus : null;
    var co2T = grossTrips * length * co2Factor;
    var annualBenefit = annualBenefitFor(grossTrips);
    var pvBenefits = annualBenefit * pvFactor;
    var pvCosts = netCapex + opex * pvFactor;
    var nki = pvBenefits - pvCosts;           // Brutto-NKI (Mio. €)
    var bcr = pvCosts > 0 ? pvBenefits / pvCosts : null; // Brutto-BCR (Quotient)

    // --- Ehrlicher Modus (Abzüge, Bauzeit, optionaler Ramp-up) ---
    // Rebound-/Netzabzüge reduzieren den verlagerten Nutzenstrom (nicht die Baukosten).
    // Stufe-9-Referenzabzug = 10 % Rebound + 3,36 % Trichter/Backpressure = 13,36 %;
    // als Einzelbaustein bleibt Rebound (10 %) isoliert pruefbar.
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
    var honestRevenue = revenueFor(honestTrips);
    var honestSurplus = honestRevenue - opex;
    var honestPayback = honestSurplus > 0 ? netCapex / honestSurplus : null;
    var honestAnnualBenefit = annualBenefitFor(honestTrips);
    var constructionYears = opts.construction ? Math.max(0, num(realism.construction_years, 3.5)) : 0;
    var rampUpYears = opts.rampUp ? Math.max(1, num(realism.ramp_up_years, 3)) : 0;
    var honestPvFactor;
    if (rampUpYears > 0) {
      honestPvFactor = 0;
      for (var year = 1; year <= horizon; year++) {
        var rampWeight = Math.min(1, year / rampUpYears);
        honestPvFactor += rampWeight / Math.pow(1 + r, year + constructionYears);
      }
    } else {
      honestPvFactor = pvFactor / Math.pow(1 + r, constructionYears);
    }
    var pvBenefitsHonest = honestAnnualBenefit * honestPvFactor;
    var pvCostsHonest = pvCosts; // CAPEX/OPEX-Barwert konservativ unverändert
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
        rampUpYears: rampUpYears,
        effectiveShiftPct: honestShiftPct,
        trips: honestTrips,
        revenue: honestRevenue,
        surplus: honestSurplus,
        payback: honestPayback,
        annualBenefit: honestAnnualBenefit,
        pvFactor: honestPvFactor,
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
      // Kompatibilitätsfelder für bestehende Aufrufer
      grossCapex: grossCapex,
      cofin: cofin,
      capex: netCapex,
      netCapexPerKm: netCapex / length,
      opex: opex,
      trips: grossTrips,
      pvRev: pvRev,
      fiberRev: fiberRev,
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

  return {
    VERSION: VERSION,
    computeProjectEconomics: computeProjectEconomics
  };
});
