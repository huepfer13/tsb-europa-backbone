// tests/campaign_smoke.mjs
// Browser + engine smoke test for the network-building campaign with quarterly
// cash simulation, parallel construction, stakeholder payouts and buybacks.
// Run: node tests/campaign_smoke.mjs (requires playwright; npm i --no-save playwright)
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import {
  createInitialCampaignState, startCampaignProject, stepQuarter, advanceQuarters,
  buybackPillars, getBuybackOptions, evaluateNetworkCampaign,
  setCampaignTariff, setProjectBuildMode, setProjectFinancingMix,
  setCampaignDynamicWorld, resolveCampaignEvent
} from '../js/game_campaign.mjs';
import { evaluateFreeBuildPlan } from '../js/evaluate_free_build.mjs';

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
const campaignEventsData = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/campaign_events.json'), 'utf8'));
// Multi-utility cockpit summary must stay plain-language (MU-14 / jargon gate).
{
  const freeOut = evaluateFreeBuildPlan({
    hubs: ['core_west', 'hub_north'],
    corridors: [{ fromHubId: 'core_west', toHubId: 'hub_north', lengthKm: 120 }],
    anchors: { core_west: ['concrete_plant'], hub_north: ['port'] },
    multiUtility: {
      darkFiber: { enabled: true, activeLengthKm: 100, contractedIruShare: 0.4 },
      converterWasteHeat: { enabled: true, stations: [{ hubId: 'core_west', converterGw: 2, localNetworkDistanceKm: 8, offtakeContracted: true }] },
      h2Co2Row: { enabled: true, reservedLengthKm: 100, commodity: 'h2', externalFidConfirmed: true }
    }
  });
  const plainRe = /\b(CAPEX|DSCR|FNPV|NKI|BCR|IRU|Haircut|KKS|ATEX|Seveso|FID|SPV|Spill)\b|A1\s*[–-]\s*A3/i;
  for (const entry of freeOut.cockpitSummary) {
    const text = [entry.headline, entry.effectNote, entry.riskNote].join(' ');
    assert.equal(plainRe.test(text), false, `Fachkürzel im Multi-Utility-Cockpit: ${text}`);
  }
}
let engineState = createInitialCampaignState(campaignData);
assert.equal(engineState.current_quarter_label, 'Q1 2027');
assert.equal(engineState.max_build_slots, 2);
assert.equal(engineState.project_account_mio, 500);
assert.equal(campaignData.quarterly.max_quarters, 96, 'Zeithorizont bis Q4 2050');
assert.equal(engineState.metrics.co2_net_mio_t_per_year, 0.423, 'CO2-Ausgangsbilanz aus Korridorbasis abgeleitet');
assert.equal(engineState.metrics.co2_net_mio_t_per_year <= 0, false);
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
assert.ok(state6.flows.lifecycle_reserve_mio > 0, 'Betrieb muss Lebenszyklus-/Rückbau-Rücklage zahlen');
assert.ok(state6.cumulative.lifecycle_reserve_mio > 0);
assert.ok(Number.isFinite(state6.present_value_net_mio), 'Diskontierter Netto-Cashflow muss geführt werden');
assert.ok(Number.isFinite(state6.flows.discounted_net_change_mio));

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
assert.equal(bb.history[bb.history.length - 1].event_type, 'buyback', 'Rückkauf muss als History-Snapshot protokolliert werden');
assert.equal(bb.history[bb.history.length - 1].buyback.buyback_pct, 0.25);
const bbNext = stepQuarter(bb, campaignData);
assert.ok(Math.abs(bbNext.stakeholder_income_landowners_mio - leaseBefore * 0.75) < 1e-6, 'Pacht muss im Folgequartal exakt um 25 % sinken');
assert.ok(Math.abs(bbNext.stakeholder_income_municipalities_mio - municipalBefore) < 1e-6, 'Gewerbesteuer darf durch Rückkauf nicht sinken');
assert.equal(bbNext.metrics.support_pct >= bb.metrics.support_pct, true, 'Laufende Gewerbesteuer stabilisiert den Rückhalt');
// 96-Quartal-Cashflow-Konservierung inkl. Lebenszyklus-Rücklage und Diskontierung.
const longRun = advanceQuarters(bbNext, 96, campaignData, { stopOnCompletion: false });
assert.equal(longRun.timeline_complete, true);
assert.ok(longRun.cumulative.lifecycle_reserve_mio > 0, 'Rücklage läuft über den gesamten 96-Quartal-Horizont');
assert.ok(Number.isFinite(longRun.present_value_net_mio) && longRun.present_value_net_mio !== 0);
const cumIn = longRun.cumulative.own_revenue_mio + longRun.cumulative.funding_mio;
const cumOut = longRun.cumulative.construction_cost_mio + longRun.cumulative.operating_opex_mio
  + longRun.cumulative.stakeholder_landowners_mio + longRun.cumulative.stakeholder_investors_mio
  + longRun.cumulative.stakeholder_municipalities_mio + longRun.cumulative.lifecycle_reserve_mio
  + longRun.cumulative.buyback_mio;
