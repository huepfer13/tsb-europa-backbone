#!/usr/bin/env python3
"""Semantische Konsistenz-Gates (v1.3.1):
- verbietet Altstrings im aktiven Repo (CHANGELOG-Historie ausgenommen)
- validiert data/chart_series.json gegen Schema 1.3.1 und kanonische Stufe
- prueft Paper-Quellen [31]/[35] gegen data/sources.json
- prueft DEM/H2-Konsistenz und Highway-Ledger
"""
import json, re, math, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LANGS = ['de', 'en', 'cs', 'pl', 'fr', 'it', 'nl']
BANNED = [
    '+360,6', '360.6', '1,054', '1.054', '−1.126', '-1.126', '1 126',
    '0,516', '0.516', '0,941', '0.941', '−1.424,7', '-1.4247', '2.519,8',
    '0,445', '89,9 %', '89.908 %', '23,4 %', '+11,3 Mrd', '11,3 mld', '11,3 Md',
    '−338,1', '−338 ', '−573,', '−644,4', '+240,4', '901,6', '−755,1',
    '21,56 %', '33,78', '17,14 %', '75,33', '78,17', '147,94',
    '3.396,566', '−3.396,566', '2.457,738', '−2.457,738', '80,101 %', '62,124 %',
    '8.526,0', '6.627', '17.971', '11.344,6', '−2.253,1', '−2.519,8', '−2.534,089',
    '2.687,625', '18,405', '89,908 %', '−5,967',
    'www.seine-nord-europe.fr', 'https://seine-nord-europe.fr',
    'Peer-Review-Nachweis', 'Anti-Finanzhai-Schutz & Tranchen-Bonus verifiziert',
    'DC-OPF', 'ohne Basistunnel', 'without a base tunnel',
    'ohne Tunnel', '9,8 %', '9,9 %', '9,7 %',
]
errors = []
warnings = []

def err(m): errors.append(m)

def load(rel):
    return json.loads((ROOT / rel).read_text(encoding='utf-8'))

def check_banned():
    files = []
    for rel in ['README.md', 'REPRODUCIBILITY.md', 'EXECUTIVE_BRIEF_Baulos0.md',
                'BUERGER_FAQ_Baulos0.md', 'OUTREACH_ENTWUERFE_Baulos0.md', 'index.html',
                'paper.html', 'map.html', 'game.html', 'CITATION.cff',
                'RELEASE_NOTES_v1.3.0.md']:
        p = ROOT / rel
        if p.exists(): files.append(p)
    files += sorted((ROOT / 'docs').rglob('*.md'))
    files += sorted((ROOT / 'i18n').rglob('*.json'))
    for p in files:
        if p.name == 'CHANGELOG.md': continue
        try: txt = p.read_text(encoding='utf-8')
        except Exception: continue
        for b in BANNED:
            if b in txt:
                err(f"Altstring '{b}' in {p.relative_to(ROOT)}")

def check_sources():
    sources = {s['id']: s for s in load('data/sources.json')['sources']}
    for sid in ['src_uba_texte_50_2022', 'src_scsne_2026']:
        src = sources.get(sid)
        if not src: err(f"Quelle {sid} fehlt in data/sources.json"); continue
        url = src.get('url', '')
        if src.get('url_status') != 'verified': err(f"Quelle {sid} nicht verified")
        for lang in LANGS:
            p = load(f'i18n/{lang}/paper.json')
            key = f'frag.quelle_{sid}'
            if key not in p['fragments']:
                err(f"{lang}/paper.json: {key} fehlt")
            elif url not in p['fragments'][key]:
                err(f"{lang}/paper.json: {key} enthält nicht verifizierte URL {url}")

