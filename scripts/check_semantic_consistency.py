#!/usr/bin/env python3
"""Semantische Konsistenz-Gates (v1.3.1):
- verbietet Altstrings im aktiven Repo (CHANGELOG-Historie ausgenommen)
- validiert data/chart_series.json gegen Schema 1.3.1 und kanonische Stufe
- prueft Paper-Quellen [31]/[35] gegen data/sources.json
- prueft DEM/H2-Konsistenz und Highway-Ledger
"""
import json, re, math, sys, subprocess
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

def check_paper_stale_fragments():
    canonical_027 = [
        (r'3[.,\s]?890', 'Brutto-CAPEX 3.890'),
        (r'3[.,\s]?590', 'Netto-CAPEX 3.590'),
        (r'104[.,]6', 'Erloese 104,6'),
        (r'246[.,]25', 'OPEX 246,25'),
        (r'618[.,]1', 'TCO-Vorteil diskontiert 618,1'),
        (r'66[.,]1', 'TCO-Vorteil undiskontiert 66,1'),
        (r'9[.,\s]?170[.,]3', 'NKI -9.170,3'),
        (r'0[.,]288', 'BCR 0,288'),
    ]
    for lang in LANGS:
        frags = load(f'i18n/{lang}/paper.json')['fragments']
        def one(prefix):
            keys = [k for k in frags if k.startswith(prefix)]
            if len(keys) != 1:
                err(f"{lang}/paper.json: {prefix} nicht eindeutig")
                return ''
            return frags[keys[0]]
        f027 = one('frag.027.')
        for stale in [r'54[.,]6', r'33[.,]8', r'18[.,]9', r'24[.,]5\s*(?:auf|to|à|a|na|z|van|da)\s*22[.,]5']:
            if re.search(stale, f027):
                err(f"{lang}/paper.json frag.027 enthaelt veraltete Kennzahl {stale}")
        for pat, label in canonical_027:
            if not re.search(pat, f027):
                err(f"{lang}/paper.json frag.027 enthaelt nicht {label}")
        f015 = one('frag.015.')
        if not re.search(r'27[.,](?:25|247)', f015) or not re.search(r'(widerlegt|refuted|contradict|falsif|vyvrácen|obal|réfut|confut|weerleg)', f015, re.I):
            err(f"{lang}/paper.json frag.015 muss DEM-Falsifikation (27,25/27,247 %) ausweisen")
        f007 = one('frag.007.')
        if not re.search(r'(H2|unvalidated|nicht validiert|neověřen|niezweryfik|non valid|niet gevalideerd|nicht validierten)', f007, re.I):
            err(f"{lang}/paper.json frag.007 muss Personen-/Tram-Referenzen als H2/unvalidiert trennen")

def validate_chart_schema():
    try:
        cs = load('data/chart_series.json')
    except Exception as e:
        err(f"chart_series.json unlesbar: {e}"); return
    schema = load('schemas/chart_series.v1.schema.json')
    if schema.get('properties', {}).get('schema_version', {}).get('const') != '1.4.0':
        err("Schema-const nicht 1.4.0")
    allowed_top = {'schema_version', 'provenance', 'model_evolution', 'modulation_series'}
    if set(cs.keys()) != allowed_top:
        err(f"chart_series: Top-Level-Keys {sorted(cs.keys())} != {sorted(allowed_top)}")
    if cs.get('schema_version') != '1.4.0':
        err("chart_series.schema_version != 1.4.0")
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
    cats = {'energy_price', 'discount_rate', 'traffic_coupling', 'monte_carlo', 'dem_profile', 'highway_damping', 'game_pareto', 'sustainability_lca'}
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
                'mc_distribution_quantiles.svg', 'dem_profiles_gradients.svg', 'highway_damping_ledger.svg', 'game_pareto_scatter.svg', 'game_lever_dominance.svg', 'game_rollout_bridge.svg', 'lca_60y_material_co2.svg', 'soil_sealing_comparison.svg']
    legacy_svgs = set(expected[:14])
    ad = ROOT / 'assets/charts'
    for svg in expected:
        sp = ad / svg
        if not sp.exists(): err(f"Chart-SVG fehlt: {svg}"); continue
        st = sp.read_text(encoding='utf-8')
        expected_schema = '1.3.1' if svg in legacy_svgs else str(cs.get('schema_version'))
        if f"schema_version={expected_schema}" not in st or f"umd_sha256={prov.get('umd_sha256')}" not in st or f"git_commit={prov.get('git_commit')}" not in st:
            err(f"SVG-Header {svg} inkonsistent zur chart_series-Provenance")
    extras = [f.name for f in ad.glob('*.svg') if f.name not in expected]
    if extras: err(f"unerwartete Chart-SVGs: {sorted(extras)}")