assert.ok(Math.abs(longRun.project_account_mio - (500 + cumIn - cumOut)) < 0.05,
  'Projektkonto = Startkonto + kumulierte Einnahmen − kumulierte Ausgaben inkl. Rücklage/Rückkauf');

// Operative Regler: Tarif, Bautempo, Finanzierungsmix und deterministische Ereignisse.
const tariffLow = setCampaignTariff(state6, 20, campaignData);
const tariffHigh = setCampaignTariff(state6, 35, campaignData);
assert.ok(tariffLow.metrics.trucks_off_road > state6.metrics.trucks_off_road, 'Niedriger Tarif verlagert mehr LKW');
assert.ok(tariffLow.metrics.co2_net_mio_t_per_year < state6.metrics.co2_net_mio_t_per_year);
assert.ok(tariffHigh.metrics.trucks_off_road < state6.metrics.trucks_off_road, 'Hoher Tarif lässt mehr LKW auf der Straße');
const lowTariffStep = stepQuarter(tariffLow, campaignData);
assert.ok(lowTariffStep.flows.own_revenue_mio < state6.flows.own_revenue_mio, 'Niedriger Tarif senkt die eigenen Einnahmen');

let paceBase = startCampaignProject(createInitialCampaignState(campaignData), 'baulos_0a_feucht_nbg', campaignData);
let paceNormal = paceBase;
let paceExpress = setProjectBuildMode(paceBase, 'baulos_0a_feucht_nbg', 'express', campaignData);
for (let i = 0; i < 3; i += 1) {
  paceNormal = stepQuarter(paceNormal, campaignData);
  paceExpress = stepQuarter(paceExpress, campaignData);
}
assert.equal(paceNormal.projects.baulos_0a_feucht_nbg.status, 'building');
assert.equal(paceExpress.projects.baulos_0a_feucht_nbg.status, 'operating', 'Eiltempo halbiert die Bauzeit');
const pacePaused = setProjectBuildMode(paceBase, 'baulos_0a_feucht_nbg', 'pause', campaignData);
const pausedStep = stepQuarter(pacePaused, campaignData);
assert.equal(pausedStep.projects.baulos_0a_feucht_nbg.progress_quarters, 0, 'Pause stoppt den Baufortschritt');
assert.equal(pausedStep.flows.construction_cost_mio, 0, 'Pause spart sofort Baukosten');

let sceMix = setProjectFinancingMix(createInitialCampaignState(campaignData), 'baulos_0a_feucht_nbg', 'sce', campaignData);
sceMix = startCampaignProject(sceMix, 'baulos_0a_feucht_nbg', campaignData);
for (let i = 0; i < 6; i += 1) sceMix = stepQuarter(sceMix, campaignData);
assert.ok(sceMix.cumulative.sce_financing_mio > 0, 'Bürger-SCE trägt Baufinanzierung');
assert.ok(sceMix.stakeholder_income_investors_mio > 0, 'Bürger-SCE erhält laufende Rendite');
assert.ok(sceMix.metrics.state_share_pct < state6.metrics.state_share_pct, 'Mehr SCE senkt den Staatsanteil');
assert.ok(sceMix.metrics.support_pct > state6.metrics.support_pct, 'Bürger-SCE stärkt den Rückhalt');

