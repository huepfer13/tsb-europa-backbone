// tests/calibration_surrogate.test.mjs
// Unit tests for the optional PyPSA-Eur surrogate hook in evaluateCampaign().
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateCampaign } from '../js/game_campaign.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const campaignData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game_campaign.json'), 'utf8'));
const pendingSurrogate = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/calibration_surrogate.json'), 'utf8'));

const round2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;

test('pending_offline_run surrogate is a bit-identical no-op compared to v1.6.0', () => {
  assert.equal(pendingSurrogate.status, 'pending_offline_run');
  assert.equal(pendingSurrogate.power_8760h.tsb_hvdc_redispatch_savings_mio_a.base, null);
  const choices = ['A', 'A', 'A', 'A', 'A', 'A'];
  const baseline = evaluateCampaign(choices, campaignData);
  const explicitNull = evaluateCampaign(choices, campaignData, null);
  const pending = evaluateCampaign(choices, campaignData, pendingSurrogate);
  assert.equal(JSON.stringify(explicitNull), JSON.stringify(baseline));
  assert.equal(JSON.stringify(pending), JSON.stringify(baseline));
  assert.equal(Object.prototype.hasOwnProperty.call(pending, 'calibration'), false);
  assert.equal(pending.metrics.balance_mrd, -3.8);
  assert.equal(pending.outcome.id, 'green');
});

test('calibrated surrogate deterministically injects the redispatch benefit in round 3 only', () => {
  const calibrated = {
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
      corridor: 'A3_A6_Sengenthal_Feucht_Nuernberg_Regensburg',
      shift_curves: []
    }
  };
  const choices = ['A', 'A', 'A', 'A', 'A', 'A'];
  const baseline = evaluateCampaign(choices, campaignData);
  const first = evaluateCampaign(choices, campaignData, calibrated);
  const second = evaluateCampaign(choices, campaignData, calibrated);
  assert.equal(JSON.stringify(first), JSON.stringify(second), 'calibrated result must be deterministic');
  assert.ok(first.calibration && first.calibration.active === true);
  assert.equal(first.calibration.surrogate_status, 'calibrated');
  assert.equal(first.calibration.pypsa_eur_version, 'vtest-fixture');
  assert.equal(first.calibration.round_index, 2);
  assert.equal(first.calibration.redispatch_savings_base_mio_a, 25);
  // 25 Mio €/a * PV factor (60 a, 1.8 %) / 1000 = 0.9127... -> 0.91 Mrd €
  assert.equal(first.calibration.balance_bonus_mrd, 0.91);
  // Rounds 1 and 2 are untouched; round 3 receives the calibrated bonus.
  assert.equal(first.history[0].metrics.balance_mrd, baseline.history[0].metrics.balance_mrd);
  assert.equal(first.history[1].metrics.balance_mrd, baseline.history[1].metrics.balance_mrd);
  assert.equal(first.history[2].calibration.balance_bonus_mrd, 0.91);
  assert.equal(first.history[2].metrics.balance_mrd, round2(baseline.history[2].metrics.balance_mrd + 0.91));
  assert.equal(first.metrics.balance_mrd, round2(baseline.metrics.balance_mrd + 0.91));
  assert.equal(first.metrics.state_share_pct, baseline.metrics.state_share_pct);
  assert.equal(first.metrics.trucks_off_road, baseline.metrics.trucks_off_road);
  assert.equal(first.metrics.support_pct, baseline.metrics.support_pct);
  // A pending surrogate attached to the same path stays identical to baseline.
  const pendingAgain = evaluateCampaign(choices, campaignData, pendingSurrogate);
  assert.equal(JSON.stringify(pendingAgain), JSON.stringify(baseline));
});
