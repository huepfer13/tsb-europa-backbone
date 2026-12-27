#!/usr/bin/env node
// Deterministic SVG renderer: reads ONLY data/chart_series.json + i18n master labels. Supports --check.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const series = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/chart_series.json'), 'utf8'));
const ui = JSON.parse(fs.readFileSync(path.join(ROOT, 'i18n/de/ui.json'), 'utf8'));
const outDir = path.join(ROOT, 'assets/charts');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const rawL = (key, fallback) => ui[key] || fallback || key;
const L = (key, fallback) => esc(rawL(key, fallback));
const prov = series.provenance;
const wrap = (id, title, body, w = 760, h = 420, source = '', schemaVersion = '1.3.1') => {
  const meta = `schema_version=${schemaVersion}; umd_sha256=${prov.umd_sha256}; git_commit=${prov.git_commit}; mc_seed=${prov.mc_seed}; discount_rate_base=${prov.discount_rate_base}; generated_at_utc=${prov.generated_at_utc}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<!-- chart=${id}; ${meta} -->
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<rect width="${w}" height="${h}" fill="#ffffff"/>
<text x="24" y="34" font-family="sans-serif" font-size="18" font-weight="700" fill="#14202b">${esc(title)}</text>
<text x="24" y="54" font-family="sans-serif" font-size="10" fill="#5a6b7b">Quelle: ${esc(source || prov.sources.join(', '))} · Schema ${esc(schemaVersion)} · Seed ${prov.mc_seed}</text>
${body}
<text x="24" y="${h - 14}" font-family="monospace" font-size="9" fill="#5a6b7b">schema ${esc(schemaVersion)} · umd ${esc(prov.umd_sha256.slice(0, 12))} · commit ${esc(prov.git_commit)} · mc_seed ${prov.mc_seed} · r ${prov.discount_rate_base}</text>
</svg>
`;
};
const fmt = (v, d = 1) => Number.isFinite(v) ? v.toFixed(d).replace('.', ',') : String(v);
const barRow = (y, label, value, maxAbs, color, digits = 1) => {
  const x0 = 250, width = 380, w = maxAbs > 0 ? Math.max(0, Math.min(1, Math.abs(value) / maxAbs)) * width : 0;
  const x = value >= 0 ? x0 : x0 - w;
  return `<text x="24" y="${y + 16}" font-family="sans-serif" font-size="12" fill="#14202b">${esc(label)}</text>
<rect x="${x0}" y="${y}" width="${width}" height="22" rx="3" fill="#eef2f6"/>
<rect x="${x.toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="22" rx="3" fill="${color}"/>
<text x="${x0 + width + 12}" y="${y + 16}" font-family="monospace" font-size="11" fill="#14202b">${fmt(value, digits)}</text>`;
};
const panelLine = (x, y, w, h, title, xs, vals, color, unit = '', digits = 1, extra = null) => {
  const vmin = Math.min(...vals), vmax = Math.max(...vals), span = Math.max(vmax - vmin, Math.abs(vmax) * 0.01, 1e-9);
  const px = (i) => x + (xs.length > 1 ? (i / (xs.length - 1)) * w : w / 2);
  const py = (v) => y + h - ((v - vmin) / span) * h;
  const grid = [0, 0.5, 1].map((f) => `<line x1="${x}" y1="${(y + h - f * h).toFixed(2)}" x2="${x + w}" y2="${(y + h - f * h).toFixed(2)}" stroke="#e2e8f0" stroke-width="1"/><text x="${x - 6}" y="${(y + h - f * h + 3).toFixed(2)}" text-anchor="end" font-family="monospace" font-size="8" fill="#5a6b7b">${fmt(vmin + f * span, digits)}</text>`).join('');
  const pathD = vals.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(2)},${py(v).toFixed(2)}`).join(' ');
  const dots = vals.map((v, i) => `<circle cx="${px(i).toFixed(2)}" cy="${py(v).toFixed(2)}" r="3" fill="${color}"/>`).join('');
  return `<text x="${x}" y="${y - 8}" font-family="sans-serif" font-size="11" font-weight="700" fill="#14202b">${esc(title)} ${esc(unit)}</text>