let dynA = createInitialCampaignState(campaignData, null, { dynamicWorld: true, seed: '2027', eventsData: campaignEventsData });
let dynB = createInitialCampaignState(campaignData, null, { dynamicWorld: true, seed: '2027', eventsData: campaignEventsData });
dynA = startCampaignProject(dynA, 'baulos_0a_feucht_nbg', campaignData);
dynB = startCampaignProject(dynB, 'baulos_0b_regensburg', campaignData);
dynA = advanceQuarters(dynA, 4, campaignData, { stopOnCompletion: true, eventsData: campaignEventsData });
dynB = advanceQuarters(dynB, 4, campaignData, { stopOnCompletion: true, eventsData: campaignEventsData });
assert.ok(dynA.events.pending, 'Dynamische Welt löst deterministisch eine Ereigniskarte aus');
assert.equal(dynA.events.pending.event_id, 'reichswald_buergerinitiative');
const pendingId = dynA.events.pending.event_id;
const pendingChoice = dynA.events.pending.choices[0].id;
assert.throws(() => startCampaignProject(dynA, 'corridor_prag', campaignData), /offenes Ereignis/);
assert.throws(() => stepQuarter(dynA, campaignData), /offenes Ereignis/);
const beforeEventMetrics = { ...dynA.metrics };
const afterEvent = resolveCampaignEvent(dynA, pendingId, pendingChoice, campaignData);
assert.equal(afterEvent.events.pending, null);
assert.equal(afterEvent.events.resolved.length, 1);
assert.equal(afterEvent.events.resolved[0].event_id, pendingId);
assert.ok(afterEvent.metrics.support_pct > beforeEventMetrics.support_pct, 'Schallschutz-/Ökopaket stärkt Rückhalt');
assert.ok(afterEvent.project_account_mio < dynA.project_account_mio, 'Ökopaket kostet Kasse');
const disabledDyn = setCampaignDynamicWorld(dynA, { enabled: false, seed: '2027' }, campaignData, null, campaignEventsData);
assert.equal(disabledDyn.events.enabled, false);
assert.equal(disabledDyn.events.pending, null);
void dynB;

// P0 Logik-Checks: early_overstretch bestraft, Pause ohne Bilanzgeschenk, Staatsanteil-Regel aktiv.
const suedost = campaignData.actions.find((a) => a.id === 'corridor_suedost');
const earlyEffect = (suedost.conditional_effects || []).find((e) => e.id === 'early_overstretch');
assert.ok(earlyEffect && Object.keys(earlyEffect.effects || {}).length > 0, 'early_overstretch braucht eine reale Wirkung');
const pauseAction = campaignData.actions.find((a) => a.id === 'konsolidieren_stopp');
assert.ok((pauseAction.effects.balance_mrd || 0) <= 0, 'Pause darf kein positives Bilanzgeschenk erzeugen');
const noActionState = advanceQuarters(createInitialCampaignState(campaignData), campaignData.quarterly.max_quarters, campaignData, { stopOnCompletion: false });
assert.equal(noActionState.timeline_complete, true);
assert.match(noActionState.current_quarter_label, /Q4 2050/);
assert.ok(noActionState.metrics.state_share_pct >= campaignData.outcomes.thresholds.red_high_state_share_pct);
assert.equal(noActionState.outcome.id, 'red', 'Hoher Staatsanteil muss das Urteil rot setzen');
assert.equal(noActionState.outcome.co2_neutral, false, 'Ohne Ausbau bleibt die CO2-Bilanz 2050 nicht neutral');
assert.ok(noActionState.metrics.co2_net_mio_t_per_year > 0);

