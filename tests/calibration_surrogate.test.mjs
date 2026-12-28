// tests/calibration_surrogate.test.mjs
// Unit tests for the optional PyPSA-Eur / SUMO surrogate hooks in the
// quarterly network campaign engine (js/game_campaign.mjs v2.1.0).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createInitialCampaignState, startCampaignProject, stepQuarter,
  evaluateNetworkCampaign
} from '../js/game_campaign.mjs';
import { validateSurrogate, sha256File } from '../scripts/validate_calibration_surrogate.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const campaignData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game_campaign.json'), 'utf8'));
// Synthetic pending fixture (independent of the live SSOT, which may be calibrated
// after a real offline SUMO/PyPSA run has been exported and validated separately).
const pendingSurrogate = {
  schema_version: '1.0.0',
  status: 'pending_offline_run',
  provenance: {
    pypsa_eur_version: null,
    solver: null,
    weather_year: 2019,
    config_sha256: '0'.repeat(64),
    run_timestamp_utc: null,
    artifact_sha256: null
  },
  power_8760h: {
    zones_count: 23,
    baseline_redispatch_mio_a: null,
    tsb_hvdc_redispatch_savings_mio_a: { min: null, base: null, max: null },
    curtailment_reduction_gwh_a: null,
    reverse_cba_reference_gap_mio_a: 115.4,
    reverse_cba_gap_remaining_mio_a: null
  },
  traffic_baulos0_sumo: {
    status: 'pending_offline_run',
    corridor: 'A3_A6_A73_Sengenthal_Feucht_Nuernberg_Regensburg',
    provenance: {
      sumo_version: null,
      osm_extract_sha256: null,
      config_sha256: '0'.repeat(64),
      run_timestamp_utc: null,
      artifact_sha256: null
    },
    counting_stations: [
      { bast_id: '9753', highway: 'A6', location: 'AK Nuernberg-Ost', dtv_kfz_24h: 43676, dtv_sv_24h: 9723 },
      { bast_id: '9047', highway: 'A6', location: 'Raum Nuernberg-Ost/Feucht', dtv_kfz_24h: null, dtv_sv_24h: null },
      { bast_id: '9005', highway: 'A73', location: 'AD Nuernberg/Feucht', dtv_kfz_24h: null, dtv_sv_24h: null }
    ],
    shift_curves: [],
    interpretation: {
      scope: 'road_relief_sensitivity_not_tsb_track_capacity',
      capacity_cap_lkw_eq_per_day: 5760,
      capacity_cap_note: 'Die 55-%- und 75-%-Szenarien (9.724 bzw. 13.259 LKW/Tag) liegen oberhalb der kapazitätsgedeckelten TSB-Grenze von 5.760 LKW-Äq./Tag je Doppelspur; die Shift-Kurven beschreiben Straßen-Entlastungssensitivitäten, nicht die von einer einzelnen TSB-Doppelspur beförderte Menge.',
      time_savings_note: 'Die Verzögerungsersparnis ist real und messbar, aber ökonomisch klein (bei üblichen Zeitwerten deutlich unter 1 Mio. €/a) und schließt die Reverse-CBA-Lücke nicht; der Nutzenhebel liegt bei CO₂, Brückenentlastung, Netzkopplung und Versorgungssicherheit.'
    }
  },
  power_grid_pypsa: {
    status: 'pending_offline_run',
    model_class: 'pypsa_23zone_overlay',
    scope: '23_zone_8760h_dc_lopf_not_full_pypsa_eur',
    provenance: {
      pypsa_version: null, solver: 'highs', solver_method: 'dual_simplex', weather_year: 2019, snapshots: 8760, seed: 20261227,
      input_manifest_sha256: null, artifact_sha256: null, generated_at_utc: null
    },
    metrics: {
      redispatch_relief_gwh_a: null, redispatch_relief_mio_a: null, system_cost_delta_mio_a: null,
      curtailment_reduction_gwh_a: null, pv_self_consumption_8760h_pct: null, pv_load_coverage_8760h_pct: null,
      max_loading_ac_n0_pct: null, max_loading_ac_n1_pct: null, max_loading_converter_n0_pct: null,
      max_loading_converter_n1_pct: null, n1_overloaded_hours_count: null, n1_worst_contingency_id: null
    }
  }
};