def validate_game_artifacts():
    try:
        gr = load('data/game_runs.json'); gp = load('data/game_pareto.json')
    except Exception as e:
        err(f"game artifacts unlesbar: {e}"); return
    allowed_flags = {'h2_open_research_question', 'uncoupled_stub', 'political_price_cap_dependency', 'high_public_funding_gap'}
    if gr.get('provenance', {}).get('evaluated_paths') != 576 or len(gr.get('runs', [])) != 576:
        err("game_runs muss 576 Pfade enthalten")
    if len({','.join(r.get('path')) if isinstance(r.get('path'), list) else r.get('path') for r in gr.get('runs', [])}) != 576:
        err("game_runs Pfade nicht eindeutig")
    if gp.get('schema_version') != '1.4.0': err("game_pareto.schema_version != 1.4.0")
    allowed_top = {'schema_version', 'provenance', 'pareto_frontier', 'top_picks', 'lever_dominance', 'rollout_bridge'}
    if set(gp.keys()) != allowed_top: err(f"game_pareto Top-Level-Keys ungueltig: {sorted(gp.keys())}")
    prov = gp.get('provenance', {})
    if set(prov.keys()) != {'generated_at_utc', 'git_commit', 'umd_sha256', 'evaluated_paths', 'pareto_count', 'baseline_version'}:
        err(f"game_pareto.provenance Keys ungueltig: {sorted(prov.keys())}")
    if prov.get('evaluated_paths') != 576: err("game_pareto.provenance.evaluated_paths != 576")
    if prov.get('pareto_count') != len(gp.get('pareto_frontier', [])): err("game_pareto.pareto_count inkonsistent")
    if not re.match(r'^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(Z|[+-]\d{2}:\d{2})$', str(prov.get('generated_at_utc',''))): err("game_pareto generated_at_utc ungueltig")
    if not re.match(r'^[0-9a-f]{7,40}$', str(prov.get('git_commit',''))): err("game_pareto git_commit ungueltig")
    if not re.match(r'^[0-9a-f]{12,64}$', str(prov.get('umd_sha256',''))): err("game_pareto umd_sha256 ungueltig")
    if prov.get('baseline_version') != 'v1.3.1': err("game_pareto baseline_version != v1.3.1")
    def check_entry(e, label):
        if not isinstance(e, dict) or set(e.keys()) != {'path', 'replay_url', 'is_pareto', 'risk_flags', 'metrics'}:
            err(f"{label}: run_entry Keys ungueltig"); return
        path = e.get('path')
        if not isinstance(path, list) or len(path) != 5 or not all(isinstance(x, str) and re.match(r'^[A-Z0-9_]+$', x) for x in path):
            err(f"{label}: path ungueltig")
        if e.get('replay_url') != 'game.html?path=' + ','.join(path or []): err(f"{label}: replay_url inkonsistent")
        if not isinstance(e.get('is_pareto'), bool): err(f"{label}: is_pareto kein Boolean")
        flags = e.get('risk_flags')
        if not isinstance(flags, list) or not all(f in allowed_flags for f in flags) or len(set(flags)) != len(flags): err(f"{label}: risk_flags ungueltig")
        m = e.get('metrics', {})
        if set(m.keys()) - {'nki_mio_eur','nki_no_ext_mio_eur','bcr','min_dscr','tco_diff_discounted_mio_eur','funding_gap_pct'}: err(f"{label}: metrics unerlaubte Keys")
        for k in ['nki_mio_eur','bcr','tco_diff_discounted_mio_eur','funding_gap_pct']:
            if not isinstance(m.get(k),(int,float)) or isinstance(m.get(k), bool) or not math.isfinite(m[k]): err(f"{label}: metrics.{k} ungueltig")
        if m.get('min_dscr') is not None and (not isinstance(m.get('min_dscr'),(int,float)) or isinstance(m.get('min_dscr'), bool) or not math.isfinite(m['min_dscr'])):
            err(f"{label}: metrics.min_dscr weder endlich noch null")
        if isinstance(m.get('funding_gap_pct'),(int,float)) and not (0 <= m['funding_gap_pct'] <= 100): err(f"{label}: funding_gap_pct ausserhalb 0..100")
    for i,e in enumerate(gp.get('pareto_frontier', [])):
        check_entry(e, f"pareto_frontier[{i}]")
        if isinstance(e,dict) and e.get('is_pareto') is not True: err("pareto_frontier is_pareto != true")
    tp = gp.get('top_picks', {})
    if set(tp.keys()) != {'top_nki','top_dscr','lowest_funding_gap','best_h2_free'}: err(f"top_picks Keys ungueltig: {sorted(tp.keys())}")
    for key in ['top_nki','top_dscr','lowest_funding_gap']:
        rows = tp.get(key)
        if not isinstance(rows,list) or not rows: err(f"top_picks.{key} leer")
        else:
            for i,e in enumerate(rows): check_entry(e, f"top_picks.{key}[{i}]")
    best = tp.get('best_h2_free')
    if isinstance(best,dict):
        check_entry(best, 'top_picks.best_h2_free')
        if 'h2_open_research_question' in (best.get('risk_flags') or []): err("H2-Schutz verletzt: best_h2_free enthaelt h2_open_research_question")
    else: err("top_picks.best_h2_free fehlt")
    ld = gp.get('lever_dominance', [])
    if not isinstance(ld,list) or len(ld) != 5: err("lever_dominance muss 5 Runden enthalten")
    needed = set()
    for ri,round_obj in enumerate(ld if isinstance(ld,list) else []):
        if set(round_obj.keys()) != {'round_index','round_key','options'}: err(f"lever_dominance[{ri}] Keys ungueltig")
        if round_obj.get('round_index') != ri: err(f"lever_dominance[{ri}].round_index != {ri}")
        needed.add(round_obj.get('round_key'))
        opts = round_obj.get('options', [])
        if not isinstance(opts,list) or not (3 <= len(opts) <= 4): err(f"lever_dominance[{ri}].options Anzahl ungueltig")
        share_sum = 0.0
        for o in opts:
            if set(o.keys()) != {'option_id','label_key','top_decile_share_pct','mean_delta_nki_mio_eur','mean_delta_dscr','is_no_regret'}: err(f"lever_dominance[{ri}] option Keys ungueltig")
            needed.add(o.get('label_key')); share_sum += float(o.get('top_decile_share_pct',0))
            if not isinstance(o.get('mean_delta_nki_mio_eur'),(int,float)) or isinstance(o.get('mean_delta_nki_mio_eur'), bool) or not math.isfinite(o['mean_delta_nki_mio_eur']):
                err(f"lever_dominance[{ri}].mean_delta_nki_mio_eur ungueltig")
            if o.get('mean_delta_dscr') is not None and (not isinstance(o.get('mean_delta_dscr'),(int,float)) or isinstance(o.get('mean_delta_dscr'), bool) or not math.isfinite(o['mean_delta_dscr'])):
                err(f"lever_dominance[{ri}].mean_delta_dscr weder endlich noch null (N/A)")
            if not isinstance(o.get('is_no_regret'), bool): err("lever_dominance is_no_regret kein Boolean")
        if abs(share_sum - 100.0) > 0.1: err(f"Dominanz-Summe Runde {ri+1} = {share_sum} != 100 ±0,1")
    # Tie-Breaker-Invarianten (Top-NKI / best_h2_free / R5-N/A)
    expected_top = 'C,C,C,B,C'
    if not tp.get('top_nki') or ','.join(tp['top_nki'][0].get('path', [])) != expected_top:
        err(f"top_picks.top_nki[0] muss tie-break-robust {expected_top} sein")
    if isinstance(best, dict) and ','.join(best.get('path', [])) != expected_top:
        err(f"top_picks.best_h2_free muss tie-break-robust {expected_top} sein")
    r5a = next((o for o in (ld[4].get('options', []) if isinstance(ld, list) and len(ld) == 5 else []) if o.get('option_id') == 'A'), None)
    if r5a is not None and r5a.get('mean_delta_dscr') is not None:
        err("lever_dominance Runde 5 Option A (schuldenfrei) muss mean_delta_dscr=null (N/A) tragen")
    rb = gp.get('rollout_bridge', {})
    if set(rb.keys()) != {'baseline_metrics','target_path','steps'}: err("rollout_bridge Keys ungueltig")
    target = rb.get('target_path')
    if not isinstance(target,list) or len(target) != 5: err("rollout_bridge.target_path muss 5 Optionen enthalten")
    if isinstance(target, list) and ','.join(target) != expected_top: err(f"rollout_bridge.target_path muss {expected_top} (NKI-optimaler Pareto-Punkt) sein")
    if isinstance(target, list) and not any(','.join(e.get('path', [])) == ','.join(target) for e in gp.get('pareto_frontier', [])):
        err("rollout_bridge.target_path muss auf der Pareto-Front liegen")
    steps = rb.get('steps', [])
    if not isinstance(steps,list) or not (1 <= len(steps) <= 5): err("rollout_bridge.steps ungueltig")
    if steps:
        sum_delta = sum(float(s.get('delta_nki_mio_eur',0)) for s in steps)
        base_nki = float((rb.get('baseline_metrics') or {}).get('nki_mio_eur',0))
        last_nki = float((steps[-1].get('cumulative_metrics') or {}).get('nki_mio_eur',0))
        if abs(base_nki + sum_delta - last_nki) > 1e-3: err("Bruecken-Konsistenz verletzt")
        if [s.get('chosen_option_id') for s in steps] != target: err("rollout_bridge steps != target_path")
    for s in steps:
        if set(s.keys()) != {'step_index','round_index','chosen_option_id','label_key','rationale_key','delta_nki_mio_eur','delta_dscr','cumulative_metrics'}: err("rollout_bridge step Keys ungueltig")
        needed.add(s.get('label_key')); needed.add(s.get('rationale_key'))
        for k in ['delta_nki_mio_eur','delta_dscr']:
            if not isinstance(s.get(k),(int,float)) or isinstance(s.get(k), bool) or not math.isfinite(s[k]): err(f"rollout_bridge {k} ungueltig")
        if abs(float(s.get('delta_nki_mio_eur', 0))) < 1e-9 and abs(float(s.get('delta_dscr', 0))) < 1e-9:
            err(f"rollout_bridge Schritt {s.get('step_index')} ist ein No-Op (dNKI=0 und dDSCR=0)")
    for lang in LANGS:
        ui = load(f'i18n/{lang}/ui.json')
        for key in needed:
            if not key or key not in ui: err(f"i18n/{lang}/ui.json: game key {key} fehlt")