// CO2-Neutralität 2050 ist erreichbar, aber nicht automatisch: Sechs Ausbauschritte mit hoher CO2-Wirkung treffen das Ziel,
// eine Variante ohne Duisport-Hub verfehlt es knapp.
const neutralSeq = ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg', 'upgrade_525kv_sce', 'corridor_prag', 'corridor_wien', 'hub_west_duisport'];
const neutralResult = evaluateNetworkCampaign(neutralSeq, campaignData);
assert.ok(neutralResult.metrics.co2_net_mio_t_per_year <= 0, 'CO2-neutraler Pfad');
assert.equal(neutralResult.outcome.co2_neutral, true);
assert.equal(neutralResult.outcome.id, 'green', 'CO2-Neutralität ist Voraussetzung für das grüne Urteil');
const nonNeutralSeq = ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg', 'upgrade_525kv_sce', 'corridor_prag', 'corridor_wien', 'corridor_suedost'];
const nonNeutralResult = evaluateNetworkCampaign(nonNeutralSeq, campaignData);
assert.ok(nonNeutralResult.metrics.co2_net_mio_t_per_year > 0, 'Pfad ohne Duisport verfehlt CO2-Neutralität');
assert.equal(nonNeutralResult.outcome.co2_neutral, false);
assert.notEqual(nonNeutralResult.outcome.id, 'green');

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

