// tests/director_smoke.mjs
// Dry-run smoke test for storyboard compiler + deterministic director layer in game.html.
// Run: node tests/director_smoke.mjs (requires playwright; npm i --no-save playwright)
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { chromium } from 'playwright';
import { formatMetricValue } from '../scripts/compile_storyboard.mjs';

const ROOT = process.cwd();
const STORYBOARD = 'storyboards/baulos0_intro.de.json';
const OUT_REL = 'build/video/baulos0_intro_v1';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml'
};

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
const round = (v, d) => Number(Number(v).toFixed(d));

// Locale-specific placeholder formatting contract (DE comma, EN point)
assert.equal(formatMetricValue(-4213.862, 'de'), '-4.213,862');
assert.equal(formatMetricValue(-4213.862, 'en'), '-4,213.862');
assert.equal(formatMetricValue(0.468, 'de'), '0,468');

// Compile dry-run + verify artifacts
const compileOut = execFileSync(process.execPath, ['scripts/compile_storyboard.mjs', STORYBOARD, '--dry-run', '--out', OUT_REL], { cwd: ROOT, encoding: 'utf8' });
assert.match(compileOut, /Cues kompiliert/);
const storyboard = JSON.parse(fs.readFileSync(path.join(ROOT, STORYBOARD), 'utf8'));
const timeline = JSON.parse(fs.readFileSync(path.join(ROOT, OUT_REL, 'timeline.json'), 'utf8'));
const tts = JSON.parse(fs.readFileSync(path.join(ROOT, OUT_REL, 'tts_manifest.json'), 'utf8'));
const canonical = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/canonical_metrics.json'), 'utf8'));
assert.equal(timeline.cues.length, storyboard.cues.length);
assert.equal(tts.cues.length, storyboard.cues.length);
assert.equal(timeline.duration_ms, timeline.cues[timeline.cues.length - 1].t_end_ms);
for (const cue of timeline.cues) {
  assert.ok(!/\{\{[^}]+\}\}/.test(cue.narration), `unaufgelöster Platzhalter in narration: ${cue.cue_id}`);
  assert.ok(!/\{\{[^}]+\}\}/.test(cue.subtitle), `unaufgelöster Platzhalter in subtitle: ${cue.cue_id}`);
}
assert.match(tts.cues[0].narration, /-8\.782,655/);
for (const rel of ['timeline.json', 'tts_manifest.json', 'subtitles.de.srt', 'subtitles.de.vtt', 'audio_concat.txt']) {
  assert.ok(fs.existsSync(path.join(ROOT, OUT_REL, rel)), `Compiler-Artefakt fehlt: ${rel}`);
}
const srt = fs.readFileSync(path.join(ROOT, OUT_REL, 'subtitles.de.srt'), 'utf8');
assert.match(srt, /00:00:00,000 --> 00:00:03,500/);
assert.match(srt, /C,C,C,B,C/);
assert.match(fs.readFileSync(path.join(ROOT, OUT_REL, 'audio_concat.txt'), 'utf8'), /file 'audio\/01_baseline\.wav'/);

const server = await startStaticServer();
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true });
let page = null;

