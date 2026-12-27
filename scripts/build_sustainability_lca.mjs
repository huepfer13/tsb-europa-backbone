#!/usr/bin/env node
// Deterministic Screening-LCA builder/validator for docs/09 and charts 15/16.
// Inputs live in data/sustainability_lca.json; this script validates provenance markers,
// derives per-km material/CO2/sealing metrics and checks drift with --check.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const canon = (obj) => {
  if (Array.isArray(obj)) return obj.map(canon);
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const k of Object.keys(obj).sort()) out[k] = canon(obj[k]);
    return out;
  }
  return obj;
};
const round = (v, d = 2) => {
  const f = 10 ** d;
  const r = Math.round((v + Number.EPSILON) * f) / f;
  return Object.is(r, -0) ? 0 : r;
};
const r2 = (v) => round(v, 2);
const r0 = (v) => round(v, 0);

function main() {
  const raw = readJson('data/sustainability_lca.json');
  const sourcesDoc = readJson('data/sources.json');
  const costModel = readJson('data/cost_model.json');
  const validSourceIds = new Set(sourcesDoc.sources.map((s) => s.id));
  const errors = [];

  const input = Object.assign({}, raw);
  delete input.computed;

  const isRange = (o) => o && typeof o === 'object' && !Array.isArray(o)
    && Object.prototype.hasOwnProperty.call(o, 'min')
    && Object.prototype.hasOwnProperty.call(o, 'base')
    && Object.prototype.hasOwnProperty.call(o, 'max');

  function validateRange(o, label) {
    if (!isRange(o)) { errors.push(`${label}: {min,base,max} fehlt`); return; }
    for (const k of ['min', 'base', 'max']) {
      if (typeof o[k] !== 'number' || !Number.isFinite(o[k])) errors.push(`${label}.${k} ungueltig`);
    }
    if (o.min > o.base || o.base > o.max) errors.push(`${label}: min<=base<=max verletzt`);
    if (!Array.isArray(o.source_ids) || !o.source_ids.length) errors.push(`${label}: source_ids fehlt`);
    else for (const sid of o.source_ids) if (!validSourceIds.has(sid)) errors.push(`${label}: unbekannte Quelle ${sid}`);
    if (typeof o.assumption !== 'string' || !o.assumption.includes('[Modellannahme]')) {
      errors.push(`${label}: [Modellannahme]-Kennzeichnung fehlt`);
    }
  }

  function walkRanges(obj, prefix) {
    if (isRange(obj)) { validateRange(obj, prefix); return; }
    if (obj && typeof obj === 'object') {
      if (typeof obj.status === 'string' && !obj.status.includes('Modellannahme') && prefix.startsWith('data')) {
        errors.push(`${prefix}: status ohne Modellannahme-Hinweis`);
      }
      if (Array.isArray(obj.source_ids)) {
        for (const sid of obj.source_ids) if (!validSourceIds.has(sid)) errors.push(`${prefix}: unbekannte Quelle ${sid}`);
      }
      for (const [k, v] of Object.entries(obj)) walkRanges(v, `${prefix}.${k}`);
    }
  }
  for (const [name, prof] of Object.entries(input.emission_profiles || {})) {
    for (const key of ['concrete_tco2e_per_t', 'asphalt_tco2e_per_t', 'steel_tco2e_per_t']) {
      validateRange(prof[key], `emission_profiles.${name}.${key}`);
    }
  }
  for (const [sid, sc] of Object.entries(input.scenarios || {})) {
    for (const ph of ['a1_a3', 'b2_b4']) {
      const p = sc.phases && sc.phases[ph];
      if (!p) { errors.push(`scenarios.${sid}.${ph} fehlt`); continue; }
      for (const mat of ['concrete_t_per_km', 'asphalt_t_per_km', 'steel_t_per_km']) {
        validateRange(p[mat], `scenarios.${sid}.${ph}.${mat}`);
      }
    }
    validateRange(sc.c1_c4_net_tco2e_per_km, `scenarios.${sid}.c1_c4_net_tco2e_per_km`);
    if (!input.emission_profiles[sc.emission_profile]) errors.push(`scenarios.${sid}: unbekanntes emission_profile`);
  }
  for (const [sid, seal] of Object.entries(input.soil_sealing || {})) {
    for (const key of ['full_sealed_m2_per_km', 'partial_sealed_m2_per_km', 'overbuilt_unsealed_m2_per_km']) {
      validateRange(seal[key], `soil_sealing.${sid}.${key}`);
    }
  }
  walkRanges(input, 'data');

  if (errors.length) {
    console.error('FEHLER: sustainability_lca Validierung:');
    for (const e of errors) console.error(' -', e);
    process.exit(1);
  }

  const pref = costModel.computed_results.p1_reference_default;
  const corridorLengthKm = costModel.calculator.length_km;
  const annualSavedCo2 = pref.co2_saved_t_per_year / corridorLengthKm;

  const matFactorKey = { concrete: 'concrete_tco2e_per_t', asphalt: 'asphalt_tco2e_per_t', steel: 'steel_tco2e_per_t' };
  function phaseEmissions(phase, profile) {
    const out = { min: 0, base: 0, max: 0 };
    for (const mat of ['concrete', 'asphalt', 'steel']) {
      const mr = phase[`${mat}_t_per_km`];
      const fr = profile[matFactorKey[mat]];
      out.min += mr.min * fr.min;
      out.base += mr.base * fr.base;
      out.max += mr.max * fr.max;
    }
    return out;
  }
  function sumRanges(...rs) {
    return rs.reduce((acc, r) => ({ min: acc.min + r.min, base: acc.base + r.base, max: acc.max + r.max }), { min: 0, base: 0, max: 0 });
  }

  const computedScenarios = {};
  for (const [sid, sc] of Object.entries(input.scenarios)) {
    const prof = input.emission_profiles[sc.emission_profile];
    const a = phaseEmissions(sc.phases.a1_a3, prof);
    const b = phaseEmissions(sc.phases.b2_b4, prof);
    const eol = sc.c1_c4_net_tco2e_per_km;
    const lifecycle = sumRanges(a, b, eol);
    const materials = {};
    for (const mat of ['concrete', 'asphalt', 'steel']) {
      const r1 = sc.phases.a1_a3[`${mat}_t_per_km`];
      const r2r = sc.phases.b2_b4[`${mat}_t_per_km`];
      materials[`${mat}_t_per_km`] = { min: r0(r1.min + r2r.min), base: r0(r1.base + r2r.base), max: r0(r1.max + r2r.max) };
    }
    const paybackApplicable = sc.co2_payback_applicable !== false;
    computedScenarios[sid] = {
      concrete_t_per_km: materials.concrete_t_per_km,
      asphalt_t_per_km: materials.asphalt_t_per_km,
      steel_t_per_km: materials.steel_t_per_km,
      build_tco2e_per_km: { min: r2(a.min), base: r2(a.base), max: r2(a.max) },
      maintenance_tco2e_per_km: { min: r2(b.min), base: r2(b.base), max: r2(b.max) },
      eol_tco2e_per_km: { min: r2(eol.min), base: r2(eol.base), max: r2(eol.max) },
      lifecycle_tco2e_per_km: { min: r2(lifecycle.min), base: r2(lifecycle.base), max: r2(lifecycle.max) },
      co2_payback_applicable: paybackApplicable,
      co2_payback_years: paybackApplicable ? {
        min: r2(lifecycle.min / annualSavedCo2),
        base: r2(lifecycle.base / annualSavedCo2),
        max: r2(lifecycle.max / annualSavedCo2)
      } : null
    };
  }

  const computedSealing = {};
  for (const [sid, seal] of Object.entries(input.soil_sealing)) {
    const full = seal.full_sealed_m2_per_km;
    const partial = seal.partial_sealed_m2_per_km;
    const over = seal.overbuilt_unsealed_m2_per_km;
    computedSealing[sid] = {
      full_sealed_m2_per_km: { min: r0(full.min), base: r0(full.base), max: r0(full.max) },
      partial_sealed_m2_per_km: { min: r0(partial.min), base: r0(partial.base), max: r0(partial.max) },
      overbuilt_unsealed_m2_per_km: { min: r0(over.min), base: r0(over.base), max: r0(over.max) },
      total_corridor_m2_per_km: {
        min: r0(full.min + partial.min + over.min),
        base: r0(full.base + partial.base + over.base),
        max: r0(full.max + partial.max + over.max)
      }
    };
  }

  const out = Object.assign({}, input, {
    computed: {
      context: {
        corridor_length_km: corridorLengthKm,
        p1_co2_saved_t_per_year: pref.co2_saved_t_per_year,
        annual_saved_lkw_co2_t_per_km: r2(annualSavedCo2),
        source: 'data/cost_model.json#computed_results.p1_reference_default'
      },
      scenarios: computedScenarios,
      soil_sealing: computedSealing
    }
  });
  const text = JSON.stringify(canon(out), null, 2) + '\n';
  const file = path.join(ROOT, 'data/sustainability_lca.json');
  if (process.argv.includes('--check')) {
    const cur = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
    if (cur !== text) {
      console.error('FEHLER: data/sustainability_lca.json weicht von kanonischer Ausgabe ab');
      process.exit(1);
    }
    const sha = crypto.createHash('sha256').update(text).digest('hex');
    console.log(`OK: data/sustainability_lca.json deterministisch (${Object.keys(computedScenarios).length} Szenarien, ${Object.keys(computedSealing).length} Versiegelungsszenarien, sha256 ${sha.slice(0, 12)})`);
    return;
  }
  fs.writeFileSync(file, text, 'utf8');
  console.log(`OK: data/sustainability_lca.json geschrieben (${Object.keys(computedScenarios).length} LCA-Szenarien)`);
}

try { main(); } catch (err) { console.error('FEHLER:', err.message); process.exit(1); }