const round2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;
const withoutCalibration = (obj) => {
  const { calibration: _calibration, ...rest } = obj;
  return rest;
};

function calibratedPowerFixture() {
  return {
    schema_version: '1.0.0',
    status: 'calibrated',
    provenance: {
      pypsa_eur_version: 'vtest-fixture',
      solver: 'highs',
      weather_year: 2019,
      config_sha256: '0'.repeat(64),
      run_timestamp_utc: '2026-12-27T00:00:00Z',
      artifact_sha256: '1'.repeat(64)
    },
    power_8760h: {
      zones_count: 23,
      baseline_redispatch_mio_a: 120.0,
      tsb_hvdc_redispatch_savings_mio_a: { min: 10.0, base: 25.0, max: 40.0 },
      curtailment_reduction_gwh_a: 50.0,
      reverse_cba_reference_gap_mio_a: 115.4,
      reverse_cba_gap_remaining_mio_a: 90.4
    },
    traffic_baulos0_sumo: {
      status: 'not_started',
      corridor: 'A3_A6_A73_Sengenthal_Feucht_Nuernberg_Regensburg',
      shift_curves: []
    },
    power_grid_pypsa: JSON.parse(JSON.stringify(pendingSurrogate.power_grid_pypsa))
  };
}

function runUpgradePath(data, surrogate) {
  let state = createInitialCampaignState(data, surrogate);
  state = startCampaignProject(state, 'baulos_0a_feucht_nbg', data, surrogate);
  for (let i = 0; i < 6; i += 1) state = stepQuarter(state, data, surrogate);
  state = startCampaignProject(state, 'upgrade_525kv_sce', data, surrogate);
  return state;
}

test('pending_offline_run surrogate is a bit-identical no-op compared to v1.7.1', () => {
  assert.equal(pendingSurrogate.status, 'pending_offline_run');
  assert.equal(pendingSurrogate.power_8760h.tsb_hvdc_redispatch_savings_mio_a.base, null);
  const baseline = createInitialCampaignState(campaignData);
  const explicitNull = createInitialCampaignState(campaignData, null);
  const pending = createInitialCampaignState(campaignData, pendingSurrogate);
  assert.equal(JSON.stringify(explicitNull), JSON.stringify(baseline));
  assert.equal(JSON.stringify(pending), JSON.stringify(baseline));
  assert.equal(Object.prototype.hasOwnProperty.call(pending, 'calibration'), false);
  assert.equal(pending.current_quarter_label, 'Q1 2027');
  assert.equal(pending.project_account_mio, 500);
  const sequence = ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg'];
  const resultBaseline = evaluateNetworkCampaign(sequence, campaignData);
  const resultPending = evaluateNetworkCampaign(sequence, campaignData, pendingSurrogate);
  assert.equal(JSON.stringify(resultPending), JSON.stringify(resultBaseline));
  assert.equal(Object.prototype.hasOwnProperty.call(resultPending, 'calibration'), false);
});

