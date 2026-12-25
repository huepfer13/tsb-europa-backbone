/* ==========================================================================
   TSB Europa-Backbone – SCE-Genossenschaftsmodell (Welle 4 / Governance)
   Reine ESM-Verteilungs- und Finanzierungsschicht auf den Netto-Erlösen des
   bestehenden Welle-2-Kosten-Ledgers (`js/power_core.mjs`).

   Keine parallele Kostenrechnung: Jede Ledger-Zeile hat genau eine
   Disposition (Güter-Topf, Energie-Topf, Finanzierungsreferenz oder
   ausgeschlossen). Zwei-Stufen-Pool (Direktanteil + Netzausgleich),
   getrennte Energie-/Güter-Punkte, Schnellausbau-Bonus, Säulen-Prinzip,
   Open-Access- und Beihilfe-Leitplanken werden deterministisch geprüft.
   ========================================================================== */

const COOPERATIVE_VERSION = '2.0.0';
const EXPECTED_TRANCHE_IDS = ['T0', 'T1', 'T2'];
const BASE_TRANCHE_ID = 'T2';

function num(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback !== undefined ? fallback : 0;
  const n = Number(value);
  return Number.isFinite(n) ? n : (fallback !== undefined ? fallback : 0);
}

function finiteOr(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : (fallback !== undefined ? fallback : 0);
}

function round(value, digits) {
  const f = Math.pow(10, digits === undefined || digits === null ? 0 : digits);
  const r = Math.round((Number(value) + Number.EPSILON) * f) / f;
  return Number.isFinite(r) ? r : 0;
}

function round6(value) {
  return round(finiteOr(value, 0), 6);
}

function sumFinite(values) {
  let sum = 0;
  for (const v of values) sum += finiteOr(v, 0);
  return sum;
}

const EXPECTED_CASHFLOW_LINES = [
  'toll_revenue',
  'dark_fiber_revenue',
  'transport_opex',
  'pv_energy_value',
  'hvdc_lease_revenue',
  'senior_debt_service',
  'reserves_and_decomm'
];

const EXPECTED_WELFARE_LEDGER_LINES = [
  'transport_benefit',
  'grid_redispatch_cost',
  'grid_eens_cost',
  'shared_corridor_cost_synergy',
  'tsb_capex'
];

const EXPECTED_LEDGER_LINES = EXPECTED_CASHFLOW_LINES.concat(EXPECTED_WELFARE_LEDGER_LINES);

const EXPECTED_GOODS_CASH_LINES = ['toll_revenue', 'dark_fiber_revenue', 'transport_opex'];
const EXPECTED_ENERGY_CASH_LINES = ['pv_energy_value', 'hvdc_lease_revenue'];
const EXPECTED_SENIOR_LINES = ['senior_debt_service', 'reserves_and_decomm'];

const ALLOWED_DISPOSITIONS = new Set([
  'goods_pot_cash',
  'energy_pot_cash',
  'senior_waterfall_deduction',
  'excluded_welfare_shadow',
  'excluded_system_cost',
  'excluded_cost_synergy',
  'financing_reference_only'
]);

export function resolveEarlyBonusMultiplier(schedule, signingMonths) {
  const months = Math.max(0, finiteOr(signingMonths, 0));
  const entries = Array.isArray(schedule) ? schedule.slice() : [];
  if (!entries.length) return 1;
  const sorted = entries.slice().sort((a, b) => {
    const am = a.max_months === null || a.max_months === undefined ? Infinity : Number(a.max_months);
    const bm = b.max_months === null || b.max_months === undefined ? Infinity : Number(b.max_months);
    return am - bm;
  });
  for (const entry of sorted) {
    const max = entry.max_months === null || entry.max_months === undefined ? Infinity : Number(entry.max_months);
    if (months <= max + 1e-12) return num(entry.multiplier, 1);
  }
  return 1;
}

export function resolveTranche(tranches, trancheId) {
  const entries = Array.isArray(tranches) ? tranches : [];
  const entry = entries.find((t) => t && t.id === trancheId);
  if (!entry) throw new Error(`cooperative_model: unbekannte Tranche '${trancheId}'`);
  const multiplier = num(entry.multiplier, NaN);
  if (!Number.isFinite(multiplier) || multiplier < 1.0) {
    throw new Error(`cooperative_model: Tranche '${trancheId}' hat ungültigen Multiplikator ${entry.multiplier}`);
  }
  return {
    id: entry.id,
    multiplier,
    min_holding_years: Math.max(0, finiteOr(entry.min_holding_years, 0)),
    entry_phase: entry.entry_phase || null
  };
}

export function resolveTrancheMultiplier(tranches, trancheId) {
  return resolveTranche(tranches, trancheId).multiplier;
}

export function resolveTrancheTransfer({
  tranches,
  trancheId,
  holdingYears = 0,
  toThirdParty = true
} = {}) {
  const source = resolveTranche(tranches, trancheId);
  const base = resolveTranche(tranches, BASE_TRANCHE_ID);
  const holding = Math.max(0, finiteOr(holdingYears, 0));
  if (toThirdParty === false) {
    return {
      tranche_id: source.id,
      multiplier: source.multiplier,
      previous_tranche_id: source.id,
      previous_multiplier: source.multiplier,
      holding_years: holding,
      min_holding_years: source.min_holding_years,
      to_third_party: false,
      bonus_forfeited: false,
      reset_applied: false
    };
  }
  // Der Risiko-Bonus ist personengebunden: Bei Weiterverkauf an Dritte geht
  // nur der Basisanteil (m_tranche = 1.00) über, unabhaengig von der Haltedauer.
  return {
    tranche_id: base.id,
    multiplier: base.multiplier,
    previous_tranche_id: source.id,
    previous_multiplier: source.multiplier,
    holding_years: holding,
    min_holding_years: source.min_holding_years,
    to_third_party: true,
    bonus_forfeited: source.multiplier > base.multiplier + 1e-12,
    reset_applied: true
  };
}

export function resolveVotingRights(rule, { capitalSharePct = 0, requestedVotes = 1 } = {}) {
  const cfg = rule && rule.voting_cap ? rule.voting_cap : (rule || {});
  const oneMember = cfg.one_member_one_vote !== false;
  const maxVotesRaw = num(cfg.max_votes_per_member, oneMember ? 1 : 5);
  const maxVotes = Math.max(1, Math.floor(maxVotesRaw));
  const requested = Math.max(1, Math.floor(finiteOr(requestedVotes, 1)));
  const effectiveVotes = oneMember ? 1 : Math.min(maxVotes, requested);
  const capViolated = oneMember ? effectiveVotes > 1 : effectiveVotes > maxVotes;
  return {
    one_member_one_vote: oneMember,
    multiple_voting_rights_capped: cfg.multiple_voting_rights_capped === true,
    art_59_sce_vo: cfg.art_59_sce_vo === true,
    capital_share_pct: round(finiteOr(capitalSharePct, 0), 6),
    effective_votes: effectiveVotes,
    max_votes_per_member: maxVotes,
    additional_votes: effectiveVotes - 1,
    control_over_statutes_slots_maut_open_access: false,
    cap_enforced: !capViolated
  };
}

function unwrapCostLedger(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('cooperative_model: cost_ledger oder computePowerSimulation-Ergebnis erforderlich');
  }
  if (input.cost_ledger && typeof input.cost_ledger === 'object') return input.cost_ledger;
  if (input.ledger && typeof input.ledger === 'object' && input.ledger.runs) return input.ledger;
  if (input.runs && typeof input.runs === 'object') return input;
  throw new Error('cooperative_model: Eingabe enthält kein cost_ledger mit runs');
}

function extractWelfareLines(costLedger, runKey) {
  const run = costLedger.runs && costLedger.runs[runKey];
  if (!run) throw new Error(`cooperative_model: cost_ledger.run '${runKey}' fehlt`);
  const annual = run.annual_mio_eur_per_year || {};
  const pv = run.pv_mio_eur || {};
  const values = {
    transport_benefit: finiteOr(annual.transport_benefit, NaN),
    grid_redispatch_cost: finiteOr(annual.grid_redispatch_cost, NaN),
    grid_eens_cost: finiteOr(annual.grid_eens_cost, NaN),
    shared_corridor_cost_synergy: finiteOr(annual.shared_corridor_cost_synergy, NaN),
    tsb_capex: finiteOr(pv.tsb_capex !== undefined ? pv.tsb_capex : annual.tsb_capex, NaN)
  };
  for (const [key, value] of Object.entries(values)) {
    if (!Number.isFinite(value)) {
      throw new Error(`cooperative_model: Wohlfahrts-/Referenz-Ledger-Zeile '${key}' fehlt oder ist nicht endlich`);
    }
  }
  return { run, values };
}

function normalizeCashflowLedger(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('cooperative_model: cashflowLedger erforderlich (kein Legacy-Welfare-Payout-Modus)');
  }
  const cf = input.cashflow_ledger && typeof input.cashflow_ledger === 'object' ? input.cashflow_ledger : input;
  const values = {};
  for (const line of EXPECTED_CASHFLOW_LINES) {
    const raw = cf[line];
    const value = Number(raw);
    if (raw === undefined || raw === null || raw === '' || !Number.isFinite(value)) {
      throw new Error(`cooperative_model: cashflowLedger-Zeile '${line}' fehlt oder ist nicht endlich`);
    }
    values[line] = value;
  }
  return {
    scenario: cf.scenario ? String(cf.scenario) : 'cashflow',
    operating_year: cf.operating_year !== undefined ? num(cf.operating_year, 1) : 1,
    values,
    tax: Math.max(0, finiteOr(cf.tax, 0)),
    supplied: cf
  };
}

