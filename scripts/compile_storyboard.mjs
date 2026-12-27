#!/usr/bin/env node
// Storyboard compiler for the deterministic TSB game director.
// Resolves SSOT placeholders, emits TTS manifest, audio-first timeline, SRT/VTT and FFmpeg audio concat list.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_CUE_MS = 3000;

function parseArgs(argv) {
  const out = { storyboard: null, outDir: null, audioDir: null, dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--dry-run') out.dryRun = true;
    else if (a === '--out') out.outDir = argv[++i];
    else if (a === '--audio-dir') out.audioDir = argv[++i];
    else if (a.startsWith('--out=')) out.outDir = a.split('=')[1];
    else if (a.startsWith('--audio-dir=')) out.audioDir = a.split('=')[1];
    else if (!a.startsWith('--') && !out.storyboard) out.storyboard = a;
    else throw new Error(`Unbekanntes Argument: ${a}`);
  }
  if (!out.storyboard) throw new Error('Storyboard-Pfad fehlt');
  return out;
}

function getDot(obj, dotted) {
  let cur = obj;
  for (const part of dotted.split('.')) {
    if (!cur || typeof cur !== 'object' || !Object.prototype.hasOwnProperty.call(cur, part)) return { ok: false, value: undefined };
    cur = cur[part];
  }
  return { ok: true, value: cur };
}

export function formatMetricValue(value, lang) {
  if (value === null || value === undefined) return 'N/A';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value !== 'number' || !Number.isFinite(value)) return String(value);
  const raw = String(value);
  if (/e/i.test(raw)) return lang === 'en' ? raw : raw.replace('.', ',');
  const negative = raw.startsWith('-');
  const unsigned = negative ? raw.slice(1) : raw;
  const [intPartRaw, fracPart] = unsigned.split('.');
  const thousandsSep = lang === 'en' ? ',' : '.';
  const decimalSep = lang === 'en' ? '.' : ',';
  const grouped = intPartRaw.replace(/\B(?=(\d{3})+(?!\d))/g, thousandsSep);
  return `${negative ? '-' : ''}${grouped}${fracPart !== undefined ? decimalSep + fracPart : ''}`;
}

export function resolvePlaceholders(text, lang, manifest) {
  if (typeof text !== 'string') throw new Error('Placeholder-Resolver erwartet String');
  const resolved = text.replace(/\{\{\s*M:([^}]+?)\s*\}\}/g, (_m, key) => {
    const got = getDot(manifest, key);
    if (!got.ok) throw new Error(`Unbekannter SSOT-Platzhalter: {{M:${key}}}`);
    return formatMetricValue(got.value, lang);
  });
  if (/\{\{[^}]+\}\}/.test(resolved)) {
    const leftover = (resolved.match(/\{\{[^}]+\}\}/) || [''])[0];
    throw new Error(`Unaufgelöster Platzhalter im Storyboard: ${leftover}`);
  }
  return resolved;
}

function probeAudioDurationMs(file) {
  const r = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`ffprobe fehlgeschlagen für ${file}: ${(r.stderr || '').trim()}`);
  const seconds = Number(String(r.stdout).trim());
  if (!Number.isFinite(seconds) || seconds < 0) throw new Error(`ffprobe lieferte ungültige Dauer für ${file}: ${r.stdout}`);
  return Math.max(0, Math.round(seconds * 1000));
}

function writeSilenceWav(file, durationMs, sampleRate = 48000) {
  const samples = Math.max(0, Math.round(sampleRate * durationMs / 1000));
  const dataLen = samples * 2;
  const buf = Buffer.alloc(44 + dataLen);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataLen, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataLen, 40);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, buf);
}

