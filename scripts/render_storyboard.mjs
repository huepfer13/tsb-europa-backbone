#!/usr/bin/env node
// Headless Playwright recorder + FFmpeg mux for compiled director timelines.
// Requires playwright (dev/CI) and ffmpeg/ffprobe. Audio is expected at paths from audio_concat.txt.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
  '.png': 'image/png'
};

function parseArgs(argv) {
  const out = { timeline: null, output: null, burnSubtitles: false, softSubtitles: false, silent: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--burn-subtitles') out.burnSubtitles = true;
    else if (a === '--soft-subtitles') out.softSubtitles = true;
    else if (a === '--silent') out.silent = true;
    else if (a === '--out') out.output = argv[++i];
    else if (a.startsWith('--out=')) out.output = a.split('=')[1];
    else if (!a.startsWith('--') && !out.timeline) out.timeline = a;
    else throw new Error(`Unbekanntes Argument: ${a}`);
  }
  if (!out.timeline) throw new Error('Timeline-Pfad fehlt');
  return out;
}

function startStaticServer() {
  const server = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
    const filePath = path.resolve(ROOT, rel);
    if (!filePath.startsWith(ROOT) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function waitUntil(start, offsetMs) {
  const target = start + offsetMs;
  const wait = target - Date.now();
  return wait > 0 ? sleep(wait) : Promise.resolve();
}

function readConcatFiles(concatPath) {
  if (!fs.existsSync(concatPath)) return [];
  return fs.readFileSync(concatPath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('file '))
    .map((line) => line.replace(/^file\s+'(.+)'$/, '$1'));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const timelinePath = path.resolve(args.timeline);
  const outDir = path.dirname(timelinePath);
  const timeline = JSON.parse(fs.readFileSync(timelinePath, 'utf8'));
  const lang = timeline.lang || 'de';
  const width = timeline.viewport?.width || 1920;
  const height = timeline.viewport?.height || 1080;
  const fps = timeline.viewport?.fps || 30;
  const output = path.resolve(args.output || path.join(outDir, `${timeline.storyboard_id}.${lang}.mp4`));
  const concatPath = path.join(outDir, 'audio_concat.txt');
  const concatFiles = readConcatFiles(concatPath);
  const missingAudio = concatFiles.filter((rel) => !fs.existsSync(path.resolve(outDir, rel)));
  let hasAudio = fs.existsSync(concatPath) && concatFiles.length > 0;
  if (hasAudio && missingAudio.length) {
    if (args.silent) {
      hasAudio = false;
    } else {
      throw new Error(`Audio-Clips fehlen (${missingAudio.slice(0, 3).join(', ')}). Erst TTS erzeugen oder --silent verwenden.`);
    }
  }

  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch (err) {
    throw new Error('Playwright fehlt. Installation: npm install --no-save playwright && npx playwright install chromium');
  }
  const server = await startStaticServer();
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const recordDir = path.join(outDir, 'recordings');
  fs.mkdirSync(recordDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  let context = null;
  try {
    context = await browser.newContext({
      viewport: { width, height },
      recordVideo: { dir: recordDir, size: { width, height } }
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`); });
    await page.goto(`${baseUrl}/game.html?director=1&hud=clean&lang=${encodeURIComponent(lang)}`, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__DIRECTOR__ && window.__DIRECTOR__.ready === true, null, { timeout: 15000 });
    await page.evaluate((initial) => window.__DIRECTOR__.reset(initial), timeline.initial_state || {});
    const start = Date.now();
    for (const cue of timeline.cues) {
      await waitUntil(start, cue.t_start_ms);
      await page.evaluate(async ({ subtitle, action }) => {
        window.__DIRECTOR__.setSubtitle(subtitle);
        await window.__DIRECTOR__.applyAction(action);
      }, { subtitle: cue.subtitle, action: cue.action });
    }
    await waitUntil(start, timeline.duration_ms);
    if (errors.length) throw new Error(`Browserfehler während Aufnahme:\n${errors.join('\n')}`);
    const video = page.video();
    await page.close();
    await context.close();
    context = null;
    const webmPath = await video.path();
    const srtPath = path.join(outDir, `subtitles.${lang}.srt`);
    const ffArgs = ['-y', '-i', webmPath];
    let audioInputIndex = null;
    let subtitleInputIndex = null;
    if (hasAudio) {
      ffArgs.push('-f', 'concat', '-safe', '0', '-i', concatPath);
      audioInputIndex = 1;
    }
    if (!args.burnSubtitles && fs.existsSync(srtPath)) {
      ffArgs.push('-i', srtPath);
      subtitleInputIndex = ffArgs.filter((x) => x === '-i').length - 1;
    }
    ffArgs.push('-map', '0:v:0');
    if (hasAudio) ffArgs.push('-map', `${audioInputIndex}:a:0`);
    if (subtitleInputIndex !== null) ffArgs.push('-map', `${subtitleInputIndex}:s:0`);
    if (args.burnSubtitles && fs.existsSync(srtPath)) {
      ffArgs.push('-vf', `subtitles=subtitles.${lang}.srt`);
    }
    ffArgs.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-r', String(fps));
    if (hasAudio) ffArgs.push('-c:a', 'aac', '-b:a', '192k', '-shortest');
    else ffArgs.push('-an');
    if (subtitleInputIndex !== null) ffArgs.push('-c:s', 'mov_text', '-metadata:s:s:0', `language=${lang}`);
    ffArgs.push('-movflags', '+faststart', output);
    const ff = spawnSync('ffmpeg', ffArgs, { cwd: outDir, encoding: 'utf8' });
    if (ff.status !== 0) throw new Error(`FFmpeg fehlgeschlagen: ${(ff.stderr || '').slice(-1200)}`);
    console.log(`OK: Video gerendert → ${output} (${timeline.duration_ms} ms, audio=${hasAudio ? 'ja' : 'nein'}, subtitles=${args.burnSubtitles ? 'burn-in' : (subtitleInputIndex !== null ? 'soft' : 'nein')})`);
  } finally {
    if (context) await context.close().catch(() => {});
    await browser.close();
    server.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => { console.error('FEHLER:', err.message); process.exit(1); });
}
