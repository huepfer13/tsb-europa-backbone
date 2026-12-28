#!/usr/bin/env node
// Deterministic validator (and initializer) for data/calibration_surrogate.json.
// Validates both offline calibration blocks:
//   - power_8760h (PyPSA-Eur Stufe A, top-level status/provenance)
//   - traffic_baulos0_sumo (SUMO Stufe B, nested status/provenance)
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
const SUMO_CONFIG = 'calibration/sumo/config.baulos0_corridor.yaml';
const EXPECTED_REFERENCE_GAP = 115.4;
const EXPECTED_CORRIDOR = 'A3_A6_A73_Sengenthal_Feucht_Nuernberg_Regensburg';
const TRAFFIC_INTERPRETATION = {
  scope: 'road_relief_sensitivity_not_tsb_track_capacity',
  capacity_cap_lkw_eq_per_day: 5760,
  capacity_cap_note: 'Die 55-%- und 75-%-Szenarien (9.724 bzw. 13.259 LKW/Tag) liegen oberhalb der kapazitätsgedeckelten TSB-Grenze von 5.760 LKW-Äq./Tag je Doppelspur; die Shift-Kurven beschreiben Straßen-Entlastungssensitivitäten, nicht die von einer einzelnen TSB-Doppelspur beförderte Menge.',
  time_savings_note: 'Die Verzögerungsersparnis ist real und messbar, aber ökonomisch klein (bei üblichen Zeitwerten deutlich unter 1 Mio. €/a) und schließt die Reverse-CBA-Lücke nicht; der Nutzenhebel liegt bei CO₂, Brückenentlastung, Netzkopplung und Versorgungssicherheit.'
};
const EXPECTED_STAGES = [25, 55, 75];
const POWER_GRID_METRIC_KEYS = [
  'redispatch_relief_gwh_a', 'redispatch_relief_mio_a', 'system_cost_delta_mio_a',
  'curtailment_reduction_gwh_a', 'pv_self_consumption_8760h_pct', 'pv_load_coverage_8760h_pct',
  'max_loading_ac_n0_pct', 'max_loading_ac_n1_pct', 'max_loading_converter_n0_pct',
  'max_loading_converter_n1_pct', 'n1_overloaded_hours_count', 'n1_worst_contingency_id'
];
const POWER_GRID_PENDING_METRICS = Object.fromEntries(POWER_GRID_METRIC_KEYS.map((k) => [k, null]));
const POWER_GRID_PENDING_PROVENANCE = {
  pypsa_version: null,
  solver: 'highs',
  solver_method: 'dual_simplex',
  weather_year: 2019,
  snapshots: 8760,
  seed: 20261227,
  input_manifest_sha256: null,
  artifact_sha256: null,
  generated_at_utc: null
};
const EXPECTED_STATIONS = [
  { bast_id: '9753', highway: 'A6', location: 'AK Nuernberg-Ost', dtv_kfz_24h: 43676, dtv_sv_24h: 9723 },
  { bast_id: '9047', highway: 'A6', location: 'Raum Nuernberg-Ost/Feucht', dtv_kfz_24h: null, dtv_sv_24h: null },
  { bast_id: '9005', highway: 'A73', location: 'AD Nuernberg/Feucht', dtv_kfz_24h: null, dtv_sv_24h: null }
];

const isFiniteNumber = (v) => typeof v === 'number' && Number.isFinite(v);
const isIsoUtc = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$/.test(v);
const isSha256 = (v) => typeof v === 'string' && /^[0-9a-f]{64}$/.test(v);
const round1 = (v) => Math.round((v + Number.EPSILON) * 10) / 10;
const sortedKeys = (obj) => Object.keys(obj || {}).sort();

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

