// tests/campaign_smoke.mjs
// Browser smoke test for the "Baulos für Baulos" campaign mode (default game.html view).
// Run: node tests/campaign_smoke.mjs (requires playwright; npm i --no-save playwright)
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';
import { evaluateCampaign } from '../js/game_campaign.mjs';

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

// 1) Deterministic engine assertions (independent of the browser).
const campaignData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/game_campaign.json'), 'utf8'));
const coopEngine = evaluateCampaign(['A', 'A', 'A', 'A', 'A', 'A'], campaignData);
const coopEngineAgain = evaluateCampaign(['A', 'A', 'A', 'A', 'A', 'A'], campaignData);
assert.equal(JSON.stringify(coopEngine), JSON.stringify(coopEngineAgain), 'Kampagnen-Engine muss deterministisch sein');
assert.equal(coopEngine.completed, true);
assert.equal(coopEngine.outcome.id, 'green');
assert.equal(coopEngine.map.layers.length, 5);
assert.deepEqual(coopEngine.map.planned_layers, ['southeast']);
const conflictEngine = evaluateCampaign(['B', 'B', 'C', 'B', 'B', 'B'], campaignData);
assert.equal(conflictEngine.completed, true);
assert.equal(conflictEngine.outcome.id, 'orange');
assert.ok(conflictEngine.events.some((ev) => ev.id === 'blockade'), 'Konfliktpfad muss Backlash-Blockade auslösen');
assert.equal(conflictEngine.map.blockade, true);
assert.ok(conflictEngine.map.layers.includes('southeast'), 'R6=B muss den Südost-Ast bauen');
const harborEngine = evaluateCampaign(['C', 'A', 'A', 'A', 'A', 'A'], campaignData);
assert.equal(harborEngine.map.harbor_missing, true, 'R1=C muss fehlenden Hafen markieren');
assert.equal(harborEngine.history[1].deltas.trucks_off_road, 1600, 'R2 Doppel-Hub muss um 800 LKW/Tag gedämpft sein');
assert.ok(harborEngine.events.some((ev) => ev.id === 'harbor_missing'), 'Hafen-Hinweis muss als Ereignis erscheinen');
assert.equal(harborEngine.outcome.id, 'yellow', 'R1=C ohne Hafen darf nicht das grüne Top-Urteil erreichen');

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

async function visibleCampaignText(page) {
  return page.evaluate(() => {
    const parts = [];
    for (const sel of ['.game-top', '.mode-tabs', '#campaignMode', '#gameStatus']) {
      const el = document.querySelector(sel);
      if (el && !el.hidden) parts.push(el.innerText || '');
    }
    return parts.join('\n');
  });
}

async function assertNoJargon(page, label) {
  const text = await visibleCampaignText(page);
  const match = text.match(FORBIDDEN);
  assert.equal(match, null, `${label}: verbotenes Fachkürzel im sichtbaren Kampagnen-DOM gefunden: ${match && match[0]}`);
  const bodyText = await page.evaluate(() => document.body.innerText || '');
  const bodyMatch = bodyText.match(FORBIDDEN);
  assert.equal(bodyMatch, null, `${label}: verbotenes Fachkürzel im sichtbaren Seitentext gefunden: ${bodyMatch && bodyMatch[0]}`);
}

const server = await startStaticServer();
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true });
const errors = [];
let activePage = null;

