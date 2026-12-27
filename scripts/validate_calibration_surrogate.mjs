#!/usr/bin/env node
// Deterministic validator (and initializer) for data/calibration_surrogate.json.
// Usage:
//   node scripts/validate_calibration_surrogate.mjs --check
//   node scripts/validate_calibration_surrogate.mjs --init   (writes the pending initial SSOT)
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SURROGATE = 'data/calibration_surrogate.json';
const SCHEMA = 'schemas/calibration_surrogate.v1.schema.json';
const CONFIG = 'calibration/pypsa/config.tsb_23zones.yaml';
const EXPECTED_REFERENCE_GAP = 115.4;
const EXPECTED_CORRIDOR = 'A3_A6_Sengenthal_Feucht_Nuernberg_Regensburg';

const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isIsoUtc = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/.test(v);
const isSha256 = (v) => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
const round1 = (v) => Math.round((v + Number.EPSILON) * 10) / 10;

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

export function sha256File(rel) {
  const p = path.join(ROOT, rel);
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

export function initialSurrogate() {
  return {
    schema_version: '1.0.0',
    status: 'pending_offline_run',
    provenance: {
      pypsa_eur_version: null,
      solver: null,
      weather_year: 2019,
      config_sha256: sha256File(CONFIG),
      run_timestamp_utc: null,
      artifact_sha256: null
    },
    power_8760h: {
      zones_count: 23,
      baseline_redispatch_mio_a: null,
      tsb_hvdc_redispatch_savings_mio_a: { min: null, base: null, max: null },
      curtailment_reduction_gwh_a: null,
      reverse_cba_reference_gap_mio_a: EXPECTED_REFERENCE_GAP,
      reverse_cba_gap_remaining_mio_a: null
    },
    traffic_baulos0_sumo: {
      status: 'not_started',
      corridor: EXPECTED_CORRIDOR,
      shift_curves: []
    }
  };
}

export function validateSurrogate(data, { configSha256 } = {}) {
  const errors = [];
  const err = (msg) => errors.push(msg);

  // Schema file itself must be valid JSON and declare schema 1.0.0.
  let schema;
  try {
    schema = readJson(SCHEMA);
    if (schema?.properties?.schema_version?.const !== '1.0.0') err('Schema-const für schema_version muss 1.0.0 sein');
    if (!Array.isArray(schema?.properties?.status?.enum)) err('Schema: status.enum fehlt');
    if (schema?.properties?.provenance?.properties?.weather_year?.const !== 2019) err('Schema: weather_year.const muss 2019 sein');
    if (schema?.properties?.power_8760h?.properties?.zones_count?.const !== 23) err('Schema: zones_count.const muss 23 sein');
  } catch (e) {
    err(`Schema ${SCHEMA} unlesbar: ${e.message}`);
  }

  const configSha = configSha256 || sha256File(CONFIG);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    err('Surrogat muss ein JSON-Objekt sein');
    return errors;
  }
  const allowedTop = ['schema_version', 'status', 'provenance', 'power_8760h', 'traffic_baulos0_sumo'];
  if (JSON.stringify(Object.keys(data).sort()) !== JSON.stringify(allowedTop.slice().sort())) {
    err(`Top-Level-Keys ungueltig: ${Object.keys(data).sort().join(', ')}`);
  }
  if (data.schema_version !== '1.0.0') err('schema_version muss 1.0.0 sein');
  if (!['pending_offline_run', 'calibrated'].includes(data.status)) err(`status ungueltig: ${String(data.status)}`);

  const prov = data.provenance || {};
  const allowedProv = ['pypsa_eur_version', 'solver', 'weather_year', 'config_sha256', 'run_timestamp_utc', 'artifact_sha256'];
  if (JSON.stringify(Object.keys(prov).sort()) !== JSON.stringify(allowedProv.slice().sort())) {
    err('provenance-Keys ungueltig');
  }
  if (prov.weather_year !== 2019) err('provenance.weather_year muss 2019 sein');
  if (prov.config_sha256 !== configSha) {
    err(`provenance.config_sha256 passt nicht zu ${CONFIG} (erwartet ${configSha})`);
  }
  if (!isSha256(prov.config_sha256)) err('provenance.config_sha256 muss SHA-256 (64 lowercase hex) sein');

  const p = data.power_8760h || {};
  const allowedPower = [
    'zones_count', 'baseline_redispatch_mio_a', 'tsb_hvdc_redispatch_savings_mio_a',
    'curtailment_reduction_gwh_a', 'reverse_cba_reference_gap_mio_a', 'reverse_cba_gap_remaining_mio_a'
  ];
  if (JSON.stringify(Object.keys(p).sort()) !== JSON.stringify(allowedPower.slice().sort())) {
    err('power_8760h-Keys ungueltig');
  }
  if (p.zones_count !== 23) err('power_8760h.zones_count muss 23 sein');
  if (p.reverse_cba_reference_gap_mio_a !== EXPECTED_REFERENCE_GAP) {
    err(`power_8760h.reverse_cba_reference_gap_mio_a muss ${EXPECTED_REFERENCE_GAP} sein`);
  }
  const savings = p.tsb_hvdc_redispatch_savings_mio_a || {};
  if (JSON.stringify(Object.keys(savings).sort()) !== JSON.stringify(['min', 'base', 'max'].sort())) {
    err('power_8760h.tsb_hvdc_redispatch_savings_mio_a braucht min/base/max');
  }

  const traffic = data.traffic_baulos0_sumo || {};
  if (JSON.stringify(Object.keys(traffic).sort()) !== JSON.stringify(['corridor', 'shift_curves', 'status'])) {
    err('traffic_baulos0_sumo-Keys ungueltig');
  }
  if (traffic.corridor !== EXPECTED_CORRIDOR) err(`traffic_baulos0_sumo.corridor muss ${EXPECTED_CORRIDOR} sein`);
  if (!['not_started', 'calibrated'].includes(traffic.status)) err('traffic_baulos0_sumo.status ungueltig');
  if (!Array.isArray(traffic.shift_curves)) {
    err('traffic_baulos0_sumo.shift_curves muss ein Array sein');
  } else if (traffic.status === 'not_started') {
    if (traffic.shift_curves.length !== 0) err('traffic_baulos0_sumo.shift_curves muss bei not_started leer sein');
  } else if (traffic.status === 'calibrated') {
    if (traffic.shift_curves.length === 0) err('traffic_baulos0_sumo.shift_curves darf bei calibrated nicht leer sein');
    traffic.shift_curves.forEach((curve, i) => {
      const keys = ['avg_speed_gain_kmh', 'delay_hours_saved_a', 'spill_trucks_day', 'tsb_shift_pct'];
      if (JSON.stringify(Object.keys(curve || {}).sort()) !== JSON.stringify(keys)) {
        err(`traffic_baulos0_sumo.shift_curves[${i}] Keys ungueltig`);
        return;
      }
      for (const k of keys) if (!isFiniteNumber(curve[k])) err(`traffic_baulos0_sumo.shift_curves[${i}].${k} ungueltig`);
    });
  }

  if (data.status === 'pending_offline_run') {
    if (prov.pypsa_eur_version !== null) err('pending: provenance.pypsa_eur_version muss null sein');
    if (prov.solver !== null) err('pending: provenance.solver muss null sein');
    if (prov.run_timestamp_utc !== null) err('pending: provenance.run_timestamp_utc muss null sein');
    if (prov.artifact_sha256 !== null) err('pending: provenance.artifact_sha256 muss null sein');
    if (p.baseline_redispatch_mio_a !== null) err('pending: baseline_redispatch_mio_a muss null sein');
    if (savings.base !== null) err('pending: tsb_hvdc_redispatch_savings_mio_a.base muss null sein');
    if (savings.min !== null || savings.max !== null) err('pending: savings min/max muessen null sein');
    if (p.curtailment_reduction_gwh_a !== null) err('pending: curtailment_reduction_gwh_a muss null sein');
    if (p.reverse_cba_gap_remaining_mio_a !== null) err('pending: reverse_cba_gap_remaining_mio_a muss null sein');
    if (traffic.status !== 'not_started') err('pending: traffic_baulos0_sumo.status muss not_started sein');
  } else if (data.status === 'calibrated') {
    if (typeof prov.pypsa_eur_version !== 'string' || !prov.pypsa_eur_version.trim()) {
      err('calibrated: provenance.pypsa_eur_version fehlt');
    }
    if (typeof prov.solver !== 'string' || !prov.solver.trim()) err('calibrated: provenance.solver fehlt');
    if (!isIsoUtc(prov.run_timestamp_utc)) err('calibrated: provenance.run_timestamp_utc muss ISO-8601 sein');
    if (!isSha256(prov.artifact_sha256)) err('calibrated: provenance.artifact_sha256 muss SHA-256 sein');
    for (const [key, value] of Object.entries({
      baseline_redispatch_mio_a: p.baseline_redispatch_mio_a,
      'savings.min': savings.min,
      'savings.base': savings.base,
      'savings.max': savings.max,
      curtailment_reduction_gwh_a: p.curtailment_reduction_gwh_a,
      reverse_cba_gap_remaining_mio_a: p.reverse_cba_gap_remaining_mio_a
    })) {
      if (!isFiniteNumber(value)) err(`calibrated: power_8760h.${key} muss numerisch sein`);
    }
    if ([savings.min, savings.base, savings.max].every(isFiniteNumber) && !(savings.min <= savings.base && savings.base <= savings.max)) {
      err('calibrated: savings muss min <= base <= max erfuellen');
    }
    if (isFiniteNumber(savings.base) && isFiniteNumber(p.reverse_cba_gap_remaining_mio_a)) {
      const expected = round1(p.reverse_cba_reference_gap_mio_a - savings.base);
      if (Math.abs(p.reverse_cba_gap_remaining_mio_a - expected) > 1e-9) {
        err(`calibrated: reverse_cba_gap_remaining_mio_a=${p.reverse_cba_gap_remaining_mio_a} != round(${p.reverse_cba_reference_gap_mio_a} - ${savings.base}, 1)=${expected}`);
      }
    }
  }
  return errors;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const init = args.has('--init');
  const check = args.has('--check');
  if (!init && !check) {
    console.error('Verwendung: node scripts/validate_calibration_surrogate.mjs --check | --init');
    process.exit(2);
  }
  const filePath = path.join(ROOT, SURROGATE);
  if (init) {
    const initial = initialSurrogate();
    const errors = validateSurrogate(initial);
    if (errors.length) {
      console.error('FEHLER: initiales Surrogat ungueltig:');
      for (const e of errors) console.error(' -', e);
      process.exit(1);
    }
    fs.writeFileSync(filePath, JSON.stringify(initial, null, 2) + '\n', 'utf8');
    console.log(`OK: ${SURROGATE} initialisiert (status=pending_offline_run, config sha256 ${initial.provenance.config_sha256.slice(0, 12)})`);
    return;
  }
  if (!fs.existsSync(filePath)) {
    console.error(`FEHLER: ${SURROGATE} fehlt (zuerst --init oder echten Offline-Export ausfuehren)`);
    process.exit(1);
  }
  let data;
  try {
    data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch (e) {
    console.error(`FEHLER: ${SURROGATE} ungueltiges JSON: ${e.message}`);
    process.exit(1);
  }
  const errors = validateSurrogate(data);
  if (errors.length) {
    console.error('FEHLER: calibration_surrogate ungueltig:');
    for (const e of errors) console.error(' -', e);
    process.exit(1);
  }
  const detail = data.status === 'calibrated'
    ? `savings=${data.power_8760h.tsb_hvdc_redispatch_savings_mio_a.base} Mio. €/a, remaining_gap=${data.power_8760h.reverse_cba_gap_remaining_mio_a} Mio. €/a`
    : 'keine Kalibrierungswerte (Zero-Hallucination-Initialzustand)';
  console.log(`OK: ${SURROGATE} (status=${data.status}, config sha256 ${data.provenance.config_sha256.slice(0, 12)}, ${detail})`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