function allocatePots({ goodsCash, energyCash, totalDeduction, mode, locked, fcfeDistributable }) {
  if (locked || fcfeDistributable <= 1e-12) return { goods: 0, energy: 0 };
  const gCap = Math.max(0, goodsCash);
  const eCap = Math.max(0, energyCash);
  if (mode === 'pro_rata') {
    const sumCaps = gCap + eCap;
    if (sumCaps <= 1e-12) return { goods: fcfeDistributable, energy: 0 };
    const goods = Math.max(0, Math.min(fcfeDistributable, fcfeDistributable * (gCap / sumCaps)));
    return { goods, energy: Math.max(0, fcfeDistributable - goods) };
  }
  // goods_first: Vorrangabzug zuerst aus dem Güter-Topf, Rest (inkl. negativem Güter-Cash) aus dem Energie-Topf.
  const goodsRaw = goodsCash >= totalDeduction ? goodsCash - totalDeduction : 0;
  const goods = Math.max(0, Math.min(fcfeDistributable, goodsRaw));
  return { goods, energy: Math.max(0, fcfeDistributable - goods) };
}

export function validateCooperativeModel(model) {
  const errors = [];
  if (!model || typeof model !== 'object') return { ok: false, errors: ['Modell fehlt'] };
  const bridge = model.ledger_bridge || {};
  const disposition = bridge.line_disposition || {};
  const eligible = bridge.eligible_lines || {};
  const goodsLines = Array.isArray(eligible.goods_pot_cash) ? eligible.goods_pot_cash : [];
  const energyLines = Array.isArray(eligible.energy_pot_cash) ? eligible.energy_pot_cash : [];

  if (bridge.source !== 'cashflow_ledger') {
    errors.push('ledger_bridge.source muss cashflow_ledger sein');
  }
  for (const line of EXPECTED_LEDGER_LINES) {
    if (!disposition[line]) errors.push(`Ledger-/Cashflow-Zeile ${line} hat keine Disposition`);
    else if (!ALLOWED_DISPOSITIONS.has(disposition[line].disposition)) {
      errors.push(`Ledger-/Cashflow-Zeile ${line} hat unbekannte Disposition ${disposition[line].disposition}`);
    }
  }
  for (const line of Object.keys(disposition)) {
    if (!EXPECTED_LEDGER_LINES.includes(line)) errors.push(`Unbekannte Ledger-/Cashflow-Zeile in Disposition: ${line}`);
  }
  const occurrences = new Map();
  for (const line of goodsLines.concat(energyLines)) {
    occurrences.set(line, (occurrences.get(line) || 0) + 1);
  }
  for (const [line, count] of occurrences.entries()) {
    if (count > 1) errors.push(`Cashflow-Zeile ${line} mehrfach in Töpfen verwendet`);
  }
  for (const line of goodsLines) {
    if (!disposition[line] || disposition[line].disposition !== 'goods_pot_cash') {
      errors.push(`Güter-Topf-Zeile ${line} hat falsche Disposition`);
    }
  }
  for (const line of energyLines) {
    if (!disposition[line] || disposition[line].disposition !== 'energy_pot_cash') {
      errors.push(`Energie-Topf-Zeile ${line} hat falsche Disposition`);
    }
  }
  for (const line of EXPECTED_GOODS_CASH_LINES) {
    if (!goodsLines.includes(line)) errors.push(`Güter-Topf-Cashflow-Zeile ${line} fehlt in eligible_lines.goods_pot_cash`);
    if (!disposition[line] || disposition[line].disposition !== 'goods_pot_cash') {
      errors.push(`Güter-Topf-Cashflow-Zeile ${line} hat falsche Disposition`);
    }
  }
  for (const line of EXPECTED_ENERGY_CASH_LINES) {
    if (!energyLines.includes(line)) errors.push(`Energie-Topf-Cashflow-Zeile ${line} fehlt in eligible_lines.energy_pot_cash`);
    if (!disposition[line] || disposition[line].disposition !== 'energy_pot_cash') {
      errors.push(`Energie-Topf-Cashflow-Zeile ${line} hat falsche Disposition`);
    }
  }
  for (const line of EXPECTED_SENIOR_LINES) {
    if (!disposition[line] || disposition[line].disposition !== 'senior_waterfall_deduction') {
      errors.push(`Vorrang-Zeile ${line} muss Disposition senior_waterfall_deduction haben`);
    }
  }
  if (!disposition.transport_benefit || disposition.transport_benefit.disposition !== 'excluded_welfare_shadow') {
    errors.push('transport_benefit muss Disposition excluded_welfare_shadow haben');
  }
  for (const line of ['grid_redispatch_cost', 'grid_eens_cost']) {
    if (!disposition[line] || disposition[line].disposition !== 'excluded_system_cost') {
      errors.push(`${line} muss Disposition excluded_system_cost haben`);
    }
  }
  if (!disposition.shared_corridor_cost_synergy || disposition.shared_corridor_cost_synergy.disposition !== 'excluded_cost_synergy') {
    errors.push('shared_corridor_cost_synergy muss Disposition excluded_cost_synergy haben');
  }
  if (!disposition.tsb_capex || disposition.tsb_capex.disposition !== 'financing_reference_only') {
    errors.push('tsb_capex muss Disposition financing_reference_only haben');
  }
  for (const line of EXPECTED_LEDGER_LINES) {
    if (!disposition[line]) continue;
    const d = disposition[line].disposition;
    if ((d === 'goods_pot_cash' || d === 'energy_pot_cash' || d === 'senior_waterfall_deduction' ||
        d === 'excluded_welfare_shadow' || d === 'excluded_system_cost' || d === 'excluded_cost_synergy' ||
        d === 'financing_reference_only') && (goodsLines.includes(line) || energyLines.includes(line))) {
      if (d !== 'goods_pot_cash' && d !== 'energy_pot_cash') {
        errors.push(`Ausgeschlossene/Vorrang-Zeile ${line} darf nicht in eligible_lines stehen`);
      }
    }
  }
  const cashflowRules = bridge.cashflow_rules || {};
  const allocMode = cashflowRules.debt_service_allocation || 'goods_first';
  if (allocMode !== 'goods_first' && allocMode !== 'pro_rata') {
    errors.push('ledger_bridge.cashflow_rules.debt_service_allocation muss goods_first oder pro_rata sein');
  }
  if (!Number.isFinite(Number(cashflowRules.lockup_dscr_threshold)) || Number(cashflowRules.lockup_dscr_threshold) <= 0) {
    errors.push('ledger_bridge.cashflow_rules.lockup_dscr_threshold ungültig');
  }
  if (!Number.isFinite(Number(cashflowRules.min_dscr_covenant)) || Number(cashflowRules.min_dscr_covenant) <= 0) {
    errors.push('ledger_bridge.cashflow_rules.min_dscr_covenant ungültig');
  }

  const pool = model.two_stage_pool || {};
  const direct = num(pool.direct_share, NaN);
  const poolShare = num(pool.network_equalization_pool_share, NaN);
  if (!Number.isFinite(direct) || !Number.isFinite(poolShare)) {
    errors.push('two_stage_pool Anteile fehlen');
  } else {
    if (Math.abs((direct + poolShare) - 1) > 1e-9) errors.push('direct_share + pool_share muss 1 ergeben');
    const dBounds = pool.bounds && pool.bounds.direct_share;
    const pBounds = pool.bounds && pool.bounds.network_equalization_pool_share;
    if (Array.isArray(dBounds) && (direct < dBounds[0] - 1e-12 || direct > dBounds[1] + 1e-12)) {
      errors.push('direct_share außerhalb der Modellgrenzen');
    }
    if (Array.isArray(pBounds) && (poolShare < pBounds[0] - 1e-12 || poolShare > pBounds[1] + 1e-12)) {
      errors.push('pool_share außerhalb der Modellgrenzen');
    }
  }

  const actorClasses = (model.point_system && model.point_system.actor_classes) || {};
  if (!Object.keys(actorClasses).length) errors.push('point_system.actor_classes fehlt');
  for (const [actor, cfg] of Object.entries(actorClasses)) {
    if (!Number.isFinite(Number(cfg.energy_factor)) || num(cfg.energy_factor, -1) < 0) {
      errors.push(`actor_class ${actor}: energy_factor ungültig`);
    }
    if (!Number.isFinite(Number(cfg.goods_factor)) || num(cfg.goods_factor, -1) < 0) {
      errors.push(`actor_class ${actor}: goods_factor ungültig`);
    }
    if (cfg.maintenance_liability !== undefined && cfg.maintenance_liability !== 'SCE') {
      errors.push(`actor_class ${actor}: Wartung/Haftung muss bei der SCE liegen`);
    }
  }

  const trancheMap = {};
  const tranches = model.tranches;
  if (!Array.isArray(tranches) || !tranches.length) {
    errors.push('tranches fehlt');
  } else {
    for (const t of tranches) {
      if (!t || !t.id) {
        errors.push('tranche ohne id');
        continue;
      }
      if (trancheMap[t.id]) errors.push(`doppelte Tranchen-ID ${t.id}`);
      trancheMap[t.id] = t;
      const mult = Number(t.multiplier);
      if (!Number.isFinite(mult) || mult < 1.0) {
        errors.push(`Tranche ${t.id}: Multiplikator muss endlich und >= 1.0 sein`);
      }
      if (t.min_holding_years !== undefined &&
          (!Number.isFinite(Number(t.min_holding_years)) || Number(t.min_holding_years) < 0)) {
        errors.push(`Tranche ${t.id}: ungültige min_holding_years`);
      }
    }
    for (const id of EXPECTED_TRANCHE_IDS) {
      if (!trancheMap[id]) errors.push(`Tranche ${id} fehlt`);
    }
    if (trancheMap.T0 && trancheMap.T1 && trancheMap.T2) {
      const m0 = Number(trancheMap.T0.multiplier);
      const m1 = Number(trancheMap.T1.multiplier);
      const m2 = Number(trancheMap.T2.multiplier);
      if (!(m0 > m1 && m1 > m2)) {
        errors.push('Tranchen-Multiplikatoren müssen strikt T0 > T1 > T2 sein');
      }
      if (Math.abs(m2 - 1.0) > 1e-9) {
        errors.push('Tranche T2: Basis-Multiplikator muss 1.00 sein');
      }
    }
  }

  const anti = model.anti_takeover_rules || {};
  const transferReset = anti.transfer_reset || {};
  const antiTransferOk = transferReset.enabled === true &&
    transferReset.bonus_personal === true &&
    transferReset.no_bonus_carry_over === true &&
    transferReset.on_resale_to_third_party === 'reset_to_base_multiplier' &&
    transferReset.base_tranche_id === BASE_TRANCHE_ID &&
    Math.abs(num(transferReset.reset_multiplier, NaN) - 1.0) < 1e-9;
  if (!antiTransferOk) errors.push('anti_takeover_rules.transfer_reset unvollständig');

  const votingCap = anti.voting_cap || {};
  const votingModeOk = votingCap.one_member_one_vote === true ||
    (votingCap.multiple_voting_rights_capped === true &&
      num(votingCap.max_votes_per_member, 0) >= 1 && num(votingCap.max_votes_per_member, 0) <= 5);
  const antiVotingOk = votingCap.enabled === true &&
    votingCap.art_59_sce_vo === true &&
    votingCap.t2_capital_share_no_control === true &&
    votingCap.control_over_statutes_slots_maut_open_access_forbidden === true &&
    votingModeOk;
  if (!antiVotingOk) errors.push('anti_takeover_rules.voting_cap unvollständig');

  const cashflow = anti.cashflow_precedence || {};
  const coreCap = cashflow.core_cap || {};
  const maxT2Share = num(coreCap.max_share_of_segment_energy_direct, NaN);
  const antiCashflowOk = cashflow.enabled === true &&
    cashflow.pot === 'energy' &&
    Array.isArray(cashflow.priority_tranches) &&
    cashflow.priority_tranches.includes('T0') &&
    cashflow.priority_tranches.includes('T1') &&
    cashflow.capped_tranche === BASE_TRANCHE_ID &&
    Number.isFinite(maxT2Share) && maxT2Share > 0 && maxT2Share <= 1 &&
    coreCap.excess_redistribution === 'pro_rata_to_priority_tranches';
  if (!antiCashflowOk) errors.push('anti_takeover_rules.cashflow_precedence/core_cap unvollständig');

  for (const [fixtureName, fixture] of [
    ['worked_example', model.worked_example],
    ['baulos0_reference', model.baulos0_reference]
  ]) {
    if (!fixture || !Array.isArray(fixture.contributions)) continue;
    for (const contribution of fixture.contributions) {
      if (!contribution || !contribution.id) continue;
      if (!contribution.tranche) {
        errors.push(`${fixtureName}.contributions[${contribution.id}]: tranche fehlt`);
      } else if (!trancheMap[contribution.tranche]) {
        errors.push(`${fixtureName}.contributions[${contribution.id}]: unbekannte Tranche ${contribution.tranche}`);
      }
    }
  }

  const open = model.open_access || {};
  if (open.mandatory !== true || open.non_discriminatory !== true ||
      open.competitor_access_allowed !== true || open.exclusive_pillar_rights_forbidden !== true) {
    errors.push('open_access Leitplanken unvollständig');
  }
  if (open.rebate_channel !== 'goods_pot_points' || open.no_parallel_rebate_expense !== true) {
    errors.push('Rückvergütung muss über Güter-Punkte ohne Parallelexpense laufen');
  }

  const schedule = model.point_system && model.point_system.early_signing_bonus &&
    model.point_system.early_signing_bonus.schedule;
  if (!Array.isArray(schedule) || !schedule.length) errors.push('early_signing_bonus.schedule fehlt');

  const legal = model.legal_framework || {};
  if (!Array.isArray(legal.references) || !legal.references.length) errors.push('legal_framework.references fehlt');
  if (!Array.isArray(legal.safeguards) || !legal.safeguards.length) errors.push('legal_framework.safeguards fehlt');
  if (!legal.disclaimer) errors.push('legal_framework.disclaimer fehlt');

  const financing = model.financing_layer || {};
  if (!Array.isArray(financing.instruments) || !financing.instruments.length) errors.push('financing_layer.instruments fehlt');

  return { ok: errors.length === 0, errors };
}

