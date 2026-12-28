#!/usr/bin/env python3
"""Link-Check fuer data/sources.json (alle urls + additional_urls).

Exit 0: keine 404/410. Exit 1: mindestens eine 404/410.
403/429/202/5xx/Timeouts (Bot-Schutz, Rate-Limit, Latenz) gelten als Warnung.
"""
from __future__ import annotations

import argparse
import concurrent.futures
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
UA = "Mozilla/5.0 (compatible; tsb-link-check/1.0; +https://github.com/huepfer13/tsb-europa-backbone)"
HARD_FAIL = {404, 410}


def collect_urls(sources: list[dict]) -> list[tuple[str, str, bool]]:
    """(id, url, is_document) - data_api-Endpunkte sind ohne Query-Parameter kein Dokument."""
    out: list[tuple[str, str, bool]] = []
    for s in sources:
        sid = s.get("id", "?")
        is_doc = s.get("type") != "data_api"
        if s.get("url"):
            out.append((sid, s["url"], is_doc))
        for extra in s.get("additional_urls") or []:
            out.append((sid + "+", extra, is_doc))
    return out


def probe(item: tuple[str, str, bool], timeout: float) -> dict:
    sid, url, is_doc = item
    if not url.startswith("http"):
        return {"id": sid, "url": url, "status": None, "note": "kein http(s)-Link", "document": is_doc}
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    code: int | None = None
    note = ""
    for attempt in range(2):
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                code = resp.status
                note = ""
            break
        except urllib.error.HTTPError as exc:
            code = exc.code
            note = ""
            break
        except Exception as exc:  # Timeout, DNS, TLS, ConnectionReset ...
            note = type(exc).__name__
    return {"id": sid, "url": url, "status": code, "note": note, "document": is_doc}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", default=str(ROOT / "data" / "sources.json"))
    parser.add_argument("--timeout", type=float, default=15.0)
    parser.add_argument("--workers", type=int, default=12)
    parser.add_argument("--json", action="store_true", help="Maschinenlesbare Ausgabe")
    args = parser.parse_args()

    payload = json.loads(Path(args.sources).read_text(encoding="utf-8"))
    sources = payload["sources"] if isinstance(payload, dict) else payload
    urls = collect_urls(sources)
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        results = list(pool.map(lambda item: probe(item, args.timeout), urls))

    ok: list[dict] = []
    warn: list[dict] = []
    hard: list[dict] = []
    for r in results:
        if r["status"] == 200:
            ok.append(r)
        elif r["status"] in HARD_FAIL and r.get("document", True):
            hard.append(r)
        else:
            warn.append(r)

    if args.json:
        print(json.dumps({"total": len(results), "ok": len(ok), "warnings": len(warn),
                          "failures": len(hard), "results": results}, ensure_ascii=False, indent=2))
    else:
        print(f"Quellen-Link-Check: {len(urls)} URLs -> {len(ok)}x200, {len(warn)} Warnung(en), {len(hard)}x 404/410")
        for r in warn:
            print(f"  WARN {r['status']} {r['id']} {r['url']}")
        for r in hard:
            print(f"  FAIL {r['status']} {r['id']} {r['url']}")
    if hard:
        print(f"FEHLER: {len(hard)} tote(r) Quellen-Link(s) (404/410)", file=sys.stderr)
        return 1
    if not args.json:
        print("OK: keine toten Links (404/410)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
