#!/usr/bin/env python3
"""Fail-closed Konsistenzprüfung für die Wissenschaftliche Systemstudie (thesis/).

Prüft ausschließlich mit der Python-Standardbibliothek:
  1. Altwerte-Sperre (verbotene historische Kennzahlen)
  2. Quellen-Dreieck: Manuskript (\\cite{...}) <-> thesis/references.bib <-> data/sources.json
  3. SVG-Existenz und Abdeckung der 16 deterministischen Diagramme in assets/charts/
  4. SSOT-Abgleich gegen data/canonical_metrics.json (ssot:<pfad>=<wert>-Marker)
  5. Evidenzprotokoll-Abgleich (evidence:<pfad>=<wert> gegen thesis/evidence.json + Drift-Check)
  6. PyPSA-Status-Guard gegen data/calibration_surrogate.json inkl. SSOT-Sync-Block
  7. Struktur: DE/EN-Abstract, 10 Kapitel, vier Säulen je Kapitel, strikte Realoptions-Trennung

Zusatzoption:
  --sync  schreibt den Block zwischen
          <!-- BEGIN:SSOT:power_grid_pypsa --> und <!-- END:SSOT:power_grid_pypsa -->
          deterministisch aus data/calibration_surrogate.json neu.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]

BANNED_LEGACY_PATTERNS: list[tuple[str, str]] = [
    (r"\b54[.,]6\s*(?:Jahre|a)\b", "Alter Amortisations-/Zeitwert 54,6 Jahre"),
    (r"\b54[.,]6\s*/\s*33[.,]8\b", "Altes Wertepaar 54,6 / 33,8 Jahre"),
    (r"\b33[.,]8\s*(?:Jahre|a)\b", "Alter Amortisations-/Zeitwert 33,8 Jahre"),
    (r"\b18[.,]9\s*Mrd\.?\s*(?:€|EUR)?\b", "Alter P1-CAPEX-Wert 18,9 Mrd. €"),
    (r"\b62[.,]1\s*%", "Alte Funding-Gap-Quote 62,1 %"),
    (r"PyPSA-Eur\s+v2026\.11\.1", "Unzulässige PyPSA-Eur-Etikettierung für 23-Zonen-Overlay"),
]

# LaTeX Citations: \cite{a, b}, \parencite{a}, \textcite{a}, \autocite[..]{a}
CITE_RE = re.compile(r"\\(?:cite|parencite|textcite|autocite)(?:\[[^\]]*\])*\{([^}]+)\}")
# Fallback für Pandoc-Markdown [@key; @key2]
MD_CITE_RE = re.compile(r"\[(@[A-Za-z0-9_:-]+(?:\s*;\s*@[A-Za-z0-9_:-]+)*)\]")
BIB_KEY_RE = re.compile(r"@\w+\s*\{\s*([^,\s]+)\s*,")
CHART_REF_RE = re.compile(r"(?:\.\./)?(assets/charts/[A-Za-z0-9_.\-]+\.svg)")
SSOT_TAG_RE = re.compile(r"(?:<!--|%)?\s*ssot:([A-Za-z0-9_.\-]+)=([^\s%<>]+)")
EVIDENCE_TAG_RE = re.compile(r"(?:<!--|%)?\s*evidence:([A-Za-z0-9_.\-]+)=([^\s%<>]+)")
SYNC_BEGIN = "<!-- BEGIN:SSOT:power_grid_pypsa -->"
SYNC_END = "<!-- END:SSOT:power_grid_pypsa -->"


def rel(path: Path) -> str:
    try:
        return str(path.relative_to(ROOT))
    except ValueError:
        return str(path)


def read_thesis_files(thesis_dir: Path) -> list[Path]:
    files = sorted(
        p for p in thesis_dir.rglob("*")
        if p.is_file() and p.suffix in {".md", ".tex"} and p.name != "README.md"
        and "dist" not in p.relative_to(thesis_dir).parts
        and "_build" not in p.relative_to(thesis_dir).parts
    )
    if not files:
        raise FileNotFoundError(f"Keine .md/.tex-Manuskriptdateien in {thesis_dir} gefunden.")
    return files


def check_banned_legacy_values(files: list[Path]) -> list[str]:
    errors: list[str] = []
    for path in files:
        for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
            for pattern, reason in BANNED_LEGACY_PATTERNS:
                if re.search(pattern, line, flags=re.IGNORECASE):
                    errors.append(f"[ALTWERT] {rel(path)}:{lineno} -> {reason}")
    return errors


def extract_cited_keys(text: str) -> list[tuple[str, int]]:
    found: list[tuple[str, int]] = []
    for lineno, line in enumerate(text.splitlines(), start=1):
        for match in CITE_RE.finditer(line):
            for raw_key in match.group(1).split(","):
                key = raw_key.strip()
                if key:
                    found.append((key, lineno))
        for match in MD_CITE_RE.finditer(line):
            for raw in match.group(1).split(";"):
                key = raw.strip().lstrip("@").strip()
                if key:
                    found.append((key, lineno))
    return found


def check_citations(files: list[Path], bib_path: Path, sources_path: Path) -> list[str]:
    errors: list[str] = []
    if not bib_path.exists():
        return [f"[BIB] Datei fehlt: {rel(bib_path)}"]
    if not sources_path.exists():
        return [f"[SOURCES] Datei fehlt: {rel(sources_path)}"]

    bib_keys = set(BIB_KEY_RE.findall(bib_path.read_text(encoding="utf-8")))
    sources_raw = json.loads(sources_path.read_text(encoding="utf-8"))
    source_entries = sources_raw.get("sources", sources_raw) if isinstance(sources_raw, dict) else sources_raw
    if not isinstance(source_entries, list):
        return [f"[SOURCES] Ungültiges Format in {rel(sources_path)}"]

    source_keys: set[str] = set()
    source_expected_keys: dict[str, str] = {}
    for entry in source_entries:
        if not isinstance(entry, dict):
            continue
        sid = str(entry.get("id") or "")
        for field in ("bibtex_key", "cite_key", "id"):
            val = entry.get(field)
            if val:
                source_keys.add(str(val))
        primary = entry.get("bibtex_key") or entry.get("cite_key") or entry.get("id")
        if sid and primary:
            source_expected_keys[sid] = str(primary)

    cited_keys: set[str] = set()
    for path in files:
        text = path.read_text(encoding="utf-8")
        for key, lineno in extract_cited_keys(text):
            cited_keys.add(key)
            if key not in bib_keys:
                errors.append(f"[CITE->BIB] {rel(path)}:{lineno}: '{key}' zitiert, aber fehlt in {rel(bib_path)}")
            if key not in source_keys:
                errors.append(f"[CITE->SOURCES] {rel(path)}:{lineno}: '{key}' zitiert, aber fehlt in {rel(sources_path)}")

    for bkey in sorted(bib_keys - source_keys):
        errors.append(f"[BIB->SOURCES] BibTeX-Key '{bkey}' hat keinen Gegeneintrag in {rel(sources_path)}")
    for sid, expected_key in sorted(source_expected_keys.items()):
        if expected_key not in bib_keys:
            errors.append(f"[SOURCES->BIB] Quelle {sid} braucht BibTeX-Key '{expected_key}', fehlt in {rel(bib_path)}")
    if not cited_keys:
        errors.append("[CITE] Keine einzige \\cite{...}-Referenz im Manuskript gefunden.")
    return errors


def check_svg_charts(files: list[Path], charts_dir: Path, require_all: bool, expected_count: int) -> list[str]:
    errors: list[str] = []
    if not charts_dir.exists():
        return [f"[CHARTS] Verzeichnis fehlt: {rel(charts_dir)}"]

    existing_svgs = {f"assets/charts/{p.name}" for p in charts_dir.glob("*.svg")}
    if expected_count > 0 and len(existing_svgs) < expected_count:
        errors.append(
            f"[CHARTS] Erwartet mindestens {expected_count} SVGs in {rel(charts_dir)}, gefunden: {len(existing_svgs)}"
        )

    referenced: set[str] = set()
    for path in files:
        for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
            for rel_chart in CHART_REF_RE.findall(line):
                referenced.add(rel_chart)
                if not (ROOT / rel_chart).exists():
                    errors.append(f"[CHART-MISSING] {rel(path)}:{lineno} referenziert fehlende Datei: {rel_chart}")

    if require_all:
        for rel_chart in sorted(existing_svgs - referenced):
            errors.append(f"[CHART-UNUSED] Deterministisches Diagramm nicht im Manuskript eingebunden: {rel_chart}")
    return errors


def resolve_dotted_path(data: Any, dotted: str) -> Any:
    cur: Any = data
    for part in dotted.split("."):
        if isinstance(cur, dict) and part in cur:
            cur = cur[part]
        elif isinstance(cur, list) and part.isdigit() and int(part) < len(cur):
            cur = cur[int(part)]
        else:
            raise KeyError(dotted)
    return cur


def check_ssot_metrics(files: list[Path], metrics_path: Path) -> list[str]:
    errors: list[str] = []
    if not metrics_path.exists():
        return [f"[SSOT] Datei fehlt: {rel(metrics_path)}"]
    metrics = json.loads(metrics_path.read_text(encoding="utf-8"))
    found_tags = 0
    for path in files:
        for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
            for key_path, raw_expected in SSOT_TAG_RE.findall(line):
                found_tags += 1
                try:
                    actual = resolve_dotted_path(metrics, key_path)
                except KeyError:
                    errors.append(f"[SSOT-KEY] {rel(path)}:{lineno} -> unbekannter Pfad '{key_path}'")
                    continue
                norm_expected = raw_expected.replace(",", ".")
                try:
                    exp_f = float(norm_expected)
                    act_f = float(actual)
                    if abs(exp_f - act_f) > 1e-2:
                        errors.append(
                            f"[SSOT-MISMATCH] {rel(path)}:{lineno} ({key_path}): "
                            f"Manuskript={raw_expected}, canonical_metrics={actual}"
                        )
                except (ValueError, TypeError):
                    if str(actual) != raw_expected:
                        errors.append(
                            f"[SSOT-MISMATCH] {rel(path)}:{lineno} ({key_path}): "
                            f"Manuskript='{raw_expected}', canonical_metrics='{actual}'"
                        )
    if found_tags == 0:
        errors.append("[SSOT] Keine ssot:<pfad>=<wert>-Prüfmarker im Manuskript gefunden.")
    return errors


def format_metric(value: Any) -> str:
    if value is None:
        return "null"
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value)


def render_power_grid_block(surrogate: dict[str, Any]) -> str:
    block = surrogate.get("power_grid_pypsa") or {}
    status = block.get("status")
    prov = block.get("provenance") or {}
    metrics = block.get("metrics") or {}
    lines: list[str] = []
    if status == "pending_offline_run":
        lines.append("**SSOT-Status:** `pending_offline_run` – für `power_grid_pypsa` liegen bis zum vollständig validierten Offline-Export keine Kalibrierungswerte vor.")
        lines.append("")
        lines.append("Der vollständige PyPSA-Eur-Stack (`power_8760h`) bleibt separat `pending_offline_run`; es werden keine 8760-h-Kennzahlen als abgeschlossen deklariert.")
        lines.append("")
        lines.append("Quelle: `data/calibration_surrogate.json` (deterministisch synchronisiert via `python3 scripts/check_thesis_consistency.py --sync`).")
        return "\n".join(lines)
    lines.append("**SSOT-Status:** `" + str(status) + "` – Modellklasse `" + str(block.get("model_class")) + "`, Scope `" + str(block.get("scope")) + "`.")
    lines.append("")
    lines.append("| Kennzahl | Wert |")
    lines.append("|---|---:|")
    for key in [
        "redispatch_relief_gwh_a", "redispatch_relief_mio_a", "system_cost_delta_mio_a",
        "curtailment_reduction_gwh_a", "pv_self_consumption_8760h_pct", "pv_load_coverage_8760h_pct",
        "max_loading_ac_n0_pct", "max_loading_ac_n1_pct", "max_loading_converter_n0_pct",
        "max_loading_converter_n1_pct", "n1_overloaded_hours_count", "n1_worst_contingency_id",
    ]:
        lines.append(f"| `{key}` | {format_metric(metrics.get(key))} |")
    lines.append("")
    lines.append(
        "**Provenance:** "
        f"`pypsa_version={prov.get('pypsa_version')}`, `solver={prov.get('solver')}`, "
        f"`solver_method={prov.get('solver_method')}`, `weather_year={prov.get('weather_year')}`, "
        f"`snapshots={prov.get('snapshots')}`, `seed={prov.get('seed')}`, "
        f"`generated_at_utc={prov.get('generated_at_utc')}`, "
        f"`input_manifest_sha256={prov.get('input_manifest_sha256')}`, "
        f"`artifact_sha256={prov.get('artifact_sha256')}`."
    )
    lines.append("")
    lines.append("Quelle: `data/calibration_surrogate.json` (deterministisch synchronisiert via `python3 scripts/check_thesis_consistency.py --sync`).")
    return "\n".join(lines)


def extract_sync_block(text: str) -> tuple[int, int] | None:
    start = text.find(SYNC_BEGIN)
    end = text.find(SYNC_END)
    if start < 0 or end < 0 or end < start:
        return None
    return start + len(SYNC_BEGIN), end


def sync_pypsa_block(files: list[Path], surrogate_path: Path) -> int:
    surrogate = json.loads(surrogate_path.read_text(encoding="utf-8"))
    rendered = "\n" + render_power_grid_block(surrogate) + "\n"
    updated = 0
    for path in files:
        text = path.read_text(encoding="utf-8")
        bounds = extract_sync_block(text)
        if bounds is None:
            continue
        start, end = bounds
        new_text = text[:start] + rendered + text[end:]
        if new_text != text:
            path.write_text(new_text, encoding="utf-8")
        updated += 1
    if updated != 1:
        raise RuntimeError(f"Erwartet genau einen SSOT-Sync-Block in thesis/, gefunden: {updated}")
    return updated


def check_evidence_protocol(files: list[Path], evidence_path: Path) -> list[str]:
    errors: list[str] = []
    if not evidence_path.exists():
        return [f"[EVIDENCE] Datei fehlt: {rel(evidence_path)} (python3 scripts/build_thesis_evidence.py ausführen)"]
    builder = ROOT / "scripts" / "build_thesis_evidence.py"
    if not builder.exists():
        errors.append(f"[EVIDENCE] Generator fehlt: {rel(builder)}")
    else:
        proc = subprocess.run(
            [sys.executable, str(builder), "--check"],
            cwd=str(ROOT), capture_output=True, text=True, timeout=120,
        )
        if proc.returncode != 0:
            errors.append(f"[EVIDENCE-DRIFT] {proc.stderr.strip() or proc.stdout.strip()}")
    try:
        evidence = json.loads(evidence_path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        return errors + [f"[EVIDENCE] thesis/evidence.json unlesbar: {exc}"]
    found_tags = 0
    for path in files:
        for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), start=1):
            for key_path, raw_expected in EVIDENCE_TAG_RE.findall(line):
                found_tags += 1
                try:
                    actual = resolve_dotted_path(evidence, key_path)
                except KeyError:
                    errors.append(f"[EVIDENCE-KEY] {rel(path)}:{lineno} -> unbekannter Evidenzpfad '{key_path}'")
                    continue
                norm_expected = raw_expected.replace(",", ".")
                try:
                    if abs(float(norm_expected) - float(actual)) > 1e-2:
                        errors.append(
                            f"[EVIDENCE-MISMATCH] {rel(path)}:{lineno} ({key_path}): "
                            f"Manuskript={raw_expected}, evidence={actual}"
                        )
                except (ValueError, TypeError):
                    if str(actual) != raw_expected:
                        errors.append(
                            f"[EVIDENCE-MISMATCH] {rel(path)}:{lineno} ({key_path}): "
                            f"Manuskript='{raw_expected}', evidence='{actual}'"
                        )
    if found_tags < 20:
        errors.append(f"[EVIDENCE] Zu wenige evidence:-Prüfmarker im Manuskript ({found_tags}, mindestens 20 erwartet).")
    return errors


def check_pypsa_guard(files: list[Path], surrogate_path: Path) -> list[str]:
    errors: list[str] = []
    if not surrogate_path.exists():
        return [f"[SURROGATE] Datei fehlt: {rel(surrogate_path)}"]
    surrogate = json.loads(surrogate_path.read_text(encoding="utf-8"))
    power_block = surrogate.get("power_grid_pypsa") or {}
    status = power_block.get("status")
    combined = "\n".join(p.read_text(encoding="utf-8") for p in files)

    if status == "pending_offline_run":
        if "pending_offline_run" not in combined:
            errors.append("[PYPSA-GUARD] power_grid_pypsa steht auf pending_offline_run, Manuskript weist Status nicht aus.")
        if re.search(r"power_grid_pypsa[^\n]{0,200}\bcalibrated\b", combined, flags=re.IGNORECASE):
            errors.append("[PYPSA-GUARD] Manuskript markiert power_grid_pypsa als calibrated, obwohl pending_offline_run gilt.")
    elif status == "calibrated":
        if "calibrated" not in combined:
            errors.append("[PYPSA-GUARD] power_grid_pypsa ist calibrated, Manuskript nennt den Status nicht.")
        expected_body = render_power_grid_block(surrogate).strip()
        found = False
        for path in files:
            text = path.read_text(encoding="utf-8")
            bounds = extract_sync_block(text)
            if bounds is None:
                continue
            found = True
            actual_body = text[bounds[0]:bounds[1]].strip()
            if actual_body != expected_body:
                errors.append(
                    f"[PYPSA-SYNC] {rel(path)}: SSOT-Block weicht von data/calibration_surrogate.json ab "
                    "(bitte `python3 scripts/check_thesis_consistency.py --sync` ausführen)"
                )
        if not found:
            errors.append("[PYPSA-SYNC] Kein SSOT-Sync-Block (BEGIN/END:SSOT:power_grid_pypsa) im Manuskript gefunden.")
    else:
        errors.append(f"[PYPSA-GUARD] Unbekannter power_grid_pypsa.status: {status!r}")

    if surrogate.get("power_8760h", {}).get("status") == "pending_offline_run":
        if "power_8760h" not in combined:
            errors.append("[PYPSA-GUARD] power_8760h bleibt pending_offline_run, wird aber im Manuskript nicht benannt.")
    if "pypsa_23zone_overlay" not in combined:
        errors.append("[PYPSA-GUARD] Modellklasse pypsa_23zone_overlay fehlt im Manuskript.")
    if "23_zone_8760h_dc_lopf_not_full_pypsa_eur" not in combined:
        errors.append("[PYPSA-GUARD] Scope 23_zone_8760h_dc_lopf_not_full_pypsa_eur fehlt im Manuskript.")
    return errors


def check_structure(files: list[Path]) -> list[str]:
    errors: list[str] = []
    combined = "\n".join(p.read_text(encoding="utf-8") for p in files)
    if "# Abstract (Deutsch)" not in combined:
        errors.append("[STRUCT] Deutschsprachiges Abstract fehlt (erwartet: # Abstract (Deutsch)).")
    if "# Abstract (English)" not in combined:
        errors.append("[STRUCT] Englischsprachiges Abstract fehlt (erwartet: # Abstract (English)).")

    chapter_heads = re.findall(r"^#\s+(\d+)\.\s+(.+)$", combined, flags=re.MULTILINE)
    numbers = [int(n) for n, _ in chapter_heads]
    if numbers != list(range(1, 11)):
        errors.append(f"[STRUCT] Erwartet 10 Kapitel in Reihenfolge 1..10, gefunden: {numbers}")

    # Kapitelblöcke für Säulenprüfung
    parts = re.split(r"(?m)^#\s+", combined)
    chapter_texts: dict[int, str] = {}
    for part in parts:
        m = re.match(r"(\d+)\.\s+", part)
        if m:
            chapter_texts[int(m.group(1))] = part
    for n in range(1, 11):
        text = chapter_texts.get(n, "")
        for pillar in ("Säule 1", "Säule 2", "Säule 3", "Säule 4"):
            if pillar not in text:
                errors.append(f"[STRUCT] Kapitel {n} enthält keinen expliziten Bezug zu {pillar}.")

    for needle, label in [
        ("open_research_question", "H2-Status open_research_question"),
        ("unvalidated", "H2-Status unvalidated"),
        ("qualitative Realoption", "qualitative Realoptions-Trennung"),
        ("nicht im Güter-NKI", "strikte Nicht-Monetarisierung im Güter-NKI"),
        ("autonomer ÖPNV", "autonome ÖPNV-Option"),
        ("freien Mesh", "freies Mesh"),
    ]:
        if needle not in combined:
            errors.append(f"[STRUCT] Erforderlicher Inhalt fehlt: {label} ('{needle}').")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description="Fail-closed Konsistenzprüfung für thesis/ gegen Repo-SSOT")
    parser.add_argument("--thesis-dir", type=Path, default=ROOT / "thesis")
    parser.add_argument("--bib", type=Path, default=ROOT / "thesis" / "references.bib")
    parser.add_argument("--sources", type=Path, default=ROOT / "data" / "sources.json")
    parser.add_argument("--metrics", type=Path, default=ROOT / "data" / "canonical_metrics.json")
    parser.add_argument("--surrogate", type=Path, default=ROOT / "data" / "calibration_surrogate.json")
    parser.add_argument("--charts-dir", type=Path, default=ROOT / "assets" / "charts")
    parser.add_argument("--expected-charts", type=int, default=16)
    parser.add_argument("--strict-all-charts", action="store_true", help="Erzwingt Einbindung aller SVGs")
    parser.add_argument("--sync", action="store_true", help="SSOT-Block aus calibration_surrogate.json aktualisieren")
    parser.add_argument("--evidence", type=Path, default=ROOT / "thesis" / "evidence.json")
    args = parser.parse_args()

    try:
        files = read_thesis_files(args.thesis_dir)
    except FileNotFoundError as exc:
        print(f"FAIL: {exc}", file=sys.stderr)
        return 1

    if args.sync:
        try:
            sync_pypsa_block(files, args.surrogate)
        except Exception as exc:  # noqa: BLE001
            print(f"FAIL: SSOT-Sync fehlgeschlagen: {exc}", file=sys.stderr)
            return 1
        print("OK: SSOT-Block power_grid_pypsa aus data/calibration_surrogate.json synchronisiert.")

    errors: list[str] = []
    errors.extend(check_banned_legacy_values(files))
    errors.extend(check_citations(files, args.bib, args.sources))
    errors.extend(check_svg_charts(files, args.charts_dir, args.strict_all_charts, args.expected_charts))
    errors.extend(check_ssot_metrics(files, args.metrics))
    errors.extend(check_evidence_protocol(files, args.evidence))
    errors.extend(check_pypsa_guard(files, args.surrogate))
    errors.extend(check_structure(files))

    if errors:
        print(f"FAIL: {len(errors)} Konsistenzfehler in {args.thesis_dir}:", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    words = sum(len(p.read_text(encoding="utf-8").split()) for p in files)
    print(
        f"OK: {len(files)} Manuskriptdatei(en), {words} Wörter gegen Altwerte, Bib/Sources, SVGs, SSOT, "
        "PyPSA-Status und Struktur geprüft."
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
