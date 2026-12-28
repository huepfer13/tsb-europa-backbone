// Regression tests for repository tooling (link checker).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function runCheckLinks(args) {
  return new Promise((resolve, reject) => {
    const child = spawn('python3', [path.join(ROOT, 'scripts/check_links.py'), ...args], {
      cwd: ROOT,
      stdio: ['ignore', 'pipe', 'pipe']
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, stdout, stderr }));
  });
}

function writeSources(sources) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tsb-linkcheck-'));
  const file = path.join(dir, 'sources.json');
  fs.writeFileSync(file, JSON.stringify({ sources }), 'utf8');
  return { dir, file };
}

test('check_links --json liefert auch bei Warnungen reines JSON', async () => {
  const { dir, file } = writeSources([{ id: 'demo', type: 'web', url: 'not-a-url' }]);
  try {
    const res = await runCheckLinks(['--sources', file, '--json']);
    assert.equal(res.status, 0, res.stderr);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.total, 1);
    assert.equal(parsed.warnings, 1);
    assert.equal(parsed.failures, 0);
    assert.equal(parsed.results[0].id, 'demo');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('check_links --json fail-closed bei 404 und klassifiziert Warnungen disjunkt', async () => {
  const server = http.createServer((req, res) => {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('missing');
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const { dir, file } = writeSources([
    { id: 'dead', type: 'web', url: `http://127.0.0.1:${port}/dead` },
    { id: 'relative', type: 'web', url: 'not-a-url' }
  ]);
  try {
    const res = await runCheckLinks(['--sources', file, '--json', '--timeout', '5']);
    assert.equal(res.status, 1);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.failures, 1);
    assert.equal(parsed.warnings, 1);
    assert.equal(parsed.ok, 0);
    assert.equal(parsed.failures + parsed.warnings + parsed.ok, parsed.total);
    assert.match(res.stderr, /FEHLER: 1 tote/);
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
