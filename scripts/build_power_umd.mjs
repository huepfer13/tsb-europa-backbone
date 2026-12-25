#!/usr/bin/env node
/* ==========================================================================
   TSB Europa-Backbone – deterministischer UMD-Adapter-Generator (Welle 3)
   Quelle der Wahrheit: js/power_core.mjs (reines ESM, ohne DOM-Zugriff).
   Ziel: js/power_simulation.js (klassische UMD-Browser-/CJS-Schicht für
   map.html und js/app.js, synchron über <script> geladen).

   Aufruf:
     node scripts/build_power_umd.mjs            # Adapter schreiben
     node scripts/build_power_umd.mjs --check    # CI-Drift-Check (Exit 1 bei Abweichung)

   Der Generator ist absichtlich klein, deterministisch und nur von der
   Node-Standardbibliothek abhängig; es gibt keinen Bundler und keinen
   Build-Schritt für die statische Site.
   ========================================================================== */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(SCRIPT_DIR, '..');
export const CORE_PATH = path.join(ROOT, 'js', 'power_core.mjs');
export const UMD_PATH = path.join(ROOT, 'js', 'power_simulation.js');

export function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export function stripEsmExports(coreSource) {
  let src = String(coreSource).replace(/\r\n/g, '\n');
  src = src.replace(/^export\s+(function|const|let|var|class)\s+/gm, '$1 ');
  src = src.replace(/\nexport\s*\{[\s\S]*?\};\s*$/, '\n');
  if (/^\s*export\s/m.test(src)) {
    throw new Error('Nicht unterstützte ESM-Exportform in js/power_core.mjs');
  }
  return src.replace(/\s+$/, '') + '\n';
}

export function buildUmdSource(coreSource) {
  const core = String(coreSource).replace(/\r\n/g, '\n');
  const coreHash = sha256(core);
  const body = stripEsmExports(core);
  const header = `/* ==========================================================================
   TSB Europa-Backbone – Stromverbund- & Sektorkopplungs-Simulation (UMD)
   AUTOGENERIERT aus js/power_core.mjs – nicht manuell editieren.
   Generator: node scripts/build_power_umd.mjs
   SHA-256(js/power_core.mjs): ${coreHash}

   Browser-/Kompatibilitätsschicht für map.html und js/app.js.
   Der reine M2/Welle-2-Kern (PTDF/B_red, LODF, N-1, cbet/cbpf-Fallback,
   vier Kontrafaktuale, Kosten-Ledger, Kopplungsrente) liegt in
   js/power_core.mjs; diese Datei wird deterministisch daraus erzeugt und
   stellt die bestehende UMD-/CJS-API (run, solveDcPower, PRESETS, ...) bereit.
   ========================================================================== */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.TSBPowerSimulation = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

`;
  const footer = `
  function solveDcPower(nodeIds, edges, injectionsInput) {
    var list = (edges || []).map(function (e) {
      var x = Math.abs(num(e.x, 0.1)) < 1e-5 ? 0.1 : Math.abs(num(e.x, 0.1));
      return {
        id: String(e.id),
        from: String(e.from),
        to: String(e.to),
        capacity: num(e.capacity, 1),
        b: 1 / x
      };
    });
    var sol = solveDcGraph(nodeIds, list, injectionsInput || {}, {});
    return {
      flows: sol.flows,
      theta: sol.theta,
      islandImbalanceGw: sol.islandImbalanceGw
    };
  }

  function run(powerGrid, freightSim, stage, presetInput, liveSnapshot, failuresInput, options) {
    if (!powerGrid || !Array.isArray(powerGrid.zones)) return null;
    var stageNum = clamp(Math.round(num(stage, 0)), 0, 9);
    var allowed = ['live', 'wind_north', 'solar_south', 'dunkelflaute'];
    var preset = allowed.indexOf(presetInput) !== -1 ? presetInput : 'live';
    var failures = failuresInput || {};
    var opts = Object.assign({}, options || {});
    opts.stage = stageNum;
    opts.computeN1 = opts.computeN1 !== undefined ? opts.computeN1 : false;
    var failedEdges = [];
    (failures.powerEdges || []).forEach(function (x) {
      var s = String(x);
      failedEdges.push(s.indexOf('power:') === 0 ? s.slice(6) : s);
    });
    if (!failedEdges.length && Array.isArray(failures.edges)) {
      failures.edges.forEach(function (x) {
        if (typeof x === 'string' && x.indexOf('power:') === 0) failedEdges.push(x.slice(6));
      });
    }
    var failedConverters = [];
    (failures.powerConverters || failures.converters || []).forEach(function (x) {
      var s = String(x);
      failedConverters.push(s.indexOf('converter:') === 0 ? s.slice(10) : s);
    });
    opts.failedEdges = failedEdges;
    opts.failedConverters = failedConverters;
    return computePowerSimulation({
      grid: powerGrid,
      costModel: opts.costModel || null,
      trafficState: freightSim || null,
      snapshot: liveSnapshot || null,
      preset: preset,
      contingencies: opts.contingencies,
      options: opts,
      regime: 'joint',
      n1Mode: opts.n1Mode || 'lodf'
    });
  }

  return {
    VERSION: VERSION,
    PRESETS: ['live', 'wind_north', 'solar_south', 'dunkelflaute'],
    DEFAULT_OPTIONS: DEFAULT_OPTIONS,
    run: run,
    powerLoadColor: powerLoadColor,
    solveDcPower: solveDcPower,
    computePowerSimulation: computePowerSimulation
  };
});
`;
  return header + body + footer;
}