const FORBIDDEN = /\b(NKI|BCR|DSCR|FNPV|CAPEX|OPEX|IRU|Haircut|KKS|ATEX|Seveso|FID|SPV|Spill|localStorage)\b|A1\s*[–-]\s*A3|State-Machine/i;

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
  await context.route('https://api.github.com/**', (route) => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ sha: '0123456789abcdef0123456789abcdef01234567' })
  }));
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
    existingLabel: document.querySelector('#campaignMap .map-existing-label')?.textContent || '',
    chartEmptyVisible: !document.getElementById('campaignCostEmpty').hidden,
    co2: document.getElementById('campaignCo2Value').textContent,
    co2Sub: document.getElementById('campaignCo2Sub').textContent
  }));
  assert.equal(initial.quarter, 'Q1 2027');
  assert.match(initial.slots, /0 \/ 2/);
  assert.match(initial.account, /500,0\s*Mio\.\s*€/);
  assert.match(initial.balance, /0,0\s*Mrd\.\s*€/);
  assert.match(initial.trucks, /^0\s+LKW\/Tag$/);
  assert.match(initial.support, /55\s*%/);
  assert.match(initial.co2, /0,42\s*Mio\.\s*t\s*CO₂\/Jahr/);
  assert.match(initial.co2Sub, /2050/);
  assert.deepEqual(initial.available.sort(), ['baulos_0a_feucht_nbg', 'baulos_0b_regensburg']);
  assert.equal(initial.suedoastBuilt, false, 'Südost-Ast darf zu Beginn nicht gebaut sein');
  assert.equal(initial.suedoastLocked, true);
  assert.equal(initial.existingLink, true);
  assert.match(initial.existingLabel, /RMD-Kanal/);
  assert.equal(initial.chartEmptyVisible, true, 'Kosten-Diagramm zeigt initial den Leerzustand');

  // Start 0a via click on the SVG map layer, 0b via the action card.
  await page.locator('#map-layer-0a').dispatchEvent('click');
  await page.locator('[data-campaign-action="baulos_0b_regensburg"]').click();
  const parallel = await page.evaluate(() => ({
    slots: document.getElementById('campaignSlotsLabel').textContent,
    builds: [...document.querySelectorAll('#campaignActiveBuilds .campaign-build-item')].map((el) => el.getAttribute('data-campaign-build-action')),
    available: document.querySelectorAll('.campaign-option.state-available').length,
    layer0aBuilding: document.getElementById('map-layer-0a').classList.contains('building'),
    layer0bBuilding: document.getElementById('map-layer-0b').classList.contains('building'),
    chartCircles: document.querySelectorAll('#campaignCostChart circle').length,
    chartSummary: document.getElementById('campaignCostSummary').textContent
  }));
  assert.match(parallel.slots, /2 \/ 2/);
  assert.equal(parallel.builds.length, 2);
  assert.equal(parallel.available, 0);
  assert.equal(parallel.layer0aBuilding, true);
  assert.equal(parallel.layer0bBuilding, true);
  assert.ok(parallel.chartCircles > 0, 'Kosten-Diagramm muss Prognosepunkte rendern');
  assert.match(parallel.chartSummary, /Prognose nächste 8 Quartale/, 'Kosten-Diagramm muss eine Prognose ausweisen');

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
    buybackButton: !!document.querySelector('[data-campaign-buyback="baulos_0a_feucht_nbg"]'),
    co2: document.getElementById('campaignCo2Value').textContent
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
  assert.match(afterSix.co2, /0,34\s*Mio\.\s*t\s*CO₂\/Jahr/);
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
  // (Timeline horizon 96 quarters bis Q4 2050 remains; only verify button works and stops on events/completion.)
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
    layer0aBuilt: document.getElementById('map-layer-0a').classList.contains('built'),
    co2: document.getElementById('campaignCo2Value').textContent
  }));
  assert.equal(restarted.quarter, 'Q1 2027');
  assert.match(restarted.account, /500,0\s*Mio\.\s*€/);
  assert.equal(restarted.builds, 0);
  assert.equal(restarted.layer0aBuilt, false);
  assert.match(restarted.co2, /0,42\s*Mio\.\s*t\s*CO₂\/Jahr/);

  // Operative Regler im Kampagnen-Cockpit: Panel vorhanden, Tarif-Slider reagiert.
  assert.equal(await page.locator('#campaignOperationalPanel').isVisible(), true);
  await page.locator('#campaignTariff').evaluate((el) => { el.value = '20'; el.dispatchEvent(new Event('input', { bubbles: true })); });
  assert.match(await page.locator('#campaignTariffOut').textContent(), /20,0\s*ct\/km/);
  await assertNoJargon(page, 'Operative Regler');
  await page.locator('#campaignRestartQuarter').click();

  // Europa-Erweiterung: 195 Hubs (41 Kern + 39 Erweiterung + 20 Spedition + 59 Top-100 + 25 Stützpunkte + 11 Mega/Bahn) und 275 spielbare Korridore.
  await page.locator('#tabEurope').click();
  await page.waitForSelector('#europeMode:not([hidden])', { timeout: 5000 });
  const europeInitial = await page.evaluate(() => ({
    mode: document.documentElement.dataset.gameMode,
    hubs: document.querySelectorAll('#europeMap .europe-hub').length,
    routes: document.querySelectorAll('#europeMap .europe-route-path').length,
    cards: document.querySelectorAll('#europeRouteList .europe-route-card').length,
    chapters: document.querySelectorAll('#europeChapter option').length,
    connected: document.getElementById('europeKpiConnected').textContent,
    solver: document.getElementById('europeSolverStatus').textContent,
    summary: document.getElementById('europeNetworkSummary').textContent
  }));
  assert.equal(europeInitial.mode, 'europe');
  assert.equal(europeInitial.hubs, 195, 'Europa-Karte muss 195 Hubs rendern');
  assert.equal(europeInitial.routes, 275, 'Europa-Karte muss 275 Korridore rendern');
  assert.equal(europeInitial.cards, 275, 'Alle 275 Routen sind als spielbare Karten gelistet');
  assert.equal(europeInitial.chapters, 16, 'Alle Kapitel + 5 Top-100-Cluster + Speditions-/Stützpunkt-/Mega-/Zwangs-Korridor-Kapitel');
  assert.match(europeInitial.connected, /^0\s*\/\s*195$/);
  assert.match(europeInitial.solver, /0 wirtschaftlich tragfähig/);
  assert.ok(await page.locator('#europeSolverWarning').isVisible(), 'Warnhinweis zur Auslastungs-/Anschlusspriorisierung muss sichtbar sein');
  assert.match(europeInitial.summary, /0 von 195 Hubs angeschlossen/);
  const europeLayers = await page.evaluate(() => ({
    campuses: document.querySelectorAll('#europeCampusList [data-europe-campus]').length,
    support: document.querySelectorAll('#europeSupportList [data-europe-support]').length,
    generators: document.querySelectorAll('#europeGeneratorList [data-europe-generator]').length,
    megaClusters: document.querySelectorAll('#europeMegaList [data-europe-mega-cluster]').length,
    strategicNetworks: document.querySelectorAll('#europeMegaList [data-europe-strategic-network]').length,
    forcedCorridors: document.querySelectorAll('#europeForcedList [data-europe-forced-corridor]').length,
    forcedSummary: document.getElementById('europeForcedSummary').textContent,
    forcedPaths: document.querySelectorAll('#europeMap .europe-forced-path').length,
    generatorSummary: document.getElementById('europeGeneratorsSummary').textContent,
    generatorKpi: document.getElementById('europeKpiGenerators').textContent
  }));
  assert.equal(europeLayers.campuses, 26, '26 Speditions-Campusse sichtbar');
  assert.equal(europeLayers.support, 25, '25 regionale Stützpunkte sichtbar');
  assert.equal(europeLayers.generators, 50, '50 Großlager-/Industrieanker sichtbar');
  assert.equal(europeLayers.megaClusters, 8, '8 Mega-Cluster sichtbar');
  assert.equal(europeLayers.strategicNetworks, 2, 'Dachser- und DB-Cargo-Netzwerk sichtbar');
  assert.equal(europeLayers.forcedCorridors, 6, '6 Lkw-Zwangs-Korridore sichtbar');
  assert.equal(europeLayers.forcedPaths, 6, '6 Zwangs-Korridore auf der Karte');
  assert.match(europeLayers.forcedSummary, /LKW\/Tag/);
  assert.match(europeLayers.generatorSummary, /LKW\/Tag/);
  assert.match(europeLayers.generatorKpi, /\d+\s*\/\s*50/);
  await page.locator('#europeChapter').selectOption('chap_forwarder');
  const europeChapter = await page.evaluate(() => ({
    cards: document.querySelectorAll('#europeRouteList .europe-route-card').length,
    dimmed: document.querySelectorAll('#europeMap .europe-route-path.is-dimmed').length
  }));
  assert.equal(europeChapter.cards, 22, 'Speditionskapitel zeigt 22 Speditionsrouten');
  assert.ok(europeChapter.dimmed > 0, 'Nicht gewählte Kapitel werden auf der Karte gedimmt');
  await page.locator('#europeRouteList .europe-route-card').first().click();
  const europeSelected = await page.evaluate(() => ({
    connected: document.getElementById('europeKpiConnected').textContent,
    selectedCards: document.querySelectorAll('#europeRouteList .europe-route-card.is-selected').length,
    selectedPaths: document.querySelectorAll('#europeMap .europe-route-path.is-selected').length,
    summary: document.getElementById('europeNetworkSummary').textContent
  }));
  assert.match(europeSelected.connected, /^2\s*\/\s*195$/);
  assert.equal(europeSelected.selectedCards, 1);
  assert.equal(europeSelected.selectedPaths, 1);
  assert.match(europeSelected.summary, /LKW\/Tag/);
  await page.locator('#europeSolverApply').click();
  const europeSolver = await page.evaluate(() => ({
    routes: document.getElementById('europeKpiRoutes').textContent,
    selectedCards: document.querySelectorAll('#europeRouteList .europe-route-card.is-selected').length,
    connected: document.getElementById('europeKpiConnected').textContent
  }));
  assert.match(europeSolver.routes, /8\s*\/\s*275/);
  assert.ok(europeSolver.selectedCards > 0);
  assert.match(europeSolver.connected, /^10\s*\/\s*195$/);
  await assertNoJargon(page, 'Europa 195 Hubs');
  await page.locator('#europeReset').click();
  const europeReset = await page.evaluate(() => ({
    routes: document.getElementById('europeKpiRoutes').textContent,
    connected: document.getElementById('europeKpiConnected').textContent
  }));
  assert.match(europeReset.routes, /0\s*\/\s*275/);
  assert.match(europeReset.connected, /^0\s*\/\s*195$/);

  // Freier Aufbau-Explorer: Knoten/Korridor hinzufügen, auswerten, Schema-2.2.0-Export prüfen.
  await page.locator('#tabFree').click();
  await page.waitForSelector('#freeMode:not([hidden])', { timeout: 5000 });
  await page.fill('#freeHubId', 'test_hub');
  await page.locator('#freeAddHub').click();
  await page.selectOption('#freeFromHub', 'regensburg_hafen');
  await page.selectOption('#freeToHub', 'test_hub');
  await page.locator('#freeAddCorridor').click();
  await page.check('#freeDarkFiber');
  await page.fill('#freeDarkFiberKm', '50');
  await page.fill('#freeDarkFiberShare', '0.5');
  await page.selectOption('#freeWasteHub', 'test_hub');
  await page.check('#freeWasteOfftake');
  await page.locator('#freeAddWasteHeat').click();
  await page.check('#freeH2Row');
  await page.fill('#freeH2RowKm', '40');
  await page.check('#freeH2Decoupled');
  await page.selectOption('#freeH2Kks', 'verified');
  await page.locator('#freeEvaluateBtn').click();
  const free = await page.evaluate(() => ({
    mode: document.documentElement.dataset.gameMode,
    cards: document.querySelectorAll('#freeResults .free-result').length,
    resultText: document.getElementById('freeResults').textContent,
    status: document.getElementById('freeStatus').textContent,
    exportText: document.getElementById('freeExportJson').value
  }));
  assert.equal(free.mode, 'free');
  assert.equal(free.cards, 4, 'Vier getrennte Achsen müssen dargestellt werden');
  assert.match(free.resultText, /Rückflussdeckung Basis/);
  assert.match(free.resultText, /Verlagerte LKW pro Tag/);
  assert.match(free.resultText, /Angeschlossene Knoten/);
  assert.match(free.resultText, /Umsetzungsreife/);
  assert.match(free.status, /Auswertung lokal fertig/);
  const exported = JSON.parse(free.exportText);
  assert.equal(exported.schema_version, '2.2.0');
  assert.equal(exported.engine_commit, '0123456789abcdef0123456789abcdef01234567');
  assert.equal(exported.seed, 42);
  assert.ok(exported.actions.some((a) => a.type === 'build_hub' && a.hubId === 'test_hub'));
  assert.ok(exported.actions.some((a) => a.type === 'build_corridor' && a.fromHubId === 'regensburg_hafen' && a.toHubId === 'test_hub'));
  assert.ok(exported.actions.some((a) => a.type === 'set_waste_heat_station' && a.hubId === 'test_hub'));
  assert.ok(exported.actions.some((a) => a.type === 'reserve_h2_row' && a.kksAssessmentStatus === 'verified'));
  assert.equal(exported.claimed_summary.bankability.debt_sizing_basis, 'base_only');
  assert.equal(exported.claimed_summary.regional_pull.additional_hub_pull_included, false);
  assert.equal(exported.claimed_summary.execution_readiness.permitting_risk_level, 'moderate');
  const tmpPayload = path.join(os.tmpdir(), `free-explorer-export-${process.pid}-${Date.now()}.json`);
  const tmpIndex = path.join(os.tmpdir(), `free-explorer-index-${process.pid}-${Date.now()}.json`);
  fs.writeFileSync(tmpPayload, free.exportText, 'utf8');
  try {
    const verifiedOut = execFileSync(process.execPath, [
      'scripts/verify_community_run.mjs', '--input', tmpPayload, '--index', tmpIndex,
      '--verify-commit', exported.engine_commit
    ], { cwd: process.cwd(), encoding: 'utf8' });
    assert.match(verifiedOut, /"status": "verified"/);
  } finally {
    try { fs.unlinkSync(tmpPayload); } catch { /* ignore */ }
    try { fs.unlinkSync(tmpIndex); } catch { /* ignore */ }
  }
  await assertNoJargon(page, 'Freier Aufbau');

  // Schema-2.2.0-Grenzen: ungültige Eingaben dürfen keinen ungültigen Export erzeugen.
  await page.check('#freeDarkFiber');
  await page.fill('#freeDarkFiberKm', '50');
  await page.fill('#freeDarkFiberShare', '2');
  await page.locator('#freeEvaluateBtn').click();
  const invalidFree = await page.evaluate(() => ({
    status: document.getElementById('freeStatus').textContent,
    exportText: document.getElementById('freeExportJson').value,
    cards: document.querySelectorAll('#freeResults .free-result').length
  }));
  assert.match(invalidFree.status, /Gebuchter Glasfaseranteil/);
  assert.equal(invalidFree.exportText, '');
  assert.equal(invalidFree.cards, 0);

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
    power_grid_pypsa: {
      status: 'calibrated',
      model_class: 'pypsa_23zone_overlay',
      scope: '23_zone_8760h_dc_lopf_not_full_pypsa_eur',
      provenance: {
        pypsa_version: '0.31.1', solver: 'highs', solver_method: 'dual_simplex', weather_year: 2019, snapshots: 8760, seed: 20261227,
        input_manifest_sha256: 'a'.repeat(64), artifact_sha256: 'b'.repeat(64), generated_at_utc: '2026-12-28T12:00:00Z'
      },
      metrics: {
        redispatch_relief_gwh_a: 22316.634, redispatch_relief_mio_a: 2677.996, system_cost_delta_mio_a: 5383.759,
        curtailment_reduction_gwh_a: 7891.288, pv_self_consumption_8760h_pct: 100.0, pv_load_coverage_8760h_pct: 18.2,
        max_loading_ac_n0_pct: 100.0, max_loading_ac_n1_pct: 100.0, max_loading_converter_n0_pct: 100.0,
        max_loading_converter_n1_pct: 100.0, n1_overloaded_hours_count: 0, n1_worst_contingency_id: 'ac_de_ch'
      }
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
        { tsb_shift_pct: 25, trucks_shifted_day: 1800, avg_speed_gain_kmh: 3.5, delay_hours_saved_a: 1750.0, delay_saved_share_of_baseline_pct: 18.4, insertion_queue_max_trucks: 4300 },
        { tsb_shift_pct: 55, trucks_shifted_day: 3600, avg_speed_gain_kmh: 8.2, delay_hours_saved_a: 3875.0, delay_saved_share_of_baseline_pct: 40.8, insertion_queue_max_trucks: 3100 },
        { tsb_shift_pct: 75, trucks_shifted_day: 4800, avg_speed_gain_kmh: 11.0, delay_hours_saved_a: 5250.0, delay_saved_share_of_baseline_pct: 55.3, insertion_queue_max_trucks: 2300 }
      ],
      interpretation: {
        scope: 'road_relief_sensitivity_not_tsb_track_capacity',
        capacity_cap_lkw_eq_per_day: 5760,
        capacity_cap_note: 'Die 55-%- und 75-%-Szenarien liegen oberhalb der kapazitätsgedeckelten TSB-Grenze von 5.760 LKW-Äq./Tag je Doppelspur; die Shift-Kurven beschreiben Straßen-Entlastungssensitivitäten.',
        time_savings_note: 'Die Verzögerungsersparnis ist real und messbar, aber ökonomisch klein und schließt die Reverse-CBA-Lücke nicht.'
      }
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
    noteHidden: document.getElementById('campaignCalibrationNote').hidden,
    noteText: document.getElementById('campaignCalibrationNote').textContent
  }));
  assert.equal(badges.powerHidden, false, 'Kalibriertes PyPSA-Surrogat muss Badge anzeigen');
  assert.match(badges.powerText, /PyPSA 23 Zonen \(8760 h, nicht bilanziert\)/);
  assert.equal(badges.sumoHidden, false, 'Kalibriertes SUMO-Surrogat muss Badge anzeigen');
  assert.match(badges.sumoText, /SUMO-Verkehrsflussdaten \(nur Anzeige/);
  assert.match(badges.sumoTitle, /25\s*%/);
  assert.equal(badges.noteHidden, false, 'Nicht-Anspruch-Hinweis muss sichtbar sein');
  assert.match(badges.noteText, /2\.678,0 Mio\. €\/a/);
  assert.match(badges.noteText, /nicht in der Kampagnenbilanz enthalten/);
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
    balanceEffect: document.getElementById('campaignCalibrationNote').dataset.campaignBalanceEffect,
    overlayScope: document.getElementById('campaignCalibrationNote').dataset.overlayScope
  }));
  assert.equal(note.hidden, false, 'Nicht-Anspruch-Hinweis bleibt nach Fertigstellung sichtbar');
  assert.match(note.text, /2\.678,0 Mio\. €\/a/);
  assert.match(note.text, /nicht in der Kampagnenbilanz enthalten/);
  assert.equal(note.balanceEffect, 'unmodeled_non_claim');
  assert.equal(note.overlayScope, '23_zone_8760h_dc_lopf_not_full_pypsa_eur');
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
