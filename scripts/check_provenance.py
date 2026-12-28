#!/usr/bin/env python3
"""Leichtgewichtiger Provenance-/Annahmen- und Reproduzierbarkeits-Check.

Prüft:
 1. Alle `src_*`-Verweise in Daten, Doku, i18n und HTML existieren in data/sources.json.
 2. Keine verwaisten Quellen; alle URLs sind https.
 3. Alle `source_ids`-Felder in data/*.json referenzieren gültige Quellen.
 4. Modellannahmen sind in den zentralen Modelldateien explizit gekennzeichnet.
 5. Baulos-0-Pilotparameter bleiben strikt `pilot_only` getrennt vom Regelnetz
    (10 Ausbaustufen, 41 Terminals, 11 Pilottrassen, Regel-CAPEX 22,5 Mio. €/km).
 6. M1-Uncertainty-Summary ist deterministisch geprüft und enthält keine veralteten
    M2-offen-Marker.
 7. Geometrie-/Koordinaten-Struktur von Baulos 0 ist valide und endlich.
 8. Portal-Reader- & Outreach-Gate: Governance-, Regulatory-, LoI- und
    Outreach-Entwurfsdokumente liegen im Root, sind im Portal verlinkt und
    tragen den Status „ÖFFENTLICHER ENTWURF (NICHT VERSENDET)“ mit vier
    getrennten Anschreiben (Politik, Wirtschaft, Landwirte, Presse).
"""
from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
errors: list[str] = []
warnings: list[str] = []