def validate_ssot():
    """SSOT-Gate: canonical_metrics.json, Quellen-Metadaten und {{M:...}}/{{CITE:...}}-Platzhalter."""
    try:
        manifest = load('data/canonical_metrics.json')
        sources = load('data/sources.json')
        gp = load('data/game_pareto.json')
    except Exception as e:
        err(f"SSOT: Artefakte unlesbar: {e}")
        return
    allowed_top = {'schema_version', 'provenance', 'baseline', 'strategy_pareto', 'reverse_cba'}
    if set(manifest.keys()) != allowed_top:
        err(f"SSOT: canonical_metrics Top-Level-Keys ungueltig: {sorted(manifest.keys())}")
    if manifest.get('schema_version') != '1.0.0':
        err("SSOT: canonical_metrics.schema_version != 1.0.0")
    prov = manifest.get('provenance', {})
    if set(prov.keys()) != {'version', 'commit_sha', 'umd_sha256', 'evaluated_paths', 'tests_total', 'charts_total', 'languages'}:
        err(f"SSOT: provenance Keys ungueltig: {sorted(prov.keys())}")
    if prov.get('version') != 'v1.4.0': err("SSOT: provenance.version != v1.4.0")
    if prov.get('umd_sha256') != gp.get('provenance', {}).get('umd_sha256'):
        err("SSOT: umd_sha256 != game_pareto.provenance.umd_sha256")
    if prov.get('evaluated_paths') != gp.get('provenance', {}).get('evaluated_paths'):
        err("SSOT: evaluated_paths != game_pareto.provenance.evaluated_paths")
    if prov.get('commit_sha') != gp.get('provenance', {}).get('git_commit'):
        err("SSOT: commit_sha != game_pareto.provenance.git_commit")
    charts_actual = len(list((ROOT / 'assets' / 'charts').glob('*.svg')))
    if prov.get('charts_total') != charts_actual:
        err(f"SSOT: charts_total {prov.get('charts_total')} != {charts_actual} SVGs")
    langs_expected = [l['code'] for l in load('i18n/languages.json').get('languages', [])]
    if prov.get('languages') != langs_expected:
        err(f"SSOT: languages {prov.get('languages')} != {langs_expected}")
    if not isinstance(prov.get('tests_total'), int) or prov.get('tests_total') < 1:
        err("SSOT: tests_total ungueltig")

    # Struktur und Kernwerte gegen Primärartefakte prüfen
    def need_num(obj, path, label):
        cur = obj
        for part in path.split('.'):
            if not isinstance(cur, dict) or part not in cur:
                err(f"SSOT: Pfad {label}.{path} fehlt"); return None
            cur = cur[part]
        return cur
    try:
        cm = load('data/cost_model.json')
        unc = load('data/uncertainty_summary.json')
        pref = cm['computed_results']['p1_reference_default']
        fin_base = cm['computed_results']['financial_reference']['base_honest']['financial']
        fin_base_econ = cm['computed_results']['financial_reference']['base_honest']['economic']
        fin_allon = cm['computed_results']['financial_reference']['all_on_honest']['financial']
        b0e = cm['baulos0_business_case']['computed']['economic_honest']
        b0f = cm['baulos0_business_case']['computed']['financial_honest']
        b_p1 = manifest.get('baseline', {}).get('p1', {})
        b_b0 = manifest.get('baseline', {}).get('baulos0', {})
        checks = [
            ('baseline.p1.nki_mio_eur', abs(float(b_p1.get('nki_mio_eur', 0)) - float(fin_base_econ.get('nkiMioEur', 0))) <= 0.001),
            ('baseline.p1.bcr', abs(float(b_p1.get('bcr', 0)) - float(fin_base_econ.get('bcr', 0))) <= 0.001),
            ('baseline.p1.tco_diff_disc_mio_eur', abs(float(b_p1.get('tco_diff_disc_mio_eur', 0)) - float(cm['computed_results']['discounted_tco_reference']['advantage_discounted_mio_eur'])) <= 0.05),
            ('baseline.p1.mc_p50_mio_eur', abs(float(b_p1.get('mc_p50_mio_eur', 0)) - float(unc['scenarios']['base']['metrics']['nki_pv_60_mio_eur']['p50'])) <= 0.05),
            ('baseline.p1.honest_all_on_mio_eur', abs(float(b_p1.get('honest_all_on_mio_eur', 0)) - float(unc['scenarios']['honest_all_on']['metrics']['nki_pv_60_mio_eur']['p50'])) <= 0.05),
            ('baseline.p1.min_dscr_base', abs(float(b_p1.get('min_dscr_base', 0)) - float(fin_base.get('minDscr', 0))) <= 0.001),
            ('baseline.p1.min_dscr_all_on', abs(float(b_p1.get('min_dscr_all_on', 0)) - float(fin_allon.get('minDscr', 0))) <= 0.001),
            ('baseline.p1.funding_gap_pct', abs(float(b_p1.get('funding_gap_pct', -1)) - float(fin_base.get('fundingGapPct', -1))) <= 1e-9),
            ('baseline.baulos0.nki_mio_eur', abs(float(b_b0.get('nki_mio_eur', 0)) - float(b0e.get('nkiMioEur', 0))) <= 0.05),
            ('baseline.baulos0.bcr', abs(float(b_b0.get('bcr', 0)) - float(b0e.get('bcr', 0))) <= 0.001),
            ('baseline.baulos0.min_dscr', abs(float(b_b0.get('min_dscr', 0)) - float(b0f.get('minDscr', 0))) <= 0.001),
            ('baseline.baulos0.funding_gap_pct', abs(float(b_b0.get('funding_gap_pct', -1)) - float(b0f.get('fundingGapPct', -1))) <= 1e-9),
        ]
        for label, ok in checks:
            if not ok: err(f"SSOT: {label} weicht von cost_model/uncertainty ab")
    except Exception as e:
        err(f"SSOT: Quellabgleich fehlgeschlagen: {e}")

    sp = manifest.get('strategy_pareto', {})
    expected_sp = {'pareto_count', 'no_regret_threshold_pct', 'no_regret_count', 'core_levers_ge_70pct', 'contingency_rounds_3_to_5_range_pct', 'nki_opt_and_best_h2_free', 'financing_opt', 'debt_free_dscr_semantics'}
    if set(sp.keys()) != expected_sp:
        err(f"SSOT: strategy_pareto Keys ungueltig: {sorted(sp.keys())}")
    if sp.get('pareto_count') != gp.get('provenance', {}).get('pareto_count'):
        err("SSOT: pareto_count != game_pareto.provenance.pareto_count")
    if sp.get('nki_opt_and_best_h2_free', {}).get('path') != ','.join(gp.get('top_picks', {}).get('best_h2_free', {}).get('path', [])):
        err("SSOT: strategy_pareto.nki_opt_and_best_h2_free.path != best_h2_free.path")
    if sp.get('nki_opt_and_best_h2_free', {}).get('is_pareto') is not True:
        err("SSOT: nki_opt_and_best_h2_free.is_pareto muss true sein")
    if sp.get('financing_opt', {}).get('path') != ','.join(gp.get('top_picks', {}).get('lowest_funding_gap', [{}])[0].get('path', [])):
        err("SSOT: strategy_pareto.financing_opt.path != lowest_funding_gap[0].path")
    dfs = sp.get('debt_free_dscr_semantics', {})
    if dfs.get('min_dscr_value') is not None:
        err("SSOT: debt_free_dscr_semantics.min_dscr_value muss null sein")
    if dfs.get('paths_count') != gp.get('provenance', {}).get('evaluated_paths', 0) // 3:
        err("SSOT: debt_free_dscr_semantics.paths_count inkonsistent")
    if sp.get('no_regret_count') != sum(1 for r in gp.get('lever_dominance', []) for o in r.get('options', []) if o.get('is_no_regret')):
        err("SSOT: no_regret_count != Summe der is_no_regret-Optionen")
    rc = manifest.get('reverse_cba', {})
    expected_rc = {'horizon_years', 'discount_rate_pct', 'pv_factor', 'already_included_external_mio_a', 'annual_benefit_gap_to_bcr_1_mio_a', 'pareto_ccc_bc_required_annual_benefit_mio_a', 'unmodeled_non_claims'}
    if set(rc.keys()) != expected_rc:
        err(f"SSOT: reverse_cba Keys ungueltig: {sorted(rc.keys())}")
    for k in ['passenger_transport_time_savings', 'avoided_redispatch_and_grid_relief', 'supply_security_resilience', 'h2_open_research_question', 'rollout_detour_delay_stranded_asset_costs']:
        if k not in (rc.get('unmodeled_non_claims') or []):
            err(f"SSOT: reverse_cba.unmodeled_non_claims fehlt {k}")

    # Quellen-Metadaten für akademische Kernbelege
    allowed_categories = {'megaproject_costs', 'adaptive_planning', 'cba_methodology', 'power_grid_hvdc', 'governance_sce', 'sustainability_lca', 'regional_infrastructure'}
    srcs = sources.get('sources', [])
    cite_keys = {}
    category_counts = {c: 0 for c in allowed_categories}
    metadata_keys = {'cite_key', 'category', 'authors', 'year', 'title', 'venue_or_publisher', 'doi', 'url', 'chapters', 'claim_scope'}
    for s in srcs:
        if not isinstance(s, dict): continue
        if 'cite_key' in s or 'category' in s or 'claim_scope' in s:
            missing = sorted(k for k in metadata_keys if k not in s)
            if missing: err(f"SSOT: Quelle {s.get('id')} fehlende Metadaten {missing}")
            ck = s.get('cite_key')
            if ck in cite_keys: err(f"SSOT: doppelter cite_key {ck} ({cite_keys[ck]}, {s.get('id')})")
            if ck: cite_keys[ck] = s.get('id')
            cat = s.get('category')
            if cat not in allowed_categories: err(f"SSOT: Quelle {s.get('id')} ungueltige category {cat}")
            else: category_counts[cat] += 1
            if not isinstance(s.get('authors'), list) or not s.get('authors'): err(f"SSOT: Quelle {s.get('id')} authors fehlt/leer")
            if not str(s.get('year', '')).strip(): err(f"SSOT: Quelle {s.get('id')} year fehlt")
            if not str(s.get('venue_or_publisher', '')).strip(): err(f"SSOT: Quelle {s.get('id')} venue_or_publisher fehlt")
            if not s.get('doi') and not str(s.get('url', '')).startswith('https://'):
                err(f"SSOT: Quelle {s.get('id')} braucht DOI oder https-URL")
            if not isinstance(s.get('chapters'), list) or not s.get('chapters'): err(f"SSOT: Quelle {s.get('id')} chapters fehlt/leer")
            if not str(s.get('claim_scope', '')).strip(): err(f"SSOT: Quelle {s.get('id')} claim_scope fehlt")
    for cat, n in category_counts.items():
        if n < 2: err(f"SSOT: Kategorie {cat} hat nur {n} Kernquellen (min. 2 erforderlich)")

    # Platzhalter-Konvention: {{M:<dot.path>}} und {{CITE:<cite_key>}}
    def get_dot(obj, dotted):
        cur = obj
        for part in dotted.split('.'):
            if not isinstance(cur, dict) or part not in cur:
                return False, None
            cur = cur[part]
        return True, cur
    scan_files = []
    for rel in ['README.md', 'REPRODUCIBILITY.md', 'CHANGELOG.md', 'EXECUTIVE_BRIEF_Baulos0.md', 'BUERGER_FAQ_Baulos0.md', 'OUTREACH_ENTWUERFE_Baulos0.md', 'GOVERNANCE_SCE_ECKPOINTS.md', 'REGULATORY_ROADMAP_Baulos0.md', 'LOI_MUSTER_Baulos0.md', 'paper.html', 'game.html', 'index.html', 'map.html']:
        p = ROOT / rel
        if p.exists(): scan_files.append(p)
    scan_files += sorted((ROOT / 'docs').rglob('*.md'))
    scan_files += sorted((ROOT / 'i18n').rglob('*.json'))
    storyboard_files = sorted((ROOT / 'storyboards').glob('*.json'))
    scan_files += storyboard_files
    n_metric_refs = 0; n_cite_refs = 0
    for p in scan_files:
        try: txt = p.read_text(encoding='utf-8')
        except Exception: continue
        for ref in re.findall(r'\{\{M:([^}]+)\}\}', txt):
            n_metric_refs += 1
            ok, _ = get_dot(manifest, ref.strip())
            if not ok: err(f"SSOT: Platzhalter {{{{M:{ref}}}}} in {p.relative_to(ROOT)} existiert nicht in canonical_metrics.json")
        for ref in re.findall(r'\{\{CITE:([^}]+)\}\}', txt):
            n_cite_refs += 1
            key = ref.strip()
            if key not in cite_keys:
                err(f"SSOT: Platzhalter {{{{CITE:{key}}}}} in {p.relative_to(ROOT)} hat keinen cite_key in sources.json")

    # Storyboard-Schema + Sprach-/Cue-Integritaet
    schema_path = ROOT / 'schemas' / 'storyboard.v1.schema.json'
    if not schema_path.exists():
        err("SSOT: schemas/storyboard.v1.schema.json fehlt")
    elif not storyboard_files:
        err("SSOT: keine storyboards/*.json gefunden")
    else:
        try:
            sb_schema = load('schemas/storyboard.v1.schema.json')
        except Exception as e:
            sb_schema = None
            err(f"SSOT: Storyboard-Schema unlesbar: {e}")
        if sb_schema is not None:
            try:
                import jsonschema
                try:
                    jsonschema.Draft202012Validator.check_schema(sb_schema)
                except Exception as e:
                    err(f"SSOT: Storyboard-Schema ungueltig: {e}")
                validator = jsonschema.Draft202012Validator(sb_schema)
            except ImportError:
                validator = None
                warnings.append("SSOT: jsonschema nicht installiert; Storyboard-Schemapruefung nur strukturell")
            for sbp in storyboard_files:
                try:
                    sb = json.loads(sbp.read_text(encoding='utf-8'))
                except Exception as e:
                    err(f"SSOT: Storyboard {sbp.relative_to(ROOT)} unlesbar: {e}"); continue
                if validator is not None:
                    schema_errors = sorted(validator.iter_errors(sb), key=lambda e: list(e.path))
                    for se in schema_errors[:10]:
                        err(f"SSOT: Storyboard {sbp.relative_to(ROOT)} Schemafehler: {se.message}")
                else:
                    if not isinstance(sb, dict) or sb.get('schema_version') != '1.0.0' or not isinstance(sb.get('cues'), list) or not sb.get('cues'):
                        err(f"SSOT: Storyboard {sbp.relative_to(ROOT)} Struktur ungueltig")
                if sb.get('lang') not in langs_expected:
                    err(f"SSOT: Storyboard {sbp.relative_to(ROOT)} lang ungueltig: {sb.get('lang')}")
                ids = [c.get('cue_id') for c in sb.get('cues', []) if isinstance(c, dict)]
                if len(ids) != len(set(ids)):
                    err(f"SSOT: Storyboard {sbp.relative_to(ROOT)} doppelte cue_ids")

    # Deterministischer Generator-Driftcheck
    for script in ('scripts/build_cost_model.mjs', 'scripts/build_canonical_metrics.mjs'):
        try:
            pr = subprocess.run(['node', script, '--check'], cwd=str(ROOT), capture_output=True, text=True, timeout=60)
            if pr.returncode != 0:
                err(f"SSOT: {Path(script).name} --check fehlgeschlagen: {(pr.stderr or pr.stdout).strip()[:300]}")
        except Exception as e:
            err(f"SSOT: {Path(script).name} --check nicht ausfuehrbar: {e}")
    warnings.append(f"SSOT: {len(cite_keys)} cite_keys, {n_metric_refs} M-Platzhalter, {n_cite_refs} CITE-Platzhalter geprueft")