export function computeCooperativeDistribution({
  model,
  ledger,
  cashflowLedger,
  segments,
  pillars,
  contributions,
  faultInjection
} = {}) {
  const modelCheck = validateCooperativeModel(model);
  if (!modelCheck.ok) {
    throw new Error(`cooperative_model: ungültiges Modell: ${modelCheck.errors.join('; ')}`);
  }
  const fi = faultInjection ? String(faultInjection) : null;
  const costLedger = unwrapCostLedger(ledger);
  const bridge = model.ledger_bridge;
  const runKey = bridge.source_run || 'joint';
  const { run: ledgerRun, values: welfareValues } = extractWelfareLines(costLedger, runKey);
  const cfLedger = normalizeCashflowLedger(cashflowLedger);
  const cfValues = cfLedger.values;
  const combinedValues = Object.assign({}, welfareValues, cfValues);

  const goodsLines = bridge.eligible_lines.goods_pot_cash.slice();
  const energyLines = bridge.eligible_lines.energy_pot_cash.slice();
  const goodsLinesUsed = fi === 'ledger_double_count' ? goodsLines.concat(energyLines) : goodsLines.slice();
  if (fi === 'welfare_in_goods_pot') goodsLinesUsed.push('transport_benefit');
  const energyLinesUsed = energyLines.slice();
  const lineUseCounts = {};
  [...goodsLinesUsed, ...energyLinesUsed].forEach((line) => {
    lineUseCounts[line] = (lineUseCounts[line] || 0) + 1;
  });

  const expectedEligibleTotal = sumFinite(goodsLines.map((line) => cfValues[line])) +
    sumFinite(energyLines.map((line) => cfValues[line]));
  const goodsPotCash = sumFinite(goodsLinesUsed.map((line) => combinedValues[line]));
  const energyPotCash = sumFinite(energyLinesUsed.map((line) => combinedValues[line]));
  const totalCashAvailable = goodsPotCash + energyPotCash;
  const cashflowRules = bridge.cashflow_rules || {};
  const allocationMode = cashflowRules.debt_service_allocation === 'pro_rata' ? 'pro_rata' : 'goods_first';
  const lockupThreshold = num(cashflowRules.lockup_dscr_threshold, 1.0);
  const minDscrCovenant = num(cashflowRules.min_dscr_covenant, 1.2);
  const seniorDebtService = Math.max(0, cfValues.senior_debt_service);
  const reservesAndDecomm = Math.max(0, cfValues.reserves_and_decomm);
  const taxAmount = Math.max(0, cfLedger.tax);
  const totalSeniorDeduction = seniorDebtService + reservesAndDecomm;
  const netCashAfterTax = totalCashAvailable - taxAmount;
  const dscrValue = seniorDebtService > 0 ? netCashAfterTax / seniorDebtService : null;
  const dscrStatus = dscrValue === null
    ? 'no_debt'
    : (dscrValue < lockupThreshold
      ? 'breach'
      : (dscrValue < minDscrCovenant ? 'watch_below_covenant' : 'bankable'));
  const distributionLocked = dscrValue !== null && dscrValue < lockupThreshold;
  const covenantBreach = dscrValue !== null && dscrValue < minDscrCovenant;
  const bankable = dscrValue === null ? true : dscrValue >= minDscrCovenant;
  const debtServiceShortfall = dscrStatus === 'breach' ? Math.max(0, seniorDebtService - netCashAfterTax) : 0;
  const fcfeDistributable = distributionLocked || netCashAfterTax <= totalSeniorDeduction
    ? 0
    : netCashAfterTax - totalSeniorDeduction;
  const breachPayoutFault = fi === 'payout_under_dscr_breach' && distributionLocked;
  const effectiveLocked = breachPayoutFault ? false : distributionLocked;
  const effectiveFcfe = breachPayoutFault
    ? Math.max(1, Math.max(0, totalCashAvailable) * 0.1)
    : fcfeDistributable;
  const allocation = allocatePots({
    goodsCash: goodsPotCash,
    energyCash: energyPotCash,
    totalDeduction: totalSeniorDeduction + taxAmount,
    mode: allocationMode,
    locked: effectiveLocked,
    fcfeDistributable: effectiveFcfe
  });
  const goodsPotNet = allocation.goods;
  const energyPotNet = allocation.energy;
  const totalDistributable = goodsPotNet + energyPotNet;

  const segmentDefs = segments || (model.worked_example && model.worked_example.segments) || [];
  const pillarDefs = pillars || (model.worked_example && model.worked_example.pillars) || [];
  const contributionDefs = contributions || (model.worked_example && model.worked_example.contributions) || [];
  if (!Array.isArray(segmentDefs) || !segmentDefs.length) {
    throw new Error('cooperative_model: mindestens ein Segment erforderlich');
  }
  if (!Array.isArray(pillarDefs)) throw new Error('cooperative_model: pillars muss ein Array sein');
  if (!Array.isArray(contributionDefs)) throw new Error('cooperative_model: contributions muss ein Array sein');

  // Segmente validieren
  const segmentMap = {};
  let goodsShareSum = 0;
  let energyShareSum = 0;
  segmentDefs.forEach((seg) => {
    if (!seg || !seg.id) throw new Error('cooperative_model: Segment ohne id');
    if (segmentMap[seg.id]) throw new Error(`cooperative_model: doppelte Segment-ID ${seg.id}`);
    const gShare = num(seg.goods_ledger_share, NaN);
    const eShare = num(seg.energy_ledger_share, NaN);
    if (!Number.isFinite(gShare) || gShare < 0 || !Number.isFinite(eShare) || eShare < 0) {
      throw new Error(`cooperative_model: ungültige Ledger-Anteile für Segment ${seg.id}`);
    }
    goodsShareSum += gShare;
    energyShareSum += eShare;
    segmentMap[seg.id] = {
      id: seg.id,
      name_de: seg.name_de || seg.name || seg.id,
      name_en: seg.name_en || seg.name || seg.id,
      goods_ledger_share: gShare,
      energy_ledger_share: eShare,
      goods_gross_mio_eur: goodsPotNet * gShare,
      energy_gross_mio_eur: energyPotNet * eShare,
      energy_points_total: 0,
      goods_points_total: 0,
      total_points: 0,
      participants: [],
      pillar_ids: []
    };
  });
  if (Math.abs(goodsShareSum - 1) > 1e-9) {
    throw new Error(`cooperative_model: Summe goods_ledger_share = ${goodsShareSum} statt 1`);
  }
  if (Math.abs(energyShareSum - 1) > 1e-9) {
    throw new Error(`cooperative_model: Summe energy_ledger_share = ${energyShareSum} statt 1`);
  }

  // Säulen validieren (eindeutige Pfosten-ID, eigene Säule)
  const pillarMap = {};
  pillarDefs.forEach((p) => {
    if (!p || !p.id) throw new Error('cooperative_model: Säule ohne id');
    if (pillarMap[p.id]) throw new Error(`cooperative_model: doppelte Säulen-ID ${p.id}`);
    if (!segmentMap[p.segment_id]) throw new Error(`cooperative_model: Säule ${p.id} referenziert unbekanntes Segment ${p.segment_id}`);
    if (p.containers_per_day !== undefined && (!Number.isFinite(Number(p.containers_per_day)) || Number(p.containers_per_day) < 0)) {
      throw new Error(`cooperative_model: ungültige containers_per_day für Säule ${p.id}`);
    }
    if (p.mwh_per_day !== undefined && (!Number.isFinite(Number(p.mwh_per_day)) || Number(p.mwh_per_day) < 0)) {
      throw new Error(`cooperative_model: ungültige mwh_per_day für Säule ${p.id}`);
    }
    pillarMap[p.id] = {
      pillar_id: p.id,
      segment_id: p.segment_id,
      containers_per_day: round(finiteOr(p.containers_per_day, 0), 2),
      mwh_per_day: round(finiteOr(p.mwh_per_day, 0), 2),
      assigned_contributions: [],
      assigned_actor_types: [],
      maintenance_liability: 'SCE',
      landowner_maintenance_liability: false,
      own_pillar_dashboard_metric_available: true
    };
    segmentMap[p.segment_id].pillar_ids.push(p.id);
  });

  const actorClasses = model.point_system.actor_classes;
  const bonusSchedule = model.point_system.early_signing_bonus.schedule;
  const trancheDefs = model.tranches;
  const trancheMap = {};
  trancheDefs.forEach((t) => { trancheMap[t.id] = t; });
  const antiTakeover = model.anti_takeover_rules;
  const cashflowCfg = antiTakeover.cashflow_precedence;
  const openAccess = model.open_access;
  const participantMap = {};
  const globalTotals = {
    energy_points: 0,
    goods_points: 0,
    total_points: 0,
    units: 0
  };

  contributionDefs.forEach((c) => {
    if (!c || !c.id) throw new Error('cooperative_model: Beitrag ohne id');
    if (participantMap[c.id]) throw new Error(`cooperative_model: doppelte Beitrags-ID ${c.id}`);
    const actorCfg = actorClasses[c.actor_type];
    if (!actorCfg) throw new Error(`cooperative_model: unbekannter actor_type ${c.actor_type}`);
    const seg = segmentMap[c.segment_id];
    if (!seg) throw new Error(`cooperative_model: Beitrag ${c.id} referenziert unbekanntes Segment ${c.segment_id}`);
    if (c.exclusive_access === true) {
      throw new Error(`cooperative_model: Beitrag ${c.id} verletzt Open Access (exclusive_access)`);
    }
    if (c.actor_type === 'landowner' && model.pillar_principle && model.pillar_principle.unique_pillar_id_required && !c.pillar_id) {
      throw new Error(`cooperative_model: Landbesitzer-Beitrag ${c.id} benötigt eine eigene Säulen-ID`);
    }
    if (c.pillar_id) {
      const pillar = pillarMap[c.pillar_id];
      if (!pillar) throw new Error(`cooperative_model: Beitrag ${c.id} referenziert unbekannte Säule ${c.pillar_id}`);
      if (pillar.segment_id !== c.segment_id) {
        throw new Error(`cooperative_model: Beitrag ${c.id} Säule ${c.pillar_id} liegt in anderem Segment`);
      }
    }
    const units = num(c.units, NaN);
    if (!Number.isFinite(units) || units < 0) throw new Error(`cooperative_model: ungültige units für Beitrag ${c.id}`);
    const signingMonths = num(c.signing_months, 0);
    if (!Number.isFinite(signingMonths) || signingMonths < 0) {
      throw new Error(`cooperative_model: ungültige signing_months für Beitrag ${c.id}`);
    }
    if (c.maintenance_liability === true) {
      throw new Error(`cooperative_model: Beitrag ${c.id} darf keine Instandhaltungshaftung auf Eigentümer übertragen`);
    }
    const bonus = resolveEarlyBonusMultiplier(bonusSchedule, signingMonths);
    const trancheId = c.tranche || BASE_TRANCHE_ID;
    const trancheCfg = trancheMap[trancheId];
    if (!trancheCfg) throw new Error(`cooperative_model: Beitrag ${c.id} referenziert unbekannte Tranche ${trancheId}`);
    let trancheMultiplier = resolveTrancheMultiplier(trancheDefs, trancheId);
    if (Object.keys(participantMap).length === 0 && fi === 'invalid_tranche_multiplier') {
      trancheMultiplier = 0.5;
    } else if (Object.keys(participantMap).length === 0 && fi === 'negative_tranche_multiplier') {
      trancheMultiplier = -1;
    }
    const energyFactor = num(actorCfg.energy_factor, 0);
    const goodsFactor = num(actorCfg.goods_factor, 0);
    const energyPoints = units * energyFactor * bonus * trancheMultiplier;
    const goodsPoints = units * goodsFactor * bonus * trancheMultiplier;
    const totalPoints = energyPoints + goodsPoints;
    const entry = {
      contribution_id: c.id,
      actor_type: c.actor_type,
      actor_label_de: actorCfg.label_de || c.actor_type,
      actor_label_en: actorCfg.label_en || c.actor_type,
      segment_id: c.segment_id,
      pillar_id: c.pillar_id || null,
      tranche: trancheId,
      tranche_label_de: trancheCfg.label_de || trancheId,
      tranche_label_en: trancheCfg.label_en || trancheId,
      tranche_multiplier: round(trancheMultiplier, 6),
      units: round(units, 6),
      signing_months: round(signingMonths, 3),
      early_bonus_multiplier: round(bonus, 6),
      energy_factor: round(energyFactor, 6),
      goods_factor: round(goodsFactor, 6),
      energy_points: round(energyPoints, 6),
      goods_points: round(goodsPoints, 6),
      total_points: round(totalPoints, 6),
      direct_energy_payout_mio_eur: 0,
      direct_goods_payout_mio_eur: 0,
      network_pool_payout_mio_eur: 0,
      total_payout_mio_eur: 0,
      rebate_channel: c.actor_type === 'freight_forwarder' ? 'goods_pot_points' : null,
      rebate_eligible: c.actor_type === 'freight_forwarder',
      exclusive_access: false,
      maintenance_liability: 'SCE'
    };
    participantMap[c.id] = entry;
    seg.participants.push(c.id);
    seg.energy_points_total += energyPoints;
    seg.goods_points_total += goodsPoints;
    seg.total_points += totalPoints;
    globalTotals.energy_points += energyPoints;
    globalTotals.goods_points += goodsPoints;
    globalTotals.total_points += totalPoints;
    globalTotals.units += units;
    if (c.pillar_id) {
      const pillar = pillarMap[c.pillar_id];
      pillar.assigned_contributions.push(c.id);
      if (!pillar.assigned_actor_types.includes(c.actor_type)) pillar.assigned_actor_types.push(c.actor_type);
    }
  });

  // Zwei-Stufen-Pool und Segment-Nettoerlöse
  const directShare = num(model.two_stage_pool.direct_share, 0.65);
  const poolShare = num(model.two_stage_pool.network_equalization_pool_share, 0.35);
  let poolTotal = 0;
  Object.values(segmentMap).forEach((seg) => {
    seg.net_revenue_mio_eur = seg.goods_gross_mio_eur + seg.energy_gross_mio_eur;
    seg.pool_contribution_mio_eur = poolShare * Math.max(0, seg.net_revenue_mio_eur);
    seg.direct_net_mio_eur = seg.net_revenue_mio_eur - seg.pool_contribution_mio_eur;
    if (Math.abs(seg.net_revenue_mio_eur) > 1e-12) {
      const energyRatio = seg.energy_gross_mio_eur / seg.net_revenue_mio_eur;
      const goodsRatio = seg.goods_gross_mio_eur / seg.net_revenue_mio_eur;
      seg.direct_energy_mio_eur = seg.direct_net_mio_eur * energyRatio;
      seg.direct_goods_mio_eur = seg.direct_net_mio_eur * goodsRatio;
    } else {
      seg.direct_energy_mio_eur = 0;
      seg.direct_goods_mio_eur = 0;
    }
    if (Math.abs(seg.net_revenue_mio_eur) > 1e-9 && seg.total_points <= 0) {
      throw new Error(`cooperative_model: Segment ${seg.id} hat Erlöse, aber keine Punkte`);
    }
    poolTotal += seg.pool_contribution_mio_eur;
    seg.network_pool_allocation_mio_eur = 0;
    seg.direct_payout_mio_eur = 0;
    seg.total_payout_mio_eur = 0;
    seg.cashflow_core_cap_applied = false;
    seg.cashflow_excess_redistributed_mio_eur = 0;
  });

  const poolLeakFault = fi === 'pool_leak';
  const poolTotalForDistribution = poolTotal + (poolLeakFault ? 1 : 0);

  // Direkt-Payouts je Topf und Segment; Netzpool global nach Gesamtpunkten
  Object.values(segmentMap).forEach((seg) => {
    seg.participants.forEach((pid) => {
      const p = participantMap[pid];
      const directEnergy = seg.energy_points_total > 0
        ? seg.direct_energy_mio_eur * (p.energy_points / seg.energy_points_total) : 0;
      const directGoods = seg.goods_points_total > 0
        ? seg.direct_goods_mio_eur * (p.goods_points / seg.goods_points_total) : 0;
      p.direct_energy_payout_mio_eur = directEnergy;
      p.direct_goods_payout_mio_eur = directGoods;
    });
  });

  // Cashflow-Vorrang im Energie-Topf: T0/T1 werden vorrangig bedient;
  // T2 (spaetes Finanzkapital) ist auf den Core-Cap begrenzt, der Ueberschuss
  // wird innerhalb desselben Segments pro rata an T0/T1 umverteilt.
  const precedenceActive = cashflowCfg.enabled === true;
  const priorityTranches = new Set(cashflowCfg.priority_tranches || []);
  const cappedTranche = cashflowCfg.capped_tranche || BASE_TRANCHE_ID;
  const coreCapCfg = cashflowCfg.core_cap || {};
  const maxT2Share = num(coreCapCfg.max_share_of_segment_energy_direct, 0.1);
  const cashflowSummary = {
    enabled: precedenceActive,
    pot: cashflowCfg.pot || 'energy',
    priority_tranches: Array.from(priorityTranches),
    capped_tranche: cappedTranche,
    max_share_of_segment_energy_direct: round(maxT2Share, 6),
    excess_redistribution: coreCapCfg.excess_redistribution || 'pro_rata_to_priority_tranches',
    capped_segment_ids: [],
    total_excess_redistributed_mio_eur: 0
  };
  const coreCapFault = fi === 'core_cap_violation';
  if (precedenceActive && !coreCapFault) {
    Object.values(segmentMap).forEach((seg) => {
      if (seg.direct_energy_mio_eur <= 0) return;
      const members = seg.participants.map((pid) => participantMap[pid]);
      const cappedMembers = members.filter((p) => p.tranche === cappedTranche);
      const priorityMembers = members.filter((p) => priorityTranches.has(p.tranche));
      if (!cappedMembers.length || !priorityMembers.length) return;
      const prelimCapped = sumFinite(cappedMembers.map((p) => p.direct_energy_payout_mio_eur));
      const capAmount = maxT2Share * seg.direct_energy_mio_eur;
      if (prelimCapped <= capAmount + 1e-12) return;
      const scale = prelimCapped > 0 ? capAmount / prelimCapped : 0;
      cappedMembers.forEach((p) => {
        p.direct_energy_payout_mio_eur *= scale;
      });
      const excess = prelimCapped - capAmount;
      const priorityEnergyBase = sumFinite(priorityMembers.map((p) => p.direct_energy_payout_mio_eur));
      const priorityPointsBase = sumFinite(priorityMembers.map((p) => p.energy_points));
      priorityMembers.forEach((p) => {
        let weight;
        if (priorityEnergyBase > 0) weight = p.direct_energy_payout_mio_eur / priorityEnergyBase;
        else if (priorityPointsBase > 0) weight = p.energy_points / priorityPointsBase;
        else weight = 1 / priorityMembers.length;
        p.direct_energy_payout_mio_eur += excess * weight;
      });
      seg.cashflow_core_cap_applied = true;
      seg.cashflow_excess_redistributed_mio_eur = excess;
      cashflowSummary.capped_segment_ids.push(seg.id);
      cashflowSummary.total_excess_redistributed_mio_eur += excess;
    });
  }
  cashflowSummary.total_excess_redistributed_mio_eur = round6(cashflowSummary.total_excess_redistributed_mio_eur);

  Object.values(participantMap).forEach((p) => {
    p.network_pool_payout_mio_eur = globalTotals.total_points > 0
      ? poolTotalForDistribution * (p.total_points / globalTotals.total_points) : 0;
    p.total_payout_mio_eur = p.direct_energy_payout_mio_eur + p.direct_goods_payout_mio_eur + p.network_pool_payout_mio_eur;
  });

  // Aggregation & Rundung
  const segmentsOut = {};
  let distributedTotal = 0;
  let networkPoolDistributed = 0;
  Object.values(segmentMap).forEach((seg) => {
    let segDirect = 0;
    let segPool = 0;
    let segTotal = 0;
    const participantRows = seg.participants.map((pid) => {
      const p = participantMap[pid];
      segDirect += p.direct_energy_payout_mio_eur + p.direct_goods_payout_mio_eur;
      segPool += p.network_pool_payout_mio_eur;
      segTotal += p.total_payout_mio_eur;
      return {
        contribution_id: p.contribution_id,
        actor_type: p.actor_type,
        pillar_id: p.pillar_id,
        tranche: p.tranche,
        tranche_multiplier: p.tranche_multiplier,
        energy_points: round(p.energy_points, 6),
        goods_points: round(p.goods_points, 6),
        total_points: round(p.total_points, 6),
        early_bonus_multiplier: p.early_bonus_multiplier,
        direct_energy_payout_mio_eur: round6(p.direct_energy_payout_mio_eur),
        direct_goods_payout_mio_eur: round6(p.direct_goods_payout_mio_eur),
        network_pool_payout_mio_eur: round6(p.network_pool_payout_mio_eur),
        total_payout_mio_eur: round6(p.total_payout_mio_eur),
        rebate_eligible: p.rebate_eligible,
        rebate_channel: p.rebate_channel
      };
    });
    seg.direct_payout_mio_eur = segDirect;
    seg.network_pool_allocation_mio_eur = segPool;
    seg.total_payout_mio_eur = segTotal;
    distributedTotal += segTotal;
    networkPoolDistributed += segPool;
    const solidarityTransfer = segPool - seg.pool_contribution_mio_eur;
    segmentsOut[seg.id] = {
      id: seg.id,
      name_de: seg.name_de,
      name_en: seg.name_en,
      goods_ledger_share: seg.goods_ledger_share,
      energy_ledger_share: seg.energy_ledger_share,
      goods_gross_mio_eur: round6(seg.goods_gross_mio_eur),
      energy_gross_mio_eur: round6(seg.energy_gross_mio_eur),
      net_revenue_mio_eur: round6(seg.net_revenue_mio_eur),
      pool_contribution_mio_eur: round6(seg.pool_contribution_mio_eur),
      direct_net_mio_eur: round6(seg.direct_net_mio_eur),
      direct_energy_pot_mio_eur: round6(seg.direct_energy_mio_eur),
      direct_goods_pot_mio_eur: round6(seg.direct_goods_mio_eur),
      direct_payout_mio_eur: round6(segDirect),
      network_pool_allocation_mio_eur: round6(segPool),
      total_payout_mio_eur: round6(segTotal),
      solidarity_transfer_mio_eur: round6(solidarityTransfer),
      cashflow_core_cap_applied: seg.cashflow_core_cap_applied,
      cashflow_excess_redistributed_mio_eur: round6(seg.cashflow_excess_redistributed_mio_eur),
      energy_points_total: round(seg.energy_points_total, 6),
      goods_points_total: round(seg.goods_points_total, 6),
      total_points: round(seg.total_points, 6),
      pillar_ids: seg.pillar_ids.slice(),
      participants: participantRows
    };
  });

  const participantsOut = {};
  const actorsSummary = {};
  Object.values(participantMap).forEach((p) => {
    participantsOut[p.contribution_id] = {
      contribution_id: p.contribution_id,
      actor_type: p.actor_type,
      actor_label_de: p.actor_label_de,
      actor_label_en: p.actor_label_en,
      segment_id: p.segment_id,
      pillar_id: p.pillar_id,
      tranche: p.tranche,
      tranche_label_de: p.tranche_label_de,
      tranche_label_en: p.tranche_label_en,
      tranche_multiplier: p.tranche_multiplier,
      units: p.units,
      signing_months: p.signing_months,
      early_bonus_multiplier: p.early_bonus_multiplier,
      energy_factor: p.energy_factor,
      goods_factor: p.goods_factor,
      energy_points: round(p.energy_points, 6),
      goods_points: round(p.goods_points, 6),
      total_points: round(p.total_points, 6),
      direct_energy_payout_mio_eur: round6(p.direct_energy_payout_mio_eur),
      direct_goods_payout_mio_eur: round6(p.direct_goods_payout_mio_eur),
      network_pool_payout_mio_eur: round6(p.network_pool_payout_mio_eur),
      total_payout_mio_eur: round6(p.total_payout_mio_eur),
      rebate_eligible: p.rebate_eligible,
      rebate_channel: p.rebate_channel,
      exclusive_access: p.exclusive_access,
      maintenance_liability: p.maintenance_liability
    };
    if (!actorsSummary[p.actor_type]) {
      actorsSummary[p.actor_type] = {
        actor_type: p.actor_type,
        label_de: p.actor_label_de,
        label_en: p.actor_label_en,
        contribution_count: 0,
        units: 0,
        energy_points: 0,
        goods_points: 0,
        total_points: 0,
        total_payout_mio_eur: 0
      };
    }
    const a = actorsSummary[p.actor_type];
    a.contribution_count += 1;
    a.units += p.units;
    a.energy_points += p.energy_points;
    a.goods_points += p.goods_points;
    a.total_points += p.total_points;
    a.total_payout_mio_eur += p.total_payout_mio_eur;
  });
  Object.values(actorsSummary).forEach((a) => {
    a.units = round(a.units, 6);
    a.energy_points = round(a.energy_points, 6);
    a.goods_points = round(a.goods_points, 6);
    a.total_points = round(a.total_points, 6);
    a.total_payout_mio_eur = round6(a.total_payout_mio_eur);
    a.energy_priority_tier = num(actorClasses[a.actor_type].priority_tier, 9);
    a.priority_energy = !!actorClasses[a.actor_type].priority_energy;
  });

  // Ledger-Bridge-Audit und Doppelzählungs-Guard (Cashflow-Töpfe vs. Wohlfahrts-Referenz)
  const lineDispositionAudit = {};
  EXPECTED_LEDGER_LINES.forEach((line) => {
    const disp = bridge.line_disposition[line];
    const count = lineUseCounts[line] || 0;
    const usedIn = [];
    if (goodsLinesUsed.includes(line)) usedIn.push('goods_pot_cash');
    if (energyLinesUsed.includes(line)) usedIn.push('energy_pot_cash');
    const isCash = EXPECTED_CASHFLOW_LINES.includes(line);
    lineDispositionAudit[line] = {
      value: round6(isCash ? cfValues[line] : welfareValues[line]),
      disposition: disp.disposition,
      source: isCash ? 'cashflow_ledger' : 'cost_ledger_reference',
      used_in: usedIn,
      usage_count: count,
      distributed: usedIn.length > 0,
      note: disp.note || ''
    };
  });
  const usedLineSet = new Set([...goodsLinesUsed, ...energyLinesUsed]);
  const excludedLines = EXPECTED_LEDGER_LINES.filter((line) => {
    const role = bridge.line_disposition[line].disposition;
    return role === 'financing_reference_only' || role === 'excluded_system_cost' ||
      role === 'excluded_cost_synergy' || role === 'excluded_welfare_shadow';
  });
  const excludedDistributed = excludedLines.filter((line) => usedLineSet.has(line));
  const uniqueUse = Object.values(lineUseCounts).every((count) => count <= 1);
  const welfareShadowDistributed = usedLineSet.has('transport_benefit')
    ? Math.abs(finiteOr(welfareValues.transport_benefit, 0)) : 0;
  const goodsPotCashEligible = sumFinite(goodsLines.map((line) => cfValues[line]));
  const energyPotCashEligible = sumFinite(energyLines.map((line) => cfValues[line]));
  const potCashConsumed = goodsPotCash + energyPotCash;

  const openChecks = {
    open_access_mandatory: openAccess.mandatory === true,
    non_discriminatory: openAccess.non_discriminatory === true,
    competitor_access_allowed: openAccess.competitor_access_allowed === true,
    exclusive_pillar_rights_forbidden: openAccess.exclusive_pillar_rights_forbidden === true,
    no_contribution_exclusive_access: Object.values(participantMap).every((p) => p.exclusive_access !== true),
    rebate_via_goods_pot_points: openAccess.rebate_channel === 'goods_pot_points' && openAccess.no_parallel_rebate_expense === true
  };
  if (fi === 'open_access_exclusive') {
    openChecks.no_contribution_exclusive_access = false;
  }
  const openAccessCompliant = Object.values(openChecks).every(Boolean);

  const capexReference = Math.abs(finiteOr(welfareValues.tsb_capex, 0));
  const financingOut = {
    capex_reference_mio_eur: round6(capexReference),
    capex_disposition: 'financing_reference_only_not_distributed',
    in_kind_contribution_count: contributionDefs.filter((c) => String(c.contribution || '').match(/Dienstbarkeit|Erbbaurecht|Trassen|Kapazität|Bürgschaft|Netzanschluss/i)).length,
    instruments: (model.financing_layer.instruments || []).map((i) => Object.assign({}, i)),
    public_anchor_terms: model.financing_layer.public_anchor_terms || {},
    bank_terms: model.financing_layer.bank_terms || {},
    cashflow_bridge: (model.financing_layer.cashflow_bridge || []).slice(),
    note: model.financing_layer.note || ''
  };

  const t2CapViolations = [];
  if (precedenceActive) {
    Object.values(segmentMap).forEach((seg) => {
      if (seg.direct_energy_mio_eur <= 0) return;
      const members = seg.participants.map((pid) => participantMap[pid]);
      const cappedMembers = members.filter((p) => p.tranche === cappedTranche);
      const priorityMembers = members.filter((p) => priorityTranches.has(p.tranche));
      if (!cappedMembers.length || !priorityMembers.length) return;
      const cappedEnergy = sumFinite(cappedMembers.map((p) => p.direct_energy_payout_mio_eur));
      if (cappedEnergy > maxT2Share * seg.direct_energy_mio_eur + 1e-6) t2CapViolations.push(seg.id);
    });
  }
  const trancheConfigOk = Array.isArray(trancheDefs) &&
    EXPECTED_TRANCHE_IDS.every((id) => {
      const t = trancheMap[id];
      return !!t && Number.isFinite(Number(t.multiplier)) && Number(t.multiplier) >= 1.0;
    }) &&
    num(trancheMap.T0 && trancheMap.T0.multiplier, 0) > num(trancheMap.T1 && trancheMap.T1.multiplier, 0) &&
    num(trancheMap.T1 && trancheMap.T1.multiplier, 0) > num(trancheMap.T2 && trancheMap.T2.multiplier, 0) &&
    Math.abs(num(trancheMap.T2 && trancheMap.T2.multiplier, 0) - 1.0) < 1e-9;
  const participantTrancheOk = Object.values(participantMap).every((p) =>
    Number.isFinite(p.tranche_multiplier) && p.tranche_multiplier >= 1.0);
  let transferProbeOk = true;
  try {
    for (const tid of ['T0', 'T1']) {
      const probe = resolveTrancheTransfer({
        tranches: trancheDefs,
        trancheId: tid,
        holdingYears: 0,
        toThirdParty: true
      });
      if (!probe.reset_applied || Math.abs(probe.multiplier - 1.0) > 1e-9) transferProbeOk = false;
    }
  } catch (err) {
    transferProbeOk = false;
  }
  const transferCfg = antiTakeover.transfer_reset || {};
  const transferResetEnforced = transferProbeOk &&
    transferCfg.enabled === true &&
    transferCfg.bonus_personal === true &&
    transferCfg.no_bonus_carry_over === true &&
    fi !== 'transfer_reset_violation';
  let votingProbe = null;
  let votingProbeOk = true;
  try {
    votingProbe = resolveVotingRights(antiTakeover.voting_cap, { capitalSharePct: 30, requestedVotes: 999 });
    const maxVotes = Math.max(1, num(antiTakeover.voting_cap && antiTakeover.voting_cap.max_votes_per_member, 1));
    if (!(votingProbe.effective_votes >= 1 && votingProbe.effective_votes <= maxVotes && votingProbe.effective_votes <= 5)) {
      votingProbeOk = false;
    }
    if (votingProbe.control_over_statutes_slots_maut_open_access !== false) votingProbeOk = false;
    if (votingProbe.cap_enforced !== true) votingProbeOk = false;
  } catch (err) {
    votingProbeOk = false;
  }
  const votingCfg = antiTakeover.voting_cap || {};
  const votingCapEnforced = votingProbeOk &&
    votingCfg.enabled === true &&
    votingCfg.art_59_sce_vo === true &&
    votingCfg.t2_capital_share_no_control === true &&
    votingCfg.control_over_statutes_slots_maut_open_access_forbidden === true &&
    fi !== 'voting_cap_violation';
  const cashflowConfigOk = precedenceActive &&
    cashflowCfg.pot === 'energy' &&
    priorityTranches.has('T0') && priorityTranches.has('T1') &&
    cappedTranche === BASE_TRANCHE_ID &&
    Number.isFinite(maxT2Share) && maxT2Share > 0 && maxT2Share <= 1;

  const poolLeakResidual = round6(fcfeDistributable - distributedTotal);
  const maxAllowedDistribution = distributionLocked
    ? 0
    : Math.max(0, netCashAfterTax - totalSeniorDeduction);
  const seniorDebtPrecedenceOk = distributedTotal <= maxAllowedDistribution + 1e-6 &&
    (!distributionLocked || distributedTotal <= 1e-9) &&
    !(fi === 'payout_under_dscr_breach' && distributionLocked);
  const invariants = {
    line_disposition_unique: EXPECTED_LEDGER_LINES.every((line) => !!bridge.line_disposition[line]) &&
      Object.keys(bridge.line_disposition).length === EXPECTED_LEDGER_LINES.length,
    eligible_lines_single_use: uniqueUse &&
      goodsLines.every((line) => (lineUseCounts[line] || 0) === 1 && lineDispositionAudit[line].disposition === 'goods_pot_cash') &&
      energyLines.every((line) => (lineUseCounts[line] || 0) === 1 && lineDispositionAudit[line].disposition === 'energy_pot_cash'),
    excluded_lines_not_distributed: excludedDistributed.length === 0,
    no_welfare_shadow_payout: !usedLineSet.has('transport_benefit') && welfareShadowDistributed <= 1e-9,
    senior_debt_precedence: seniorDebtPrecedenceOk,
    fcfe_conservation: Math.abs(fcfeDistributable - distributedTotal) < 1e-6,
    pot_conservation: Math.abs(potCashConsumed - expectedEligibleTotal) < 1e-6,
    pool_conservation: Math.abs(poolLeakResidual) < 1e-6,
    direct_pool_bounds: Math.abs((directShare + poolShare) - 1) < 1e-9 &&
      directShare >= 0.6 - 1e-9 && directShare <= 0.7 + 1e-9 &&
      poolShare >= 0.3 - 1e-9 && poolShare <= 0.4 + 1e-9,
    non_negative_points: Object.values(participantsOut).every((p) => p.energy_points >= 0 && p.goods_points >= 0),
    open_access_rule: openAccessCompliant,
    pillar_principle: Object.keys(pillarMap).length === pillarDefs.length &&
      Object.values(participantsOut).every((p) => p.actor_type !== 'landowner' || !!p.pillar_id) &&
      Object.values(pillarMap).every((p) => p.maintenance_liability === 'SCE' && p.landowner_maintenance_liability === false),
    financing_separation: !usedLineSet.has('tsb_capex') &&
      !usedLineSet.has('grid_redispatch_cost') &&
      !usedLineSet.has('grid_eens_cost') &&
      !usedLineSet.has('shared_corridor_cost_synergy') &&
      financingOut.capex_reference_mio_eur >= 0,
    tranche_multiplier_valid: trancheConfigOk && participantTrancheOk,
    transfer_reset_enforced: transferResetEnforced,
    voting_cap_enforced: votingCapEnforced,
    cashflow_precedence_enforced: cashflowConfigOk && t2CapViolations.length === 0 && fi !== 'core_cap_violation'
  };
  const failures = Object.keys(invariants).filter((key) => !invariants[key]);
  const guard = {
    ok: failures.length === 0,
    invariants,
    failures,
    faults_injected: fi ? [fi] : [],
    tolerance_mio_eur: 1e-6
  };

  const cashflowWaterfall = {
    scenario: cfLedger.scenario,
    operating_year: cfLedger.operating_year,
    goods_pot_cash_mio_eur: round6(goodsPotCashEligible),
    energy_pot_cash_mio_eur: round6(energyPotCashEligible),
    eligible_cash_total_mio_eur: round6(expectedEligibleTotal),
    tax_mio_eur: round6(taxAmount),
    cfads_mio_eur: round6(netCashAfterTax),
    senior_debt_service_mio_eur: round6(seniorDebtService),
    reserves_and_decomm_mio_eur: round6(reservesAndDecomm),
    senior_deductions_mio_eur: round6(totalSeniorDeduction),
    dscr: dscrValue !== null ? round6(dscrValue) : null,
    dscr_status: dscrStatus,
    distribution_locked: distributionLocked,
    bankable: bankable,
    covenant_breach: covenantBreach,
    debt_service_shortfall_mio_eur: round6(debtServiceShortfall),
    debt_service_allocation: allocationMode,
    goods_pot_distributable_mio_eur: round6(goodsPotNet),
    energy_pot_distributable_mio_eur: round6(energyPotNet),
    fcfe_distributable_mio_eur: round6(fcfeDistributable),
    distribution_total_mio_eur: round6(distributedTotal),
    lockup_dscr_threshold: round6(lockupThreshold),
    min_dscr_covenant: round6(minDscrCovenant)
  };

  return {
    schema_version: '1.0',
    model_version: COOPERATIVE_VERSION,
    title: model.title,
    status: model.status,
    cashflow_waterfall: cashflowWaterfall,
    cashflow_ledger: {
      scenario: cfLedger.scenario,
      operating_year: cfLedger.operating_year,
      lines: Object.fromEntries(EXPECTED_CASHFLOW_LINES.map((line) => [line, round6(cfValues[line])])),
      tax: round6(taxAmount)
    },
    ledger_bridge: {
      source: bridge.source,
      source_module: bridge.source_module,
      source_run: runKey,
      no_parallel_cost_accounting: bridge.no_parallel_cost_accounting === true,
      eligible_lines: {
        goods_pot_cash: goodsLines.slice(),
        energy_pot_cash: energyLines.slice()
      },
      excluded_lines: Object.assign({}, bridge.excluded_lines),
      line_disposition: lineDispositionAudit,
      totals: {
        goods_pot_net_mio_eur: round6(goodsPotCashEligible),
        energy_pot_net_mio_eur: round6(energyPotCashEligible),
        goods_pot_cash_mio_eur: round6(goodsPotCashEligible),
        energy_pot_cash_mio_eur: round6(energyPotCashEligible),
        eligible_cash_total_mio_eur: round6(expectedEligibleTotal),
        senior_debt_service_mio_eur: round6(seniorDebtService),
        reserves_and_decomm_mio_eur: round6(reservesAndDecomm),
        senior_deductions_mio_eur: round6(totalSeniorDeduction),
        tax_mio_eur: round6(taxAmount),
        cfads_mio_eur: round6(netCashAfterTax),
        dscr: dscrValue !== null ? round6(dscrValue) : null,
        dscr_status: dscrStatus,
        distribution_locked: distributionLocked,
        bankable: bankable,
        covenant_breach: covenantBreach,
        debt_service_shortfall_mio_eur: round6(debtServiceShortfall),
        debt_service_allocation: allocationMode,
        goods_pot_distributable_mio_eur: round6(goodsPotNet),
        energy_pot_distributable_mio_eur: round6(energyPotNet),
        fcfe_distributable_mio_eur: round6(fcfeDistributable),
        total_distributable_mio_eur: round6(fcfeDistributable),
        expected_eligible_total_mio_eur: round6(expectedEligibleTotal),
        excluded_welfare_shadow_mio_eur: round6(finiteOr(welfareValues.transport_benefit, 0)),
        excluded_system_cost_mio_eur: round6(
          finiteOr(welfareValues.grid_redispatch_cost, 0) + finiteOr(welfareValues.grid_eens_cost, 0)
        ),
        excluded_cost_synergy_mio_eur: round6(finiteOr(welfareValues.shared_corridor_cost_synergy, 0)),
        capex_reference_mio_eur: round6(capexReference)
      },
      cashflow_rules: Object.assign({}, bridge.cashflow_rules || {}),
      rules: (bridge.rules || []).slice()
    },
    pool_split: {
      direct_share: round(directShare, 6),
      network_equalization_pool_share: round(poolShare, 6),
      bounds: model.two_stage_pool.bounds ? Object.assign({}, model.two_stage_pool.bounds) : null,
      formula: model.two_stage_pool.formula,
      purpose: model.two_stage_pool.purpose,
      anti_cherry_picking_rule: model.two_stage_pool.anti_cherry_picking_rule
    },
    segments: segmentsOut,
    pool: {
      total_mio_eur: round6(poolTotal),
      distributed_mio_eur: round6(networkPoolDistributed),
      network_pool_distributed_mio_eur: round6(networkPoolDistributed),
      conservation_residual_meur: poolLeakResidual,
      distributed_total_payouts_mio_eur: round6(distributedTotal),
      expected_total_distributable_mio_eur: round6(fcfeDistributable),
      fcfe_distributable_mio_eur: round6(fcfeDistributable)
    },
    participants: participantsOut,
    actors_summary: actorsSummary,
    tranches: trancheDefs.map((t) => Object.assign({}, t)),
    anti_takeover_rules: {
      transfer_reset: Object.assign({}, antiTakeover.transfer_reset),
      voting_cap: Object.assign({}, antiTakeover.voting_cap),
      cashflow_precedence: Object.assign({}, cashflowCfg, { applied: Object.assign({}, cashflowSummary) }),
      voting_cap_probe_30pct: votingProbe
    },
    pillar_principle: {
      pillar_map: pillarMap,
      unique_pillar_id_required: model.pillar_principle.unique_pillar_id_required === true,
      landowner_direct_assignment_allowed: model.pillar_principle.landowner_direct_assignment_allowed === true,
      no_maintenance_liability_for_landowners: model.pillar_principle.no_maintenance_liability_for_landowners === true,
      dashboard_metrics: (model.pillar_principle.dashboard_metrics || []).slice(),
      operation_maintenance_insurance_owner: model.pillar_principle.operation_maintenance_insurance_owner || 'SCE'
    },
    open_access: {
      compliant: openAccessCompliant,
      checks: openChecks,
      rule: openAccess.rule,
      rebate_channel: openAccess.rebate_channel,
      no_parallel_rebate_expense: openAccess.no_parallel_rebate_expense === true,
      cef_tent_compatibility_condition: openAccess.cef_tent_compatibility_condition
    },
    financing_layer: financingOut,
    legal_framework: {
      references: (model.legal_framework.references || []).map((r) => Object.assign({}, r)),
      safeguards: (model.legal_framework.safeguards || []).slice(),
      open_issues: (model.legal_framework.open_issues || []).slice(),
      disclaimer: model.legal_framework.disclaimer
    },
    invariants,
    guard,
    ledger_run_meta: {
      discount_rate: ledgerRun && ledgerRun.discount_rate,
      horizon_years: ledgerRun && ledgerRun.horizon_years,
      pv_factor: ledgerRun && ledgerRun.pv_factor
    }
  };
}

