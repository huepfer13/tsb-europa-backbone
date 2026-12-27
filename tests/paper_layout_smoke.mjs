// tests/paper_layout_smoke.mjs
// Visual layout smoke test for paper.html: inline 16 figures, overflow/overlap guards,
// SVG escaping check and clickable figure lightbox at 1440x900 and 1920x1080.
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
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.geojson': 'application/json; charset=utf-8'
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

const server = await startStaticServer();
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
const browser = await chromium.launch({ headless: true });
let activePage = null;

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    activePage = page;
    const errors = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });

    await page.goto(`${baseUrl}/paper.html?lang=de`, { waitUntil: 'networkidle' });
    await page.waitForSelector('figure.paper-figure#abb-1', { timeout: 15000 });
    await page.evaluate(() => {
      document.querySelectorAll('figure.paper-figure img').forEach((img) => { img.loading = 'eager'; });
    });
    await page.waitForFunction(() => {
      const imgs = [...document.querySelectorAll('figure.paper-figure img')];
      return imgs.length === 16 && imgs.every((img) => img.complete && img.naturalWidth > 0);
    }, null, { timeout: 15000 });

    // 1) all 16 figures present and placed inline in chapters
    const figureInfo = await page.evaluate(() => {
      const figs = [...document.querySelectorAll('figure.paper-figure')];
      return figs.map((fig) => ({ id: fig.id, section: fig.closest('section') ? fig.closest('section').id : null }));
    });
    assert.equal(figureInfo.length, 16, '16 Inline-Diagramme erwartet');
    const expectedIds = Array.from({ length: 16 }, (_, i) => `abb-${i + 1}`);
    assert.deepEqual(figureInfo.map((f) => f.id).sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1])), expectedIds);

    // 2) no overflow and no overlap between graphic and caption
    const layout = await page.evaluate(() => {
      const issues = [];
      const figs = [...document.querySelectorAll('figure.paper-figure')];
      for (const fig of figs) {
        const img = fig.querySelector('img');
        const cap = fig.querySelector('figcaption');
        if (!img || !cap) { issues.push(`${fig.id}: img/figcaption fehlt`); continue; }
        const fr = fig.getBoundingClientRect();
        const ir = img.getBoundingClientRect();
        const cr = cap.getBoundingClientRect();
        if (fig.scrollWidth > fig.clientWidth + 1) issues.push(`${fig.id}: figure overflow ${fig.scrollWidth}>${fig.clientWidth}`);
        if (img.scrollWidth > img.clientWidth + 1) issues.push(`${fig.id}: img overflow ${img.scrollWidth}>${img.clientWidth}`);
        if (ir.width > fr.width + 1 || ir.left < fr.left - 1 || ir.right > fr.right + 1) {
          issues.push(`${fig.id}: img ausserhalb Container (${ir.width.toFixed(1)} > ${fr.width.toFixed(1)})`);
        }
        if (cr.top < ir.bottom + 11) {
          issues.push(`${fig.id}: caption ueberlappt/klebt an Grafik (gap ${(cr.top - ir.bottom).toFixed(1)}px)`);
        }
        if (img.getBoundingClientRect().height < 40) issues.push(`${fig.id}: img zu klein`);
      }
      return issues;
    });
    assert.deepEqual(layout, [], `Layoutfehler bei ${viewport.width}x${viewport.height}: ${layout.join(' | ')}`);

    // 3) no visible literal &amp; on page or in parsed SVGs
    const visible = await page.evaluate(() => document.body.innerText);
    assert.ok(!visible.includes('&amp;'), 'Sichtbarer Text enthaelt literales &amp;');
    const svgIssues = await page.evaluate(async () => {
      const issues = [];
      const srcs = [...new Set([...document.querySelectorAll('figure.paper-figure img')].map((img) => img.getAttribute('src')))];
      for (const src of srcs) {
        const txt = await fetch(src).then((r) => r.text());
        if (txt.includes('&amp;amp;')) issues.push(`${src}: doppeltes Escaping &amp;amp;`);
        const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
        if (doc.querySelector('parsererror')) { issues.push(`${src}: XML-Parserfehler`); continue; }
        if (doc.documentElement.textContent.includes('&amp;')) issues.push(`${src}: sichtbares &amp; im SVG-Text`);
        if (!doc.documentElement.getAttribute('viewBox')) issues.push(`${src}: viewBox fehlt`);
      }
      return issues;
    });
    assert.deepEqual(svgIssues, [], `SVG-Fehler: ${svgIssues.join(' | ')}`);

    // 4) lightbox opens via #abb-12 and #abb-15, zoom toggle, ESC closes
    for (const id of ['abb-12', 'abb-15']) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.locator(`#${id} img`).click();
      await page.waitForFunction(() => document.getElementById('figureLightbox').hasAttribute('open'), null, { timeout: 3000 });
      const info = await page.evaluate(() => {
        const d = document.getElementById('figureLightbox');
        return {
          title: document.getElementById('figureLightboxTitle').textContent,
          caption: document.getElementById('figureLightboxCaption').textContent,
          img: document.getElementById('figureLightboxImage').getAttribute('src'),
          openHref: document.getElementById('figureLightboxOpen').getAttribute('href'),
          modal: d.getAttribute('aria-modal')
        };
      });
      assert.ok(info.title.trim().length > 0, `${id}: Lightbox-Titel leer`);
      assert.ok(info.caption.trim().length > 0, `${id}: Lightbox-Caption leer`);
      assert.match(info.img, new RegExp(`assets/charts/.*\\.svg$`));
      assert.equal(info.openHref, info.img);
      assert.equal(info.modal, 'true');
      // Zoom-Toggle 100% -> 150% -> 100%
      await page.locator('#figureLightboxZoom').click();
      assert.equal(await page.locator('#figureLightboxStage').evaluate((el) => el.classList.contains('is-zoomed')), true);
      await page.locator('#figureLightboxZoom').click();
      assert.equal(await page.locator('#figureLightboxStage').evaluate((el) => el.classList.contains('is-zoomed')), false);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.getElementById('figureLightbox').hasAttribute('open'), null, { timeout: 3000 });
    }

    assert.deepEqual(errors, [], `Browserfehler bei ${viewport.width}x${viewport.height}:\n${errors.join('\n')}`);
    await page.screenshot({ path: path.join(ROOT, 'artifacts', `paper-layout-${viewport.width}.png`), fullPage: false }).catch(() => {});
    await context.close();
    activePage = null;
  }
  // 5) Legacy-Hash-Redirect: index.html#kapitel-9 muss auf paper.html weiterleiten (Review P0).
  {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });
    await page.goto(`${baseUrl}/index.html?lang=de#kapitel-9`, { waitUntil: 'domcontentloaded' });
    await page.waitForURL(/paper\.html\?lang=de#kapitel-9$/, { timeout: 10000 });
    assert.equal(await page.evaluate(() => window.location.hash), '#kapitel-9');
    assert.deepEqual(errors, [], `Browserfehler beim Kapitel-9-Redirect: ${errors.join(' | ')}`);
    await context.close();
  }
  console.log('PASS: Paper-Layout-Smoke-Test (16 Inline-Diagramme, kein Overflow/Overlap, kein &amp;, Lightbox 100/150 % + ESC, Kapitel-9-Redirect, 0 Errors)');
} catch (err) {
  if (activePage) {
    fs.mkdirSync(path.join(ROOT, 'artifacts'), { recursive: true });
    await activePage.screenshot({ path: path.join(ROOT, 'artifacts', 'paper-layout-smoke-failure.png'), fullPage: true }).catch(() => {});
  }
  throw err;
} finally {
  await browser.close();
  server.close();
}
