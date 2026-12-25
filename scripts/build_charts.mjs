#!/usr/bin/env node
// Deterministic SVG renderer: reads ONLY data/chart_series.json. Supports --check.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const series = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/chart_series.json'), 'utf8'));
const outDir = path.join(ROOT, 'assets/charts');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const meta = `schema_version=${series.schema_version}; uncertainty_summary_sha256=${series.provenance.uncertainty_summary_sha256}; power_umd_sha256=${series.provenance.power_umd_sha256}; commit_sha=${series.provenance.git_commit_sha}; seed=${series.seed}`;
const wrap = (id, title, body, w = 760, h = 420) => `<?xml version="1.0" encoding="UTF-8"?>
<!-- chart=${id}; ${meta} -->
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<rect width="${w}" height="${h}" fill="#ffffff"/>
<text x="24" y="34" font-family="sans-serif" font-size="18" font-weight="700" fill="#14202b">${esc(title)}</text>
<text x="24" y="${h - 14}" font-family="monospace" font-size="9" fill="#5a6b7b">schema ${esc(series.schema_version)} · seed ${series.seed} · power ${esc(series.provenance.power_umd_sha256.slice(0, 12))} · commit ${esc(series.provenance.git_commit_sha)}</text>
${body}
</svg>
`;
const barRow = (y, label, value, max, color, fmt = (v) => v.toFixed(0)) => {
  const x0 = 230, width = 420, w = max > 0 ? Math.max(0, Math.min(1, value / max)) * width : 0;
  return `<text x="24" y="${y + 16}" font-family="sans-serif" font-size="12" fill="#14202b">${esc(label)}</text>
<rect x="${x0}" y="${y}" width="${width}" height="22" rx="3" fill="#eef2f6"/>
<rect x="${x0}" y="${y}" width="${w.toFixed(2)}" height="22" rx="3" fill="${color}"/>
<text x="${x0 + width + 12}" y="${y + 16}" font-family="monospace" font-size="11" fill="#14202b">${esc(fmt(value))}</text>`;
};
const files = {};
{
  const d = series.capacity_spill_waterfall;
  const max = Math.max(d.requested_lkw_per_day, d.served_lkw_per_day, d.spilled_lkw_per_day, d.effective_capacity_lkw_per_day);
  const body = [
    barRow(76, 'Wunschmenge LKW/Tag', d.requested_lkw_per_day, max, '#0b6bcb'),
    barRow(116, 'Effektive Kapazitaet LKW/Tag', d.effective_capacity_lkw_per_day, max, '#5a6b7b'),
    barRow(156, 'Bedient LKW/Tag', d.served_lkw_per_day, max, '#0f766e'),
    barRow(196, 'Spill LKW/Tag', d.spilled_lkw_per_day, max, '#d97706'),
    `<text x="24" y="256" font-family="sans-serif" font-size="13" fill="#14202b">Auslastung: ${d.capacity_utilization_pct.toFixed(2)} % · Spill-Anteil: ${d.spill_share_pct.toFixed(2)} %</text>`
  ].join('\n');
  files['capacity_spill_waterfall.svg'] = wrap('capacity_spill_waterfall', 'Kapazitaets- und Spill-Wasserfall (P0-1)', body);
}
{
  const snaps = series.nki_bcr_bridge.snapshots;
  const vals = snaps.flatMap((s) => [s.gross_nki, s.honest_nki, s.nki_without_external_costs].filter((v) => typeof v === 'number'));
  const maxAbs = Math.max(...vals.map((v) => Math.abs(v)), 1);
  const rows = snaps.map((s, i) => {
    const y = 64 + i * 76;
    return [
      `<text x="24" y="${y + 14}" font-family="sans-serif" font-size="12" font-weight="700" fill="#14202b">${esc(s.label)} (${esc(s.commit)})</text>`,
      barRow(y + 20, 'Brutto NKI', s.gross_nki, maxAbs, '#0b6bcb', (v) => `${v.toFixed(2)} Mio.`),
      barRow(y + 42, 'ohne ext. Kosten', typeof s.nki_without_external_costs === 'number' ? s.nki_without_external_costs : 0, maxAbs, '#8b5cf6', (v) => typeof s.nki_without_external_costs === 'number' ? `${v.toFixed(2)} Mio.` : 'n/a')
    ].join('\n');
  });
  files['nki_bcr_bridge.svg'] = wrap('nki_bcr_bridge', 'NKI-/BCR-Bruecke ueber Modellstaende (Mio. EUR)', rows.join('\n'), 760, 400);
}
{
  const e = series.energy_opex_ledger;
  const rows = [
    barRow(76, 'Traktion GWh/a', e.base.traction_kwh_per_year / 1e6, 1300, '#0f766e', (v) => `${v.toFixed(1)} GWh`),
    barRow(116, 'Hilfsbetriebe GWh/a', e.base.auxiliary_kwh_per_year / 1e6, 1300, '#64748b', (v) => `${v.toFixed(1)} GWh`),
    barRow(156, 'PV-Ertrag GWh/a (PV-Fall)', e.pv_case.pv_yield_kwh_per_year / 1e6, 1300, '#f59e0b', (v) => `${v.toFixed(1)} GWh`),
    barRow(196, 'Stromkosten Mio. EUR/a', e.base.energy_cost_mio_eur_per_year, 200, '#dc2626', (v) => `${v.toFixed(2)} Mio.`),
    barRow(236, 'OPEX Basis (Brutto-CAPEX)', e.base.opex_mio_eur_per_year, 200, '#0b6bcb', (v) => `${v.toFixed(2)} Mio.`),
    barRow(276, 'OPEX All-on', e.all_on.opex_mio_eur_per_year, 200, '#0369a1', (v) => `${v.toFixed(2)} Mio.`),
    `<text x="24" y="330" font-family="sans-serif" font-size="12" fill="#14202b">Jahresdeckung PV: ${(e.pv_case.annual_coverage_ratio * 100).toFixed(2)} % (${esc(e.pv_case.self_consumption_mode)} / unverified_annual_ratio)</text>`,
    `<text x="24" y="352" font-family="sans-serif" font-size="12" fill="#14202b">pv_energy_value = private_revenue_or_transfer, nicht in Wohlfahrt W · HGÜ-Kofinanzierung: Transfer</text>`
  ].join('\n');
  files['energy_opex_ledger.svg'] = wrap('energy_opex_ledger', 'Energie-, OPEX- und Transfer-Ledger (P0-2)', rows, 760, 440);
}
{
  const mc = series.mc_honest_bands;
  const panel = (y, label, d, color, digits) => {
    const x0 = 230, width = 420;
    const vmin = d.p05, vmax = d.p95, span = Math.max(vmax - vmin, 1e-9);
    const x = (v) => x0 + ((v - vmin) / span) * width;
    return `<text x="24" y="${y + 16}" font-family="sans-serif" font-size="12" fill="#14202b">${esc(label)}</text>
<line x1="${x0}" y1="${y + 11}" x2="${x0 + width}" y2="${y + 11}" stroke="#e2e8f0" stroke-width="10" stroke-linecap="round"/>
<line x1="${x(d.p05).toFixed(2)}" y1="${y + 11}" x2="${x(d.p95).toFixed(2)}" y2="${y + 11}" stroke="${color}" stroke-width="10" stroke-linecap="round"/>
<line x1="${x(d.p25).toFixed(2)}" y1="${y + 11}" x2="${x(d.p75).toFixed(2)}" y2="${y + 11}" stroke="${color}" stroke-width="10" stroke-linecap="round" opacity="0.75"/>
<circle cx="${x(d.p50).toFixed(2)}" cy="${y + 11}" r="5" fill="#14202b"/>
<text x="${x0 + width + 12}" y="${y + 16}" font-family="monospace" font-size="10" fill="#14202b">${d.p05.toFixed(digits)} / ${d.p50.toFixed(digits)} / ${d.p95.toFixed(digits)}</text>`;
  };
  const rows = [
    panel(76, 'NKI mit ext. (P05/P50/P95)', mc.nki_pv_60_mio_eur, '#0b6bcb', 2),
    panel(126, 'NKI ohne ext.', mc.nki_without_external_costs, '#8b5cf6', 2),
    panel(176, 'BCR mit ext.', mc.bcr_60, '#0f766e', 4),
    panel(226, 'BCR ohne ext.', mc.bcr_without_external_costs, '#d97706', 4),
    `<text x="24" y="284" font-family="sans-serif" font-size="12" fill="#14202b">Szenario: ${esc(mc.scenario)} · Verteilung gesperrt: ${(mc.share_distribution_locked * 100).toFixed(2)} % · P(DSCR>=1,2): ${(mc.prob_dscr_ge_1_2 * 100).toFixed(2)} %</text>`,
    `<text x="24" y="306" font-family="sans-serif" font-size="11" fill="#5a6b7b">${esc(mc.quantiles)}</text>`
  ].join('\n');
  files['mc_honest_bands.svg'] = wrap('mc_honest_bands', 'MC-Hochrechnungsbaender honest_all_on (P05/P25/P50/P75/P95)', rows, 760, 400);
}
if (process.argv.includes('--check')) {
  let dirty = false;
  for (const [name, content] of Object.entries(files)) {
    const p = path.join(outDir, name);
    const cur = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
    if (cur !== content) { console.error('FEHLER: assets/charts/' + name + ' weicht ab'); dirty = true; }
  }
  const extra = fs.existsSync(outDir) ? fs.readdirSync(outDir).filter((f) => !Object.prototype.hasOwnProperty.call(files, f)) : [];
  if (extra.length) { console.error('FEHLER: unerwartete Chart-Dateien: ' + extra.join(', ')); dirty = true; }
  if (dirty) process.exit(1);
  console.log('OK: 4 SVGs deterministisch (--check)');
} else {
  fs.mkdirSync(outDir, { recursive: true });
  for (const old of fs.existsSync(outDir) ? fs.readdirSync(outDir) : []) if (!files[old]) fs.rmSync(path.join(outDir, old));
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(outDir, name), content);
  console.log('OK: 4 SVGs in assets/charts/');
}