${grid}<path d="${pathD}" fill="none" stroke="${color}" stroke-width="2"/>${dots}${extra || ''}`;
};
const files = {};
const evo = series.model_evolution;
const seriesById = {};
for (const s of series.modulation_series) seriesById[s.series_id] = s;

// 1 capacity_spill_waterfall
{
  const p = seriesById.traffic_coupling_states.points.find((x) => x.x === 'coupled_served_5760');
  const v = p.values;
  const max = Math.max(v.requested_lkw_per_day, v.served_lkw_per_day, v.spilled_lkw_per_day, v.capacity_lkw_per_day);
  const body = [
    barRow(76, L('chart_metric_requested_lkw', 'Wunschmenge LKW/Tag'), v.requested_lkw_per_day, max, '#0b6bcb', 0),
    barRow(116, L('chart_metric_capacity_lkw', 'Kapazität LKW-Äq./Tag'), v.capacity_lkw_per_day, max, '#5a6b7b', 0),
    barRow(156, L('chart_metric_served_lkw', 'Bedient LKW/Tag'), v.served_lkw_per_day, max, '#0f766e', 0),
    barRow(196, L('chart_metric_spilled_lkw', 'Spill LKW/Tag'), v.spilled_lkw_per_day, max, '#d97706', 0),
    `<text x="24" y="256" font-family="sans-serif" font-size="12" fill="#14202b">${L('chart_metric_capacity_utilization', 'Auslastung')}: ${fmt(v.capacity_utilization_pct, 2)} % · ${L('chart_metric_transport_benefit', 'Verkehrsnutzen')}: ${fmt(v.transport_benefit_mio_eur, 2)} Mio. €/a</text>`,
    `<line x1="250" y1="70" x2="250" y2="230" stroke="#94a3b8" stroke-dasharray="3 3"/><text x="24" y="286" font-family="sans-serif" font-size="10" fill="#5a6b7b">Achse: LKW/Tag (0 … ${fmt(max, 0)}) · Logik: gekoppelter Traffic-State, served-gebunden</text>`
  ].join('\n');
  files['capacity_spill_waterfall.svg'] = wrap('capacity_spill_waterfall', rawL('chart_caption_capacity', 'Kapazitäts- und Spill-Wasserfall'), body, 760, 340, 'data/chart_series.json#traffic_coupling_states');
}
// 2 nki_bcr_bridge
{
  const vals = evo.flatMap((s) => [s.metrics.nki_mio_eur, s.metrics.nki_no_ext_mio_eur].filter((x) => typeof x === 'number'));
  const maxAbs = Math.max(...vals.map(Math.abs), 1);
  const rows = evo.map((s, i) => {
    const y = 68 + i * 44;
    const label = ui[s.label_key] || s.stage_id;
    return barRow(y, label, s.metrics.nki_mio_eur, maxAbs, s.is_canonical ? '#0f766e' : '#0b6bcb', 1) +
      `<text x="660" y="${y + 16}" font-family="monospace" font-size="10" fill="#5a6b7b">BCR ${fmt(s.metrics.bcr, 3)}</text>`;
  }).join('\n');
  files['nki_bcr_bridge.svg'] = wrap('nki_bcr_bridge', 'NKI-/BCR-Brücke über Modellstufen (Mio. €)', rows + `<line x1="250" y1="62" x2="250" y2="${68 + evo.length * 44}" stroke="#94a3b8" stroke-dasharray="3 3"/>`, 760, 400, 'data/chart_series.json#model_evolution');
}
// 3 energy_opex_ledger
{
  const s = seriesById.energy_price_modulation;
  const p = s.points[s.points.length - 1].values;
  const max = Math.max(p.opex_mio_eur, p.energy_cost_mio_eur, Math.abs(p.ebitda_mio_eur), 1);
  const rows = [
    barRow(74, L('chart_metric_traction_gwh', 'Traktion GWh/a'), p.traction_gwh, 1200, '#0f766e', 1) + `<text x="660" y="90" font-family="monospace" font-size="9" fill="#5a6b7b">GWh/a</text>`,
    barRow(112, L('chart_metric_auxiliary_gwh', 'Hilfsbetriebe GWh/a'), p.auxiliary_gwh, 1200, '#64748b', 1),
    barRow(150, L('chart_metric_total_demand_gwh', 'Gesamtbedarf GWh/a'), p.total_demand_gwh, 1200, '#1d4ed8', 1),
    barRow(188, L('chart_metric_pv_yield_gwh', 'PV-Potenzial GWh/a'), p.pv_yield_gwh_potential, 1200, '#f59e0b', 1),
    barRow(230, L('chart_metric_energy_cost_mio_eur', 'Stromkosten Mio. €/a'), p.energy_cost_mio_eur, max, '#dc2626', 2),
    barRow(268, L('chart_metric_opex_mio_eur', 'OPEX Mio. €/a'), p.opex_mio_eur, max, '#0b6bcb', 2),
    barRow(306, L('chart_metric_ebitda_mio_eur', 'EBITDA Mio. €/a'), p.ebitda_mio_eur, max, '#7c3aed', 2)
  ].join('\n');
  files['energy_opex_ledger.svg'] = wrap('energy_opex_ledger', 'Energie-, OPEX- und Stromkosten-Ledger (0,14 €/kWh)', rows, 760, 380, 'data/chart_series.json#energy_price_modulation');
}
// 4 mc_honest_bands (quantile range bars)
{
  const q = seriesById.mc_quantiles;
  const at = (p) => q.points.find((x) => x.x === p).values;
  const rowDefs = [
    ['base NKI mit ext.', 'base_nki_with_external_mio_eur', '#0b6bcb'],
    ['base NKI ohne ext.', 'base_nki_without_external_mio_eur', '#8b5cf6'],
    ['honest_all_on NKI mit ext.', 'honest_all_on_nki_with_external_mio_eur', '#0f766e'],
    ['honest_all_on NKI ohne ext.', 'honest_all_on_nki_without_external_mio_eur', '#d97706']
  ];
  const maxAbs = Math.max(...rowDefs.flatMap(([, k]) => [Math.abs(at(5)[k]), Math.abs(at(95)[k])]), 1);
  const x0 = 250, width = 360;
  const x = (v) => x0 + ((v / maxAbs) + 1) * width / 2;
  const rows = rowDefs.map(([label, k, color], i) => {
    const y = 92 + i * 52;
    const lo = at(5)[k], hi = at(95)[k], med = at(50)[k];
    return `<text x="24" y="${y + 14}" font-family="sans-serif" font-size="11" fill="#14202b">${esc(label)}</text>
<line x1="${x(lo).toFixed(2)}" y1="${y + 9}" x2="${x(hi).toFixed(2)}" y2="${y + 9}" stroke="${color}" stroke-width="10" stroke-linecap="round"/>
<circle cx="${x(med).toFixed(2)}" cy="${y + 9}" r="4" fill="#14202b"/>
<text x="${x(hi).toFixed(2) + 8}" y="${y + 13}" font-family="monospace" font-size="9" fill="#14202b">${fmt(lo, 0)} / ${fmt(med, 0)} / ${fmt(hi, 0)}</text>`;
  }).join('\n');
  const pr = seriesById.mc_probabilities.points.find((p) => p.x === 'honest_all_on').values;
  const body = `
