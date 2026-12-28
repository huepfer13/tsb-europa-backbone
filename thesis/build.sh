#!/usr/bin/env bash
# Baut die Systemstudie: Konsistenzcheck, Markdown-Artefakt, optional PDF via Pandoc/LaTeX.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
THESIS="$ROOT/thesis"
DIST="$THESIS/dist"
cd "$ROOT"

python3 scripts/check_thesis_consistency.py --strict-all-charts
mkdir -p "$DIST"

python3 - <<'PY'
import re
from pathlib import Path
root = Path.cwd()
src = (root / "thesis" / "main.md").read_text(encoding="utf-8")
# \\cite{a, b} -> Pandoc [@a; @b] für den Markdown-Build
def repl(m):
    keys = [k.strip() for k in m.group(1).split(",") if k.strip()]
    return "[" + "; ".join("@" + k for k in keys) + "]"
out = re.sub(r"\\cite\{([^}]+)\}", repl, src)
# Bildpfade relativ zum dist-Verzeichnis
out = out.replace("](../assets/charts/", "](../../assets/charts/")
(root / "thesis" / "dist" / "systemstudie.md").write_text(out, encoding="utf-8")
print(f"OK: thesis/dist/systemstudie.md geschrieben ({len(out.split())} Wörter)")
PY

if ! command -v pandoc >/dev/null 2>&1; then
  echo "HINWEIS: pandoc nicht gefunden – Markdown-Artefakt erzeugt, kein PDF."
  exit 0
fi
ENGINE=""
for cand in xelatex lualatex pdflatex; do
  if command -v "$cand" >/dev/null 2>&1; then ENGINE="$cand"; break; fi
done
if [[ -z "$ENGINE" ]]; then
  echo "HINWEIS: keine LaTeX-Engine gefunden – Markdown-Artefakt erzeugt, kein PDF."
  exit 0
fi
(
  cd "$DIST"
  pandoc systemstudie.md \
    --from markdown+tex_math_dollars \
    --citeproc \
    --bibliography=../references.bib \
    --template=../template.tex \
    --pdf-engine="$ENGINE" \
    -o systemstudie.pdf
)
echo "OK: thesis/dist/systemstudie.pdf erzeugt ($ENGINE)."
