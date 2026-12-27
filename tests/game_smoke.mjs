// tests/game_smoke.mjs
// Ausführen: node tests/game_smoke.mjs (erfordert playwright: npm i --no-save playwright)
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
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
    const cleanUrl = (req.url || '/').split('?')[0];
    const filePath = path.join(ROOT, cleanUrl === '/' ? 'index.html' : cleanUrl);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}

const server = await startStaticServer();
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true });
let page = null;

try {
  page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });

  // 1. Replay-URL (?path=...) prüfen
  const replayPath = 'A,B,A,B,A';
  await page.goto(`${baseUrl}/game.html?path=${replayPath}`, { waitUntil: 'networkidle' });

  const kpiNkiBefore = await page.locator('[data-game-kpi="nki"]').textContent();
  assert.ok(kpiNkiBefore && !/NaN|undefined/i.test(kpiNkiBefore), `Ungültiger Replay-NKI: ${kpiNkiBefore}`);
  assert.equal(await page.locator('[data-game-history-step]').count(), 5, 'Replay muss 5 History-Schritte laden');

  // 2. Undo auf Runde 2 (Index 1)
  await page.locator('[data-game-history-step="1"]').click();
  const activeRound = await page.locator('[data-game-round-index]').getAttribute('data-game-round-index');
  assert.equal(activeRound, '1', 'Undo muss auf Runde 2 (Index 1) springen');

  // 3. Alternative Option wählen -> Branch-Vergleich (Run A vs. Run B)
  await page.locator('[data-game-option]:not([data-selected="true"])').first().click();

  const comparePanel = page.locator('[data-game-compare]');
  await comparePanel.waitFor({ state: 'visible', timeout: 3000 });

  const runAText = await page.locator('[data-game-branch="A"]').textContent();
  const runBText = await page.locator('[data-game-branch="B"]').textContent();
  const deltaText = await page.locator('[data-game-compare-delta="nki"]').textContent();

  assert.ok(runAText && runBText, 'Beide Branches (Run A und Run B) müssen gerendert sein');
  assert.notEqual(runAText.trim(), runBText.trim(), 'Branch B muss sich nach Undo+Neuwahl von Branch A unterscheiden');
  assert.ok(deltaText && !/NaN|undefined/i.test(deltaText), `Ungültiges NKI-Delta: ${deltaText}`);

  // URL muss den neuen Pfad widerspiegeln
  assert.notEqual(new URL(page.url()).searchParams.get('path'), replayPath, 'URL-Pfad wurde nach Branch nicht aktualisiert');

  // Keine Laufzeit- oder Konsolenfehler
  assert.deepEqual(errors, [], `Browser-Fehler aufgetreten:\n${errors.join('\n')}`);

  console.log('PASS: game.html Smoke-Test (Replay-URL, Undo Runde 2, Branch-Vergleich, 0 Errors)');
} catch (err) {
  if (page) {
    fs.mkdirSync(path.join(ROOT, 'artifacts'), { recursive: true });
    await page.screenshot({
      path: path.join(ROOT, 'artifacts', 'game-smoke-failure.png'),
      fullPage: true
    });
  }
  throw err;
} finally {
  await browser.close();
  server.close();
}