<line x1="${x(0).toFixed(2)}" y1="72" x2="${x(0).toFixed(2)}" y2="290" stroke="#dc2626" stroke-dasharray="4 3"/>
${rows}
<text x="24" y="322" font-family="sans-serif" font-size="11" fill="#14202b">Achse: NKI 60 J. (Mio. €), P05/P50/P95; Nulllinie rot · P(NKI&gt;0)=${fmt(pr.prob_nki_positive * 100, 1)} % · gesperrt=${fmt(pr.share_distribution_locked * 100, 1)} %</text>`;
  files['mc_honest_bands.svg'] = wrap('mc_honest_bands', 'MC-Bänder: base vs. honest_all_on (P05/P50/P95)', body, 760, 360, 'data/chart_series.json#mc_quantiles');
}
// 5 model_evolution_ablation_waterfall
{
  const maxAbs = Math.max(...evo.map((s) => Math.abs(s.metrics.nki_mio_eur)), 1);
  const x0 = 250, width = 380;
  const rows = evo.map((s, i) => {
    const y = 72 + i * 44;
    const v = s.metrics.nki_mio_eur;
    const w = Math.abs(v) / maxAbs * width;
    const x = v >= 0 ? x0 : x0 - w;
    const delta = i === 0 ? 0 : rndDelta(v - evo[i - 1].metrics.nki_mio_eur);
    const label = ui[s.label_key] || s.stage_id;
    return `<text x="18" y="${y + 15}" font-family="sans-serif" font-size="10" fill="#14202b">${esc(label)}</text>
<rect x="${x0}" y="${y}" width="${width}" height="20" rx="3" fill="#eef2f6"/>
<rect x="${x.toFixed(2)}" y="${y}" width="${w.toFixed(2)}" height="20" rx="3" fill="${s.is_canonical ? '#0f766e' : '#0b6bcb'}"/>
<text x="${x0 + width + 10}" y="${y + 14}" font-family="monospace" font-size="9" fill="#14202b">${fmt(v, 1)} (Δ ${fmt(delta, 1)})</text>`;
  }).join('\n');
  const body = `<line x1="${x0}" y1="66" x2="${x0}" y2="${72 + evo.length * 44}" stroke="#94a3b8" stroke-dasharray="3 3"/>${rows}`;
  files['model_evolution_ablation.svg'] = wrap('model_evolution_ablation', 'Modell-Evolution / Ablation-Bridge: NKI (Mio. €)', body, 760, 400, 'data/chart_series.json#model_evolution');
}
// helper for small line panels
function linePanelSVG(title, s, xVals, metrics, w = 760, h = 520, xLabel = '') {
  const cols = metrics.length;
  const pw = (w - 72) / cols;
  const panels = metrics.map((m, i) => {
    const vals = s.points.map((p) => p.values[m.key]);
    const x = 60 + i * pw;
    return panelLine(x, 110, pw - 28, 280, ui[m.label_key] || m.key, xVals, vals, ['#0b6bcb', '#0f766e', '#d97706', '#7c3aed', '#dc2626'][i % 5], m.unit, 2);
  }).join('\n');
  const xTicks = xVals.map((x, i) => `<text x="${(60 + (i / Math.max(1, xVals.length - 1)) * (pw - 28)).toFixed(2)}" y="410" text-anchor="middle" font-family="monospace" font-size="9" fill="#5a6b7b">${esc(String(x))}</text>`).join('');
  return wrap(s.series_id, title, panels + `<text x="60" y="430" font-family="sans-serif" font-size="10" fill="#5a6b7b">x: ${esc(s.x_param)} (${esc(s.x_unit)})</text>` + xTicks, w, h, 'data/chart_series.json#' + s.series_id);
}
// 6 energy price modulation
{
  const s = seriesById.energy_price_modulation;
  files['modulation_energy_price.svg'] = linePanelSVG(ui.chart_mod_energy_price_title || 'Strompreis-Modulation', s, s.points.map((p) => p.x), [
    { key: 'nki_mio_eur', unit: 'Mio. €', label_key: 'chart_metric_nki_mio_eur' },
    { key: 'opex_mio_eur', unit: 'Mio. €/a', label_key: 'chart_metric_opex_mio_eur' },
    { key: 'ebitda_mio_eur', unit: 'Mio. €/a', label_key: 'chart_metric_ebitda_mio_eur' },
    { key: 'min_dscr', unit: 'ratio', label_key: 'chart_metric_min_dscr' }
  ], 760, 500);
}
// 7 discount rate modulation
{
  const s = seriesById.discount_rate_modulation;
  files['modulation_discount_rate.svg'] = linePanelSVG(ui.chart_mod_discount_rate_title || 'Diskontsatz-Modulation', s, s.points.map((p) => p.x), [
    { key: 'nki_mio_eur', unit: 'Mio. €', label_key: 'chart_metric_nki_mio_eur' },
    { key: 'bcr', unit: 'ratio', label_key: 'chart_metric_bcr' },
    { key: 'tco_diff_discounted_mio_eur', unit: 'Mio. €', label_key: 'chart_metric_tco_diff_discounted_mio_eur' }
  ], 760, 500);
}
// 8 traffic coupling + synergy modulation
{
  const st = seriesById.traffic_coupling_states;
  const syn = seriesById.traffic_synergy_sensitivity;
  const c = st.points.find((p) => p.x === 'coupled_served_5760').values;
  const u = st.points.find((p) => p.x === 'uncoupled_stub').values;
  const max = Math.max(c.requested_lkw_per_day, c.served_lkw_per_day, c.spilled_lkw_per_day, c.capacity_lkw_per_day);
  const rows = [
    barRow(74, 'uncoupled: served', u.served_lkw_per_day, max, '#94a3b8', 0),
    barRow(112, 'coupled: requested', c.requested_lkw_per_day, max, '#0b6bcb', 0),
    barRow(150, 'coupled: served', c.served_lkw_per_day, max, '#0f766e', 0),
    barRow(188, 'coupled: spilled', c.spilled_lkw_per_day, max, '#d97706', 0)
  ].join('\n');
  const xs = syn.points.map((p) => p.x);
  const a = syn.points.map((p) => p.values.annual_150km_mio_eur);
  const pv = syn.points.map((p) => p.values.pv_60y_1_8pct_mio_eur);
  const panel = panelLine(60, 300, 620, 120, 'Synergie-Band 150 km (Mio. €/a)', xs, a, '#0f766e', 'Mio. €/a', 2) +
    `<text x="60" y="448" font-family="sans-serif" font-size="10" fill="#5a6b7b">Szenario-Band x=${xs.map((x) => fmt(x, 3)).join(' / ')} Mio. €/km/a · PV 60 J.: ${pv.map((v) => fmt(v, 1)).join(' / ')} Mio. € · keine Headline-Kopplungsrente</text>`;
  files['modulation_traffic_coupling.svg'] = wrap('modulation_traffic_coupling', ui.chart_mod_traffic_states_title || 'Traffic-Kopplung & Synergieband', rows + panel, 760, 500, 'data/chart_series.json#traffic_coupling_states,traffic_synergy_sensitivity');
}
// 9 mc distribution quantiles
{
  const s = seriesById.mc_quantiles;
  const xs = s.points.map((p) => p.x);
  const keys = ['base_nki_with_external_mio_eur', 'base_nki_without_external_mio_eur', 'honest_all_on_nki_with_external_mio_eur', 'honest_all_on_nki_without_external_mio_eur'];
  const valsAll = s.points.flatMap((p) => keys.map((k) => p.values[k]));
  const vmin = Math.min(...valsAll, 0), vmax = Math.max(...valsAll, 0);
  const x0 = 70, y0 = 100, w = 640, h = 270;
  const px = (x) => x0 + ((x - 5) / 90) * w;
  const py = (v) => y0 + h - ((v - vmin) / Math.max(vmax - vmin, 1)) * h;
  const colors = ['#0b6bcb', '#8b5cf6', '#0f766e', '#d97706'];
  const lines = keys.map((k, i) => {
    const d = s.points.map((p, j) => `${j ? 'L' : 'M'}${px(p.x).toFixed(2)},${py(p.values[k]).toFixed(2)}`).join(' ');
    return `<path d="${d}" fill="none" stroke="${colors[i]}" stroke-width="2"/>`;
  }).join('\n');
  const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
    const yy = y0 + f * h; const val = vmax - f * (vmax - vmin);
    return `<line x1="${x0}" y1="${yy}" x2="${x0 + w}" y2="${yy}" stroke="#e2e8f0"/><text x="${x0 - 6}" y="${yy + 3}" text-anchor="end" font-family="monospace" font-size="8" fill="#5a6b7b">${fmt(val, 0)}</text>`;
  }).join('');
  const xt = xs.map((x) => `<text x="${px(x).toFixed(2)}" y="${y0 + h + 16}" text-anchor="middle" font-family="monospace" font-size="9" fill="#5a6b7b">P${x}</text>`).join('');
  const legend = keys.map((k, i) => `<line x1="${24 + (i % 2) * 360}" y1="${410 + Math.floor(i / 2) * 18}" x2="${54 + (i % 2) * 360}" y2="${410 + Math.floor(i / 2) * 18}" stroke="${colors[i]}" stroke-width="2"/><text x="${60 + (i % 2) * 360}" y="${414 + Math.floor(i / 2) * 18}" font-family="sans-serif" font-size="10" fill="#14202b">${esc(ui[k.includes('without') ? 'chart_metric_nki_no_ext_mio_eur' : 'chart_metric_nki_mio_eur'] || k)} ${k.startsWith('base') ? 'base' : 'honest_all_on'}</text>`).join('');
  const body = `${grid}<line x1="${x0}" y1="${py(0).toFixed(2)}" x2="${x0 + w}" y2="${py(0).toFixed(2)}" stroke="#dc2626" stroke-dasharray="4 3"/>${lines}${xt}
