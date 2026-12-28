#!/usr/bin/env python3
"""Erzeugt thesis/references.bib deterministisch aus data/sources.json.

Jede Quelle erhält genau einen BibTeX-Schlüssel:
  bibtex_key (falls vorhanden) > cite_key > id.
Der Quellen-ID steht im note-Feld, damit der Thesis-Consistency-Check die
Rückabbildung auf data/sources.json fail-closed prüfen kann.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "data" / "sources.json"
OUT = ROOT / "thesis" / "references.bib"


def bib_escape(text: object) -> str:
    s = str(text or "")
    s = s.replace("\\", r"\textbackslash{}")
    for ch, rep in {
        "&": r"\&",
        "%": r"\%",
        "$": r"\$",
        "#": r"\#",
        "_": r"\_",
        "{": r"\{",
        "}": r"\}",
        "~": r"\textasciitilde{}",
        "^": r"\textasciicircum{}",
    }.items():
        s = s.replace(ch, rep)
    s = re.sub(r"\s+", " ", s).strip()
    return s


def bib_key(src: dict) -> str:
    key = str(src.get("bibtex_key") or src.get("cite_key") or src.get("id") or "").strip()
    if not re.fullmatch(r"[A-Za-z0-9_:-]+", key):
        raise ValueError(f"Ungültiger BibTeX-Key: {key!r}")
    return key


def bib_year(src: dict) -> str:
    year = src.get("year")
    if year is not None and str(year).strip():
        return str(year).strip()
    m = re.search(r"(19|20)\d{2}", str(src.get("date") or ""))
    return m.group(0) if m else "o. J."


def bib_authors(src: dict) -> str:
    authors = src.get("authors")
    if isinstance(authors, list) and authors:
        return " and ".join("{" + bib_escape(a).replace("{", "").replace("}", "") + "}" for a in authors if str(a).strip())
    author = src.get("author")
    if author:
        return "{" + str(author) + "}"
    publisher = src.get("publisher") or src.get("venue_or_publisher") or src.get("id")
    return "{" + bib_escape(publisher) + "}"


def entry_type(src: dict) -> str:
    category = str(src.get("category") or "")
    if category in {"cba_methodology", "power_grid_hvdc"}:
        return "techreport"
    if category == "governance_sce" and "Dissertation" in str(src.get("title", "")):
        return "phdthesis"
    return "misc"


def render(src: dict) -> str:
    key = bib_key(src)
    fields: list[tuple[str, str]] = []
    fields.append(("title", "{" + bib_escape(src.get("title")) + "}"))
    fields.append(("author", bib_authors(src)))
    fields.append(("year", "{" + bib_escape(bib_year(src)) + "}"))
    venue = src.get("venue_or_publisher") or src.get("publisher")
    if venue:
        field = "institution" if entry_type(src) == "techreport" else "howpublished"
        fields.append((field, "{" + bib_escape(venue) + "}"))
    url = src.get("url")
    if url:
        fields.append(("url", "{" + str(url) + "}"))
    note_parts = [f"Quellen-ID: {src['id']}"]
    if src.get("type"):
        note_parts.append(f"Typ: {src['type']}")
    if src.get("claim_scope"):
        note_parts.append("Scope: " + str(src["claim_scope"]))
    elif src.get("claims"):
        note_parts.append("Claim: " + str(src["claims"]))
    fields.append(("note", "{" + bib_escape("; ".join(note_parts)) + "}"))
    body = ",\n".join(f"  {name:<12} = {value}" for name, value in fields)
    return f"@{entry_type(src)}{{{key},\n{body}\n}}\n"


def main() -> int:
    data = json.loads(SOURCES.read_text(encoding="utf-8"))
    sources = data.get("sources")
    if not isinstance(sources, list) or not sources:
        print("FEHLER: data/sources.json enthält keine Quellen", file=sys.stderr)
        return 1
    keys: dict[str, str] = {}
    entries: list[str] = []
    for src in sorted(sources, key=lambda s: str(s.get("id", ""))):
        key = bib_key(src)
        if key in keys:
            print(f"FEHLER: doppelter BibTeX-Key {key} ({keys[key]}, {src.get('id')})", file=sys.stderr)
            return 1
        keys[key] = str(src.get("id"))
        entries.append(render(src))
    header = (
        "% thesis/references.bib – deterministisch erzeugt aus data/sources.json\n"
        "% Regeneration: python3 scripts/build_thesis_references.py\n"
        f"% Quellen: {len(sources)} | Eindeutige Keys: {len(keys)}\n\n"
    )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(header + "\n".join(entries), encoding="utf-8")
    print(f"OK: {OUT.relative_to(ROOT)} ({len(sources)} Quellen, {len(keys)} Keys)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