function pad2(n) { return String(n).padStart(2, '0'); }
function srtTime(ms) {
  const t = Math.max(0, Math.round(ms));
  const h = Math.floor(t / 3600000); const m = Math.floor((t % 3600000) / 60000); const s = Math.floor((t % 60000) / 1000); const r = t % 1000;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)},${String(r).padStart(3, '0')}`;
}
function vttTime(ms) { return srtTime(ms).replace(',', '.'); }
function concatQuote(p) { return `'${String(p).replace(/'/g, "'\\''")}'`; }

function validateStoryboardShape(sb) {
  if (!sb || typeof sb !== 'object') throw new Error('Storyboard ist kein Objekt');
  for (const k of ['schema_version', 'storyboard_id', 'lang', 'viewport', 'initial_state', 'cues']) {
    if (!(k in sb)) throw new Error(`Storyboard-Feld fehlt: ${k}`);
  }
  if (sb.schema_version !== '1.0.0') throw new Error(`storyboard.schema_version muss 1.0.0 sein, ist ${sb.schema_version}`);
  if (!Array.isArray(sb.cues) || !sb.cues.length) throw new Error('Storyboard braucht mindestens einen Cue');
  const ids = new Set();
  for (const cue of sb.cues) {
    for (const k of ['cue_id', 'action', 'narration', 'subtitle']) {
      if (!(k in cue)) throw new Error(`Cue ${cue.cue_id || '?'}: Feld ${k} fehlt`);
    }
    if (ids.has(cue.cue_id)) throw new Error(`Doppelte cue_id: ${cue.cue_id}`);
    ids.add(cue.cue_id);
    if (!cue.action || !cue.action.type) throw new Error(`Cue ${cue.cue_id}: action.type fehlt`);
  }
}