<text x="24" y="86" font-family="sans-serif" font-size="10" fill="#5a6b7b">y: NKI 60 J. (Mio. €), x: Quantil (%) · Nulllinie rot</text>${legend}
<text x="24" y="460" font-family="sans-serif" font-size="10" fill="#14202b">P(NKI&gt;0)=0,0 % in beiden Szenarien · Verteilung 100 % gesperrt · rote Linie = 0 Mio. €</text>`;
  files['mc_distribution_quantiles.svg'] = wrap('mc_distribution_quantiles', 'Monte-Carlo-Verteilung: NKI-Quantile mit/ohne externe Kosten', body, 760, 500, 'data/chart_series.json#mc_quantiles');
}
// 10 DEM profiles gradients + elevation
{
  const variants = ['P1-B', 'P2-B', 'P3-B'];
  const parts = [];
  variants.forEach((id, idx) => {
    const sid = `dem_profile_${id.toLowerCase().replace('-', '_')}`;
    const s = seriesById[sid];
    const xs = s.points.map((p) => p.x);
    const grad = s.points.map((p) => p.values.gradient_pct);
    const elev = s.points.map((p) => p.values.elevation_m);
    const x0 = 70, yE = 90 + idx * 240, w = 620, h = 72;
    const maxElev = Math.max(...elev), minElev = Math.min(...elev), spanE = Math.max(maxElev - minElev, 1);
    const maxGrad = Math.max(...grad, 10), maxX = Math.max(...xs, 1);
    const pe = (i) => `${(x0 + xs[i] / maxX * w).toFixed(1)},${(yE + h - ((elev[i] - minElev) / spanE) * h).toFixed(1)}`;
    const pg = (i) => `${(x0 + xs[i] / maxX * w).toFixed(1)},${(yE + 92 + h - (grad[i] / maxGrad) * h).toFixed(1)}`;
    const maxGradVal = Math.max(...grad);
    parts.push(`<text x="18" y="${yE - 6}" font-family="sans-serif" font-size="11" font-weight="700" fill="#14202b">${id}: DEM ${fmt(s.points.length ? maxX : 0, 1)} km · max ${fmt(maxGradVal, 2)} % · 10-%-H2-Grenze</text>
