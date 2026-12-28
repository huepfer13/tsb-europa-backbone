#!/usr/bin/env node
// Extracts canonical stage-5 TSB sector loads from js/simulation.js for the 23-zone PyPSA overlay.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const require = createRequire(import.meta.url);
const SIM = require(path.join(ROOT, 'js/simulation.js'));
const read = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

const data = {
  terminals: read('data/terminals.json'),
  highways: read('data/highways.json'),
  baseline: read('data/baseline_infra.json'),
  network: read('data/tsb_network.json'),
  nuts: read('data/nuts2_prosperity.geojson'),
};
const grid = read('data/power_grid.json');
const live = read('data/live_snapshot.json');
const STAGE = 5;
const result = SIM.run(data, STAGE, SIM.DEFAULT_SETTINGS, { edges: [], terminals: [] }, live);

let servedLkwDay = 0;
for (const hw of Object.values(result.motorways || {})) servedLkwDay += Number(hw.servedLkw || 0);
let vehicleKmDay = 0;
for (const edge of Object.values(result.edges || {})) vehicleKmDay += Number(edge.loadLkw || 0) * Number(edge.km || 0);
let connectedTeuDay = 0;
for (const t of Object.values(result.terminals || {})) {
  if (t && t.connected && !t.failed) connectedTeuDay += Number(t.totalTeu || 0);
}
const params = grid.model_parameters || {};
const tractionKwhPerKm = Number(params.traction_kwh_per_km ?? 3.3);
const craneKwhPerTeu = Number(params.crane_kwh_per_teu ?? 1.8);
const mcsShare = Number(params.mcs_share_of_served_trucks ?? 0.12);
const mcsKwh = Number(params.mcs_kwh_per_truck ?? 180.0);
const tractionMw = (vehicleKmDay * tractionKwhPerKm) / 1000 / 24;
const craneMw = (connectedTeuDay * craneKwhPerTeu) / 1000 / 24;
const mcsMw = (servedLkwDay * mcsShare * mcsKwh) / 1000 / 24;
const out = {
  stage: STAGE,
  settings: SIM.DEFAULT_SETTINGS,
  served_lkw_day: Math.round(servedLkwDay * 100) / 100,
  vehicle_km_day: Math.round(vehicleKmDay * 100) / 100,
  connected_teu_day: Math.round(connectedTeuDay * 100) / 100,
  tsb_km: Number(result.kpis.tsbKm || 0),
  traction_mw: Math.round(tractionMw * 1000) / 1000,
  crane_mw: Math.round(craneMw * 1000) / 1000,
  mcs_mw: Math.round(mcsMw * 1000) / 1000,
  tsb_load_mw: Math.round((tractionMw + craneMw + mcsMw) * 1000) / 1000,
};
process.stdout.write(JSON.stringify(out, null, 2) + '\n');