try {
  // 2) Campaign is the default view and contains no visible jargon.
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
    balance: document.getElementById('campaignBalanceValue').textContent,
    finance: document.getElementById('campaignFinanceValue').textContent,
    trucks: document.getElementById('campaignTrucksValue').textContent,
    support: document.getElementById('campaignSupportValue').textContent,
    layers: document.getElementById('campaignMap').dataset.layersActive,
    round: document.getElementById('campaignRound').dataset.campaignRoundIndex
  }));
  assert.match(initial.balance, /0,0\s*Mrd\.\s*€/);
  assert.match(initial.finance, /100\s*%/);
  assert.match(initial.trucks, /^0\s+LKW\/Tag$/);
  assert.match(initial.support, /55\s*%/);
  assert.equal(initial.layers, '0');
  assert.equal(initial.round, '0');

  // 3) Cooperative path A,A,A,A,A,A -> green verdict, map grows each round, bars update.
  let previousLayers = 0;
  const seenBarStates = new Set();
  for (let round = 0; round < 6; round += 1) {
    await page.locator('[data-campaign-option="A"]').click();
    const state = await page.evaluate(() => ({
      round: document.getElementById('campaignRound').dataset.campaignRoundIndex,
      layers: Number(document.getElementById('campaignMap').dataset.layersActive),
      planned: Number(document.getElementById('campaignMap').dataset.layersPlanned),
      warnings: Number(document.getElementById('campaignMap').dataset.warnings),
      blockade: document.getElementById('campaignMap').dataset.blockade,
      balance: document.getElementById('campaignBalanceValue').textContent,
      support: document.getElementById('campaignSupportValue').textContent,
      trucks: document.getElementById('campaignTrucksValue').textContent,
      reactionVisible: !document.getElementById('campaignReaction').hidden,
      reaction: document.getElementById('campaignReactionText').textContent,
      finalVisible: !document.getElementById('campaignFinal').hidden,
      historyCount: document.querySelectorAll('#campaignHistoryList .done').length
    }));
    assert.equal(state.round, String(round + 1), `Runde ${round + 1}: Rundenzähler`);
    assert.ok(state.layers >= previousLayers, `Runde ${round + 1}: Kartenebenen dürfen nicht schrumpfen`);
    assert.equal(state.layers, round < 5 ? round + 1 : 5, `Runde ${round + 1}: gebaute Kartenebenen`);
    assert.equal(state.planned, round < 5 ? 0 : 1, `Runde ${round + 1}: geplante/Options-Ebene`);
    previousLayers = state.layers;
    assert.equal(state.blockade, 'false', `Runde ${round + 1}: kooperativer Pfad ohne Blockade`);
    assert.equal(state.warnings, 0, `Runde ${round + 1}: kooperativer Pfad ohne Warnungen`);
    assert.ok(state.reactionVisible && state.reaction.trim().length > 0, `Runde ${round + 1}: Reaktion aus der Praxis fehlt`);
    assert.equal(state.historyCount, round + 1, `Runde ${round + 1}: Verlaufseintrag fehlt`);
    seenBarStates.add(`${state.balance}|${state.support}|${state.trucks}`);
    if (round < 5) {
      assert.equal(state.finalVisible, false, `Runde ${round + 1}: Abschluss darf noch nicht sichtbar sein`);
    } else {
      assert.equal(state.finalVisible, true, 'Nach Runde 6 muss der Abschluss-Screen sichtbar sein');
    }
    await assertNoJargon(page, `Kooperativ Runde ${round + 1}`);
  }
  assert.ok(seenBarStates.size >= 4, 'Die 4 Balken müssen sich über die Runden sichtbar aktualisieren');

  const coopFinal = await page.evaluate(() => {
    const finalEl = document.getElementById('campaignFinal');
    const svg = document.getElementById('campaignMap');
    return {
      outcome: finalEl.dataset.outcome,
      tone: finalEl.className,
      verdict: document.getElementById('campaignFinalVerdict').textContent,
      text: document.getElementById('campaignFinalText').textContent,
      balance: document.getElementById('campaignFinalBalance').textContent,
      share: document.getElementById('campaignFinalShare').textContent,
      trucks: document.getElementById('campaignFinalTrucks').textContent,
      support: document.getElementById('campaignFinalSupport').textContent,
      layers: svg.dataset.layersActive,
      plannedLayers: svg.dataset.layersPlanned,
      southeastBuilt: document.getElementById('map-layer-southeast').classList.contains('built'),
      southeastPlanned: document.getElementById('map-layer-southeast').classList.contains('planned'),
      existingLink: !!document.querySelector('#campaignMap .map-existing-link'),
      existingLabel: document.querySelector('#campaignMap .map-existing-label')?.textContent || '',
      path: document.getElementById('campaignFinalPath').textContent,
      toLabVisible: !!document.getElementById('campaignToLab')
    };
  });
  assert.equal(coopFinal.outcome, 'green');
  assert.match(coopFinal.tone, /tone-green/);
  assert.match(coopFinal.verdict, /Tragfähiger Europa-Kompromiss/);
  assert.ok(coopFinal.text.trim().length > 20);
  assert.match(coopFinal.balance, /-3,8\s*Mrd\.\s*€/);
  assert.match(coopFinal.share, /84\s*%/);
  assert.match(coopFinal.trucks, /10\.200\s+LKW\/Tag/);
  assert.match(coopFinal.support, /100\s*%/);
  assert.equal(coopFinal.layers, '5');
  assert.equal(coopFinal.plannedLayers, '1');
  assert.equal(coopFinal.southeastBuilt, false, 'R6=A: Südost-Ast darf nicht als gebaut erscheinen');
  assert.equal(coopFinal.southeastPlanned, true, 'R6=A: Südost-Ast bleibt geplant/Option');
  assert.equal(coopFinal.existingLink, true, 'Bestehende Rhein-Main-Donau-/KV-Verbindung muss gezeichnet sein');
  assert.match(coopFinal.existingLabel, /Rhein-Main-Donau \/ KV-Bestand/);
  assert.ok(coopFinal.toLabVisible);
  await assertNoJargon(page, 'Kooperativ Abschluss');

  // CTA -> lab tab opens C,C,C,B,C.
  await page.locator('#campaignToLab').click();
  await page.waitForSelector('#labMode:not([hidden])', { timeout: 5000 });
  const labState = await page.evaluate(() => ({
    mode: document.documentElement.dataset.gameMode,
    campaignHidden: document.getElementById('campaignMode').hidden,
    labHidden: document.getElementById('labMode').hidden,
    pathParam: new URLSearchParams(window.location.search).get('path'),
    modeParam: new URLSearchParams(window.location.search).get('mode'),
    nki: document.querySelector('[data-game-kpi="nki"]').textContent,
    history: document.querySelectorAll('[data-game-history-step]').length
  }));
  assert.equal(labState.mode, 'lab');
  assert.equal(labState.campaignHidden, true);
  assert.equal(labState.labHidden, false);
  assert.equal(labState.pathParam, 'C,C,C,B,C');
  assert.equal(labState.modeParam, 'lab');
  assert.equal(labState.history, 5);
  assert.match(labState.nki, /4\.213,9/);

  await context.close();
  activePage = null;

  // 4) Conflict path B,B,C,B,B,B -> backlash event + orange verdict.
  const context2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page2 = await context2.newPage();
  activePage = page2;
  page2.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page2.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });

  await page2.goto(`${baseUrl}/game.html?lang=de`, { waitUntil: 'networkidle' });
  await page2.waitForSelector('#campaignMode:not([hidden])', { timeout: 15000 });
  await assertNoJargon(page2, 'Konflikt Start');

  const conflictChoices = ['B', 'B', 'C', 'B', 'B', 'B'];
  let sawBlockadeBanner = false;
  let conflictLayers = 0;
  for (let round = 0; round < conflictChoices.length; round += 1) {
    const choice = conflictChoices[round];
    await page2.locator(`[data-campaign-option="${choice}"]`).click();
    const state = await page2.evaluate(() => {
      const svg = document.getElementById('campaignMap');
      return {
        round: document.getElementById('campaignRound').dataset.campaignRoundIndex,
        layers: Number(svg.dataset.layersActive),
        warnings: Number(svg.dataset.warnings),
        blockade: svg.dataset.blockade,
        blockadeBanner: !!document.querySelector('#campaignEvents [data-campaign-event="blockade"]') && !document.getElementById('campaignEvents').hidden,
        balance: document.getElementById('campaignBalanceValue').textContent,
        support: document.getElementById('campaignSupportValue').textContent,
        trucks: document.getElementById('campaignTrucksValue').textContent,
        finalVisible: !document.getElementById('campaignFinal').hidden
      };
    });
    assert.equal(state.round, String(round + 1), `Konflikt Runde ${round + 1}: Rundenzähler`);
    assert.ok(state.layers >= conflictLayers, `Konflikt Runde ${round + 1}: Kartenebenen dürfen nicht schrumpfen`);
    conflictLayers = state.layers;
    if (state.blockadeBanner) sawBlockadeBanner = true;
    if (round === 1) {
      assert.ok(state.blockade === 'true' || state.warnings > 0, 'Nach Runde 2 muss der niedrige Rückhalt als Warnung sichtbar werden');
    }
    if (round < 5) assert.equal(state.finalVisible, false, `Konflikt Runde ${round + 1}: Abschluss darf noch nicht sichtbar sein`);
    await assertNoJargon(page2, `Konflikt Runde ${round + 1}`);
  }
  assert.equal(sawBlockadeBanner, true, 'Backlash-Banner „Bürgerprotest & Klagen verzögern den Bau!“ muss im Konfliktpfad erscheinen');

  const conflictFinal = await page2.evaluate(() => {
    const finalEl = document.getElementById('campaignFinal');
    const svg = document.getElementById('campaignMap');
    return {
      outcome: finalEl.dataset.outcome,
      tone: finalEl.className,
      verdict: document.getElementById('campaignFinalVerdict').textContent,
      text: document.getElementById('campaignFinalText').textContent,
      balance: document.getElementById('campaignFinalBalance').textContent,
      share: document.getElementById('campaignFinalShare').textContent,
      trucks: document.getElementById('campaignFinalTrucks').textContent,
      support: document.getElementById('campaignFinalSupport').textContent,
      layers: svg.dataset.layersActive,
      plannedLayers: svg.dataset.layersPlanned,
      southeastBuilt: document.getElementById('map-layer-southeast').classList.contains('built'),
      southeastPlanned: document.getElementById('map-layer-southeast').classList.contains('planned'),
      warnings: Number(svg.dataset.warnings),
      blockade: svg.dataset.blockade,
      finalEventsVisible: !document.getElementById('campaignFinalEvents').hidden,
      finalEventsText: document.getElementById('campaignFinalEvents').textContent
    };
  });
  assert.equal(conflictFinal.outcome, 'orange');
  assert.match(conflictFinal.tone, /tone-orange/);
  assert.match(conflictFinal.verdict, /Technisch mutig, politisch blockiert/);
  assert.ok(conflictFinal.text.trim().length > 20);
  assert.match(conflictFinal.balance, /-12,9\s*Mrd\.\s*€/);
  assert.match(conflictFinal.share, /96\s*%/);
  assert.match(conflictFinal.trucks, /8\.575\s+LKW\/Tag/);
  assert.match(conflictFinal.support, /0\s*%/);
  assert.equal(conflictFinal.layers, '5');
  assert.equal(conflictFinal.plannedLayers, '0');
  assert.equal(conflictFinal.southeastBuilt, true, 'R6=B: Südost-Ast muss als gebaut erscheinen');
  assert.equal(conflictFinal.southeastPlanned, false);
  assert.ok(conflictFinal.warnings >= 1);
  assert.equal(conflictFinal.blockade, 'true');
  assert.equal(conflictFinal.finalEventsVisible, true);
  assert.match(conflictFinal.finalEventsText, /Bürgerprotest/);
  await assertNoJargon(page2, 'Konflikt Abschluss');

  // Restart resets the campaign cleanly.
  await page2.locator('#campaignRestartFinal').click();
  const restarted = await page2.evaluate(() => ({
    finalHidden: document.getElementById('campaignFinal').hidden,
    round: document.getElementById('campaignRound').dataset.campaignRoundIndex,
    balance: document.getElementById('campaignBalanceValue').textContent,
    layers: document.getElementById('campaignMap').dataset.layersActive,
    historyDone: document.querySelectorAll('#campaignHistoryList .done').length
  }));
  assert.equal(restarted.finalHidden, true);
  assert.equal(restarted.round, '0');
  assert.match(restarted.balance, /0,0\s*Mrd\.\s*€/);
  assert.equal(restarted.layers, '0');
  assert.equal(restarted.historyDone, 0);

  // R1=C without harbor connection: Nürnberg node not fully active + R2 damping hint.
  await page2.locator('[data-campaign-option="C"]').click();
  const afterR1C = await page2.evaluate(() => ({
    nurnbergActive: document.getElementById('map-node-nuernberg').classList.contains('is-active'),
    nurnbergMissing: document.getElementById('map-node-nuernberg').classList.contains('is-missing'),
    harborMarker: document.querySelector('.map-marker[data-marker="harbor_missing"]').classList.contains('is-active')
  }));
  assert.equal(afterR1C.nurnbergActive, false, 'R1=C: Nürnberg-Hafen darf nicht voll angebunden leuchten');
  assert.equal(afterR1C.nurnbergMissing, true);
  assert.equal(afterR1C.harborMarker, true);
  await page2.locator('[data-campaign-option="A"]').click();
  const afterHarborDamping = await page2.evaluate(() => ({
    trucks: document.getElementById('campaignTrucksValue').textContent,
    eventVisible: !document.getElementById('campaignEvents').hidden,
    eventText: document.getElementById('campaignEvents').textContent,
    nurnbergActive: document.getElementById('map-node-nuernberg').classList.contains('is-active')
  }));
  assert.match(afterHarborDamping.trucks, /2\.200\s+LKW\/Tag/, 'R1=C + R2=A: 600 + (2400 - 800) = 2.200 LKW/Tag');
  assert.equal(afterHarborDamping.eventVisible, true);
  assert.match(afterHarborDamping.eventText, /Nürnberg-Hafen fehlt noch als Quellpunkt/);
  assert.equal(afterHarborDamping.nurnbergActive, false);
  await assertNoJargon(page2, 'Hafen fehlt');

  // Deep link ?mode=lab opens the strategy lab directly.
  await page2.goto(`${baseUrl}/game.html?mode=lab&lang=de`, { waitUntil: 'networkidle' });
  await page2.waitForSelector('#labMode:not([hidden])', { timeout: 10000 });
  const directLab = await page2.evaluate(() => ({
    mode: document.documentElement.dataset.gameMode,
    campaignHidden: document.getElementById('campaignMode').hidden,
    labHidden: document.getElementById('labMode').hidden,
    round: document.getElementById('gameRound').dataset.gameRoundIndex
  }));
  assert.equal(directLab.mode, 'lab');
  assert.equal(directLab.campaignHidden, true);
  assert.equal(directLab.labHidden, false);

  await context2.close();
  activePage = null;

  // Calibrated surrogate UI hook: provenance badge + round 3 calibration note (route-injected fixture).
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
  const badge = await page3.evaluate(() => ({
    hidden: document.getElementById('campaignCalibrationBadge').hidden,
    text: document.getElementById('campaignCalibrationBadge').textContent,
    noteHidden: document.getElementById('campaignCalibrationNote').hidden,
    sumoHidden: document.getElementById('campaignSumoBadge').hidden,
    sumoText: document.getElementById('campaignSumoBadge').textContent
  }));
  assert.equal(badge.hidden, false, 'Kalibriertes Surrogat muss Provenance-Badge anzeigen');
  assert.match(badge.text, /Stromnetz-Daten kalibriert mit PyPSA-Eur 8760 h/);
  assert.equal(badge.noteHidden, true);
  assert.equal(badge.sumoHidden, false, 'Kalibriertes SUMO-Surrogat muss Verkehrsfluss-Badge anzeigen');
  assert.match(badge.sumoText, /Verkehrsfluss kalibriert mit SUMO Baulos 0/);
  await assertNoJargon(page3, 'Kalibriert Start');
  await page3.locator('[data-campaign-option="A"]').click();
  await page3.locator('[data-campaign-option="A"]').click();
  const round3 = await page3.evaluate(() => ({
    round: document.getElementById('campaignRound').dataset.campaignRoundIndex,
    noteHidden: document.getElementById('campaignCalibrationNote').hidden,
    note: document.getElementById('campaignCalibrationNote').textContent,
    sumoTitle: document.getElementById('campaignSumoBadge').title
  }));
  assert.equal(round3.round, '2');
  assert.match(round3.sumoTitle, /75\s*%/);
  assert.equal(round3.noteHidden, false, 'Runde 3 muss den kalibrierten Redispatch-Hinweis zeigen');
  assert.match(round3.note, /\+0,91\s*Mrd\.\s*€/);
  await assertNoJargon(page3, 'Kalibriert Runde 3');
  await page3.locator('[data-campaign-option="A"]').click();
  const afterRound3 = await page3.evaluate(() => ({
    round: document.getElementById('campaignRound').dataset.campaignRoundIndex,
    noteHidden: document.getElementById('campaignCalibrationNote').hidden
  }));
  assert.equal(afterRound3.round, '3');
  assert.equal(afterRound3.noteHidden, true, 'Kalibrierungshinweis gilt nur für Runde 3');
  await context3.close();
  activePage = null;

  assert.deepEqual(errors, [], `Browserfehler aufgetreten:\n${errors.join('\n')}`);
  console.log('PASS: Kampagnen-Smoke-Test (Standard=Kampagne, kein Fachjargon, 6 Runden kooperativ→grün, Konfliktpfad→Backlash+orange, Karte/Balken aktualisiert, CTA→Labor C,C,C,B,C, kalibriertes Badge/Runde-3-Hinweis, 0 Errors)');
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
