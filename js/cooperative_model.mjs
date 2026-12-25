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

const COOPERATIVE_VERSION = '1.0.0';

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

const EXPECTED_LEDGER_LINES = [
  'transport_benefit',
  'transport_opex',
  'grid_redispatch_cost',
  'grid_eens_cost',
  'pv_energy_value',
  'shared_corridor_cost_synergy',
  'tsb_capex'
];

const ALLOWED_DISPOSITIONS = new Set([
  'goods_pot_netting',
  'energy_pot',
  'financing_reference_only',
  'excluded_system_cost',
  'excluded_cost_synergy'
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

function unwrapCostLedger(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('cooperative_model: cost_ledger oder computePowerSimulation-Ergebnis erforderlich');
  }
  if (input.cost_ledger && typeof input.cost_ledger === 'object') return input.cost_ledger;
  if (input.ledger && typeof input.ledger === 'object' && input.ledger.runs) return input.ledger;
  if (input.runs && typeof input.runs === 'object') return input;
  throw new Error('cooperative_model: Eingabe enthält kein cost_ledger mit runs');
}

function extractLedgerLines(costLedger, runKey) {
  const run = costLedger.runs && costLedger.runs[runKey];
  if (!run) throw new Error(`cooperative_model: cost_ledger.run '${runKey}' fehlt`);
  const annual = run.annual_mio_eur_per_year || {};
  const pv = run.pv_mio_eur || {};
  const values = {
    transport_benefit: finiteOr(annual.transport_benefit, NaN),
    transport_opex: finiteOr(annual.transport_opex, NaN),
    grid_redispatch_cost: finiteOr(annual.grid_redispatch_cost, NaN),
    grid_eens_cost: finiteOr(annual.grid_eens_cost, NaN),
    pv_energy_value: finiteOr(annual.pv_energy_value, NaN),
    shared_corridor_cost_synergy: finiteOr(annual.shared_corridor_cost_synergy, NaN),
    tsb_capex: finiteOr(pv.tsb_capex !== undefined ? pv.tsb_capex : annual.tsb_capex, NaN)
  };
  for (const [key, value] of Object.entries(values)) {
    if (!Number.isFinite(value)) {
      throw new Error(`cooperative_model: Ledger-Zeile '${key}' fehlt oder ist nicht endlich`);
    }
  }
  return { run, values };
}

export function validateCooperativeModel(model) {
  const errors = [];
  if (!model || typeof model !== 'object') return { ok: false, errors: ['Modell fehlt'] };
  const bridge = model.ledger_bridge || {};
  const disposition = bridge.line_disposition || {};
  const eligible = bridge.eligible_lines || {};
  const goodsLines = Array.isArray(eligible.goods_pot) ? eligible.goods_pot : [];
  const energyLines = Array.isArray(eligible.energy_pot) ? eligible.energy_pot : [];

  for (const line of EXPECTED_LEDGER_LINES) {
    if (!disposition[line]) errors.push(`Ledger-Zeile ${line} hat keine Disposition`);
    else if (!ALLOWED_DISPOSITIONS.has(disposition[line].disposition)) {
      errors.push(`Ledger-Zeile ${line} hat unbekannte Disposition ${disposition[line].disposition}`);
    }
  }
  for (const line of Object.keys(disposition)) {
    if (!EXPECTED_LEDGER_LINES.includes(line)) errors.push(`Unbekannte Ledger-Zeile in Disposition: ${line}`);
  }
  const occurrences = new Map();
  for (const line of goodsLines.concat(energyLines)) {
    occurrences.set(line, (occurrences.get(line) || 0) + 1);
  }
  for (const [line, count] of occurrences.entries()) {
    if (count > 1) errors.push(`Ledger-Zeile ${line} mehrfach in Töpfen verwendet`);
  }
  for (const line of goodsLines) {
    if (!disposition[line] || disposition[line].disposition !== 'goods_pot_netting') {
      errors.push(`Güter-Topf-Zeile ${line} hat falsche Disposition`);
    }
  }
  for (const line of energyLines) {
    if (!disposition[line] || disposition[line].disposition !== 'energy_pot') {
      errors.push(`Energie-Topf-Zeile ${line} hat falsche Disposition`);
    }
  }
  for (const line of EXPECTED_LEDGER_LINES) {
    const d = disposition[line] && disposition[line].disposition;
    if (d === 'goods_pot_netting' && !goodsLines.includes(line)) {
      errors.push(`Güter-Topf-Disposition für ${line} nicht in eligible_lines`);
    }
    if (d === 'energy_pot' && !energyLines.includes(line)) {
      errors.push(`Energie-Topf-Disposition für ${line} nicht in eligible_lines`);
    }
    if ((d === 'financing_reference_only' || d === 'excluded_system_cost' || d === 'excluded_cost_synergy') &&
        (goodsLines.includes(line) || energyLines.includes(line))) {
      errors.push(`Ausgeschlossene Zeile ${line} darf nicht in eligible_lines stehen`);
    }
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
  const { run: ledgerRun, values: ledgerValues } = extractLedgerLines(costLedger, runKey);

  const goodsLines = bridge.eligible_lines.goods_pot.slice();
  const energyLines = bridge.eligible_lines.energy_pot.slice();
  const goodsLinesUsed = fi === 'ledger_double_count' ? goodsLines.concat(energyLines) : goodsLines.slice();
  const energyLinesUsed = energyLines.slice();
  const lineUseCounts = {};
  [...goodsLinesUsed, ...energyLinesUsed].forEach((line) => {
    lineUseCounts[line] = (lineUseCounts[line] || 0) + 1;
  });

  const goodsPotNet = sumFinite(goodsLinesUsed.map((line) => ledgerValues[line]));
  const energyPotNet = sumFinite(energyLinesUsed.map((line) => ledgerValues[line]));
  const totalDistributable = goodsPotNet + energyPotNet;
  const expectedEligibleTotal = sumFinite(goodsLines.map((line) => ledgerValues[line])) +
    sumFinite(energyLines.map((line) => ledgerValues[line]));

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
    const energyFactor = num(actorCfg.energy_factor, 0);
    const goodsFactor = num(actorCfg.goods_factor, 0);
    const energyPoints = units * energyFactor * bonus;
    const goodsPoints = units * goodsFactor * bonus;
    const totalPoints = energyPoints + goodsPoints;
    const entry = {
      contribution_id: c.id,
      actor_type: c.actor_type,
      actor_label_de: actorCfg.label_de || c.actor_type,
      actor_label_en: actorCfg.label_en || c.actor_type,
      segment_id: c.segment_id,
      pillar_id: c.pillar_id || null,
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

  // Ledger-Bridge-Audit und Doppelzählungs-Guard
  const lineDispositionAudit = {};
  EXPECTED_LEDGER_LINES.forEach((line) => {
    const disp = bridge.line_disposition[line];
    const count = lineUseCounts[line] || 0;
    const usedIn = [];
    if (goodsLinesUsed.includes(line)) usedIn.push('goods_pot');
    if (energyLinesUsed.includes(line)) usedIn.push('energy_pot');
    lineDispositionAudit[line] = {
      value: round6(ledgerValues[line]),
      disposition: disp.disposition,
      used_in: usedIn,
      usage_count: count,
      distributed: usedIn.length > 0,
      note: disp.note || ''
    };
  });
  const usedLineSet = new Set([...goodsLinesUsed, ...energyLinesUsed]);
  const excludedLines = EXPECTED_LEDGER_LINES.filter((line) => {
    const role = bridge.line_disposition[line].disposition;
    return role === 'financing_reference_only' || role === 'excluded_system_cost' || role === 'excluded_cost_synergy';
  });
  const excludedDistributed = excludedLines.filter((line) => usedLineSet.has(line));
  const uniqueUse = Object.values(lineUseCounts).every((count) => count <= 1);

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

  const capexReference = Math.abs(finiteOr(ledgerValues.tsb_capex, 0));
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

  const poolLeakResidual = round6(totalDistributable - distributedTotal);
  const invariants = {
    line_disposition_unique: EXPECTED_LEDGER_LINES.every((line) => !!bridge.line_disposition[line]) &&
      Object.keys(bridge.line_disposition).length === EXPECTED_LEDGER_LINES.length,
    eligible_lines_single_use: uniqueUse &&
      goodsLines.every((line) => (lineUseCounts[line] || 0) === 1 && lineDispositionAudit[line].disposition === 'goods_pot_netting') &&
      energyLines.every((line) => (lineUseCounts[line] || 0) === 1 && lineDispositionAudit[line].disposition === 'energy_pot'),
    excluded_lines_not_distributed: excludedDistributed.length === 0,
    pot_conservation: Math.abs(totalDistributable - expectedEligibleTotal) < 1e-6,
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
      financingOut.capex_reference_mio_eur >= 0
  };
  const failures = Object.keys(invariants).filter((key) => !invariants[key]);
  const guard = {
    ok: failures.length === 0,
    invariants,
    failures,
    faults_injected: fi ? [fi] : [],
    tolerance_mio_eur: 1e-6
  };

  return {
    schema_version: '1.0',
    model_version: COOPERATIVE_VERSION,
    title: model.title,
    status: model.status,
    ledger_bridge: {
      source: bridge.source,
      source_module: bridge.source_module,
      source_run: runKey,
      no_parallel_cost_accounting: bridge.no_parallel_cost_accounting === true,
      eligible_lines: {
        goods_pot: goodsLines.slice(),
        energy_pot: energyLines.slice()
      },
      excluded_lines: Object.assign({}, bridge.excluded_lines),
      line_disposition: lineDispositionAudit,
      totals: {
        goods_pot_net_mio_eur: round6(goodsPotNet),
        energy_pot_net_mio_eur: round6(energyPotNet),
        total_distributable_mio_eur: round6(totalDistributable),
        expected_eligible_total_mio_eur: round6(expectedEligibleTotal),
        excluded_system_cost_mio_eur: round6(
          finiteOr(ledgerValues.grid_redispatch_cost, 0) + finiteOr(ledgerValues.grid_eens_cost, 0)
        ),
        excluded_cost_synergy_mio_eur: round6(finiteOr(ledgerValues.shared_corridor_cost_synergy, 0)),
        capex_reference_mio_eur: round6(capexReference)
      },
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
      expected_total_distributable_mio_eur: round6(totalDistributable)
    },
    participants: participantsOut,
    actors_summary: actorsSummary,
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

export {
  COOPERATIVE_VERSION,
  EXPECTED_LEDGER_LINES
};
