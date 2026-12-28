#!/usr/bin/env python3
"""Deterministischer i18n-Validator für den TSB Europa-Backbone.

Prüft:
 1. Alle JSON-Dateien in i18n/ und data/ (inkl. GeoJSON) sind valide.
 2. Key-Parität: aktive Sprachen (i18n/languages.json) haben exakt dieselben
    Keys wie der Default-Master (de) in ui.json, paper.json, data_overlay.json;
    keine leeren Strings, keine TODO/FIXME/[TODO]-Marker.
 3. Quellen-Integrität: alle src_XX-Referenzen aus dem deutschen paper.json
    sind in jeder aktiven Sprache identisch vorhanden; data-source-id im
    Paper und in den Dokumenten verweist auf existierende sources.json-IDs.
 4. docs/<lang>/ enthält alle 7 Konzeptdokumente, nicht leer.
 5. Glossary enthält alle 7 Zielsprachen je Begriff.
 6. HTML-Coverage-Audit (html.parser): sichtbare Textknoten > 25 Zeichen in
    index.html, paper.html und map.html müssen in einem Element mit data-i18n,
    data-i18n-html oder data-i18n-ignore liegen (außerhalb von script/style/
    code/pre/noscript).
 7. HTML-Key-Audit: alle data-i18n*-Keys in map.html/index.html/paper.html sind im
    Master (ui.json bzw. paper.json-Fragmente) vorhanden; Quellen-IDs im kanonischen Schema src_XX bzw. src_<standardwerk>.
 8. node --check auf alle js/*.js (inkl. js/power_simulation.js).
 9. Portal-Reader-Dokumente: alle data-doc-Ziele existieren im Root, alle
    data-doc-title-key sind im Master und in allen 7 Sprachen vorhanden;
    Governance-, Regulatory-, LoI- und Outreach-Entwürfe sind verlinkt.
10. EN-Fallback-Audit: meldet längere Strings in cs/pl/fr/it/nl, die identisch
    mit dem englischen Master (und verschieden vom deutschen Master) sind.
    Standardmäßig Warnung; mit --strict-en-fallback fail-closed.
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REQUIRED_DOCS = [
    "01_Konzept_und_Systemarchitektur.md",
    "02_Europa_Netztopologie_und_Ausbaustufen.md",
    "03_Konsortium_und_Governance.md",
    "04_Simulation_und_Wohlstandsmodell.md",
    "05_Detailplanung_und_Kostenmodell.md",
    "06_Multi_Utility_und_Topologie_Trassierung.md",
    "07_Stromverbund_und_HGUE_Simulation.md",
]
REQUIRED_POWER_SOURCE_IDS = ["src_20", "src_21", "src_22"]
REQUIRED_METHOD_SOURCE_IDS = ["src_23", "src_24", "src_25", "src_26"]
GLOSSARY_LANGS = ["de", "en", "cs", "pl", "fr", "it", "nl"]
OVERLAYS = ["ui.json", "paper.json", "data_overlay.json"]
BANNED = ("TODO", "FIXME", "[TODO]", "TBD")
HTML_COVERAGE_FILES = ("index.html", "paper.html", "map.html", "game.html", "impressum.html")
HTML_COVERAGE_MIN_CHARS = 25
HTML_COVERAGE_ATTRS = ("data-i18n", "data-i18n-html", "data-i18n-ignore")
HTML_COVERAGE_EXCLUDED_TAGS = {"script", "style", "code", "pre", "noscript"}
HTML_VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}
errors: list[str] = []
warnings: list[str] = []
STRICT_EN_FALLBACK = "--strict-en-fallback" in sys.argv[1:]
EN_FALLBACK_MIN_CHARS = 25
en_fallback_total = 0


class HtmlCoverageAudit(HTMLParser):
    """Deterministischer HTML-Coverage-Audit über sichtbare Textknoten."""

    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.stack: list[dict[str, object]] = []
        self.violations: list[tuple[int, str, str]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        if tag in HTML_VOID_TAGS:
            return
        attr_names = {name for name, _ in attrs}
        parent = self.stack[-1] if self.stack else None
        excluded = tag in HTML_COVERAGE_EXCLUDED_TAGS or bool(parent and parent["excluded"])
        covered = any(attr in attr_names for attr in HTML_COVERAGE_ATTRS) or bool(parent and parent["covered"])
        self.stack.append({"tag": tag, "excluded": excluded, "covered": covered})

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        # Selbstschließende Tags enthalten keinen Textknoten.
        return

    def handle_endtag(self, tag: str) -> None:
        for idx in range(len(self.stack) - 1, -1, -1):
            if self.stack[idx]["tag"] == tag:
                del self.stack[idx:]
                break

    def handle_data(self, data: str) -> None:
        text = " ".join(data.split())
        if len(text) <= HTML_COVERAGE_MIN_CHARS:
            return
        if any(bool(el["excluded"]) or bool(el["covered"]) for el in self.stack):
            return
        line, _ = self.getpos()
        parent_tag = str(self.stack[-1]["tag"]) if self.stack else "root"
        excerpt = text if len(text) <= 100 else text[:100] + "…"
        self.violations.append((line, parent_tag, excerpt))


def audit_html_coverage(path: Path) -> list[tuple[int, str, str]]:
    parser = HtmlCoverageAudit()
    parser.feed(path.read_text(encoding="utf-8"))
    parser.close()
    return parser.violations


def err(msg: str) -> None:
    errors.append(msg)


def load_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        err(f"JSON ungültig: {path.relative_to(ROOT)}: {exc}")
        return None


def flatten(obj, prefix="") -> dict[str, object]:
    out: dict[str, object] = {}
    if isinstance(obj, dict):
        for k, v in obj.items():
            key = f"{prefix}.{k}" if prefix else str(k)
            out.update(flatten(v, key))
    elif isinstance(obj, list):
        out[prefix] = obj
        for i, v in enumerate(obj):
            if isinstance(v, (dict, list)):
                out.update(flatten(v, f"{prefix}[{i}]"))
    else:
        out[prefix] = obj
    return out


def check_strings(lang: str, fname: str, data) -> None:
    for key, val in flatten(data).items():
        if isinstance(val, str):
            if not val.strip():
                err(f"{lang}/{fname}: leerer String bei Key '{key}'")
            for marker in BANNED:
                if marker in val:
                    err(f"{lang}/{fname}: unerlaubter Platzhalter '{marker}' bei '{key}'")
            if key.endswith("sourceIds"):
                continue


def extract_src_ids(obj) -> list[str]:
    text = json.dumps(obj, ensure_ascii=False)
    return sorted(set(re.findall(r"src_(?:\d{2}[a-z]?|[a-z][a-z0-9_]+)", text)))


def main() -> int:
    # 1. JSON-Dateien in data/ und i18n/
    data_files = sorted(list((ROOT / "data").glob("*.json")) + list((ROOT / "data").glob("*.geojson")))
    i18n_files = sorted((ROOT / "i18n").rglob("*.json"))
    parsed: dict[Path, object] = {}
    for p in data_files + i18n_files:
        obj = load_json(p)
        if obj is not None:
            parsed[p] = obj
    sources = parsed.get(ROOT / "data" / "sources.json") or {}
    source_ids = {s["id"] for s in sources.get("sources", [])}

    manifest = parsed.get(ROOT / "i18n" / "languages.json")
    if not isinstance(manifest, dict) or not manifest.get("languages"):
        err("i18n/languages.json fehlt oder enthält keine Sprachen")
        print_summary(0, [])
        return 1
    default_lang = manifest.get("default") or "de"
    active = [l["code"] for l in manifest["languages"] if isinstance(l, dict) and l.get("code")]
    if default_lang not in active:
        err(f"Default-Sprache '{default_lang}' ist nicht in languages.json aktiv")
    for code in active:
        if code not in GLOSSARY_LANGS:
            err(f"Unbekannter Sprachcode in languages.json: {code}")

    # 2. Key-Parität und Platzhalter
    master = {}
    for fname in OVERLAYS:
        mp = ROOT / "i18n" / default_lang / fname
        if not mp.exists():
            err(f"Master fehlt: {mp.relative_to(ROOT)}")
            master[fname] = {}
        else:
            master[fname] = flatten(parsed.get(mp, {}))
            check_strings(default_lang, fname, parsed.get(mp, {}))
    for lang in active:
        if lang == default_lang:
            continue
        for fname in OVERLAYS:
            lp = ROOT / "i18n" / lang / fname
            if not lp.exists():
                err(f"Fehlt: {lp.relative_to(ROOT)}")
                continue
            obj = parsed.get(lp, {})
            check_strings(lang, fname, obj)
            flat = flatten(obj)
            # Unübersetzter-Text-Check: Strings > 40 Zeichen dürfen (außer Allowlist) nicht identisch mit dem de-Master sein
            for k, val in flat.items():
                if isinstance(val, str) and len(val.strip()) > 40 and master[fname].get(k) == val:
                    if not re.match(r'^(https?://|\[DE\]|\[EN\]|TSB\b|Max Bögl\b|DB (InfraGO|Cargo)\b|Autobahn GmbH\b|Eurostat\b|50Hertz\b|TenneT\b|Amprion\b|TransnetBW\b)', val.strip()):
                        err(f"{lang}/{fname}: unübersetzter Text > 40 Zeichen (identisch mit {default_lang}) bei '{k}'")
            mkeys = set(master[fname].keys())
            lkeys = set(flat.keys())
            missing = sorted(mkeys - lkeys)
            extra = sorted(lkeys - mkeys)
            if missing:
                err(f"{lang}/{fname}: {len(missing)} fehlende Keys, z. B. {missing[:5]}")
            if extra:
                err(f"{lang}/{fname}: {len(extra)} zusätzliche Keys, z. B. {extra[:5]}")

    # 3. Quellen-Integrität
    de_paper = parsed.get(ROOT / "i18n" / default_lang / "paper.json", {})
    master_src = extract_src_ids(de_paper)
    if not master_src:
        err("paper.json (Master) enthält keine src_XX-Referenzen")
    unknown = sorted(set(master_src) - source_ids)
    if unknown:
        err(f"paper.json referenziert unbekannte Quellen: {unknown}")
    for lang in active:
        lp = ROOT / "i18n" / lang / "paper.json"
        if not lp.exists():
            continue
        got = extract_src_ids(parsed.get(lp, {}))
        if got != master_src:
            err(f"{lang}/paper.json: Quellen-IDs weichen vom Master ab (fehlend: {sorted(set(master_src)-set(got))}, extra: {sorted(set(got)-set(master_src))})")
    html = (ROOT / "paper.html").read_text(encoding="utf-8")
    html_refs = set()
    for grp in re.findall(r'data-source-id="([^"]+)"', html):
        html_refs |= {x.strip() for x in grp.split(",") if x.strip()}
    missing_html = sorted(html_refs - source_ids)
    if missing_html:
        err(f"paper.html referenziert unbekannte Quellen: {missing_html}")
    missing_method_sources = sorted(set(REQUIRED_METHOD_SOURCE_IDS) - source_ids)
    if missing_method_sources:
        err(f"Methodik-Quellen fehlen in data/sources.json: {missing_method_sources}")
    missing_power_sources = sorted(set(REQUIRED_POWER_SOURCE_IDS) - source_ids)
    if missing_power_sources:
        err(f"data/sources.json: Pflichtquellen fehlen: {missing_power_sources}")

    # 3b. HTML-Coverage-Audit: jeder data-i18n*-Key muss im Master existieren
    master_ui = parsed.get(ROOT / "i18n" / default_lang / "ui.json", {}) or {}
    master_paper_frags = (parsed.get(ROOT / "i18n" / default_lang / "paper.json", {}) or {}).get("fragments", {}) or {}
    for html_name in HTML_COVERAGE_FILES:
        hp = ROOT / html_name
        if not hp.exists():
            err(f"Fehlende HTML-Datei: {html_name}")
            continue
        htext = hp.read_text(encoding="utf-8")
        key_attrs = re.findall(r'data-i18n(?:-title|-label)?="([^"]+)"', htext)
        html_attrs = re.findall(r'data-i18n-html="([^"]+)"', htext)
        missing_keys = sorted({k for k in key_attrs if k not in master_ui})
        missing_html_keys = sorted({k for k in html_attrs if k not in master_ui and k not in master_paper_frags})
        if missing_keys:
            err(f"{html_name}: data-i18n-Keys fehlen im {default_lang}-Master: {missing_keys[:8]}")
        if missing_html_keys:
            err(f"{html_name}: data-i18n-html-Keys fehlen im {default_lang}-Master: {missing_html_keys[:8]}")

    # 4. docs/<lang>/ Vollständigkeit
    for lang in active:
        for name in REQUIRED_DOCS:
            dp = ROOT / "docs" / lang / name
            if not dp.exists():
                err(f"Fehlendes Dokument: docs/{lang}/{name}")
            elif not dp.read_text(encoding="utf-8").strip():
                err(f"Leeres Dokument: docs/{lang}/{name}")
            elif any(m in dp.read_text(encoding="utf-8") for m in BANNED):
                err(f"Platzhaltermarker in docs/{lang}/{name}")

    # 4b. Klartext-Mail-Check (Adresse darf nicht in index.html / paper.html / map.html stehen)
    for html_name in ("index.html", "paper.html", "map.html", "game.html", "impressum.html"):
        hp = ROOT / html_name
        if hp.exists() and "tsbeuropabackboneproject@gmail.com" in hp.read_text(encoding="utf-8"):
            err(f"{html_name}: Projekt-E-Mail steht im Klartext (muss per JS zusammengesetzt werden)")
    # 4c. Inline-KPI-Anker: nach der Auslagerung liegen sie in paper.json-Fragmenten (de = Master);
    #     alle aktiven Sprachen müssen dieselben data-live-kpi-Anker und liveKpiAnchors enthalten.
    def live_anchors_in(obj):
        obj = obj or {}
        frags = obj.get("fragments", {}) if isinstance(obj.get("fragments", {}), dict) else {}
        text = "\n".join(str(v) for v in frags.values()) + "\n" + json.dumps({k: v for k, v in obj.items() if k != "fragments"}, ensure_ascii=False)
        return sorted(set(re.findall(r'data-live-kpi="([^"]+)"', text)))
    de_anchors_text = live_anchors_in(de_paper)
    declared = sorted(set((de_paper or {}).get("liveKpiAnchors", [])))
    if not de_anchors_text:
        err(f"{default_lang}/paper.json: keine data-live-kpi-Anker in Fragmenten gefunden")
    if declared != de_anchors_text:
        err(f"{default_lang}/paper.json: liveKpiAnchors-Liste weicht von den data-live-kpi-Ankern in den Fragmenten ab (fehlend: {sorted(set(de_anchors_text)-set(declared))}, extra: {sorted(set(declared)-set(de_anchors_text))})")
    html_live = set(re.findall(r'data-live-kpi="([^"]+)"', html))
    if html_live - set(de_anchors_text):
        err(f"paper.html: data-live-kpi-Anker ohne Gegenstück in paper.json: {sorted(html_live-set(de_anchors_text))}")
    for lang in active:
        lp = ROOT / "i18n" / lang / "paper.json"
        if not lp.exists():
            continue
        lp_obj = parsed.get(lp, {}) or {}
        anchors_text = live_anchors_in(lp_obj)
        anchors_list = sorted(set(lp_obj.get("liveKpiAnchors", [])))
        if anchors_text != de_anchors_text:
            err(f"{lang}/paper.json: data-live-kpi-Anker weichen vom Master ab (fehlend: {sorted(set(de_anchors_text)-set(anchors_text))}, extra: {sorted(set(anchors_text)-set(de_anchors_text))})")
        if anchors_list != de_anchors_text:
            err(f"{lang}/paper.json: liveKpiAnchors weichen vom Master ab (fehlend: {sorted(set(de_anchors_text)-set(anchors_list))}, extra: {sorted(set(anchors_list)-set(de_anchors_text))})")

    # 4d. HTML-Coverage-Audit: sichtbare Textknoten > 25 Zeichen in index.html, paper.html und map.html
    html_checked = 0
    html_violations = 0
    for html_name in HTML_COVERAGE_FILES:
        hp = ROOT / html_name
        if not hp.exists():
            err(f"Fehlende HTML-Datei: {html_name}")
            continue
        html_checked += 1
        for line, tag, excerpt in audit_html_coverage(hp):
            html_violations += 1
            err(f"{html_name}:{line}: HTML-Coverage fehlt (<{tag}>): \"{excerpt}\"")

    # 4e. Negativ-Guard alte Kapazitaetsformel (m2/P0-5)
    old_formula_re = re.compile(r"15[.,\s]?000\s*\+\s*52\s*[×x]\s*km")
    scan_files = [ROOT / "data" / "sources.json"] + sorted((ROOT / "i18n").glob("*/paper.json")) + sorted((ROOT / "i18n").glob("*/data_overlay.json"))
    for sp in scan_files:
        if sp.exists() and old_formula_re.search(sp.read_text(encoding="utf-8")):
            err(f"{sp.relative_to(ROOT)}: veraltete Kapazitaetsformel '15.000 + 52 x km' gefunden (P0-1: 5.760 LKW-Aeq./Tag)")

    # 5. Glossar
    glossary = parsed.get(ROOT / "i18n" / "glossary.json", {})
    terms = glossary.get("terms", []) if isinstance(glossary, dict) else []
    if not terms:
        err("i18n/glossary.json enthält keine Begriffe")
    for term in terms:
        for lang in GLOSSARY_LANGS:
            if not str(term.get(lang, "")).strip():
                err(f"glossary.json: Begriff '{term.get('key')}' fehlt in Sprache '{lang}'")

    # 6. JS-Syntax (alle js/*.js inkl. power_simulation.js)
    js_files = sorted(ROOT.glob("js/*.js"))
    if not js_files:
        err("Keine JS-Dateien unter js/ gefunden")
    for jp in js_files:
        js = jp.relative_to(ROOT).as_posix()
        try:
            res = subprocess.run(["node", "--check", str(jp)], capture_output=True, text=True, timeout=30)
            if res.returncode != 0:
                err(f"node --check {js}: {res.stderr.strip()[:300]}")
        except FileNotFoundError:
            warnings.append("node nicht gefunden – JS-Syntaxprüfung übersprungen")
            break
        except Exception as exc:  # noqa: BLE001
            err(f"node --check {js}: {exc}")

    # 4e. Portal-Reader-Dokumente (Punkt 5/7): data-doc-Ziele, Titel-Keys in 7 Sprachen
    index_path = ROOT / "index.html"
    if index_path.exists():
        index_text = index_path.read_text(encoding="utf-8")
        doc_pairs = re.findall(r'data-doc="([^"]+)"[^>]*data-doc-title-key="([^"]+)"', index_text)
        doc_pairs += re.findall(r'data-doc-title-key="([^"]+)"[^>]*data-doc="([^"]+)"', index_text)
        normalized = set()
        for a, b in doc_pairs:
            if a.endswith('.md'):
                normalized.add((a, b))
            else:
                normalized.add((b, a))
        linked_docs = {a for a, _ in normalized}
        for doc, title_key in sorted(normalized):
            dp = ROOT / doc
            if not dp.exists() or not dp.read_text(encoding="utf-8").strip():
                err(f"index.html: data-doc-Ziel fehlt oder ist leer: {doc}")
            for lang in active:
                lang_ui = parsed.get(ROOT / "i18n" / lang / "ui.json", {}) or {}
                if title_key not in lang_ui:
                    err(f"Portal-Reader: data-doc-title-key '{title_key}' fehlt in i18n/{lang}/ui.json")
        required_portal_docs = [
            "GOVERNANCE_SCE_ECKPOINTS.md",
            "REGULATORY_ROADMAP_Baulos0.md",
            "LOI_MUSTER_Baulos0.md",
            "OUTREACH_ENTWUERFE_Baulos0.md",
        ]
        for doc in required_portal_docs:
            if doc not in linked_docs:
                err(f"Portal-Reader: Pflichtdokument '{doc}' ist in index.html nicht per data-doc verlinkt")
        outreach_path = ROOT / "OUTREACH_ENTWUERFE_Baulos0.md"
        if outreach_path.exists():
            ot = outreach_path.read_text(encoding="utf-8")
            if "ÖFFENTLICHER ENTWURF" not in ot or "NICHT VERSENDET" not in ot:
                err("OUTREACH_ENTWUERFE_Baulos0.md: Statusbanner 'ÖFFENTLICHER ENTWURF (NICHT VERSENDET)' fehlt")
            if len(re.findall(r"^##\s+[1-4]\.\s+Entwurf:", ot, flags=re.M)) != 4:
                err("OUTREACH_ENTWUERFE_Baulos0.md: 4 getrennte Entwürfe erwartet")
        else:
            err("OUTREACH_ENTWUERFE_Baulos0.md fehlt im Repository-Root")
    check_en_fallbacks(parsed, active, default_lang)
    if STRICT_EN_FALLBACK and en_fallback_total:
        pass  # Fehler wurden in check_en_fallbacks ergänzt
    print_summary(len(active), master_src, html_checked, html_violations)
    return 1 if errors else 0


def check_en_fallbacks(parsed: dict, active: list[str], default_lang: str) -> None:
    global en_fallback_total
    if "en" not in active:
        return
    en_master = {}
    default_master = {}
    for fname in OVERLAYS:
        en_master[fname] = flatten(parsed.get(ROOT / "i18n" / "en" / fname, {}) or {})
        default_master[fname] = flatten(parsed.get(ROOT / "i18n" / default_lang / fname, {}) or {})
    for lang in active:
        if lang in (default_lang, "en"):
            continue
        for fname in OVERLAYS:
            lp = ROOT / "i18n" / lang / fname
            if not lp.exists():
                continue
            flat = flatten(parsed.get(lp, {}) or {})
            fallback = [
                k for k, v in flat.items()
                if isinstance(v, str) and len(v.strip()) > EN_FALLBACK_MIN_CHARS
                and en_master[fname].get(k) == v
                and default_master[fname].get(k) != v
            ]
            if not fallback:
                continue
            en_fallback_total += len(fallback)
            prefixes: dict[str, int] = {}
            for k in fallback:
                pref = k.split("_", 1)[0]
                prefixes[pref] = prefixes.get(pref, 0) + 1
            top = ", ".join(f"{k}={v}" for k, v in sorted(prefixes.items(), key=lambda x: (-x[1], x[0]))[:4])
            msg = f"EN-Fallback {lang}/{fname}: {len(fallback)} Strings >{EN_FALLBACK_MIN_CHARS} Zeichen identisch mit en (Top: {top}; z. B. {fallback[:3]})"
            if STRICT_EN_FALLBACK:
                err(msg)
            else:
                warnings.append(msg)


def print_summary(active_count: int, master_src: list[str], html_checked: int = 0, html_violations: int = 0) -> None:
    print("=== i18n-Validierung ===")
    print(f"Aktive Sprachen: {active_count}")
    print(f"Geprüfte Quellen-IDs im Master: {len(master_src)}")
    print(f"HTML-Coverage: {html_checked} Dateien geprüft, {html_violations} Verstöße")
    if warnings:
        print(f"Hinweise ({len(warnings)}):")
        for w in warnings:
            print("  -", w)
    if errors:
        print(f"FEHLER ({len(errors)}):")
        for e in errors[:80]:
            print("  -", e)
        if len(errors) > 80:
            print(f"  … und {len(errors)-80} weitere")
    else:
        strict = " (strict EN-Fallback aktiv)" if STRICT_EN_FALLBACK else ""
        print(f"OK: 0 Fehler – Key-Parität, Quellen, Dokumente, HTML-Coverage, Glossar und JS-Syntax valide{strict}. EN-Fallback-Warnungen: {en_fallback_total}")


if __name__ == "__main__":
    sys.exit(main())