def load_json(rel: str):
    try:
        return json.loads((ROOT / rel).read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        errors.append(f"{rel}: ungültiges JSON: {exc}")
        return None


def walk_source_ids(obj, path="$"):
    if isinstance(obj, dict):
        for key, val in obj.items():
            if key in ("source_ids", "source_id"):
                vals = val if isinstance(val, list) else [val]
                for item in vals:
                    if not isinstance(item, str) or not re.fullmatch(r"src_(?:\d{2}[a-z]?|[a-z][a-z0-9_]+)", item):
                        errors.append(f"{path}.{key}: ungültige Quellen-ID {item!r}")
            walk_source_ids(val, f"{path}.{key}")
    elif isinstance(obj, list):
        for idx, val in enumerate(obj):
            walk_source_ids(val, f"{path}[{idx}]")


def valid_coord(c) -> bool:
    return (
        isinstance(c, list) and len(c) >= 2
        and isinstance(c[0], (int, float)) and isinstance(c[1], (int, float))
        and math.isfinite(c[0]) and math.isfinite(c[1])
        and -90 <= c[0] <= 90 and -180 <= c[1] <= 180
    )


def main() -> int:
    sources_doc = load_json("data/sources.json") or {}
    source_ids = {s["id"] for s in sources_doc.get("sources", []) if isinstance(s, dict) and s.get("id")}
    if not source_ids:
        errors.append("data/sources.json: keine Quellen-IDs gefunden")
        return finish()

    # 1/2. Quellenreferenzen & URLs
    for src in sources_doc.get("sources", []):
        if not str(src.get("url", "")).startswith("https://"):
            errors.append(f"sources.json: {src.get('id')} hat keine https-URL")
    used: set[str] = set()
    scan_globs = [
        "README.md", "REPRODUCIBILITY.md", "CHANGELOG.md", "EXECUTIVE_BRIEF_Baulos0.md", "BUERGER_FAQ_Baulos0.md", "index.html", "paper.html", "map.html",
        "data/*.json", "docs/*.md", "docs/*/*.md", "i18n/*/*.json",
        "js/*.js", "js/*.mjs",
    ]
    scan_paths: list[Path] = []
    for pattern in scan_globs:
        scan_paths.extend(p for p in ROOT.glob(pattern) if p.is_file())
    for path in sorted(set(scan_paths)):
        if path.name == "sources.json":
            continue
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except Exception as exc:  # noqa: BLE001
            warnings.append(f"{path.relative_to(ROOT)}: nicht lesbar: {exc}")
            continue
        used |= set(re.findall(r"src_(?:\d{2}[a-z]?|[a-z][a-z0-9_]+)", text))

    broken = sorted(used - source_ids)
    if broken:
        errors.append(f"Verwaiste src_*-Verweise (nicht in sources.json): {broken}")
    unused = sorted(source_ids - used)
    if unused:
        warnings.append(f"Nicht referenzierte Quellen in sources.json: {unused}")

    # 3. source_ids-Felder in data/*.json
    data_objs = {}
    for path in sorted((ROOT / "data").glob("*.json")):
        if path.name == "sources.json":
            continue
        rel = str(path.relative_to(ROOT))
        obj = load_json(rel)
        data_objs[path.name] = obj
        walk_source_ids(obj, rel)
    for obj in data_objs.values():
        if isinstance(obj, dict):
            src_ref = obj.get("source_ids")
            if isinstance(src_ref, list):
                missing = sorted(set(src_ref) - source_ids)
                if missing:
                    errors.append(f"source_ids verweisen auf unbekannte Quellen: {missing}")

    # 3b. Kuratierte Europa-Layer: jeder Datensatz braucht Quellenbindung und expliziten Annahmenstatus.
    curated_layers = [
        ("data/terminals_expansion.json", None, ["id", "name", "country", "coords"]),
        ("data/forwarder_hubs.json", None, ["id", "name", "country", "coords", "forwarder"]),
        ("data/logistics_top100.json", "sites", ["rank", "id", "name", "city", "country", "cluster", "coords"]),
        ("data/support_points.json", "support_points", ["id", "name", "city", "country", "coords"]),
        ("data/forwarder_campuses.json", "campuses", ["id", "name", "city", "country", "type", "site_ranks"]),
        ("data/mega_clusters.json", "hubs", ["id", "name", "country", "coords", "hub_type"]),
        ("data/large_generators.json", "generators", ["id", "category", "name", "city", "country", "coords", "trucks_per_day"]),
        ("data/truck_forced_corridors.json", "corridors", ["id", "name", "countries", "truck_flow_day", "pressure_index", "route_ids", "hub_ids"]),
        ("data/europe_routes.json", "routes", ["id", "name", "chapter", "from", "to", "mode"]),
        ("data/campaign_events.json", "events", ["id", "title_key", "text_key", "choices"]),
    ]
    for rel, key, required in curated_layers:
        obj = data_objs.get(Path(rel).name)
        if obj is None:
            errors.append(f"{rel}: kuratierter Europa-Layer fehlt")
            continue
        records = obj if isinstance(obj, list) else (obj.get(key) if key else (obj.get("hubs") or obj.get("routes") or obj.get("records")))
        if not isinstance(records, list) or not records:
            errors.append(f"{rel}: keine Datensätze gefunden")
            continue
        ids = set()
        for idx, rec in enumerate(records):
            if not isinstance(rec, dict):
                errors.append(f"{rel}[{idx}]: Datensatz kein Objekt")
                continue
            for field in required:
                if rec.get(field) in (None, "", []):
                    errors.append(f"{rel}[{idx}]: Pflichtfeld {field} fehlt")
            rid = rec.get("id")
            if rid:
                if rid in ids:
                    errors.append(f"{rel}[{idx}]: doppelte ID {rid}")
                ids.add(rid)
            if "coords" in rec and not valid_coord(rec.get("coords")):
                errors.append(f"{rel}[{idx}]: ungültige Koordinaten {rec.get('coords')!r}")
            country = rec.get("country")
            if country in ("RU", "BY"):
                errors.append(f"{rel}[{idx}]: ausgeschlossenes Land {country}")
            if isinstance(rec.get("countries"), list) and ({"RU", "BY"} & set(rec["countries"])):
                errors.append(f"{rel}[{idx}]: ausgeschlossenes Land in countries")
            src = rec.get("source_ids")
            if not isinstance(src, list) or not src:
                errors.append(f"{rel}[{idx}]: source_ids fehlt (Quellenbindung pro Datensatz erforderlich)")
            elif set(src) - source_ids:
                errors.append(f"{rel}[{idx}]: unbekannte source_ids {sorted(set(src) - source_ids)}")
            if rec.get("curated_model_assumption") is not True:
                errors.append(f"{rel}[{idx}]: curated_model_assumption=true fehlt")
        if rel.endswith("logistics_top100.json"):
            ranks = sorted(rec.get("rank") for rec in records if isinstance(rec, dict) and isinstance(rec.get("rank"), int))
            if ranks != list(range(1, 101)):
                errors.append(f"{rel}: rank muss 1..100 eindeutig abdecken (ist {len(ranks)} Werte)")
        if rel.endswith("large_generators.json"):
            for idx, rec in enumerate(records):
                if isinstance(rec, dict) and not (isinstance(rec.get("trucks_per_day"), (int, float)) and rec["trucks_per_day"] > 0):
                    errors.append(f"{rel}[{idx}]: trucks_per_day muss > 0 sein")
        if rel.endswith("truck_forced_corridors.json"):
            for idx, rec in enumerate(records):
                if isinstance(rec, dict) and not (isinstance(rec.get("pressure_index"), (int, float)) and 0 <= rec["pressure_index"] <= 100):
                    errors.append(f"{rel}[{idx}]: pressure_index muss in 0..100 liegen")
    # 4. Annahmen-Marker in zentralen Modelldateien
    checks = [
        ("data/power_grid.json", lambda d: "[Modellannahme]" in str(d.get("note", ""))),
        ("data/cost_model.json", lambda d: "Modellannahme" in str(d.get("disclaimer", ""))),
        ("data/cooperative_model.json", lambda d: "Modellannahme" in str(d.get("status", "")) and "Rechtsberatung" in str(d.get("disclaimer", ""))),
        ("data/tsb_network.json", lambda d: "[Modellannahme]" in str((d.get("baulos0") or {}).get("status", ""))),
        ("data/route_variants.json", lambda d: "[Modellannahme]" in str((d.get("baulos0_route") or {}).get("status", ""))),
        ("data/cost_model.json", lambda d: "[Modellannahme]" in str((d.get("baulos0_logistics") or {}).get("status", ""))),
    ]
    for rel, predicate in checks:
        obj = data_objs.get(Path(rel).name)
        if not isinstance(obj, dict):
            errors.append(f"{rel}: Modellobjekt fehlt")
            continue
        if not predicate(obj):
            errors.append(f"{rel}: erforderlicher [Modellannahme]/Rechtsberatungs-Hinweis fehlt")

    # 5. Baulos-0-Pilot only vs. Regelnetz
    cost = data_objs.get("cost_model.json") or {}
    net = data_objs.get("tsb_network.json") or {}
    coop = data_objs.get("cooperative_model.json") or {}
    routes = data_objs.get("route_variants.json") or {}
    terminals = data_objs.get("terminals.json") or []
    b0_cost = cost.get("baulos0_logistics") or {}
    b0_net = net.get("baulos0") or {}
    if b0_cost.get("pilot_only") is not True:
        errors.append("cost_model.baulos0_logistics.pilot_only muss true sein")
    if b0_cost.get("regular_network_capex_untouched") is not True:
        errors.append("cost_model.baulos0_logistics.regular_network_capex_untouched muss true sein")
    if b0_net.get("cost_separation", {}).get("pilot_only") is not True:
        errors.append("tsb_network.baulos0.cost_separation.pilot_only muss true sein")
    if b0_net.get("cost_separation", {}).get("regular_network_capex_untouched") is not True:
        errors.append("tsb_network.baulos0.cost_separation.regular_network_capex_untouched muss true sein")
    reg_capex = ((cost.get("calculator") or {}).get("sliders") or {}).get("capex_mio_per_km", {}).get("default")
    if reg_capex != 22.5:
        errors.append(f"Regel-CAPEX calculator.sliders.capex_mio_per_km.default = {reg_capex}, erwartet 22.5")
    if "baulos0_logistics" in (cost.get("reference_parameters") or {}):
        errors.append("baulos0_logistics darf nicht in reference_parameters (Regelnetz) stehen")
    if "baulos0" in json.dumps(cost.get("computed_results") or {}, ensure_ascii=False):
        errors.append("baulos0-Pilotparameter dürfen nicht in cost_model.computed_results einfließen")
    if len(net.get("stages") or []) != 10:
        errors.append(f"tsb_network.stages = {len(net.get('stages') or [])}, erwartet 10 (unverändert)")
    if len(net.get("pilots") or []) != 11:
        errors.append(f"tsb_network.pilots = {len(net.get('pilots') or [])}, erwartet 11 (unverändert)")
    if not isinstance(terminals, list) or len(terminals) != 41:
        errors.append(f"terminals.json = {len(terminals) if isinstance(terminals, list) else type(terminals).__name__}, erwartet 41 (unverändert)")
    if not isinstance(b0_net.get("stages"), list) and not b0_net.get("main_axis"):
        errors.append("tsb_network.baulos0 fehlt")
    if (routes.get("baulos0_route") or {}).get("mode") != "tsb_pilot":
        errors.append("route_variants.baulos0_route.mode muss tsb_pilot sein")
    if (coop.get("baulos0_reference") or {}).get("topology_ref") != "data/tsb_network.json#baulos0":
        errors.append("cooperative_model.baulos0_reference.topology_ref fehlt/abweichend")

    # 6. M1 uncertainty summary
    unc = load_json("data/uncertainty_summary.json") or {}
    det = unc.get("deterministic_check") or {}
    if det.get("passed") is not True:
        errors.append("data/uncertainty_summary.json: deterministic_check.passed ist nicht true")
    if unc.get("n_samples") != 10000 or unc.get("seed") != 20261225:
        errors.append("data/uncertainty_summary.json: Seed/N-Samples weichen vom Reproduktionsvertrag ab")
    limits_text = " ".join(str(x) for x in (unc.get("interpretation_limits") or []))
    if "folgen in M2" in limits_text:
        errors.append("data/uncertainty_summary.json: veralteter Hinweis 'folgen in M2' vorhanden")

    # 7. Baulos-0-Geometrie
    valid_lines = 0
    line_specs = [
        (b0_net.get("main_axis") or {}).get("coords"),
        (b0_net.get("offline_loop") or {}).get("coords"),
        (b0_net.get("expansion_0b") or {}).get("coords"),
    ]
    for coords in line_specs:
        if not isinstance(coords, list) or len(coords) < 2 or not all(valid_coord(c) for c in coords):
            errors.append("tsb_network.baulos0: ungültige Linienkoordinaten")
        else:
            valid_lines += 1
    loop_coords = (b0_net.get("offline_loop") or {}).get("coords")
    if isinstance(loop_coords, list) and loop_coords and loop_coords[0] != loop_coords[-1]:
        errors.append("tsb_network.baulos0.offline_loop: Schleife ist nicht geschlossen")
    for anchor in (b0_net.get("anchors") or []):
        if not valid_coord(anchor.get("coords")):
            errors.append(f"tsb_network.baulos0.anchors[{anchor.get('id')}]: ungültige Koordinaten")
    for path in (b0_net.get("bulk_supply_from_ports", {}).get("ports") or []):
        if not isinstance(path.get("materials"), list) or not path.get("materials"):
            errors.append(f"baulos0.bulk_supply_from_ports: Materialliste fehlt für {path.get('anchor_id')}")
    sites = (b0_net.get("precast_delivery_from_plant") or {}).get("construction_sites") or []
    if not any(s.get("target") == "P2_PRG" for s in sites):
        errors.append("baulos0.precast_delivery_from_plant: P2_PRG (Strecke nach Prag) fehlt")
    if valid_lines != 3:
        errors.append(f"baulos0: {valid_lines}/3 Liniengeometrien valide")

    # 8. Portal-Reader- & Outreach-Gate (Punkt 5/7)
    required_docs = [
        "EXECUTIVE_BRIEF_Baulos0.md",
        "BUERGER_FAQ_Baulos0.md",
        "REGULATORY_ROADMAP_Baulos0.md",
        "GOVERNANCE_SCE_ECKPOINTS.md",
        "LOI_MUSTER_Baulos0.md",
        "OUTREACH_ENTWUERFE_Baulos0.md",
        "REPRODUCIBILITY.md",
        "CHANGELOG.md",
    ]
    index_text = (ROOT / "index.html").read_text(encoding="utf-8") if (ROOT / "index.html").exists() else ""
    for rel in required_docs:
        dp = ROOT / rel
        if not dp.exists() or not dp.read_text(encoding="utf-8").strip():
            errors.append(f"Portal-/Outreach-Gate: {rel} fehlt oder ist leer")
    for rel in required_docs:
        if f'data-doc="{rel}"' not in index_text:
            errors.append(f"Portal-/Outreach-Gate: {rel} ist in index.html nicht als data-doc verlinkt")
    outreach = ROOT / "OUTREACH_ENTWUERFE_Baulos0.md"
    if outreach.exists():
        ot = outreach.read_text(encoding="utf-8")
        if "ÖFFENTLICHER ENTWURF" not in ot or "NICHT VERSENDET" not in ot:
            errors.append("Outreach-Gate: Statusbanner 'ÖFFENTLICHER ENTWURF' / 'NICHT VERSENDET' fehlt")
        drafts = re.findall(r"^##\s+[1-4]\.\s+Entwurf:", ot, flags=re.M)
        if len(drafts) != 4:
            errors.append(f"Outreach-Gate: 4 getrennte Entwürfe erwartet, gefunden {len(drafts)}")
        for kw in ["Politik", "Wirtschaft", "Landwirte", "Presse"]:
            if kw not in ot:
                errors.append(f"Outreach-Gate: Zielgruppe/Stichwort '{kw}' fehlt in OUTREACH_ENTWUERFE_Baulos0.md")
        if "LOI_MUSTER_Baulos0.md" not in ot:
            errors.append("Outreach-Gate: Verweis auf LOI_MUSTER_Baulos0.md fehlt")
    workflow = ROOT / ".github" / "workflows" / "pages.yml"
    if workflow.exists():
        wt = workflow.read_text(encoding="utf-8")
        for rel in ["OUTREACH_ENTWUERFE_Baulos0.md", "LOI_MUSTER_Baulos0.md", "GOVERNANCE_SCE_ECKPOINTS.md", "REGULATORY_ROADMAP_Baulos0.md"]:
            if rel not in wt:
                errors.append(f"Portal-/Outreach-Gate: {rel} fehlt im Pages-Copy-Schritt")
        if "impressum.html" not in wt:
            errors.append("Portal-/Outreach-Gate: impressum.html fehlt im Pages-Copy-Schritt")
    # 8a. Quellen-URL-Hygiene (m1/P0-5)
    src_text = (ROOT / "data" / "sources.json").read_text(encoding="utf-8")
    if "tsb-europa-backbone/tsb-europa-backbone" in src_text:
        errors.append("Quellen-Gate: doppelter Repo-Pfad in data/sources.json")
    for ip in sorted((ROOT / "i18n").glob("*/paper.json")):
        if "tsb-europa-backbone/tsb-europa-backbone" in ip.read_text(encoding="utf-8"):
            errors.append(f"Quellen-Gate: doppelter Repo-Pfad in {ip.relative_to(ROOT)}")
    for sid in ("src_uba_texte_50_2022", "src_scsne_2026"):
        entry = next((s for s in (sources_doc.get("sources") or []) if s.get("id") == sid), None)
        if entry is not None and entry.get("url_status") not in ("unverified_url", "verified"):
            errors.append(f"Quellen-Gate: {sid} braucht status verified oder unverified_url")
        if entry is not None and entry.get("url_status") == "unverified_url":
            warnings.append(f"Quellen-Gate: {sid} bleibt unverified_url (Permalink/Archiv offen)")

    # 8b. Chart-Export & Drift-Guard (P0)
    import hashlib as _hashlib
    chart_path = ROOT / "data" / "chart_series.json"
    chart_svg_dir = ROOT / "assets" / "charts"
    expected_svgs = ["capacity_spill_waterfall.svg", "nki_bcr_bridge.svg", "energy_opex_ledger.svg", "mc_honest_bands.svg", "model_evolution_ablation.svg", "modulation_energy_price.svg", "modulation_discount_rate.svg", "modulation_traffic_coupling.svg", "mc_distribution_quantiles.svg", "dem_profiles_gradients.svg", "highway_damping_ledger.svg", "game_pareto_scatter.svg", "game_lever_dominance.svg", "game_rollout_bridge.svg", "lca_60y_material_co2.svg", "soil_sealing_comparison.svg"]
    legacy_svgs = set(expected_svgs[:14])
    if not chart_path.exists():
        errors.append("Chart-Gate: data/chart_series.json fehlt")
    else:
        try:
            cs = json.loads(chart_path.read_text(encoding="utf-8"))
            prov = cs.get("provenance") or {}
            power_sha = _hashlib.sha256((ROOT / "js" / "power_simulation.js").read_bytes()).hexdigest()
            cref = ((cost.get("computed_results") or {}).get("chart_provenance") or {})
            if cs.get("schema_version") != "1.4.0":
                errors.append("Chart-Gate: schema_version muss 1.4.0 sein")
            if set(cs.keys()) != {"schema_version", "provenance", "model_evolution", "modulation_series"}:
                errors.append("Chart-Gate: Top-Level-Keys entsprechen nicht Schema 1.4.0")
            for key in ("generated_at_utc", "git_commit", "umd_sha256", "mc_seed", "discount_rate_base"):
                if key not in prov:
                    errors.append(f"Chart-Gate: provenance.{key} fehlt")
            if prov.get("umd_sha256") != power_sha:
                errors.append("Chart-Gate: provenance.umd_sha256 != aktueller js/power_simulation.js")
            if not isinstance(prov.get("mc_seed"), int):
                errors.append("Chart-Gate: provenance.mc_seed muss integer sein")
            if not isinstance(prov.get("sources"), list) or not prov.get("sources"):
                errors.append("Chart-Gate: provenance.sources fehlt/leer")
            evo = cs.get("model_evolution") or []
            if not isinstance(evo, list) or not evo:
                errors.append("Chart-Gate: model_evolution fehlt/leer")
            else:
                canonical = [s for s in evo if s.get("is_canonical") is True]
                if len(canonical) != 1:
                    errors.append("Chart-Gate: genau eine kanonische Stufe in model_evolution erforderlich")
                else:
                    cm = ((canonical[0].get("metrics") or {}))
                    cr = cost.get("computed_results") or {}
                    pref = cr.get("p1_reference_default") or {}
                    if abs(float(cm.get("nki_mio_eur", 0)) - float(pref.get("nki_pv_60_mio_eur", 0))) > 0.1:
                        errors.append("Chart-Gate: kanonische NKI-Stufe weicht von p1_reference_default ab")
                    if abs(float(cm.get("bcr", 0)) - float(pref.get("bcr", 0))) > 0.002:
                        errors.append("Chart-Gate: kanonische BCR-Stufe weicht von p1_reference_default ab")
                    fin = ((cr.get("financial_reference") or {}).get("base_honest") or {}).get("financial") or {}
                    if fin.get("minDscr") is not None and abs(float(cm.get("min_dscr", 0)) - float(fin["minDscr"])) > 0.002:
                        errors.append("Chart-Gate: kanonische Min-DSCR-Stufe weicht von financial_reference ab")
                for s in evo:
                    m = s.get("metrics") or {}
                    for mk in ("nki_mio_eur", "bcr", "min_dscr", "tco_diff_discounted_mio_eur", "funding_gap_pct"):
                        if not isinstance(m.get(mk), (int, float)) or not math.isfinite(float(m[mk])):
                            errors.append(f"Chart-Gate: model_evolution.{s.get('stage_id')}.metrics.{mk} ungueltig")
            ms = cs.get("modulation_series") or []
            cats = {s.get("category") for s in ms if isinstance(s, dict)}
            for cat in ("energy_price", "discount_rate", "traffic_coupling", "monte_carlo", "dem_profile", "highway_damping", "game_pareto", "sustainability_lca"):
                if cat not in cats:
                    errors.append(f"Chart-Gate: modulation_series Kategorie {cat} fehlt")
            for s in ms:
                if not isinstance(s.get("points"), list) or len(s.get("points", [])) < 2:
                    errors.append(f"Chart-Gate: modulation_series.{s.get('series_id')} braucht min. 2 Punkte")
                for pt in s.get("points", []):
                    for k, v in (pt.get("values") or {}).items():
                        if not isinstance(v, (int, float)) or not math.isfinite(float(v)):
                            errors.append(f"Chart-Gate: modulation_series.{s.get('series_id')} Wert {k} ungueltig")
            # kanonisch sortierte JSON-Keys
            if json.dumps(cs, ensure_ascii=False, sort_keys=True) != json.dumps(cs, ensure_ascii=False):
                errors.append("Chart-Gate: chart_series.json ist nicht alphabetisch sortiert")
            if not chart_svg_dir.exists():
                errors.append("Chart-Gate: assets/charts/ fehlt")
            else:
                for svg in expected_svgs:
                    sp = chart_svg_dir / svg
                    if not sp.exists():
                        errors.append(f"Chart-Gate: assets/charts/{svg} fehlt")
                        continue
                    st = sp.read_text(encoding="utf-8")
                    expected_schema = "1.3.1" if svg in legacy_svgs else str(cs.get('schema_version'))
                    if f"schema_version={expected_schema}" not in st or f"umd_sha256={power_sha}" not in st or f"git_commit={prov.get('git_commit')}" not in st:
                        errors.append(f"Chart-Gate: SVG-Header {svg} traegt nicht die erwartete schema_version/SHA-256/Commit")
                extras = [f.name for f in chart_svg_dir.glob("*.svg") if f.name not in expected_svgs]
                if extras:
                    errors.append(f"Chart-Gate: unerwartete SVG-Dateien in assets/charts: {sorted(extras)}")
        except Exception as exc:
            errors.append(f"Chart-Gate: Fehler beim Pruefen der Chart-Artefakte: {exc}")
    # 8c. Nachhaltigkeits-/LCA-Gate (v1.5.0)
    lca_path = ROOT / "data" / "sustainability_lca.json"
    docs09 = ROOT / "docs" / "09_Nachhaltigkeit_Ressourcen_und_Kreislaufwirtschaft.md"
    if not lca_path.exists():
        errors.append("LCA-Gate: data/sustainability_lca.json fehlt")
    if not docs09.exists() or not docs09.read_text(encoding="utf-8").strip():
        errors.append("LCA-Gate: docs/09_Nachhaltigkeit_Ressourcen_und_Kreislaufwirtschaft.md fehlt oder ist leer")
    try:
        lca = json.loads(lca_path.read_text(encoding="utf-8")) if lca_path.exists() else {}
        if lca.get("schema_version") != "1.0.0":
            errors.append("LCA-Gate: sustainability_lca.schema_version muss 1.0.0 sein")
        if len((lca.get("computed") or {}).get("scenarios") or {}) != 4:
            errors.append("LCA-Gate: vier LCA-Szenarien erwartet")
        if len((lca.get("computed") or {}).get("soil_sealing") or {}) != 3:
            errors.append("LCA-Gate: drei Bodenversiegelungsszenarien erwartet")
    except Exception as exc:
        errors.append(f"LCA-Gate: sustainability_lca.json unlesbar: {exc}")

    # B1: getrennte Laengenfuehrung nominal / DEM-Profil / MSF; Deltas nur bei Schwellwert-Überschreitung
    msf = (routes.get("geometry_baselines") or {}).get("msf_corridor_km")
    if msf != 3720.0:
        errors.append("B1: route_variants.geometry_baselines.msf_corridor_km muss 3720.0 sein")
    for v in (routes.get("variants") or []):
        if not isinstance(v, dict):
            continue
        nominal = v.get("nominal_length_km", v.get("length_km"))
        dem = v.get("dem_profile_length_km")
        if v.get("dem_gis_validated") is True and dem is None:
            errors.append(f"B1: {v.get('id')} dem_gis_validated=true ohne dem_profile_length_km")
        if dem is not None and nominal is not None:
            delta = float(dem) - float(nominal)
            pct = abs(delta) / float(nominal) * 100 if nominal else 0
            if abs(delta) > 5.0 or pct > 5.0:
                warnings.append(f"DEM-Geometrie-Delta {v.get('id')}: dem_profile_length_km {dem} vs. nominal {nominal} (Delta {delta:+.2f} km / {pct:.1f} %)")
    h2a = routes.get("h2_assessment") or {}
    if h2a.get("hypothesis_status") != "open_research_question" or h2a.get("physical_validation") != "unvalidated":
        errors.append("P0-4: route_variants.h2_assessment muss H2 als offene Forschungsfrage/unvalidierte Design-Annahme markieren")
    ga = routes.get("geometry_assessment") or {}
    if ga.get("dem_used") is not True or ga.get("gis_used") is not False:
        errors.append("P0-4: route_variants.geometry_assessment muss DEM-Hoehen (dem_used=true) und fehlende GIS-Vektortrassierung (gis_used=false) markieren")
    for v in (routes.get("variants") or []):
        if not isinstance(v, dict):
            continue
        mg = v.get("max_gradient_pct")
        if isinstance(mg, (int, float)) and mg > 10.0:
            if v.get("h2_status") != "contradicted_by_dem_profile_requires_retracing" or v.get("gradient_uses_10pct") is not False:
                errors.append(f"B-05: {v.get('id')} DEM-Steigung {mg} % > 10 % muss als widerlegt/neu zu trassieren markiert sein")
    print("=== Provenance-/Annahmen-Check ===")
    print(f"Quellen: {len(source_ids)} | referenziert: {len(used)} | verwaist: {len(broken)} | ungenutzt: {len(unused)}")
    print(f"Baulos-0-Geometrien valide: {valid_lines}/3 | pilot_only getrennt: {b0_cost.get('pilot_only') is True} | Regel-CAPEX: {reg_capex}")
    print(f"M1-Uncertainty: seed={unc.get('seed')} n={unc.get('n_samples')} deterministic_check={det.get('passed')}")
    print("Portal-/Outreach-Gate: Dokumente im Root + index.html data-doc + Statusbanner + 4 Entwürfe geprüft")
    if warnings:
        print("Hinweise:")
        for warning in warnings:
            print(f"  - {warning}")
    if errors:
        print(f"FEHLER ({len(errors)}):")
        for err in errors:
            print(f"  - {err}")
        return 1
    print("OK: 0 Fehler – Quellen, Annahmen, Pilot-Trennung, Geometrie, M1-Reproduzierbarkeit und Portal-/Outreach-Gate valide.")
    return 0


def finish() -> int:
    print("=== Provenance-/Annahmen-Check ===")
    for err in errors:
        print(f"  - {err}")
    return 1


if __name__ == "__main__":
    sys.exit(main())