test('calibrated grid surrogate stays an unmodeled non-claim and never alters campaign balance', () => {
  const calibrated = calibratedPowerFixture();
  const baselineBefore = runUpgradePath(campaignData, null);
  const firstBefore = runUpgradePath(campaignData, calibrated);
  const secondBefore = runUpgradePath(campaignData, calibrated);
  assert.equal(JSON.stringify(firstBefore), JSON.stringify(secondBefore), 'calibrated state must be deterministic');
  assert.equal(firstBefore.calibration.active, true);
  assert.equal(firstBefore.calibration.surrogate_status, 'calibrated');
  assert.equal(firstBefore.calibration.pypsa_eur_version, 'vtest-fixture');
  assert.equal(firstBefore.calibration.action_id, 'upgrade_525kv_sce');
  assert.equal(firstBefore.calibration.redispatch_savings_base_mio_a, 25);
  assert.equal(firstBefore.calibration.non_claim_annual_effect_mio_a, 25);
  assert.equal(firstBefore.calibration.campaign_balance_effect, 'unmodeled_non_claim');
  assert.equal(firstBefore.calibration.balance_bonus_mrd, 0);
  assert.equal(firstBefore.calibration.applied, false);
  assert.equal(round2(firstBefore.metrics.balance_mrd - baselineBefore.metrics.balance_mrd), 0, 'grid effect must not enter campaign balance');

  let baseline = baselineBefore;
  let state = firstBefore;
  for (let i = 0; i < 4; i += 1) {
    baseline = stepQuarter(baseline);
    state = stepQuarter(state);
  }
  assert.equal(state.projects.upgrade_525kv_sce.status, 'operating');
  assert.equal(state.calibration.applied, false);
  assert.equal(state.calibration.applied_quarter_index, null);
  assert.equal(round2(state.metrics.balance_mrd - baseline.metrics.balance_mrd), 0, 'no 60-year PV bonus on completion');
  assert.equal(state.metrics.state_share_pct, baseline.metrics.state_share_pct);
  assert.equal(state.metrics.trucks_off_road, baseline.metrics.trucks_off_road);
  assert.equal(state.metrics.support_pct, baseline.metrics.support_pct);

  for (let i = 0; i < 5; i += 1) {
    baseline = stepQuarter(baseline);
    state = stepQuarter(state);
  }
  assert.equal(round2(state.metrics.balance_mrd - baseline.metrics.balance_mrd), 0, 'non-claim must never double-apply');

  const sequence = ['baulos_0a_feucht_nbg', 'upgrade_525kv_sce'];
  const resultBaseline = evaluateNetworkCampaign(sequence, campaignData);
  const resultCalibrated = evaluateNetworkCampaign(sequence, campaignData, calibrated);
  const resultRepeat = evaluateNetworkCampaign(sequence, campaignData, calibrated);
  assert.equal(JSON.stringify(resultRepeat), JSON.stringify(resultCalibrated));
  assert.equal(resultCalibrated.calibration.active, true);
  assert.equal(resultCalibrated.calibration.non_claim_annual_effect_mio_a, 25);
  assert.equal(resultCalibrated.calibration.balance_bonus_mrd, 0);
  assert.deepEqual(withoutCalibration(resultCalibrated), resultBaseline);
});

