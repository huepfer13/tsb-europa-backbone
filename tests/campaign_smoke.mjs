// tests/campaign_smoke.mjs
// Browser + engine smoke test for the network-building campaign with quarterly
// cash simulation, parallel construction, stakeholder payouts and buybacks.
// Run: node tests/campaign_smoke.mjs (requires playwright; npm i --no-save playwright)
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import {
  createInitialCampaignState, startCampaignProject, stepQuarter,
  buybackPillars, getBuybackOptions
} from '../js/game_campaign.mjs';

const ROOT = process.cwd();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.geojson': 'application/json; charset=utf-8'
};

// 1) Deterministic quarterly engine assertions.
const campaignData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game_campaign.json'), 'utf8'));
let engineState = createInitialCampaignState(campaignData);
assert.equal(engineState.current_quarter_label, 'Q1 2027');
assert.equal(engineState.max_build_slots, 2);
assert.equal(engineState.project_account_mio, 500);
assert.deepEqual(engineState.available_actions, ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg']);

// Parallel start of 0a and 0b (2/2 build slots occupied).
engineState = startCampaignProject(engineState, 'baulos_0a_feucht_nbg');
engineState = startCampaignProject(engineState, 'baulos_0b_regensburg');
assert.deepEqual(engineState.building_ids, ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg']);
assert.deepEqual(engineState.available_actions, [], 'Bei 2/2 belegten Slots darf kein weiterer Start möglich sein');

// Six quarters: 0a completes, 0b still running (6/8); own revenue and stakeholder payouts start.
let state6 = engineState;
for (let i = 0; i < 6; i += 1) state6 = stepQuarter(state6);
assert.deepEqual(state6.completed_ids, ['baulos_0a_feucht_nbg']);
assert.equal(state6.projects.baulos_0b_regensburg.progress_quarters, 6);
assert.equal(state6.metrics.trucks_off_road, 2200);
assert.ok(state6.flows.own_revenue_mio > 0, 'Nach Fertigstellung müssen eigene Einnahmen fließen');
assert.ok(state6.flows.funding_mio > 0, 'Während der Bauphase muss Förderung fließen');
assert.ok(state6.stakeholder_income_landowners_mio > 0, 'Stützpfeiler-Pacht muss an Grundstückseigentümer fließen');
assert.ok(state6.stakeholder_income_municipalities_mio > 0, 'Kommunale Gewerbesteuer muss ausgewiesen werden');

// Buyback (25 %) on completed 0a alone: account drops, next-quarter lease drops 25 %, municipal tax stays.
let bb = startCampaignProject(createInitialCampaignState(campaignData), 'baulos_0a_feucht_nbg');
for (let i = 0; i < 6; i += 1) bb = stepQuarter(bb);
const accountBefore = bb.project_account_mio;
const leaseBefore = bb.stakeholder_income_landowners_mio;
const municipalBefore = bb.stakeholder_income_municipalities_mio;
assert.ok(getBuybackOptions(bb, campaignData).some((o) => o.action_id === 'baulos_0a_feucht_nbg'));
bb = buybackPillars(bb, 'baulos_0a_feucht_nbg', campaignData);
assert.equal(Math.round((accountBefore - bb.project_account_mio) * 100) / 100, 4, 'Rückkauf muss 4,0 Mio. € vom Projektkonto abbuchen');
assert.equal(bb.projects.baulos_0a_feucht_nbg.buyback_pct, 0.25);
const bbNext = stepQuarter(bb, campaignData);
assert.ok(Math.abs(bbNext.stakeholder_income_landowners_mio - leaseBefore * 0.75) < 1e-6, 'Pacht muss im Folgequartal exakt um 25 % sinken');
assert.ok(Math.abs(bbNext.stakeholder_income_municipalities_mio - municipalBefore) < 1e-6, 'Gewerbesteuer darf durch Rückkauf nicht sinken');
assert.equal(bbNext.metrics.support_pct >= bb.metrics.support_pct, true, 'Laufende Gewerbesteuer stabilisiert den Rückhalt');

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT, rel);
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const FORBIDDEN = /\b(NKI|BCR|DSCR|FNPV|CAPEX|OPEX|Spill|localStorage)\b|State-Machine/i;

async function assertNoJargon(page, label) {
  const text = await page.evaluate(() => {
    const parts = [];
    for (const sel of ['.game-top', '.mode-tabs', '#campaignMode', '#gameStatus']) {
      const el = document.querySelector(sel);
      if (el && !el.hidden) parts.push(el.innerText || '');
    }
    return parts.join('\n') + '\n' + (document.body.innerText || '');
  });
  const match = text.match(FORBIDDEN);
  assert.equal(match, null, `${label}: verbotenes Fachkürzel im sichtbaren Kampagnen-DOM gefunden: ${match && match[0]}`);
}

const server = await startStaticServer();
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true });
const errors = [];
let activePage = null;

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  activePage = page;
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });

  await page.goto(`${baseUrl}/game.html?lang=de`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#campaignMode:not([hidden])', { timeout: 15000 });
  assert.equal(await page.locator('#labMode').isVisible(), false, 'Strategie-Labor muss standardmäßig verborgen sein');
  assert.equal(await page.locator('html').getAttribute('data-game-mode'), 'campaign');
  await assertNoJargon(page, 'Startansicht');

  const initial = await page.evaluate(() => ({
    quarter: document.getElementById('campaignQuarterLabel').textContent,
    slots: document.getElementById('campaignSlotsLabel').textContent,
    account: document.getElementById('campaignAccountValue').textContent,
    balance: document.getElementById('campaignBalanceValue').textContent,
    trucks: document.getElementById('campaignTrucksValue').textContent,
    support: document.getElementById('campaignSupportValue').textContent,
    available: [...document.querySelectorAll('.campaign-option.state-available')].map((b) => b.getAttribute('data-campaign-action')),
    suedoastBuilt: document.getElementById('map-layer-southeast').classList.contains('built'),
    suedoastLocked: document.getElementById('map-layer-southeast').classList.contains('state-locked'),
    existingLink: !!document.querySelector('#campaignMap .map-existing-link'),
    existingLabel: document.querySelector('#campaignMap .map-existing-label')?.textContent || ''
  }));
  assert.equal(initial.quarter, 'Q1 2027');
  assert.match(initial.slots, /0 \/ 2/);
  assert.match(initial.account, /500,0\s*Mio\.\s*€/);
  assert.match(initial.balance, /0,0\s*Mrd\.\s*€/);
  assert.match(initial.trucks, /^0\s+LKW\/Tag$/);
  assert.match(initial.support, /55\s*%/);
  assert.deepEqual(initial.available.sort(), ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg']);
  assert.equal(initial.suedoastBuilt, false, 'Südost-Ast darf zu Beginn nicht gebaut sein');
  assert.equal(initial.suedoastLocked, true);
  assert.equal(initial.existingLink, true);
  assert.match(initial.existingLabel, /RMD-Kanal/);

  // Start 0a via click on the SVG map layer, 0b via the action card.
  await page.locator('#map-layer-0a').dispatchEvent('click');
  await page.locator('[data-campaign-action="baulos_0b_regensburg"]').click();
  const parallel = await page.evaluate(() => ({
    slots: document.getElementById('campaignSlotsLabel').textContent,
    builds: [...document.querySelectorAll('#campaignActiveBuilds .campaign-build-item')].map((el) => el.getAttribute('data-campaign-build-action')),
    available: document.querySelectorAll('.campaign-option.state-available').length,
    layer0aBuilding: document.getElementById('map-layer-0a').classList.contains('building'),
    layer0bBuilding: document.getElementById('map-layer-0b').classList.contains('building')
  }));
  assert.match(parallel.slots, /2 \/ 2/);
  assert.equal(parallel.builds.length, 2);
  assert.equal(parallel.available, 0);
  assert.equal(parallel.layer0aBuilding, true);
  assert.equal(parallel.layer0bBuilding, true);

  // Advance 6 quarters: 0a completes, own revenues and stakeholder payouts appear.
  for (let i = 0; i < 6; i += 1) await page.locator('#campaignNextQuarter').click();
  const afterSix = await page.evaluate(() => ({
    quarter: document.getElementById('campaignQuarterLabel').textContent,
    inflowBreakdown: document.getElementById('campaignInflowBreakdown').textContent,
    outflowBreakdown: document.getElementById('campaignOutflowBreakdown').textContent,
    landowner: document.getElementById('campaignStakeholderLandowners').textContent,
    investors: document.getElementById('campaignStakeholderInvestors').textContent,
    municipalities: document.getElementById('campaignStakeholderMunicipalities').textContent,
    account: document.getElementById('campaignAccountValue').textContent,
    balance: document.getElementById('campaignBalanceValue').textContent,
    layer0aBuilt: document.getElementById('map-layer-0a').classList.contains('built'),
    layer0bBuilding: document.getElementById('map-layer-0b').classList.contains('building'),
    buybackButton: !!document.querySelector('[data-campaign-buyback="baulos_0a_feucht_nbg"]')
  }));
  assert.equal(afterSix.quarter, 'Q3 2028');
  assert.match(afterSix.inflowBreakdown, /Eigene Einnahmen: 12,0 Mio\. €/);
  assert.match(afterSix.inflowBreakdown, /Förderung \(Staat\/EU\): 272,0 Mio\. €/);
  assert.match(afterSix.landowner, /Stützpfeiler-Pacht: 1,78 Mio\. €\/Q/);
  assert.match(afterSix.municipalities, /Kommunen \(Gewerbesteuer je Stützpfeiler\): 0,32 Mio\. €\/Q/);
  assert.match(afterSix.investors, /startet mit dem Energie-Upgrade/);
  assert.equal(afterSix.layer0aBuilt, true);
  assert.equal(afterSix.layer0bBuilding, true);
  assert.equal(afterSix.buybackButton, true);
  await assertNoJargon(page, 'Nach 6 Quartalen');

  // 25 % pillar buyback on 0a via UI.
  const accountBeforeBuyback = await page.locator('#campaignAccountValue').textContent();
  const landownerBefore = await page.locator('#campaignStakeholderLandowners').textContent();
  const municipalBefore = await page.locator('#campaignStakeholderMunicipalities').textContent();
  const buybackBtn = page.locator('[data-campaign-buyback="baulos_0a_feucht_nbg"]');
  const buybackText = await buybackBtn.textContent();
  assert.match(buybackText, /25 % Stützpfeiler zurückkaufen/);
  assert.match(buybackText, /−0,45 Mio\. €\/Quartal/);
  await buybackBtn.click();
  const accountAfterBuyback = await page.locator('#campaignAccountValue').textContent();
  assert.notEqual(accountAfterBuyback, accountBeforeBuyback, 'Projektkonto muss nach Rückkauf sinken');
  await page.locator('#campaignNextQuarter').click();
  const afterBuybackQuarter = await page.evaluate(() => ({
    landowner: document.getElementById('campaignStakeholderLandowners').textContent,
    municipalities: document.getElementById('campaignStakeholderMunicipalities').textContent,
    reactions: document.getElementById('campaignReactionText').textContent
  }));
  assert.notEqual(afterBuybackQuarter.landowner, landownerBefore, 'Laufende Pacht muss im Folgequartal sinken');
  assert.match(afterBuybackQuarter.landowner, /Stützpfeiler-Pacht: 1,3\d Mio\. €\/Q/);
  const quarterTax = (text) => (/Kommunen \(Gewerbesteuer je Stützpfeiler\): ([0-9.,]+) Mio\. €\/Q/.exec(text) || [])[1];
  assert.equal(quarterTax(afterBuybackQuarter.municipalities), quarterTax(municipalBefore), 'Gewerbesteuer muss unverändert weiterfließen');

  // Advance to complete 0b (quarter 8+1 taken above -> one more quarter needed).
  await page.locator('#campaignNextQuarter').click();
  const afterEight = await page.evaluate(() => ({
    quarter: document.getElementById('campaignQuarterLabel').textContent,
    inflowBreakdown: document.getElementById('campaignInflowBreakdown').textContent,
    layer0aBuilt: document.getElementById('map-layer-0a').classList.contains('built'),
    layer0bBuilt: document.getElementById('map-layer-0b').classList.contains('built'),
    suedoastBuilt: document.getElementById('map-layer-southeast').classList.contains('built'),
    suedoastLocked: document.getElementById('map-layer-southeast').classList.contains('state-locked'),
    trucks: document.getElementById('campaignTrucksValue').textContent
  }));
  assert.equal(afterEight.layer0aBuilt, true);
  assert.equal(afterEight.layer0bBuilt, true);
  assert.equal(afterEight.suedoastBuilt, false, 'Südost-Ast bleibt grau, solange er nicht gebaut wurde');
  assert.equal(afterEight.suedoastLocked, true);
  assert.match(afterEight.trucks, /4\.280\s+LKW\/Tag/);
  assert.match(afterEight.inflowBreakdown, /Eigene Einnahmen: 27,0 Mio\. €/);
  await assertNoJargon(page, 'Nach 0a+0b');

  // "+1 Jahr" stops automatically at the next completion (0a + 0b are done; verify control does not jump to 2037).
  // (Timeline horizon 40 quarters remains; only verify button works and stops on events/completion.)
  await page.locator('#campaignNextYear').click();
  const afterYear = await page.evaluate(() => ({
    quarter: document.getElementById('campaignQuarterLabel').textContent,
    available: [...document.querySelectorAll('.campaign-option.state-available')].map((b) => b.getAttribute('data-campaign-action'))
  }));
  assert.ok(afterYear.quarter.length > 0);
  assert.ok(afterYear.available.includes('upgrade_525kv_sce'));
  assert.ok(afterYear.available.includes('hub_west_duisport'));
  await assertNoJargon(page, 'Nach +1 Jahr');

  // Restart resets everything cleanly.
  await page.locator('#campaignRestartQuarter').click();
  const restarted = await page.evaluate(() => ({
    quarter: document.getElementById('campaignQuarterLabel').textContent,
    account: document.getElementById('campaignAccountValue').textContent,
    builds: document.querySelectorAll('#campaignActiveBuilds .campaign-build-item').length,
    layer0aBuilt: document.getElementById('map-layer-0a').classList.contains('built')
  }));
  assert.equal(restarted.quarter, 'Q1 2027');
  assert.match(restarted.account, /500,0\s*Mio\.\s*€/);
  assert.equal(restarted.builds, 0);
  assert.equal(restarted.layer0aBuilt, false);

  await context.close();
  activePage = null;

  // Calibrated surrogate UI hook: provenance badges + completion note (route-injected fixture).
  const syntheticCalibrated = {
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
      status: 'calibrated',
      corridor: 'A3_A6_A73_Sengenthal_Feucht_Nuernberg_Regensburg',
      provenance: {
        sumo_version: 'vtest-sumo',
        osm_extract_sha256: '2'.repeat(64),
        config_sha256: '0'.repeat(64),
        run_timestamp_utc: '2026-12-27T00:00:00Z',
        artifact_sha256: '3'.repeat(64)
      },
      counting_stations: [
        { bast_id: '9753', highway: 'A6', location: 'AK Nuernberg-Ost', dtv_kfz_24h: 43676, dtv_sv_24h: 9723 },
        { bast_id: '9047', highway: 'A6', location: 'Raum Nuernberg-Ost/Feucht', dtv_kfz_24h: null, dtv_sv_24h: null },
        { bast_id: '9005', highway: 'A73', location: 'AD Nuernberg/Feucht', dtv_kfz_24h: null, dtv_sv_24h: null }
      ],
      shift_curves: [
        { tsb_shift_pct: 25, trucks_shifted_day: 1800, avg_speed_gain_kmh: 3.5, delay_hours_saved_a: 1750.0, spill_trucks_day: 4300 },
        { tsb_shift_pct: 55, trucks_shifted_day: 3600, avg_speed_gain_kmh: 8.2, delay_hours_saved_a: 3875.0, spill_trucks_day: 3100 },
        { tsb_shift_pct: 75, trucks_shifted_day: 4800, avg_speed_gain_kmh: 11.0, delay_hours_saved_a: 5250.0, spill_trucks_day: 2300 }
      ]
    }
  };
  const context3 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page3 = await context3.newPage();
  activePage = page3;
  page3.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page3.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });
  await page3.route('**/data/calibration_surrogate.json', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(syntheticCalibrated)
  }));
  await page3.goto(`${baseUrl}/game.html?lang=de`, { waitUntil: 'networkidle' });
  await page3.waitForSelector('#campaignMode:not([hidden])', { timeout: 15000 });
  const badges = await page3.evaluate(() => ({
    powerHidden: document.getElementById('campaignCalibrationBadge').hidden,
    powerText: document.getElementById('campaignCalibrationBadge').textContent,
    sumoHidden: document.getElementById('campaignSumoBadge').hidden,
    sumoText: document.getElementById('campaignSumoBadge').textContent,
    sumoTitle: document.getElementById('campaignSumoBadge').title,
    noteHidden: document.getElementById('campaignCalibrationNote').hidden
  }));
  assert.equal(badges.powerHidden, false, 'Kalibriertes PyPSA-Surrogat muss Badge anzeigen');
  assert.match(badges.powerText, /Stromnetz-Daten kalibriert mit PyPSA-Eur 8760 h/);
  assert.equal(badges.sumoHidden, false, 'Kalibriertes SUMO-Surrogat muss Badge anzeigen');
  assert.match(badges.sumoText, /Verkehrsfluss kalibriert mit SUMO Baulos 0/);
  assert.match(badges.sumoTitle, /25\s*%/);
  assert.equal(badges.noteHidden, true);
  await assertNoJargon(page3, 'Kalibriert Start');
  await page3.locator('#map-layer-0a').dispatchEvent('click');
  await page3.locator('[data-campaign-action="baulos_0b_regensburg"]').click();
  assert.match(await page3.locator('#campaignSumoBadge').getAttribute('title'), /75\s*%/);
  for (let i = 0; i < 6; i += 1) await page3.locator('#campaignNextQuarter').click();
  await page3.locator('[data-campaign-action="upgrade_525kv_sce"]').click();
  for (let i = 0; i < 4; i += 1) await page3.locator('#campaignNextQuarter').click();
  const note = await page3.evaluate(() => ({
    hidden: document.getElementById('campaignCalibrationNote').hidden,
    text: document.getElementById('campaignCalibrationNote').textContent,
    appliedQuarter: document.getElementById('campaignCalibrationNote').dataset.appliedQuarter
  }));
  assert.equal(note.hidden, false, 'Hinweis muss nach Fertigstellung des 525-kV-Upgrades erscheinen');
  assert.match(note.text, /\+0,91\s*Mrd\.\s*€/);
  assert.equal(note.appliedQuarter, 'Q2 2029');
  await assertNoJargon(page3, 'Kalibriert abgeschlossen');
  await context3.close();
  activePage = null;

  assert.deepEqual(errors, [], `Browserfehler aufgetreten:\n${errors.join('\n')}`);
  console.log('PASS: Kampagnen-Smoke-Test (Netzwerk, Quartals-Cashflow, parallele Baulose, Förderung vs. EigenEinnahmen, Stakeholder-Pacht/Einleger/Gewerbesteuer, 25-%-Rückkauf, Kartenstatus, kalibrierte Badges/Hinweis, 0 Errors)');
} catch (err) {
  if (activePage) {
    fs.mkdirSync(path.join(ROOT, 'artifacts'), { recursive: true });
    await activePage.screenshot({ path: path.join(ROOT, 'artifacts', 'campaign-smoke-failure.png'), fullPage: true }).catch(() => {});
  }
  throw err;
} finally {
  await browser.close();
  server.close();
}