<path d="M${elev.map((_, i) => pe(i)).join(' L')}" fill="none" stroke="#0b6bcb" stroke-width="1.5"/>
<text x="70" y="${yE + 10}" font-family="monospace" font-size="8" fill="#5a6b7b">Höhe ${fmt(minElev, 0)}–${fmt(maxElev, 0)} m</text>
<path d="M${grad.map((_, i) => pg(i)).join(' L')}" fill="none" stroke="#d97706" stroke-width="1.5"/>
<line x1="${x0}" y1="${(yE + 92 + h - (10 / maxGrad) * h).toFixed(1)}" x2="${x0 + w}" y2="${(yE + 92 + h - (10 / maxGrad) * h).toFixed(1)}" stroke="#dc2626" stroke-dasharray="4 3"/>
<text x="${x0 + w - 150}" y="${(yE + 92 + h - (10 / maxGrad) * h - 3).toFixed(1)}" font-family="monospace" font-size="8" fill="#dc2626">H2-Grenze 10 %</text>
<text x="70" y="${yE + 182}" font-family="monospace" font-size="8" fill="#5a6b7b">Steigung % (0–${fmt(maxGrad, 1)}); x: Kette km (0–${fmt(maxX, 1)})</text>`);
  });
  files['dem_profiles_gradients.svg'] = wrap('dem_profiles_gradients', 'EU-DEM-25m-Profile: Höhe & Steigung (P1-B/P2-B/P3-B)', parts.join('\n'), 760, 850, 'data/dem_profiles/P1-B.json,P2-B.json,P3-B.json');
}
// 11 highway damping ledger
{
  const s = seriesById.highway_damping_ledger;
  const pts = s.points;
  const x0 = 60, y0 = 90, w = 660, h = 270;
  const bw = w / pts.length;
  const y = (v) => y0 + h - ((v - 0.65) / (1.0 - 0.65)) * h;
  const grid = [0.7, 0.8, 0.9, 1.0].map((v) => `<line x1="${x0}" y1="${y(v).toFixed(1)}" x2="${x0 + w}" y2="${y(v).toFixed(1)}" stroke="#e2e8f0"/><text x="${x0 - 6}" y="${(y(v) + 3).toFixed(1)}" text-anchor="end" font-family="monospace" font-size="8" fill="#5a6b7b">${fmt(v, 2)}</text>`).join('');
  const bars = pts.map((p, i) => {
    const cx = x0 + i * bw + bw / 2;
    const v = p.values.damping_factor;
    const lo = p.ci_low ? p.ci_low.damping_factor : v;
    const hi = p.ci_high ? p.ci_high.damping_factor : v;
    const col = p.flag === 'heuristic_api' ? '#0b6bcb' : '#d97706';
    return `<rect x="${(cx - bw * 0.3).toFixed(1)}" y="${y(v).toFixed(1)}" width="${(bw * 0.6).toFixed(1)}" height="${Math.max(0, y(0.65) - y(v)).toFixed(1)}" fill="${col}"/>
<line x1="${cx.toFixed(1)}" y1="${y(lo).toFixed(1)}" x2="${cx.toFixed(1)}" y2="${y(hi).toFixed(1)}" stroke="#14202b" stroke-width="1.5"/>
<line x1="${(cx - 4).toFixed(1)}" y1="${y(lo).toFixed(1)}" x2="${(cx + 4).toFixed(1)}" y2="${y(lo).toFixed(1)}" stroke="#14202b"/>
<line x1="${(cx - 4).toFixed(1)}" y1="${y(hi).toFixed(1)}" x2="${(cx + 4).toFixed(1)}" y2="${y(hi).toFixed(1)}" stroke="#14202b"/>
<text x="${cx.toFixed(1)}" y="${(y0 + h + 14).toFixed(1)}" text-anchor="middle" font-family="monospace" font-size="8" fill="#14202b">${esc(p.x)}</text>`;
  }).join('\n');
  const legend = `<rect x="60" y="430" width="12" height="12" fill="#0b6bcb"/><text x="78" y="441" font-family="sans-serif" font-size="10">heuristisch API (Band ±10 %, nicht kalibriert)</text><rect x="400" y="430" width="12" height="12" fill="#d97706"/><text x="418" y="441" font-family="sans-serif" font-size="10">Modell-Extrapolation (±15 %)</text>`;
  const body = `${grid}${bars}${legend}<text x="60" y="465" font-family="sans-serif" font-size="10" fill="#5a6b7b">y: Dämpfungsfaktor (0,65–1,00) · Fehlerbalken = ci_low/ci_high · x: MW1–MW18</text>`;
  files['highway_damping_ledger.svg'] = wrap('highway_damping_ledger', 'Autobahn-Dämpfungsledger MW1–MW18 (9 heuristisch / 9 extrapoliert)', body, 760, 500, 'data/highways.json');
}
function rndDelta(v) { return Number(v.toFixed(4)); }


// 12 game pareto scatter (NKI vs min DSCR / funding gap)
{
  const s = seriesById.game_pareto_scatter;
  if (s) {
    const pts = s.points;
    const front = pts.filter((p) => p.values.is_pareto === 1);
    const base = pts.find((p) => p.values.is_baseline === 1);
    const h2best = pts.find((p) => p.values.is_h2_free_best === 1);
    const scatter = (x0, y0, w, h, xKey, xLabel, xMin, xMax, onlyDefined) => {
      const subset = pts.filter((p) => !onlyDefined || p.values.min_dscr_defined === 1);
      const ys = subset.map((p) => p.values.nki_mio_eur);
      const yMin = Math.min(...ys, 0), yMax = Math.max(...ys, 0);
      const spanX = Math.max(xMax - xMin, 1e-9), spanY = Math.max(yMax - yMin, 1e-9);
      const px = (v) => x0 + ((v - xMin) / spanX) * w;
      const py = (v) => y0 + h - ((v - yMin) / spanY) * h;
      const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
        const yy = y0 + f * h; const val = yMax - f * spanY;
        return `<line x1="${x0}" y1="${yy.toFixed(1)}" x2="${x0 + w}" y2="${yy.toFixed(1)}" stroke="#e2e8f0"/><text x="${x0 - 6}" y="${(yy + 3).toFixed(1)}" text-anchor="end" font-family="monospace" font-size="8" fill="#5a6b7b">${fmt(val, 0)}</text>`;
      }).join('');
      const dots = subset.map((p) => {
        if (p.values.is_baseline === 1) return '';
        const col = p.values.is_pareto === 1 ? '#0f766e' : (p.values.is_h2_free === 1 ? '#93c5fd' : '#cbd5e1');
        return `<circle cx="${px(p.values[xKey]).toFixed(1)}" cy="${py(p.values.nki_mio_eur).toFixed(1)}" r="${p.values.is_pareto === 1 ? 3.5 : 1.6}" fill="${col}" fill-opacity="${p.values.is_pareto === 1 ? 1 : 0.55}"><title>${esc(p.x)} · NKI ${fmt(p.values.nki_mio_eur, 1)}</title></circle>`;
      }).join('');
      const marks = [];
      if (base) marks.push(`<polygon points="${px(base.values[xKey]).toFixed(1)},${(py(base.values.nki_mio_eur) - 6).toFixed(1)} ${(px(base.values[xKey]) - 5).toFixed(1)},${(py(base.values.nki_mio_eur) + 5).toFixed(1)} ${(px(base.values[xKey]) + 5).toFixed(1)},${(py(base.values.nki_mio_eur) + 5).toFixed(1)}" fill="#dc2626"/>`);
      if (h2best) marks.push(`<circle cx="${px(h2best.values[xKey]).toFixed(1)}" cy="${py(h2best.values.nki_mio_eur).toFixed(1)}" r="5" fill="none" stroke="#d97706" stroke-width="2"/>`);
      const xt = [0, 0.5, 1].map((f) => `<text x="${(x0 + f * w).toFixed(1)}" y="${y0 + h + 14}" text-anchor="middle" font-family="monospace" font-size="8" fill="#5a6b7b">${fmt(xMin + f * spanX, 2)}</text>`).join('');
      return `<text x="${x0}" y="${y0 - 8}" font-family="sans-serif" font-size="11" font-weight="700">${esc(xLabel)}</text>${grid}${dots}${marks.join('')}${xt}`;
    };
    const definedMin = Math.min(...front.map((p) => p.values.min_dscr_value), -3);
    const definedMax = Math.max(...front.map((p) => p.values.min_dscr_value), 1);
    const p1 = scatter(60, 100, 300, 260, 'min_dscr_value', `${L('chart_metric_min_dscr_value', 'Min-DSCR')} (nur definierte)`, definedMin, definedMax, true);
    const p2 = scatter(420, 100, 300, 260, 'funding_gap_pct', `${L('chart_metric_funding_gap_pct', 'Förderbedarf')} (%)`, 0, 100, false);
    const body = `${p1}${p2}