export function sha256File(rel) {
  const p = path.isAbsolute(rel) ? rel : path.join(ROOT, rel);
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

export function artifactDigest(files) {
  const parts = files.map((rel) => sha256File(rel));
  return crypto.createHash('sha256').update(`${parts.join('\n')}\n`, 'ascii').digest('hex');
}

const POWER_ARTIFACT_FILES = [
  'calibration/pypsa/config.tsb_23zones.yaml',
  'calibration/pypsa/input_manifest.json',
  'calibration/pypsa/outputs/baseline_nep.nc',
  'calibration/pypsa/outputs/joint_tsb_stage5.nc'
];
const SUMO_RESULT_FILES = ['baseline_0pct', 'shift_25pct', 'shift_55pct', 'shift_75pct']
  .flatMap((sid) => ['summary.xml', 'tripinfo.xml', 'detectors.xml'].map((name) => `calibration/sumo/results/${sid}/${name}`));
const SUMO_ARTIFACT_FILES = [
  'calibration/sumo/config.baulos0_corridor.yaml',
  'calibration/sumo/osm/baulos0_corridor.osm.pbf',
  ...SUMO_RESULT_FILES
];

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
      status: 'pending_offline_run',
      corridor: EXPECTED_CORRIDOR,
      provenance: {
        sumo_version: null,
        osm_extract_sha256: null,
        config_sha256: sha256File(SUMO_CONFIG),
        run_timestamp_utc: null,
        artifact_sha256: null
      },
      counting_stations: EXPECTED_STATIONS.map((s) => ({ ...s })),
      shift_curves: [],
      interpretation: { ...TRAFFIC_INTERPRETATION }
    },
    power_grid_pypsa: {
      status: 'pending_offline_run',
      model_class: 'pypsa_23zone_overlay',
      scope: '23_zone_8760h_dc_lopf_not_full_pypsa_eur',
      provenance: { ...POWER_GRID_PENDING_PROVENANCE },
      metrics: { ...POWER_GRID_PENDING_METRICS }
    }
  };
}

