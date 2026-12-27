#!/usr/bin/env python3
"""Semantische Konsistenz-Gates (Runde 4): Altstrings, Paper-Quellen, DEM-H2."""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
BANNED = ["+360,6", "1,054", "-1.126", "−1.126", "0,516", "+11,3 Mrd", "seine-nord-europe.fr"]
errors = []

def main():
    # 1) verbotene Altstrings in aktiven Prosa-/i18n-/HTML-Dateien
    scan = [ROOT / "README.md", ROOT / "REPRODUCIBILITY.md", ROOT / "EXECUTIVE_BRIEF_Baulos0.md", ROOT / "BUERGER_FAQ_Baulos0.md", ROOT / "OUTREACH_ENTWUERFE_Baulos0.md", ROOT / "index.html", ROOT / "paper.html"]
    scan += sorted((ROOT / "i18n").glob("*/*.json"))
    scan += sorted((ROOT / "docs").glob("**/*.md"))
    for p in scan:
        if not p.exists(): continue
        txt = p.read_text(encoding="utf-8")
        for b in BANNED:
            if b in txt:
                errors.append(f"Altstring '{b}' in {p.relative_to(ROOT)}")
    # 2) Paper-Quellen gegen sources.json
    sources = {s["id"]: s for s in json.loads((ROOT / "data/sources.json").read_text(encoding="utf-8"))["sources"]}
    de_paper = json.loads((ROOT / "i18n/de/paper.json").read_text(encoding="utf-8"))["fragments"]
    for k, v in de_paper.items():
        if isinstance(v, str) and ("src_uba_texte_50_2022" in k or "src_scsne_2026" in k or "quelle_src_uba_texte_50_2022" in k or "quelle_src_scsne_2026" in k):
            for sid in ("src_uba_texte_50_2022", "src_scsne_2026"):
                if sid in k:
                    url = sources.get(sid, {}).get("url", "")
                    if url and url not in v and sources[sid].get("url_status") == "verified":
                        errors.append(f"Paper-Quelle {sid} enthaelt nicht die verifizierte URL {url}")
    # 3) DEM/H2-Konsistenz
    rv = json.loads((ROOT / "data/route_variants.json").read_text(encoding="utf-8"))
    if (rv.get("h2_assessment") or {}).get("hypothesis_status") != "open_research_question":
        errors.append("H2 muss open_research_question bleiben")
    for v in rv.get("variants", []):
        if v.get("dem_gis_validated") is True and v.get("max_gradient_pct") is not None and v["max_gradient_pct"] > 10.0:
            if v.get("h2_status") != "contradicted_by_dem_profile_requires_retracing":
                errors.append(f"{v['id']}: DEM-Steigung >10 % ohne contradicted-Status")
    # 4) Paper darf 'ohne Basistunnel' bei DEM>10 % nicht behaupten
    paper_blob = json.dumps(json.loads((ROOT / "i18n/de/paper.json").read_text(encoding="utf-8")), ensure_ascii=False)
    if "ohne Basistunnel" in paper_blob and any((v.get("max_gradient_pct") or 0) > 10 for v in rv.get("variants", [])):
        errors.append("Paper behauptet 'ohne Basistunnel' trotz DEM-Steigung >10 %")
    if errors:
        print("FEHLER der semantischen Konsistenz:")
        for e in errors[:80]: print(" -", e)
        print(f"Gesamt: {len(errors)}")
        return 1
    print("OK: semantische Konsistenz (Altstrings, Paper-Quellen, DEM/H2)")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