test('pending_offline_run SUMO traffic is a bit-identical no-op', () => {
  assert.equal(pendingSurrogate.traffic_baulos0_sumo.status, 'pending_offline_run');
  assert.deepEqual(pendingSurrogate.traffic_baulos0_sumo.shift_curves, []);
  const sequence = ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg'];
  const baseline = evaluateNetworkCampaign(sequence, campaignData);
  const withPending = evaluateNetworkCampaign(sequence, campaignData, pendingSurrogate);
  assert.equal(JSON.stringify(withPending), JSON.stringify(baseline));
  assert.equal(Object.prototype.hasOwnProperty.call(withPending, 'calibration'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(createInitialCampaignState(campaignData, pendingSurrogate), 'calibration'), false);
});

test('calibrated SUMO traffic exposes deterministic stage-matched curves without changing metrics', () => {
  const curves = [
    { tsb_shift_pct: 25, trucks_shifted_day: 1800, avg_speed_gain_kmh: 3.5, delay_hours_saved_a: 1750.0, delay_saved_share_of_baseline_pct: 18.4, insertion_queue_max_trucks: 4300 },
    { tsb_shift_pct: 55, trucks_shifted_day: 3600, avg_speed_gain_kmh: 8.2, delay_hours_saved_a: 3875.0, delay_saved_share_of_baseline_pct: 40.8, insertion_queue_max_trucks: 3100 },
    { tsb_shift_pct: 75, trucks_shifted_day: 4800, avg_speed_gain_kmh: 11.0, delay_hours_saved_a: 5250.0, delay_saved_share_of_baseline_pct: 55.3, insertion_queue_max_trucks: 2300 }
  ];
  const calibratedTraffic = JSON.parse(JSON.stringify(pendingSurrogate));
  calibratedTraffic.traffic_baulos0_sumo = {
    status: 'calibrated',
    corridor: 'A3_A6_A73_Sengenthal_Feucht_Nuernberg_Regensburg',
    provenance: {
      sumo_version: 'vtest-sumo',
      osm_extract_sha256: '2'.repeat(64),
      config_sha256: '0'.repeat(64),
      run_timestamp_utc: '2026-12-27T00:00:00Z',
      artifact_sha256: '3'.repeat(64)
    },
    counting_stations: pendingSurrogate.traffic_baulos0_sumo.counting_stations,
    shift_curves: curves,
    interpretation: pendingSurrogate.traffic_baulos0_sumo.interpretation
  };
  const initial = createInitialCampaignState(campaignData, calibratedTraffic);
  assert.equal(initial.calibration.traffic.active, true);
  assert.equal(initial.calibration.traffic.selected_pair, 'none');
  assert.equal(initial.calibration.traffic.selected_stage_pct, 25);
  assert.deepEqual(initial.calibration.traffic.selected_curve, curves[0]);

  const only0a = startCampaignProject(initial, 'baulos_0a_feucht_nbg', campaignData, calibratedTraffic);
  assert.equal(only0a.calibration.traffic.selected_pair, 'single_0a');
  assert.equal(only0a.calibration.traffic.selected_stage_pct, 55);
  assert.deepEqual(only0a.calibration.traffic.selected_curve, curves[1]);
  const only0b = startCampaignProject(initial, 'baulos_0b_regensburg', campaignData, calibratedTraffic);
  assert.equal(only0b.calibration.traffic.selected_pair, 'single_0b');
  assert.equal(only0b.calibration.traffic.selected_stage_pct, 55);
  assert.deepEqual(only0b.calibration.traffic.selected_curve, curves[1]);
  const bothInitial = startCampaignProject(only0a, 'baulos_0b_regensburg', campaignData, calibratedTraffic);
  assert.equal(bothInitial.calibration.traffic.selected_pair, 'both_baulos0');
  assert.equal(bothInitial.calibration.traffic.selected_stage_pct, 75);
  assert.deepEqual(bothInitial.calibration.traffic.selected_curve, curves[2]);

  const sequence = ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg'];
  const baseline = evaluateNetworkCampaign(sequence, campaignData);
  const first = evaluateNetworkCampaign(sequence, campaignData, calibratedTraffic);
  const second = evaluateNetworkCampaign(sequence, campaignData, calibratedTraffic);
  assert.equal(JSON.stringify(first), JSON.stringify(second), 'calibrated SUMO result must be deterministic');
  const traffic = first.calibration.traffic;
  assert.equal(traffic.active, true);
  assert.equal(traffic.surrogate_status, 'calibrated');
  assert.equal(traffic.sumo_version, 'vtest-sumo');
  assert.equal(traffic.selected_pair, 'both_baulos0');
  assert.equal(traffic.selected_stage_pct, 75);
  assert.deepEqual(traffic.selected_curve, curves[2]);
  assert.equal(traffic.shift_curves.length, 3);
  // Traffic calibration is display-only and does not alter campaign metrics/history/outcome.
  assert.deepEqual(withoutCalibration(first), baseline);
});

test('surrogate interpretation separates road relief sensitivities from TSB track capacity', () => {
  const missing = JSON.parse(JSON.stringify(pendingSurrogate));
  delete missing.traffic_baulos0_sumo.interpretation;
  const errorsMissing = validateSurrogate(missing);
  assert.ok(errorsMissing.some((e) => e.includes('interpretation')), 'missing interpretation must fail closed');
  const wrong = JSON.parse(JSON.stringify(pendingSurrogate));
  wrong.traffic_baulos0_sumo.interpretation.capacity_cap_lkw_eq_per_day = 13000;
  const errorsWrong = validateSurrogate(wrong);
  assert.ok(errorsWrong.some((e) => e.includes('capacity_cap_lkw_eq_per_day')), 'capacity cap must stay 5760');
  const ok = JSON.parse(JSON.stringify(pendingSurrogate));
  const hashes = {
    configSha256: sha256File('calibration/pypsa/config.tsb_23zones.yaml'),
    sumoConfigSha256: sha256File('calibration/sumo/config.baulos0_corridor.yaml')
  };
  ok.provenance.config_sha256 = hashes.configSha256;
  ok.traffic_baulos0_sumo.provenance.config_sha256 = hashes.sumoConfigSha256;
  assert.deepEqual(validateSurrogate(ok, hashes), []);
});

test('calibrated power_grid_pypsa labels the 23-zone overlay but keeps balance_mrd unchanged', () => {
  const fixture = JSON.parse(JSON.stringify(pendingSurrogate));
  fixture.power_grid_pypsa = {
    status: 'calibrated',
    model_class: 'pypsa_23zone_overlay',
    scope: '23_zone_8760h_dc_lopf_not_full_pypsa_eur',
    provenance: {
      pypsa_version: '0.31.1', solver: 'highs', solver_method: 'dual_simplex', weather_year: 2019, snapshots: 8760, seed: 20261227,
      input_manifest_sha256: 'a'.repeat(64), artifact_sha256: 'b'.repeat(64),
      generated_at_utc: '2026-12-28T12:00:00Z'
    },
    metrics: {
      redispatch_relief_gwh_a: 100.0, redispatch_relief_mio_a: 12.0, system_cost_delta_mio_a: 15.0,
      curtailment_reduction_gwh_a: 25.0, pv_self_consumption_8760h_pct: 61.5, pv_load_coverage_8760h_pct: 42.0,
      max_loading_ac_n0_pct: 99.0, max_loading_ac_n1_pct: 118.0,
      max_loading_converter_n0_pct: 95.0, max_loading_converter_n1_pct: 112.0,
      n1_overloaded_hours_count: 3, n1_worst_contingency_id: 'ac_de_pl'
    }
  };
  let baselineState = runUpgradePath(campaignData, null);
  let state = runUpgradePath(campaignData, fixture);
  assert.equal(state.calibration.active, true);
  assert.equal(state.calibration.model_class, 'pypsa_23zone_overlay');
  assert.equal(state.calibration.scope, '23_zone_8760h_dc_lopf_not_full_pypsa_eur');
  assert.equal(state.calibration.pypsa_version, '0.31.1');
  assert.equal(state.calibration.redispatch_savings_base_mio_a, 12);
  assert.equal(state.calibration.non_claim_annual_effect_mio_a, 12);
  assert.equal(state.calibration.campaign_balance_effect, 'unmodeled_non_claim');
  assert.equal(state.calibration.balance_bonus_mrd, 0);
  for (let i = 0; i < 4; i += 1) {
    baselineState = stepQuarter(baselineState, campaignData);
    state = stepQuarter(state, campaignData, fixture);
  }
  assert.equal(state.projects.upgrade_525kv_sce.status, 'operating');
  assert.equal(round2(state.metrics.balance_mrd - baselineState.metrics.balance_mrd), 0, 'overlay must not create a balance bonus');
});

test('live PyPSA overlay values never jump campaign balance_mrd by the 97.77 bn € PV artifact', () => {
  const live = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/calibration_surrogate.json'), 'utf8'));
  assert.equal(live.power_grid_pypsa.status, 'calibrated');
  assert.equal(live.power_grid_pypsa.scope, '23_zone_8760h_dc_lopf_not_full_pypsa_eur');
  assert.equal(live.power_grid_pypsa.metrics.redispatch_relief_mio_a, 2677.996);
  const sequence = ['baulos_0a_feucht_nbg', 'upgrade_525kv_sce'];
  const baseline = evaluateNetworkCampaign(sequence, campaignData);
  const withLive = evaluateNetworkCampaign(sequence, campaignData, live);
  assert.equal(withLive.calibration.model_class, 'pypsa_23zone_overlay');
  assert.equal(withLive.calibration.non_claim_annual_effect_mio_a, 2677.996);
  assert.equal(withLive.calibration.campaign_balance_effect, 'unmodeled_non_claim');
  assert.equal(withLive.calibration.balance_bonus_mrd, 0);
  assert.deepEqual(withoutCalibration(withLive), baseline, 'live overlay must not alter campaign metrics or outcome');
});

test('live data/calibration_surrogate.json passes the fail-closed SSOT validator', () => {
  // Regression guard for review B1: the real SSOT must be valid even when unit
  // tests inject synthetic pending/calibrated fixtures.
  const live = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/calibration_surrogate.json'), 'utf8'));
  const errors = validateSurrogate(live);
  assert.deepEqual(errors, [], `Live-SSOT ungültig: ${errors.join('; ')}`);
});