export function compileStoryboard({ storyboardPath, outDir = null, audioDir = null, dryRun = false }) {
  const absStoryboard = path.resolve(storyboardPath);
  const sb = JSON.parse(fs.readFileSync(absStoryboard, 'utf8'));
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/canonical_metrics.json'), 'utf8'));
  validateStoryboardShape(sb);
  const lang = sb.lang;
  const storyboardId = sb.storyboard_id;
  const finalOutDir = path.resolve(outDir || path.join(ROOT, 'build/video', storyboardId));
  const finalAudioDir = audioDir ? path.resolve(audioDir) : path.join(finalOutDir, 'audio');
  fs.mkdirSync(finalAudioDir, { recursive: true });
  const padDir = path.join(finalOutDir, 'audio');
  fs.mkdirSync(padDir, { recursive: true });

  const ttsCues = [];
  const timelineCues = [];
  const srtBlocks = [];
  const vttBlocks = [];
  const concatLines = [`# Storyboard ${storyboardId} (${lang}) · dry_run=${dryRun ? 'true' : 'false'}`, '# Audio-First concat list inkl. Stille-Padding'];
  let cursor = 0;

  sb.cues.forEach((cue, idx) => {
    const narration = resolvePlaceholders(cue.narration, lang, manifest);
    const subtitle = resolvePlaceholders(cue.subtitle, lang, manifest);
    const minDurationMs = Number.isInteger(cue.min_duration_ms) ? cue.min_duration_ms : 0;
    const padAfterMs = Number.isInteger(cue.pad_after_ms) ? cue.pad_after_ms : 0;
    const clipPath = path.join(finalAudioDir, `${cue.cue_id}.wav`);
    const audioPresent = fs.existsSync(clipPath);
    let speechDurationMs;
    if (dryRun) {
      speechDurationMs = minDurationMs > 0 ? minDurationMs : DEFAULT_CUE_MS;
    } else if (audioPresent) {
      speechDurationMs = probeAudioDurationMs(clipPath);
    } else {
      speechDurationMs = minDurationMs > 0 ? minDurationMs : DEFAULT_CUE_MS;
      console.warn(`[warn] Audio fehlt für ${cue.cue_id}: ${clipPath} – nutze min_duration_ms=${speechDurationMs}`);
    }
    const holdDurationMs = Math.max(speechDurationMs, minDurationMs);
    const tStart = cursor;
    const speechEnd = tStart + speechDurationMs;
    const tEnd = tStart + holdDurationMs + padAfterMs;
    const silenceAfterMs = tEnd - speechEnd;
    const relClip = path.relative(finalOutDir, clipPath).split(path.sep).join('/') || `audio/${cue.cue_id}.wav`;
    const padFileAbs = path.join(padDir, `${cue.cue_id}.pad.wav`);
    const relPad = path.relative(finalOutDir, padFileAbs).split(path.sep).join('/');
    if (silenceAfterMs > 0) {
      writeSilenceWav(padFileAbs, silenceAfterMs);
      concatLines.push(`# cue ${cue.cue_id}: speech ${speechDurationMs}ms + silence ${silenceAfterMs}ms`);
      concatLines.push(`file ${concatQuote(relClip)}`);
      concatLines.push(`file ${concatQuote(relPad)}`);
    } else {
      concatLines.push(`# cue ${cue.cue_id}: speech ${speechDurationMs}ms`);
      concatLines.push(`file ${concatQuote(relClip)}`);
    }
    ttsCues.push({
      cue_id: cue.cue_id,
      narration,
      subtitle,
      audio_file: `audio/${cue.cue_id}.wav`,
      min_duration_ms: minDurationMs,
      pad_after_ms: padAfterMs
    });
    timelineCues.push({
      index: idx,
      cue_id: cue.cue_id,
      t_start_ms: tStart,
      speech_end_ms: speechEnd,
      t_end_ms: tEnd,
      audio_duration_ms: speechDurationMs,
      min_duration_ms: minDurationMs,
      pad_after_ms: padAfterMs,
      silence_after_ms: silenceAfterMs,
      audio_file: relClip,
      audio_present: audioPresent,
      narration,
      subtitle,
      action: cue.action
    });
    const num = idx + 1;
    srtBlocks.push(`${num}\n${srtTime(tStart)} --> ${srtTime(speechEnd)}\n${subtitle}\n`);
    vttBlocks.push(`${vttTime(tStart)} --> ${vttTime(speechEnd)}\n${subtitle}\n`);
    cursor = tEnd;
  });

  const ttsManifest = {
    schema_version: '1.0.0',
    storyboard_id: storyboardId,
    lang,
    dry_run: !!dryRun,
    cues: ttsCues
  };
  const timeline = {
    schema_version: '1.0.0',
    storyboard_id: storyboardId,
    lang,
    viewport: sb.viewport,
    initial_state: sb.initial_state,
    dry_run: !!dryRun,
    generated_by: 'scripts/compile_storyboard.mjs',
    duration_ms: cursor,
    cues: timelineCues
  };
  fs.writeFileSync(path.join(finalOutDir, 'tts_manifest.json'), JSON.stringify(ttsManifest, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(finalOutDir, 'timeline.json'), JSON.stringify(timeline, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(finalOutDir, `subtitles.${lang}.srt`), srtBlocks.join('\n'), 'utf8');
  fs.writeFileSync(path.join(finalOutDir, `subtitles.${lang}.vtt`), `WEBVTT\n\n${vttBlocks.join('\n')}`, 'utf8');
  fs.writeFileSync(path.join(finalOutDir, 'audio_concat.txt'), concatLines.join('\n') + '\n', 'utf8');
  return { outDir: finalOutDir, timeline, ttsManifest };
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const res = compileStoryboard({
    storyboardPath: args.storyboard,
    outDir: args.outDir,
    audioDir: args.audioDir,
    dryRun: args.dryRun
  });
  console.log(`OK: ${res.timeline.cues.length} Cues kompiliert (${res.timeline.duration_ms} ms, dry_run=${res.timeline.dry_run ? 'true' : 'false'}) → ${path.relative(ROOT, res.outDir) || '.'}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { main(); } catch (err) { console.error('FEHLER:', err.message); process.exit(1); }
}