<text x="60" y="390" font-family="sans-serif" font-size="10">y: ${L('chart_metric_nki_mio_eur', 'NKI (Mio. €)')} · x links: Min-DSCR, rechts: Förderbedarf % · ${pts.length} Punkte (576 Pfade + Baseline)</text>
<circle cx="70" cy="410" r="3" fill="#0f766e"/><text x="82" y="414" font-family="sans-serif" font-size="10">${L('chart_metric_is_pareto', 'Pareto-Front')} (${front.length})</text>
<circle cx="260" cy="410" r="3" fill="#93c5fd"/><text x="272" y="414" font-family="sans-serif" font-size="10">H2-frei</text>
<polygon points="390,404 396,416 384,416" fill="#dc2626"/><text x="402" y="414" font-family="sans-serif" font-size="10">v1.3.1-Baseline</text>
<circle cx="540" cy="410" r="5" fill="none" stroke="#d97706" stroke-width="2"/><text x="552" y="414" font-family="sans-serif" font-size="10">bester H2-freier Pfad</text>`;
    files['game_pareto_scatter.svg'] = wrap('game_pareto_scatter', rawL('chart_mod_game_pareto_scatter_title', 'Strategie-Pareto'), body, 760, 440, 'data/game_runs.json,data/game_pareto.json');
  }
}
// 13 game lever dominance / no-regret
{
  const s = seriesById.game_lever_dominance;
  if (s) {
    const rounds = [...new Set(s.points.map((p) => p.values.round_index))].sort((a, b) => a - b);
    const x0 = 180, w = 420;
    const rows = rounds.map((r, idx) => {
      const pts = s.points.filter((p) => p.values.round_index === r);
      const yBase = 90 + idx * 74;
      const bars = pts.map((p, i) => {
        const y = yBase + i * 15;
        const share = p.values.top_decile_share_pct;
        const bw = Math.max(0, Math.min(1, share / 100)) * w;
        const col = p.values.is_no_regret === 1 ? '#0f766e' : '#0b6bcb';
        return `<rect x="${x0}" y="${y}" width="${bw.toFixed(1)}" height="11" rx="2" fill="${col}"/>
<text x="${x0 + w + 8}" y="${y + 9}" font-family="monospace" font-size="8">${esc(p.x)} ${fmt(share, 1)} % (ΔNKI ${fmt(p.values.mean_delta_nki_mio_eur, 0)})</text>`;
      }).join('');
      return `<text x="18" y="${yBase + 20}" font-family="sans-serif" font-size="10" font-weight="700">Runde ${r + 1}</text>${bars}`;
    }).join('\n');
    const grid = [0, 25, 50, 75, 100].map((v) => `<line x1="${x0 + v / 100 * w}" y1="76" x2="${x0 + v / 100 * w}" y2="${90 + rounds.length * 74}" stroke="#e2e8f0" stroke-dasharray="2 2"/><text x="${x0 + v / 100 * w}" y="466" text-anchor="middle" font-family="monospace" font-size="8" fill="#5a6b7b">${v}%</text>`).join('');
    const body = `${grid}${rows}