def validate_sustainability_lca():
    try:
        lca = load('data/sustainability_lca.json')
    except Exception as e:
        err(f"LCA: sustainability_lca.json unlesbar: {e}"); return
    if lca.get('schema_version') != '1.0.0': err("LCA: schema_version != 1.0.0")
    comp = lca.get('computed') or {}
    if set(comp.keys()) != {'context', 'scenarios', 'soil_sealing'}:
        err(f"LCA: computed Keys ungueltig: {sorted(comp.keys())}")
    sc = comp.get('scenarios') or {}
    for sid in ['tsb_standard_concrete', 'tsb_low_carbon', 'highway_expansion_6_to_8', 'rail_nbs_reference']:
        if sid not in sc: err(f"LCA: Szenario {sid} fehlt"); continue
        c = sc[sid]
        for k in ['concrete_t_per_km', 'asphalt_t_per_km', 'steel_t_per_km', 'build_tco2e_per_km', 'maintenance_tco2e_per_km', 'eol_tco2e_per_km', 'lifecycle_tco2e_per_km', 'co2_payback_years', 'co2_payback_applicable']:
            if k not in c: err(f"LCA: {sid}.{k} fehlt")
        try:
            b = float(c['build_tco2e_per_km']['base']); m = float(c['maintenance_tco2e_per_km']['base'])
            e = float(c['eol_tco2e_per_km']['base']); lc = float(c['lifecycle_tco2e_per_km']['base'])
            if abs((b + m + e) - lc) > 0.05: err(f"LCA: {sid} Lifecycle-Summe inkonsistent")
            if sid == 'highway_expansion_6_to_8':
                if c.get('co2_payback_years') is not None:
                    err("LCA: highway_expansion_6_to_8 co2_payback_years muss null (N/A) sein")
            else:
                if not isinstance(c.get('co2_payback_years'), dict):
                    err(f"LCA: {sid} co2_payback_years fehlt")
                elif abs(float(c['co2_payback_years']['base']) - lc / float(comp['context']['annual_saved_lkw_co2_t_per_km'])) > 0.05:
                    err(f"LCA: {sid} CO2-Amortisation inkonsistent")
        except Exception as ex:
            err(f"LCA: {sid} Kennzahlen ungueltig: {ex}")
    seal = comp.get('soil_sealing') or {}
    for sid in ['tsb_elevated', 'highway_expansion_6_to_8', 'rail_nbs_reference']:
        if sid not in seal: err(f"LCA: Versiegelungsszenario {sid} fehlt"); continue
        s = seal[sid]
        try:
            tot = float(s['full_sealed_m2_per_km']['base']) + float(s['partial_sealed_m2_per_km']['base']) + float(s['overbuilt_unsealed_m2_per_km']['base'])
            if abs(tot - float(s['total_corridor_m2_per_km']['base'])) > 1.0:
                err(f"LCA: Versiegelungssumme {sid} inkonsistent")
        except Exception as ex:
            err(f"LCA: Versiegelung {sid} ungueltig: {ex}")
    docs09 = ROOT / 'docs' / '09_Nachhaltigkeit_Ressourcen_und_Kreislaufwirtschaft.md'
    if not docs09.exists():
        err("LCA: docs/09 fehlt")
    else:
        txt = docs09.read_text(encoding='utf-8')
        for needle in ['DIN EN 15804', 'DIN EN 15978', 'Bodenversiegelung', 'Zweit-Hub', 'CO₂-Amortisation']:
            if needle not in txt:
                err(f"LCA: docs/09 enthaelt Pflichtbegriff '{needle}' nicht")
    try:
        pr = subprocess.run(['node', 'scripts/build_sustainability_lca.mjs', '--check'], cwd=str(ROOT), capture_output=True, text=True, timeout=60)
        if pr.returncode != 0:
            err(f"LCA: build_sustainability_lca --check fehlgeschlagen: {(pr.stderr or pr.stdout).strip()[:300]}")
    except Exception as e:
        err(f"LCA: build_sustainability_lca --check nicht ausfuehrbar: {e}")