function normalizeCoreCaps(caps) {
  const raw = Array.isArray(caps) ? caps : [caps];
  if (!raw.length) throw new Error('cooperative_model: Core-Cap-Liste darf nicht leer sein');
  return raw.map((value) => {
    const cap = Number(value);
    if (!Number.isFinite(cap) || cap <= 0 || cap > 1) {
      throw new Error(`cooperative_model: ungültiger Core-Cap ${value} (erwartet 0 < cap <= 1)`);
    }
    return cap;
  });
}

function summarizeSensitivityResult(res, cap, baselineCap) {
  const members = Object.values(res.participants);
  const cappedTranche = (res.anti_takeover_rules && res.anti_takeover_rules.cashflow_precedence &&
    res.anti_takeover_rules.cashflow_precedence.capped_tranche) || BASE_TRANCHE_ID;
  const priorityTranches = (res.anti_takeover_rules && res.anti_takeover_rules.cashflow_precedence &&
    res.anti_takeover_rules.cashflow_precedence.priority_tranches) || ['T0', 'T1'];
  const trancheEnergy = {};
  const trancheTotalPayout = {};
  const tranchePoints = {};
  for (const id of EXPECTED_TRANCHE_IDS) {
    const rows = members.filter((p) => p.tranche === id);
    trancheEnergy[id] = round6(sumFinite(rows.map((p) => p.direct_energy_payout_mio_eur)));
    trancheTotalPayout[id] = round6(sumFinite(rows.map((p) => p.total_payout_mio_eur)));
    tranchePoints[id] = round6(sumFinite(rows.map((p) => p.total_points)));
  }
  const totalPoints = sumFinite(Object.values(tranchePoints));
  const tranchePointsSharePct = {};
  for (const id of EXPECTED_TRANCHE_IDS) {
    tranchePointsSharePct[id] = totalPoints > 0 ? round((tranchePoints[id] / totalPoints) * 100, 2) : 0;
  }
  const priorityEnergy = round6(sumFinite(priorityTranches.map((id) => trancheEnergy[id] || 0)));
  let directEnergyTotal = 0;
  const segments = {};
  let excessRedistributed = 0;
  let capBinding = false;
  for (const [id, seg] of Object.entries(res.segments)) {
    const segMembers = members.filter((p) => p.segment_id === id);
    const segT2 = round6(sumFinite(segMembers.filter((p) => p.tranche === cappedTranche)
      .map((p) => p.direct_energy_payout_mio_eur)));
    const segPriority = round6(sumFinite(segMembers.filter((p) => priorityTranches.includes(p.tranche))
      .map((p) => p.direct_energy_payout_mio_eur)));
    const segExcess = round6(finiteOr(seg.cashflow_excess_redistributed_mio_eur, 0));
    directEnergyTotal += finiteOr(seg.direct_energy_pot_mio_eur, 0);
    excessRedistributed += segExcess;
    if (seg.cashflow_core_cap_applied || segExcess > 1e-12) capBinding = true;
    segments[id] = {
      total_payout_mio_eur: round6(seg.total_payout_mio_eur),
      direct_payout_mio_eur: round6(seg.direct_payout_mio_eur),
      direct_energy_pot_mio_eur: round6(seg.direct_energy_pot_mio_eur),
      t2_energy_payout_mio_eur: segT2,
      priority_energy_payout_mio_eur: segPriority,
      excess_redistributed_mio_eur: segExcess,
      cashflow_core_cap_applied: !!seg.cashflow_core_cap_applied
    };
  }
  return {
    cap: round(cap, 6),
    cap_pct: round(cap * 100, 2),
    is_baseline: Math.abs(cap - baselineCap) < 1e-12,
    guard_ok: res.guard.ok === true,
    guard_failures: (res.guard.failures || []).slice(),
    cap_binding: capBinding,
    total_payout_mio_eur: round6(res.pool.distributed_total_payouts_mio_eur),
    fcfe_distributable_mio_eur: round6(res.cashflow_waterfall ? res.cashflow_waterfall.fcfe_distributable_mio_eur : res.pool.expected_total_distributable_mio_eur),
    dscr: res.cashflow_waterfall ? res.cashflow_waterfall.dscr : null,
    dscr_status: res.cashflow_waterfall ? res.cashflow_waterfall.dscr_status : null,
    distribution_locked: res.cashflow_waterfall ? res.cashflow_waterfall.distribution_locked === true : false,
    pool_mio_eur: round6(res.pool.total_mio_eur),
    conservation_residual_meur: round6(res.pool.conservation_residual_meur),
    t2_energy_payout_mio_eur: trancheEnergy[cappedTranche] || 0,
    priority_energy_payout_mio_eur: priorityEnergy,
    excess_redistributed_mio_eur: round6(excessRedistributed),
    t2_energy_share_of_direct_energy: directEnergyTotal > 0
      ? round6((trancheEnergy[cappedTranche] || 0) / directEnergyTotal) : 0,
    tranche_energy_payouts_mio_eur: trancheEnergy,
    tranche_total_payouts_mio_eur: trancheTotalPayout,
    tranche_points_share_pct: tranchePointsSharePct,
    segments
  };
}