def check_dem_h2():
    rv = load('data/route_variants.json')
    h2 = rv.get('h2_assessment') or {}
    if h2.get('hypothesis_status') != 'open_research_question' or h2.get('physical_validation') != 'unvalidated':
        err("H2 muss open_research_question/unvalidated bleiben")
    ga = rv.get('geometry_assessment') or {}
    if ga.get('dem_used') is not True or ga.get('gis_used') is not False:
        err("geometry_assessment: dem_used=true und gis_used=false erforderlich")
    for v in rv.get('variants') or []:
        mg = v.get('max_gradient_pct')
        if isinstance(mg, (int, float)) and mg > 10.0:
            if v.get('h2_status') != 'contradicted_by_dem_profile_requires_retracing':
                err(f"{v.get('id')}: DEM-Steigung >10 % ohne contradicted-Status")
            if v.get('gradient_uses_10pct') is not False:
                err(f"{v.get('id')}: gradient_uses_10pct muss false sein")
            if v.get('capex_length_basis') != 'dem_profile_length_km':
                err(f"{v.get('id')}: CAPEX nicht auf DEM-Laenge")
        if v.get('dem_gis_validated') is True and v.get('dem_profile_length_km') is None:
            err(f"{v.get('id')}: DEM validiert ohne dem_profile_length_km")
    paper_texts = []
    for lang in LANGS:
        p = load(f'i18n/{lang}/paper.json')
        paper_texts.append((lang, json.dumps(p, ensure_ascii=False)))
    for lang, blob in paper_texts:
        lower = blob.lower()
        if 'ohne basistunnel' in lower or 'without a base tunnel' in lower:
            err(f"{lang}/paper.json: unzulaessige 'ohne Basistunnel'-Behauptung")
    hw = load('data/highways.json')
    heur = [h for h in hw if h.get('coverage_mode') == 'heuristic_api_mapping']
    extr = [h for h in hw if h.get('coverage_mode') == 'model_extrapolation']
    if len(heur) != 9 or len(extr) != 9:
        err(f"highways.json: erwartet 9 heuristisch / 9 extrapoliert, gefunden {len(heur)}/{len(extr)}")
    for h in heur:
        if h.get('damping_sensitivity_band_pct') != [-10.0, 10.0]:
            err(f"{h.get('id')}: heuristisches Band muss [-10,10] sein")
    for h in extr:
        if h.get('damping_sensitivity_band_pct') != [-15.0, 15.0]:
            err(f"{h.get('id')}: Extrapolationsband muss [-15,15] sein")
    mw4 = next((h for h in hw if h.get('id') == 'MW4'), {})
    if 'A3' not in mw4.get('name', '') or 'A9' not in mw4.get('name', '') or 'A1:' in mw4.get('name', ''):
        err("MW4-Name muss A3 / A8 / A9 sein")