try {
  const context = await browser.newContext({
    viewport: { width: storyboard.viewport.width, height: storyboard.viewport.height }
  });
  page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });

  await page.goto(`${baseUrl}/game.html?director=1&hud=clean&lang=de`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__DIRECTOR__ && window.__DIRECTOR__.ready === true, null, { timeout: 15000 });
  const classes = await page.evaluate(() => ({ director: document.documentElement.classList.contains('director-mode'), clean: document.documentElement.classList.contains('hud-clean') }));
  assert.deepEqual(classes, { director: true, clean: true });
  await page.evaluate((initial) => window.__DIRECTOR__.reset(initial), storyboard.initial_state);

  let expectedActions = Array.isArray(storyboard.initial_state.path) ? storyboard.initial_state.path.slice() : [];
  let baselineSnapshot = null;
  let finalSnapshot = null;

  for (const cue of timeline.cues) {
    const action = cue.action;
    if (action.type === 'show_baseline') expectedActions = [];
    else if (action.type === 'select_option') {
      expectedActions = expectedActions.slice(0, action.round - 1);
      expectedActions.push(action.option);
    } else if (action.type === 'jump_path') expectedActions = action.path.slice();

    await page.evaluate(async ({ subtitle, action: act }) => {
      window.__DIRECTOR__.setSubtitle(subtitle);
      await window.__DIRECTOR__.applyAction(act);
    }, { subtitle: cue.subtitle, action });

    const snap = await page.evaluate(() => window.__DIRECTOR__.getSnapshot());
    assert.equal(snap.path, expectedActions.join(','), `Cue ${cue.cue_id}: Zielpfad`);
    assert.deepEqual(snap.actions, expectedActions, `Cue ${cue.cue_id}: actions`);
    assert.equal(snap.subtitle, cue.subtitle, `Cue ${cue.cue_id}: subtitle`);
    assert.equal(await page.locator('#gameDirectorSubtitle').textContent(), cue.subtitle);
    assert.equal(await page.locator('#gameDirectorSubtitle').isVisible(), true);
    for (const [key, text] of Object.entries(snap.display)) {
      assert.ok(text && !/NaN|undefined/i.test(text), `Cue ${cue.cue_id}: KPI ${key} ungültig (${text})`);
    }
    if (expectedActions.length === 0) baselineSnapshot = snap;
    if (expectedActions.join(',') === 'C,C,C,B,C') finalSnapshot = snap;
    if (action.type === 'toggle_panel') {
      assert.ok(snap.panels.includes(action.panel), `Cue ${cue.cue_id}: Panel ${action.panel} nicht sichtbar`);
    }
    if (action.type === 'focus_map') {
      assert.equal(snap.mapFocus.layer, action.layer);
      assert.equal(snap.mapFocus.corridor, action.corridor);
    }
    if (Array.isArray(action.highlight_selectors) && action.highlight_selectors.length) {
      const count = await page.locator('.director-highlight').count();
      assert.ok(count >= action.highlight_selectors.length, `Cue ${cue.cue_id}: Highlight fehlt`);
    }
  }

  // Exakte SSOT-Kennzahlen: Baseline und Zielpfad C,C,C,B,C
  assert.ok(baselineSnapshot, 'Baseline-Snapshot fehlt');
  assert.equal(round(baselineSnapshot.metrics.nki_mio_eur, 3), canonical.baseline.p1.nki_mio_eur);
  assert.equal(round(baselineSnapshot.metrics.bcr, 3), canonical.baseline.p1.bcr);
  assert.equal(round(baselineSnapshot.metrics.min_dscr, 3), canonical.baseline.p1.min_dscr_base);
  assert.equal(round(baselineSnapshot.metrics.funding_gap_pct, 1), canonical.baseline.p1.funding_gap_pct);
  assert.match(baselineSnapshot.display.nki, /-8\.782,7/);

  assert.ok(finalSnapshot, 'Finaler Zielpfad-Snapshot fehlt');
  assert.equal(finalSnapshot.path, canonical.strategy_pareto.nki_opt_and_best_h2_free.path);
  assert.equal(round(finalSnapshot.metrics.nki_mio_eur, 3), canonical.strategy_pareto.nki_opt_and_best_h2_free.nki_mio_eur);
  assert.equal(round(finalSnapshot.metrics.bcr, 3), canonical.strategy_pareto.nki_opt_and_best_h2_free.bcr);
  assert.equal(round(finalSnapshot.metrics.min_dscr, 3), canonical.strategy_pareto.nki_opt_and_best_h2_free.min_dscr);
  assert.equal(round(finalSnapshot.metrics.funding_gap_pct, 2), canonical.strategy_pareto.nki_opt_and_best_h2_free.funding_gap_pct);
  assert.equal(finalSnapshot.replay_url, canonical.strategy_pareto.nki_opt_and_best_h2_free.replay_url);
  assert.match(finalSnapshot.display.nki, /-4\.213,9/);
  assert.match(finalSnapshot.display.min_dscr, /0,243/);

  // N/A-DSCR-Semantik im Video-Overlay (R5=A schuldenfrei)
  await page.evaluate(() => window.__DIRECTOR__.applyAction({ type: 'jump_path', path: ['C', 'C', 'C', 'A', 'A'], transition_ms: 0 }));
  const debtFree = await page.evaluate(() => window.__DIRECTOR__.getSnapshot());
  assert.equal(debtFree.metrics.min_dscr, null);
  assert.match(debtFree.display.min_dscr.toLowerCase(), /n\/a.*schuldenfrei/);

  // Reset setzt sauber auf den Anfangszustand zurück
  await page.evaluate((initial) => window.__DIRECTOR__.reset(initial), storyboard.initial_state);
  const resetSnap = await page.evaluate(() => window.__DIRECTOR__.getSnapshot());
  assert.equal(resetSnap.path, '');
  assert.equal(resetSnap.subtitle, '');

  assert.deepEqual(errors, [], `Browser-Fehler aufgetreten:\n${errors.join('\n')}`);
  console.log('PASS: Director-Smoke-Test (Storyboard dry-run, 11 Cues, SSOT-KPIs, N/A-DSCR, 0 Errors)');
} catch (err) {
  if (page) {
    fs.mkdirSync(path.join(ROOT, 'artifacts'), { recursive: true });
    await page.screenshot({ path: path.join(ROOT, 'artifacts', 'director-smoke-failure.png'), fullPage: true }).catch(() => {});
  }
  throw err;
} finally {
  await browser.close();
  server.close();
}