function firstDifferenceLine(a, b) {
  const al = String(a).split('\n');
  const bl = String(b).split('\n');
  const n = Math.max(al.length, bl.length);
  for (let i = 0; i < n; i++) {
    if (al[i] !== bl[i]) return i + 1;
  }
  return 1;
}

export function checkUmdDrift({ corePath = CORE_PATH, umdPath = UMD_PATH } = {}) {
  const coreSource = fs.readFileSync(corePath, 'utf8');
  const expected = buildUmdSource(coreSource);
  const actual = fs.existsSync(umdPath) ? fs.readFileSync(umdPath, 'utf8') : null;
  const expectedHash = sha256(expected);
  const actualHash = actual === null ? null : sha256(actual);
  if (actual === expected) {
    return {
      ok: true,
      expectedHash,
      actualHash,
      coreHash: sha256(coreSource),
      message: `OK: js/power_simulation.js ist deterministisch synchron zu js/power_core.mjs (SHA-256 ${expectedHash.slice(0, 12)})`
    };
  }
  const line = actual === null ? 1 : firstDifferenceLine(actual, expected);
  return {
    ok: false,
    expectedHash,
    actualHash,
    coreHash: sha256(coreSource),
    message: `DRIFT: js/power_simulation.js weicht von js/power_core.mjs ab (erste unterschiedliche Zeile: ${line}; erwartet ${expectedHash.slice(0, 12)}, ist ${actualHash ? actualHash.slice(0, 12) : 'fehlt'}). Neu erzeugen: node scripts/build_power_umd.mjs`
  };
}

function main(argv = process.argv.slice(2)) {
  if (argv.includes('--check')) {
    const result = checkUmdDrift();
    if (result.ok) {
      console.log(result.message);
      return 0;
    }
    console.error(result.message);
    return 1;
  }
  const coreSource = fs.readFileSync(CORE_PATH, 'utf8');
  const next = buildUmdSource(coreSource);
  const current = fs.existsSync(UMD_PATH) ? fs.readFileSync(UMD_PATH, 'utf8') : null;
  if (current === next) {
    console.log(`Unverändert: js/power_simulation.js ist bereits synchron (SHA-256 ${sha256(next).slice(0, 12)})`);
    return 0;
  }
  fs.writeFileSync(UMD_PATH, next, 'utf8');
  console.log(`Geschrieben: js/power_simulation.js aus js/power_core.mjs (SHA-256 ${sha256(next).slice(0, 12)})`);
  return 0;
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  process.exitCode = main();
}