def validate_chart_schema():
    try:
        cs = load('data/chart_series.json')
    except Exception as e:
        err(f"chart_series.json unlesbar: {e}"); return
    schema = load('schemas/chart_series.v1.schema.json')
    if schema.get('properties', {}).get('schema_version', {}).get('const') != '1.3.1':
        warnings.append("Schema-const nicht 1.3.1?")
    allowed_top = {'schema_version', 'provenance', 'model_evolution', 'modulation_series'}
    if set(cs.keys()) != allowed_top:
        err(f"chart_series: Top-Level-Keys {sorted(cs.keys())} != {sorted(allowed_top)}")
    if cs.get('schema_version') != '1.3.1':
        err("chart_series.schema_version != 1.3.1")
    prov = cs.get('provenance') or {}
    allowed_prov = {'generated_at_utc', 'git_commit', 'umd_sha256', 'mc_seed', 'discount_rate_base', 'sources'}
    if set(prov.keys()) - allowed_prov:
        err(f"chart_series.provenance unerlaubte Keys: {sorted(set(prov) - allowed_prov)}")
    for k in ['generated_at_utc', 'git_commit', 'umd_sha256', 'mc_seed', 'discount_rate_base']:
        if k not in prov: err(f"chart_series.provenance.{k} fehlt")
    if not re.match(r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$', str(prov.get('generated_at_utc', ''))):
        err("chart_series.provenance.generated_at_utc kein ISO-date-time")
    if not re.match(r'^[0-9a-f]{7,40}$', str(prov.get('git_commit', ''))):
        err("chart_series.provenance.git_commit ungueltig")
    if not re.match(r'^[0-9a-f]{12,64}$', str(prov.get('umd_sha256', ''))):
        err("chart_series.provenance.umd_sha256 ungueltig")
    if not isinstance(prov.get('mc_seed'), int):
        err("chart_series.provenance.mc_seed kein Integer")
    dr = prov.get('discount_rate_base')
    if not isinstance(dr, (int, float)) or not (0 <= dr <= 0.2):
        err("chart_series.provenance.discount_rate_base ungueltig")
    srcs = prov.get('sources')
    if not isinstance(srcs, list) or not srcs or not all(isinstance(x, str) for x in srcs):
        err("chart_series.provenance.sources ungueltig")
    # model_evolution
    evo = cs.get('model_evolution')
    if not isinstance(evo, list) or len(evo) < 1:
        err("chart_series.model_evolution fehlt/leer"); evo = []
    allowed_stage = {'stage_id', 'version', 'commit_ref', 'label_key', 'delta_description_key', 'is_canonical', 'metrics'}
    allowed_metrics = {'nki_mio_eur', 'nki_no_ext_mio_eur', 'bcr', 'min_dscr', 'tco_diff_discounted_mio_eur', 'funding_gap_pct'}
    canonical = []
    for i, s in enumerate(evo):
        if not isinstance(s, dict): err(f"model_evolution[{i}] kein Objekt"); continue
        if set(s.keys()) - allowed_stage: err(f"model_evolution[{i}] unerlaubte Keys {sorted(set(s)-allowed_stage)}")
        for k in ['stage_id', 'version', 'label_key', 'delta_description_key', 'metrics']:
            if k not in s: err(f"model_evolution[{i}].{k} fehlt")
        if not re.match(r'^[a-z0-9_]+$', str(s.get('stage_id', ''))): err(f"model_evolution[{i}].stage_id ungueltig")
        if s.get('is_canonical') is True: canonical.append(s)
        m = s.get('metrics') or {}
        if set(m.keys()) - allowed_metrics: err(f"model_evolution[{i}].metrics unerlaubte Keys")
        for k in ['nki_mio_eur', 'bcr', 'min_dscr', 'tco_diff_discounted_mio_eur', 'funding_gap_pct']:
            if not isinstance(m.get(k), (int, float)) or not math.isfinite(float(m[k])):
                err(f"model_evolution[{i}].metrics.{k} ungueltig")
        if isinstance(m.get('funding_gap_pct'), (int, float)) and not (0 <= m['funding_gap_pct'] <= 100):
            err(f"model_evolution[{i}].metrics.funding_gap_pct ausserhalb 0..100")
    if len(canonical) != 1:
        err(f"chart_series.model_evolution: genau eine kanonische Stufe erwartet, gefunden {len(canonical)}")
    else:
        cm = canonical[0].get('metrics') or {}
        cm_json = load('data/cost_model.json')
        pref = cm_json.get('computed_results', {}).get('p1_reference_default', {})
        if abs(cm.get('nki_mio_eur', 0) - pref.get('nki_pv_60_mio_eur', 0)) > 0.1:
            err("chart_series kanonische NKI weicht von cost_model.p1_reference_default ab")
        if abs(cm.get('bcr', 0) - pref.get('bcr', 0)) > 0.002:
            err("chart_series kanonische BCR weicht von cost_model ab")
        tco_expected = pref.get('tco_advantage_discounted_mio_eur', 0)
        if abs(cm.get('tco_diff_discounted_mio_eur', 0) - tco_expected) > 0.2:
            err("chart_series kanonische TCO-Differenz weicht von cost_model ab")
    # modulation_series
    ms = cs.get('modulation_series')
    if not isinstance(ms, list) or len(ms) < 1:
        err("chart_series.modulation_series fehlt/leer"); return
    allowed_series = {'series_id', 'category', 'title_key', 'x_param', 'x_unit', 'y_metrics', 'points'}
    cats = {'energy_price', 'discount_rate', 'traffic_coupling', 'monte_carlo', 'dem_profile', 'highway_damping'}
    seen_cats = set()
    ui = {lang: load(f'i18n/{lang}/ui.json') for lang in LANGS}
    for i, s in enumerate(ms):
        if not isinstance(s, dict): err(f"modulation_series[{i}] kein Objekt"); continue
        if set(s.keys()) - allowed_series: err(f"modulation_series[{i}] unerlaubte Keys")
        for k in ['series_id', 'category', 'x_param', 'x_unit', 'y_metrics', 'points']:
            if k not in s: err(f"modulation_series[{i}].{k} fehlt")
        if not re.match(r'^[a-z0-9_]+$', str(s.get('series_id', ''))): err(f"modulation_series[{i}].series_id ungueltig")
        if s.get('category') not in cats: err(f"modulation_series[{i}].category ungueltig")
        seen_cats.add(s.get('category'))
        if 'title_key' in s and s['title_key'] not in ui['de']:
            err(f"modulation_series[{i}].title_key {s['title_key']} fehlt in i18n/de/ui.json")
        ym = s.get('y_metrics')
        if not isinstance(ym, list) or len(ym) < 1:
            err(f"modulation_series[{i}].y_metrics leer")
        else:
            for m in ym:
                if set(m.keys()) != {'key', 'unit', 'label_key'}: err(f"modulation_series[{i}] y_metric Keys ungueltig")
                if m.get('label_key') not in ui['de']: err(f"fehlender i18n label_key {m.get('label_key')}")
        pts = s.get('points')
        if not isinstance(pts, list) or len(pts) < 2:
            err(f"modulation_series[{i}].points braucht min. 2 Punkte")
            continue
        for j, p in enumerate(pts):
            if not isinstance(p, dict) or set(p.keys()) - {'x', 'values', 'ci_low', 'ci_high', 'flag'}:
                err(f"modulation_series[{i}].points[{j}] ungueltig"); continue
            if 'x' not in p or 'values' not in p: err(f"modulation_series[{i}].points[{j}] x/values fehlt")
            if not isinstance(p.get('x'), (int, float, str)) or isinstance(p.get('x'), bool):
                err(f"modulation_series[{i}].points[{j}].x ungueltig")
            vals = p.get('values')
            if not isinstance(vals, dict) or not all(isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v) for v in vals.values()):
                err(f"modulation_series[{i}].points[{j}].values nicht numerisch")
            for ck in ['ci_low', 'ci_high']:
                if ck in p and (not isinstance(p[ck], dict) or not all(isinstance(v, (int, float)) and math.isfinite(v) for v in p[ck].values())):
                    err(f"modulation_series[{i}].points[{j}].{ck} ungueltig")
            if 'flag' in p and not isinstance(p['flag'], str):
                err(f"modulation_series[{i}].points[{j}].flag kein String")
    for c in cats:
        if c not in seen_cats:
            err(f"chart_series.modulation_series Kategorie {c} fehlt")
    # SVG files & header provenance
    import hashlib
    power_sha = hashlib.sha256((ROOT / 'js/power_simulation.js').read_bytes()).hexdigest()
    if prov.get('umd_sha256') != power_sha:
        err("chart_series.provenance.umd_sha256 != aktuelle js/power_simulation.js")
    expected = ['capacity_spill_waterfall.svg', 'nki_bcr_bridge.svg', 'energy_opex_ledger.svg',
                'mc_honest_bands.svg', 'model_evolution_ablation.svg', 'modulation_energy_price.svg',
                'modulation_discount_rate.svg', 'modulation_traffic_coupling.svg',
                'mc_distribution_quantiles.svg', 'dem_profiles_gradients.svg', 'highway_damping_ledger.svg']
    ad = ROOT / 'assets/charts'
    for svg in expected:
        sp = ad / svg
        if not sp.exists(): err(f"Chart-SVG fehlt: {svg}"); continue
        st = sp.read_text(encoding='utf-8')
        if f"schema_version={cs.get('schema_version')}" not in st or f"umd_sha256={prov.get('umd_sha256')}" not in st or f"git_commit={prov.get('git_commit')}" not in st:
            err(f"SVG-Header {svg} inkonsistent zur chart_series-Provenance")
    extras = [f.name for f in ad.glob('*.svg') if f.name not in expected]
    if extras: err(f"unerwartete Chart-SVGs: {sorted(extras)}")

def main():
    check_banned()
    check_sources()
    check_dem_h2()
    validate_chart_schema()
    if warnings:
        for w in warnings: print("HINWEIS:", w)
    if errors:
        print("FEHLER der semantischen Konsistenz:")
        for e in errors[:120]: print(" -", e)
        print(f"Gesamt: {len(errors)}")
        return 1
    print("OK: semantische Konsistenz (Altstrings, Paper-Quellen, DEM/H2, Highway-Ledger, Chart-Schema 1.3.1)")
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