<rect x="18" y="438" width="11" height="11" fill="#0f766e"/><text x="34" y="447" font-family="sans-serif" font-size="10">No-Regret (Top-10-%-Anteil ≥ 95 %)</text><rect x="300" y="438" width="11" height="11" fill="#0b6bcb"/><text x="316" y="447" font-family="sans-serif" font-size="10">Option (Top-10-%-Anteil)</text>
<text x="18" y="482" font-family="sans-serif" font-size="9" fill="#5a6b7b">x: Top-10-%-Anteil (%), Balken je Option; Klammer: mittleres ΔNKI vs. Rundenmittel (Mio. €) · 58 von 576 Pfaden</text>`;
    files['game_lever_dominance.svg'] = wrap('game_lever_dominance', rawL('chart_mod_game_lever_dominance_title', 'Hebel-Dominanz'), body, 760, 500, 'data/game_pareto.json#lever_dominance');
  }
}
// 14 strategic rollout bridge
{
  const s = seriesById.game_rollout_bridge;
  if (s) {
    const pts = s.points;
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.values.nki_mio_eur);
    const x0 = 80, y0 = 100, w = 620, h = 250;
    const yMin = Math.min(...ys), yMax = Math.max(...ys), span = Math.max(yMax - yMin, 1);
    const px = (i) => x0 + (pts.length > 1 ? i / (pts.length - 1) * w : w / 2);
    const py = (v) => y0 + h - ((v - yMin) / span) * h;
    const grid = [0, 0.25, 0.5, 0.75, 1].map((f) => {
      const yy = y0 + f * h; const val = yMax - f * span;
      return `<line x1="${x0}" y1="${yy.toFixed(1)}" x2="${x0 + w}" y2="${yy.toFixed(1)}" stroke="#e2e8f0"/><text x="${x0 - 6}" y="${(yy + 3).toFixed(1)}" text-anchor="end" font-family="monospace" font-size="8" fill="#5a6b7b">${fmt(val, 0)}</text>`;
    }).join('');
    const pathD = ys.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
    const dots = pts.map((p, i) => {
      const col = p.flag === 'baseline' ? '#dc2626' : (p.flag === 'target' ? '#0f766e' : '#0b6bcb');
      const dy = p.values.delta_nki_mio_eur;
      return `<circle cx="${px(i).toFixed(1)}" cy="${py(p.values.nki_mio_eur).toFixed(1)}" r="${p.flag === 'baseline' || p.flag === 'target' ? 5 : 3.5}" fill="${col}"/>
<text x="${px(i).toFixed(1)}" y="${(py(p.values.nki_mio_eur) - 9).toFixed(1)}" text-anchor="middle" font-family="monospace" font-size="8">${fmt(p.values.nki_mio_eur, 0)}</text>
<text x="${px(i).toFixed(1)}" y="${y0 + h + 16}" text-anchor="middle" font-family="monospace" font-size="8" fill="#5a6b7b">${esc(p.x.replace(/^step_/, '').replace(/_/g, ':').replace('baseline', 'Start'))}</text>
<text x="${px(i).toFixed(1)}" y="${y0 + h + 28}" text-anchor="middle" font-family="monospace" font-size="8" fill="#0f766e">Δ ${p.flag === 'baseline' ? '–' : fmt(dy, 0)}</text>
<text x="${px(i).toFixed(1)}" y="${y0 + h + 40}" text-anchor="middle" font-family="monospace" font-size="8" fill="#5a6b7b">F ${fmt(p.values.funding_gap_pct, 0)}% · D ${fmt(p.values.min_dscr_value, 2)}</text>`;
    }).join('');
    const body = `${grid}<path d="${pathD}" fill="none" stroke="#0b6bcb" stroke-width="2"/>${dots}
<text x="18" y="82" font-family="sans-serif" font-size="10">y: ${L('chart_metric_nki_mio_eur', 'NKI (Mio. €)')}, x: Baseline → 5 Schritte · Δ = Schritt-Delta NKI (Mio. €) · F=Förderbedarf, D=Min-DSCR</text>
<text x="18" y="420" font-family="sans-serif" font-size="9" fill="#5a6b7b">Quelle: data/game_pareto.json#rollout_bridge · Regel: Top-10-%-Häufigkeit je Runde · Brücke: Baseline + ΣΔ = Ziel-NKI</text>`;
    files['game_rollout_bridge.svg'] = wrap('game_rollout_bridge', rawL('chart_mod_game_rollout_bridge_title', 'Strategischer Ausbaupfad'), body, 760, 450, 'data/game_pareto.json#rollout_bridge');
  }
}