export function runCoreCapSensitivity(model, caps = [0.05, 0.10, 0.15], options = {}) {
  if (!model || typeof model !== 'object') {
    throw new Error('cooperative_model: Modell für Core-Cap-Sensitivität erforderlich');
  }
  const capList = normalizeCoreCaps(caps);
  const input = options && typeof options === 'object' ? options : {};
  const ledger = input.ledger !== undefined ? input.ledger : options;
  const cashflowLedger = input.cashflowLedger !== undefined ? input.cashflowLedger : undefined;
  if (!ledger || typeof ledger !== 'object') {
    throw new Error('cooperative_model: ledger für Core-Cap-Sensitivität erforderlich');
  }
  const modelCheck = validateCooperativeModel(model);
  if (!modelCheck.ok) {
    throw new Error(`cooperative_model: ungültiges Modell: ${modelCheck.errors.join('; ')}`);
  }
  const baselineCap = num(
    model.anti_takeover_rules.cashflow_precedence.core_cap.max_share_of_segment_energy_direct,
    0.10
  );
  const fixtureDefs = [
    ['baulos0_reference', model.baulos0_reference],
    ['worked_example', model.worked_example]
  ];
  const fixtures = {};
  for (const [fixtureId, fixture] of fixtureDefs) {
    if (!fixture || !Array.isArray(fixture.segments) || !Array.isArray(fixture.contributions)) continue;
    const results = capList.map((cap) => {
      const variant = JSON.parse(JSON.stringify(model));
      variant.anti_takeover_rules.cashflow_precedence.core_cap.max_share_of_segment_energy_direct = cap;
      const res = computeCooperativeDistribution({
        model: variant,
        ledger,
        cashflowLedger,
        segments: fixture.segments,
        pillars: fixture.pillars,
        contributions: fixture.contributions
      });
      return summarizeSensitivityResult(res, cap, baselineCap);
    });
    fixtures[fixtureId] = {
      id: fixtureId,
      name_de: fixture.name_de || fixture.name || fixtureId,
      name_en: fixture.name_en || fixture.name || fixtureId,
      results
    };
  }
  return {
    schema_version: '1.0',
    model_version: COOPERATIVE_VERSION,
    baseline_cap: round(baselineCap, 6),
    baseline_cap_pct: round(baselineCap * 100, 2),
    caps: capList.map((c) => round(c, 6)),
    fixtures
  };
}

export {
  COOPERATIVE_VERSION,
  EXPECTED_LEDGER_LINES,
  EXPECTED_CASHFLOW_LINES,
  EXPECTED_WELFARE_LEDGER_LINES
};