def validate_calibration_surrogate():
    try:
        pr = subprocess.run(['node', 'scripts/validate_calibration_surrogate.mjs', '--check'], cwd=str(ROOT), capture_output=True, text=True, timeout=60)
        if pr.returncode != 0:
            err(f"Surrogat: validate_calibration_surrogate --check fehlgeschlagen: {(pr.stderr or pr.stdout).strip()[:300]}")
    except Exception as e:
        err(f"Surrogat: validate_calibration_surrogate --check nicht ausfuehrbar: {e}")

def main():
    check_banned()
    check_sources()
    check_dem_h2()
    check_paper_stale_fragments()
    validate_chart_schema()
    validate_game_artifacts()
    validate_ssot()
    validate_sustainability_lca()
    validate_calibration_surrogate()
    if warnings:
        for w in warnings: print("HINWEIS:", w)
    if errors:
        print("FEHLER der semantischen Konsistenz:")
        for e in errors[:120]: print(" -", e)
        print(f"Gesamt: {len(errors)}")
        return 1
    print("OK: semantische Konsistenz (Altstrings, Paper-Quellen, DEM/H2, Highway-Ledger, Chart-Schema 1.4.0, SSOT/Platzhalter)")
    return 0

if __name__ == '__main__':
    raise SystemExit(main())