// 15 lca_60y_material_co2 (sustainability screening LCA)
{
  const s = seriesById.lca_60y_material_co2;
  if (s) {
    const order = ['tsb_standard_concrete', 'tsb_low_carbon', 'highway_expansion_6_to_8', 'rail_nbs_reference'];
    const labelMap = {
      tsb_standard_concrete: 'lca_scenario_tsb_standard',
      tsb_low_carbon: 'lca_scenario_tsb_low_carbon',
      highway_expansion_6_to_8: 'lca_scenario_highway_expansion',
      rail_nbs_reference: 'lca_scenario_rail_nbs'
    };
    const pts = order.map((id) => s.points.find((p) => p.x === id)).filter(Boolean);
    const maxVal = Math.max(...pts.map((p) => p.values.lifecycle_max_tco2e_per_km || p.values.lifecycle_tco2e_per_km), 1);
    const x0 = 250, w = 390;
    const rows = pts.map((p, i) => {
      const y = 84 + i * 78;
      const v = p.values;
      const wb = v.build_tco2e_per_km / maxVal * w;
      const wm = v.maintenance_tco2e_per_km / maxVal * w;
      const we = v.eol_tco2e_per_km / maxVal * w;
      const xb = x0, xm = x0 + wb, xe = xm + wm;
      const minX = x0 + (v.lifecycle_min_tco2e_per_km / maxVal) * w;
      const maxX = x0 + (v.lifecycle_max_tco2e_per_km / maxVal) * w;
      return `<text x="24" y="${y + 15}" font-family="sans-serif" font-size="11" fill="#14202b">${L(labelMap[p.x] || p.x, p.x)}</text>
<rect x="${xb.toFixed(1)}" y="${y}" width="${wb.toFixed(1)}" height="24" rx="2" fill="#0b6bcb"/>
<rect x="${xm.toFixed(1)}" y="${y}" width="${wm.toFixed(1)}" height="24" rx="2" fill="#d97706"/>
<rect x="${xe.toFixed(1)}" y="${y}" width="${we.toFixed(1)}" height="24" rx="2" fill="#64748b"/>
<line x1="${minX.toFixed(1)}" y1="${y + 32}" x2="${maxX.toFixed(1)}" y2="${y + 32}" stroke="#14202b" stroke-width="1.5"/>
<line x1="${minX.toFixed(1)}" y1="${y + 28}" x2="${minX.toFixed(1)}" y2="${y + 36}" stroke="#14202b"/>
<line x1="${maxX.toFixed(1)}" y1="${y + 28}" x2="${maxX.toFixed(1)}" y2="${y + 36}" stroke="#14202b"/>
<text x="${(x0 + w + 10).toFixed(1)}" y="${y + 15}" font-family="monospace" font-size="10" fill="#14202b">${fmt(v.lifecycle_tco2e_per_km, 0)} t · ${typeof v.co2_payback_years === 'number' ? fmt(v.co2_payback_years, 1) + ' J.' : 'N/A'}</text>`;
    }).join('\n');
    const legend = `<rect x="24" y="408" width="12" height="12" fill="#0b6bcb"/><text x="42" y="418" font-family="sans-serif" font-size="10">Bau A1–A3</text>
<rect x="152" y="408" width="12" height="12" fill="#d97706"/><text x="170" y="418" font-family="sans-serif" font-size="10">Erhaltung B2–B4</text>
<rect x="310" y="408" width="12" height="12" fill="#64748b"/><text x="328" y="418" font-family="sans-serif" font-size="10">Rückbau C1–C4</text>
<text x="490" y="418" font-family="sans-serif" font-size="10" fill="#5a6b7b">Balken = Basisfall, Linie = Bandbreite min–max; CO₂-Amortisation gegen 1.451,5 t CO₂/km·a LKW-Einsparung (Autobahnausbau: N/A, kein Einspareffekt)</text>`;
    files['lca_60y_material_co2.svg'] = wrap('lca_60y_material_co2', rawL('chart_mod_lca_material_co2_title', '60-Jahres-Material- und CO₂-Bilanz je km'), rows + legend, 760, 460, 'data/sustainability_lca.json', series.schema_version);
  }
}
// 16 soil_sealing_comparison
{
  const s = seriesById.soil_sealing_comparison;
  if (s) {
    const order = ['tsb_elevated', 'highway_expansion_6_to_8', 'rail_nbs_reference'];
    const labelMap = { tsb_elevated: 'lca_sealing_tsb_elevated', highway_expansion_6_to_8: 'lca_sealing_highway', rail_nbs_reference: 'lca_sealing_rail' };
    const pts = order.map((id) => s.points.find((p) => p.x === id)).filter(Boolean);
    const maxVal = Math.max(...pts.map((p) => p.values.total_corridor_m2_per_km || 0), 1);
    const x0 = 250, w = 390;
    const rows = pts.map((p, i) => {
      const y = 90 + i * 82;
      const v = p.values;
      const wf = v.full_sealed_m2_per_km / maxVal * w;
      const wp = v.partial_sealed_m2_per_km / maxVal * w;
      const wo = v.overbuilt_unsealed_m2_per_km / maxVal * w;
      return `<text x="24" y="${y + 15}" font-family="sans-serif" font-size="11" fill="#14202b">${L(labelMap[p.x] || p.x, p.x)}</text>
<rect x="${x0}" y="${y}" width="${wf.toFixed(1)}" height="24" rx="2" fill="#b91c1c"/>
<rect x="${(x0 + wf).toFixed(1)}" y="${y}" width="${wp.toFixed(1)}" height="24" rx="2" fill="#f59e0b"/>
<rect x="${(x0 + wf + wp).toFixed(1)}" y="${y}" width="${wo.toFixed(1)}" height="24" rx="2" fill="#16a34a" fill-opacity="0.65"/>
<text x="${x0}" y="${y + 40}" font-family="monospace" font-size="9" fill="#5a6b7b">voll ${fmt(v.full_sealed_m2_per_km, 0)} · teil ${fmt(v.partial_sealed_m2_per_km, 0)} · überbaut-unversiegelt ${fmt(v.overbuilt_unsealed_m2_per_km, 0)} m²/km</text>
<text x="${(x0 + w + 10).toFixed(1)}" y="${y + 15}" font-family="monospace" font-size="10" fill="#14202b">${fmt(v.total_corridor_m2_per_km, 0)} m²</text>`;
    }).join('\n');
    const legend = `<rect x="24" y="366" width="12" height="12" fill="#b91c1c"/><text x="42" y="376" font-family="sans-serif" font-size="10">Vollversiegelt</text>
<rect x="172" y="366" width="12" height="12" fill="#f59e0b"/><text x="190" y="376" font-family="sans-serif" font-size="10">Teilversiegelt</text>
<rect x="322" y="366" width="12" height="12" fill="#16a34a" fill-opacity="0.65"/><text x="340" y="376" font-family="sans-serif" font-size="10">Überbaut, unversiegelt</text>
<text x="24" y="402" font-family="sans-serif" font-size="9" fill="#5a6b7b">Quelle: data/sustainability_lca.json · Flächen-Screening mit Annahmebandbreiten; keine Grundwasser- oder Baugrundmodellierung</text>`;
    files['soil_sealing_comparison.svg'] = wrap('soil_sealing_comparison', rawL('chart_mod_soil_sealing_title', 'Bodenversiegelung pro km Korridor'), rows + legend, 760, 420, 'data/sustainability_lca.json', series.schema_version);
  }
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
  console.log('OK: ' + Object.keys(files).length + ' SVGs deterministisch (--check)');
} else {
  fs.mkdirSync(outDir, { recursive: true });
  for (const old of fs.existsSync(outDir) ? fs.readdirSync(outDir) : []) if (!files[old]) fs.rmSync(path.join(outDir, old));
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(outDir, name), content);
  console.log('OK: ' + Object.keys(files).length + ' SVGs in assets/charts/');
}