export function validateSurrogate(data, { configSha256, sumoConfigSha256, verifyArtifacts = false } = {}) {
  const errors = [];
  const err = (msg) => errors.push(msg);

  let schema;
  try {
    schema = readJson(SCHEMA);
    if (schema?.properties?.schema_version?.const !== '1.0.0') err('Schema-const für schema_version muss 1.0.0 sein');
    if (!Array.isArray(schema?.properties?.status?.enum)) err('Schema: status.enum fehlt');
    if (schema?.properties?.provenance?.properties?.weather_year?.const !== 2019) err('Schema: weather_year.const muss 2019 sein');
    if (schema?.properties?.power_8760h?.properties?.zones_count?.const !== 23) err('Schema: zones_count.const muss 23 sein');
    if (schema?.properties?.traffic_baulos0_sumo?.properties?.corridor?.const !== EXPECTED_CORRIDOR) {
      err('Schema: traffic_baulos0_sumo.corridor.const falsch');
    }
  } catch (e) {
    err(`Schema ${SCHEMA} unlesbar: ${e.message}`);
  }

  const configSha = configSha256 || sha256File(CONFIG);
  const sumoConfigSha = sumoConfigSha256 || sha256File(SUMO_CONFIG);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    err('Surrogat muss ein JSON-Objekt sein');
    return errors;
  }
  const allowedTop = ['schema_version', 'status', 'provenance', 'power_8760h', 'traffic_baulos0_sumo', 'power_grid_pypsa'];
  if (JSON.stringify(sortedKeys(data)) !== JSON.stringify(allowedTop.slice().sort())) {
    err(`Top-Level-Keys ungueltig: ${sortedKeys(data).join(', ')}`);
  }
  if (data.schema_version !== '1.0.0') err('schema_version muss 1.0.0 sein');
  if (!['pending_offline_run', 'calibrated'].includes(data.status)) err(`status ungueltig: ${String(data.status)}`);

  // ---- Power block (PyPSA-Eur Stufe A) ----
  const prov = data.provenance || {};
  const allowedProv = ['pypsa_eur_version', 'solver', 'weather_year', 'config_sha256', 'run_timestamp_utc', 'artifact_sha256'];
  if (JSON.stringify(sortedKeys(prov)) !== JSON.stringify(allowedProv.slice().sort())) {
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
  if (JSON.stringify(sortedKeys(p)) !== JSON.stringify(allowedPower.slice().sort())) {
    err('power_8760h-Keys ungueltig');
  }
  if (p.zones_count !== 23) err('power_8760h.zones_count muss 23 sein');
  if (p.reverse_cba_reference_gap_mio_a !== EXPECTED_REFERENCE_GAP) {
    err(`power_8760h.reverse_cba_reference_gap_mio_a muss ${EXPECTED_REFERENCE_GAP} sein`);
  }
  const savings = p.tsb_hvdc_redispatch_savings_mio_a || {};
  if (JSON.stringify(sortedKeys(savings)) !== JSON.stringify(['min', 'base', 'max'].sort())) {
    err('power_8760h.tsb_hvdc_redispatch_savings_mio_a braucht min/base/max');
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

  // ---- Traffic block (SUMO Stufe B, Baulos 0a/0b) ----
  const traffic = data.traffic_baulos0_sumo || {};
  if (JSON.stringify(sortedKeys(traffic)) !== JSON.stringify(['corridor', 'counting_stations', 'interpretation', 'provenance', 'shift_curves', 'status'])) {
    err('traffic_baulos0_sumo-Keys ungueltig');
  }
  const interpretation = traffic.interpretation || {};
  const interpKeys = ['capacity_cap_lkw_eq_per_day', 'capacity_cap_note', 'scope', 'time_savings_note'];
  if (JSON.stringify(sortedKeys(interpretation)) !== JSON.stringify(interpKeys)) {
    err('traffic_baulos0_sumo.interpretation-Keys ungueltig');
  }
  if (interpretation.scope !== TRAFFIC_INTERPRETATION.scope) err('traffic interpretation.scope ungueltig');
  if (interpretation.capacity_cap_lkw_eq_per_day !== TRAFFIC_INTERPRETATION.capacity_cap_lkw_eq_per_day) {
    err('traffic interpretation.capacity_cap_lkw_eq_per_day muss 5760 sein');
  }
  for (const key of ['capacity_cap_note', 'time_savings_note']) {
    if (typeof interpretation[key] !== 'string' || !interpretation[key].trim()) {
      err(`traffic interpretation.${key} muss nichtleer sein`);
    }
  }
  if (!['pending_offline_run', 'calibrated'].includes(traffic.status)) {
    err('traffic_baulos0_sumo.status ungueltig');
  }
  if (traffic.corridor !== EXPECTED_CORRIDOR) {
    err(`traffic_baulos0_sumo.corridor muss ${EXPECTED_CORRIDOR} sein`);
  }
  const tprov = traffic.provenance || {};
  const allowedTProv = ['sumo_version', 'osm_extract_sha256', 'config_sha256', 'run_timestamp_utc', 'artifact_sha256'];
  if (JSON.stringify(sortedKeys(tprov)) !== JSON.stringify(allowedTProv.slice().sort())) {
    err('traffic_baulos0_sumo.provenance-Keys ungueltig');
  }
  if (tprov.config_sha256 !== sumoConfigSha) {
    err(`traffic_baulos0_sumo.provenance.config_sha256 passt nicht zu ${SUMO_CONFIG} (erwartet ${sumoConfigSha})`);
  }
  if (!isSha256(tprov.config_sha256)) err('traffic_baulos0_sumo.provenance.config_sha256 muss SHA-256 sein');

  const stations = traffic.counting_stations;
  if (!Array.isArray(stations) || stations.length !== 3) {
    err('traffic_baulos0_sumo.counting_stations muss 3 BASt-Anker enthalten');
  } else {
    stations.forEach((station, idx) => {
      const exp = EXPECTED_STATIONS[idx];
      const keys = ['bast_id', 'highway', 'location', 'dtv_kfz_24h', 'dtv_sv_24h'];
      if (JSON.stringify(sortedKeys(station)) !== JSON.stringify(keys.slice().sort())) {
        err(`traffic_baulos0_sumo.counting_stations[${idx}] Keys ungueltig`);
        return;
      }
      for (const key of ['bast_id', 'highway', 'location']) {
        if (station[key] !== exp[key]) {
          err(`traffic_baulos0_sumo.counting_stations[${idx}].${key} muss ${exp[key]} sein`);
        }
      }
      for (const key of ['dtv_kfz_24h', 'dtv_sv_24h']) {
        const expVal = exp[key];
        const val = station[key];
        if (expVal === null ? val !== null : !isFiniteNumber(val) || val !== expVal) {
          err(`traffic_baulos0_sumo.counting_stations[${idx}].${key} muss ${JSON.stringify(expVal)} sein`);
        }
      }
    });
  }

  const curves = traffic.shift_curves;
  if (!Array.isArray(curves)) {
    err('traffic_baulos0_sumo.shift_curves muss ein Array sein');
  }
  if (traffic.status === 'pending_offline_run') {
    if (tprov.sumo_version !== null) err('traffic pending: provenance.sumo_version muss null sein');
    if (tprov.osm_extract_sha256 !== null) err('traffic pending: provenance.osm_extract_sha256 muss null sein');
    if (tprov.run_timestamp_utc !== null) err('traffic pending: provenance.run_timestamp_utc muss null sein');
    if (tprov.artifact_sha256 !== null) err('traffic pending: provenance.artifact_sha256 muss null sein');
    if (Array.isArray(curves) && curves.length !== 0) {
      err('traffic pending: shift_curves muss leer sein');
    }
  } else if (traffic.status === 'calibrated') {
    if (typeof tprov.sumo_version !== 'string' || !tprov.sumo_version.trim()) {
      err('traffic calibrated: provenance.sumo_version fehlt');
    }
    if (!isSha256(tprov.osm_extract_sha256)) err('traffic calibrated: provenance.osm_extract_sha256 muss SHA-256 sein');
    if (!isSha256(tprov.artifact_sha256)) err('traffic calibrated: provenance.artifact_sha256 muss SHA-256 sein');
    if (!isIsoUtc(tprov.run_timestamp_utc)) err('traffic calibrated: provenance.run_timestamp_utc muss ISO-8601 sein');
    if (!Array.isArray(curves) || curves.length !== 3) {
      err('traffic calibrated: shift_curves muss exakt 3 Stufen enthalten');
    } else {
      const expectedKeys = ['avg_speed_gain_kmh', 'delay_hours_saved_a', 'delay_saved_share_of_baseline_pct', 'insertion_queue_max_trucks', 'trucks_shifted_day', 'tsb_shift_pct'];
      const pcts = curves.map((c) => c && c.tsb_shift_pct);
      if (JSON.stringify(pcts) !== JSON.stringify(EXPECTED_STAGES)) {
        err(`traffic calibrated: tsb_shift_pct muss ${EXPECTED_STAGES.join(', ')} sein`);
      }
      let prev = null;
      curves.forEach((curve, idx) => {
        if (!curve || typeof curve !== 'object' || Array.isArray(curve) || JSON.stringify(sortedKeys(curve)) !== JSON.stringify(expectedKeys)) {
          err(`traffic calibrated: shift_curves[${idx}] Keys ungueltig`);
          return;
        }
        for (const key of ['trucks_shifted_day', 'avg_speed_gain_kmh', 'delay_hours_saved_a', 'delay_saved_share_of_baseline_pct', 'insertion_queue_max_trucks']) {
          if (!isFiniteNumber(curve[key])) err(`traffic calibrated: shift_curves[${idx}].${key} ungueltig`);
        }
        if (isFiniteNumber(curve.trucks_shifted_day) && isFiniteNumber(curve.insertion_queue_max_trucks)) {
          if (curve.trucks_shifted_day < 0) err(`traffic calibrated: shift_curves[${idx}].trucks_shifted_day darf nicht negativ sein`);
          if (curve.insertion_queue_max_trucks < 0) err(`traffic calibrated: shift_curves[${idx}].insertion_queue_max_trucks darf nicht negativ sein`);
          if (prev !== null && curve.trucks_shifted_day <= prev) {
            err('traffic calibrated: trucks_shifted_day muss streng monoton steigend sein');
          }
          prev = curve.trucks_shifted_day;
        }
        if (isFiniteNumber(curve.delay_saved_share_of_baseline_pct) && (curve.delay_saved_share_of_baseline_pct < 0 || curve.delay_saved_share_of_baseline_pct > 100)) {
          err(`traffic calibrated: shift_curves[${idx}].delay_saved_share_of_baseline_pct ausserhalb 0..100`);
        }
      });
    }
  }
  // ---- Power block NEU: 23-Zonen-PyPSA-Overlay (Stufe A, 8760 h) ----
  const pg = data.power_grid_pypsa || {};
  const pgKeys = ['metrics', 'model_class', 'provenance', 'scope', 'status'];
  if (JSON.stringify(sortedKeys(pg)) !== JSON.stringify(pgKeys)) {
    err('power_grid_pypsa-Keys ungueltig');
  }
  if (!['pending_offline_run', 'calibrated'].includes(pg.status)) {
    err(`power_grid_pypsa.status ungueltig: ${String(pg.status)}`);
  }
  if (pg.model_class !== 'pypsa_23zone_overlay') err('power_grid_pypsa.model_class muss pypsa_23zone_overlay sein');
  if (pg.scope !== '23_zone_8760h_dc_lopf_not_full_pypsa_eur') {
    err('power_grid_pypsa.scope ungueltig');
  }
  const pgProv = pg.provenance || {};
  const pgProvKeys = ['artifact_sha256', 'generated_at_utc', 'input_manifest_sha256', 'pypsa_version', 'seed', 'snapshots', 'solver', 'solver_method', 'weather_year'];
  if (JSON.stringify(sortedKeys(pgProv)) !== JSON.stringify(pgProvKeys)) {
    err('power_grid_pypsa.provenance-Keys ungueltig');
  }
  if (typeof pgProv.solver !== 'string' || !pgProv.solver.trim()) err('power_grid_pypsa.provenance.solver fehlt');
  if (pgProv.solver_method !== 'dual_simplex') err('power_grid_pypsa.provenance.solver_method muss dual_simplex sein');
  if (pgProv.weather_year !== 2019) err('power_grid_pypsa.provenance.weather_year muss 2019 sein');
  if (pgProv.snapshots !== 8760) err('power_grid_pypsa.provenance.snapshots muss 8760 sein');
  if (pgProv.seed !== 20261227) err('power_grid_pypsa.provenance.seed muss 20261227 sein');
  const pgMetrics = pg.metrics || {};
  if (JSON.stringify(sortedKeys(pgMetrics)) !== JSON.stringify(POWER_GRID_METRIC_KEYS.slice().sort())) {
    err('power_grid_pypsa.metrics-Keys ungueltig');
  }
  if (pg.status === 'pending_offline_run') {
    if (pgProv.pypsa_version !== null) err('power_grid_pypsa pending: pypsa_version muss null sein');
    if (pgProv.input_manifest_sha256 !== null) err('power_grid_pypsa pending: input_manifest_sha256 muss null sein');
    if (pgProv.artifact_sha256 !== null) err('power_grid_pypsa pending: artifact_sha256 muss null sein');
    if (pgProv.generated_at_utc !== null) err('power_grid_pypsa pending: generated_at_utc muss null sein');
    for (const key of POWER_GRID_METRIC_KEYS) {
      if (pgMetrics[key] !== null) err(`power_grid_pypsa pending: metrics.${key} muss null sein`);
    }
  } else if (pg.status === 'calibrated') {
    if (typeof pgProv.pypsa_version !== 'string' || !pgProv.pypsa_version.trim()) {
      err('power_grid_pypsa calibrated: pypsa_version fehlt');
    }
    if (!isSha256(pgProv.input_manifest_sha256)) err('power_grid_pypsa calibrated: input_manifest_sha256 muss SHA-256 sein');
    if (!isSha256(pgProv.artifact_sha256)) err('power_grid_pypsa calibrated: artifact_sha256 muss SHA-256 sein');
    if (!isIsoUtc(pgProv.generated_at_utc)) err('power_grid_pypsa calibrated: generated_at_utc muss ISO-8601 sein');
    for (const key of POWER_GRID_METRIC_KEYS) {
      if (key === 'n1_worst_contingency_id') {
        if (!(pgMetrics[key] === null || (typeof pgMetrics[key] === 'string' && pgMetrics[key].trim()))) {
          err('power_grid_pypsa calibrated: n1_worst_contingency_id muss String oder null sein');
        }
      } else if (!isFiniteNumber(pgMetrics[key])) {
        err(`power_grid_pypsa calibrated: metrics.${key} muss numerisch sein`);
      }
    }
    for (const key of ['pv_self_consumption_8760h_pct', 'pv_load_coverage_8760h_pct']) {
      if (isFiniteNumber(pgMetrics[key]) && (pgMetrics[key] < 0 || pgMetrics[key] > 100)) {
        err(`power_grid_pypsa calibrated: metrics.${key} ausserhalb 0..100`);
      }
    }
    for (const key of ['max_loading_ac_n0_pct', 'max_loading_ac_n1_pct', 'max_loading_converter_n0_pct', 'max_loading_converter_n1_pct', 'n1_overloaded_hours_count']) {
      if (isFiniteNumber(pgMetrics[key]) && pgMetrics[key] < 0) {
        err(`power_grid_pypsa calibrated: metrics.${key} darf nicht negativ sein`);
      }
    }
    if (isFiniteNumber(pgMetrics.redispatch_relief_gwh_a) && isFiniteNumber(pgMetrics.redispatch_relief_mio_a)) {
      const expectedMio = Math.round((pgMetrics.redispatch_relief_gwh_a * 0.12 + Number.EPSILON) * 1000) / 1000;
      if (Math.abs(pgMetrics.redispatch_relief_mio_a - expectedMio) > 1e-6) {
        err(`power_grid_pypsa calibrated: redispatch_relief_mio_a=${pgMetrics.redispatch_relief_mio_a} != round(redispatch_relief_gwh_a*0.12, 3)=${expectedMio}`);
      }
    }
  }

  // ---- Optional artifact verification (local/pinned offline runs) ----
  if (verifyArtifacts) {
    const verifyBlock = (label, status, stored, files) => {
      if (status !== 'calibrated') return;
      const missing = files.filter((rel) => !fs.existsSync(path.join(ROOT, rel)));
      if (missing.length) {
        err(`${label}: calibrated, aber Artefakte fehlen (${missing.join(', ')})`);
        return;
      }
      const actual = artifactDigest(files);
      if (stored !== actual) {
        err(`${label}: artifact_sha256=${String(stored)} passt nicht zu den Artefakten (erwartet ${actual})`);
      }
    };
    verifyBlock('power_grid_pypsa', data.power_grid_pypsa?.status, data.power_grid_pypsa?.provenance?.artifact_sha256, POWER_ARTIFACT_FILES);
    verifyBlock('traffic_baulos0_sumo', data.traffic_baulos0_sumo?.status, data.traffic_baulos0_sumo?.provenance?.artifact_sha256, SUMO_ARTIFACT_FILES);
  }
  return errors;
}

function main() {
  const args = new Set(process.argv.slice(2));
  const init = args.has('--init');
  const check = args.has('--check');
  const verifyArtifacts = args.has('--verify-artifacts');
  if (!init && !check) {
    console.error('Verwendung: node scripts/validate_calibration_surrogate.mjs --check [--verify-artifacts] | --init');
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
    console.log(
      `OK: ${SURROGATE} initialisiert (power=pending_offline_run, traffic=pending_offline_run, ` +
      `config sha256 ${initial.provenance.config_sha256.slice(0, 12)}, sumo config sha256 ${initial.traffic_baulos0_sumo.provenance.config_sha256.slice(0, 12)})`
    );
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
  const errors = validateSurrogate(data, { verifyArtifacts });
  if (errors.length) {
    console.error('FEHLER: calibration_surrogate ungueltig:');
    for (const e of errors) console.error(' -', e);
    process.exit(1);
  }
  const powerDetail = data.status === 'calibrated'
    ? `savings=${data.power_8760h.tsb_hvdc_redispatch_savings_mio_a.base} Mio. €/a, remaining_gap=${data.power_8760h.reverse_cba_gap_remaining_mio_a} Mio. €/a`
    : 'keine Kalibrierungswerte (Zero-Hallucination-Initialzustand)';
  const traffic = data.traffic_baulos0_sumo;
  const trafficDetail = traffic.status === 'calibrated'
    ? `curves=${traffic.shift_curves.map((c) => `${c.tsb_shift_pct}%:${c.trucks_shifted_day}`).join(',')}`
    : 'keine SUMO-Kurven (Zero-Hallucination-Initialzustand)';
  const pg = data.power_grid_pypsa || {};
  const pgDetail = pg.status === 'calibrated'
    ? `redispatch_relief=${pg.metrics.redispatch_relief_mio_a} Mio. €/a, curtailment_reduction=${pg.metrics.curtailment_reduction_gwh_a} GWh/a`
    : 'keine 23-Zonen-Kalibrierungswerte (Zero-Hallucination-Initialzustand)';
  console.log(
    `OK: ${SURROGATE} (power=${data.status}, ${powerDetail}; traffic=${traffic.status}, ${trafficDetail}; ` +
    `power_grid_pypsa=${pg.status}, ${pgDetail}; sumo config sha256 ${traffic.provenance.config_sha256.slice(0, 12)}` +
    `${verifyArtifacts ? '; Artefakt-Hashes verifiziert' : ''})`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
