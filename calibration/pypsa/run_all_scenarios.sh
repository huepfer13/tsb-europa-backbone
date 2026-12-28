#!/usr/bin/env bash
# Führt alle fünf 23-Zonen-PyPSA-Schritte streng sequenziell in getrennten
# Python-Prozessen aus (OOM-Härtung: ein Szenario je Prozess, threads=1).
#
# Verwendung:
#   calibration/pypsa/run_all_scenarios.sh [--clean]
#
# Optional per Umgebung:
#   PYTHON=/pfad/zu/python        (Default: .venv-pypsa/bin/python)
#   OUT_DIR=...                   (Default: calibration/pypsa/outputs)
#   MAX_RSS_KB=7500000            (Fail-closed-Schwelle, Default 7,5 GB)
#   LOW_PRIO=0                    (nice/ionice-Wrapper deaktivieren)
#   REUSE_CACHE=1                 (vorhandene Caches nach Server-Restart nutzen)
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
PYTHON="${PYTHON:-$ROOT/.venv-pypsa/bin/python}"
OUT_DIR="${OUT_DIR:-$ROOT/calibration/pypsa/outputs}"
RUN_TS="${RUN_TIMESTAMP_UTC:-$(date -u +%Y-%m-%dT%H:%M:%SZ)}"
STAGE="${STAGE:-5}"
MAX_RSS_KB="${MAX_RSS_KB:-7500000}"
PY_SCRIPT="$ROOT/calibration/pypsa/run_23zone_8760h.py"
LOW_PRIO_WRAPPER="$ROOT/scripts/run_low_prio.sh"

if [[ ! -x "$PYTHON" ]]; then
  echo "FEHLER: Python-Interpreter nicht ausführbar: $PYTHON" >&2
  exit 127
fi
if [[ "${1:-}" == "--clean" ]]; then
  rm -rf "$OUT_DIR"
  shift
fi
mkdir -p "$OUT_DIR"

STEPS=(baseline_mkt baseline_net joint_mkt joint_net n1_and_summary)
RSS_LOG="$OUT_DIR/peak_rss_kb.tsv"
printf 'scenario\tpeak_rss_kb\tmax_rss_kb\telapsed_s\n' > "$RSS_LOG"
TIME_BIN=""
if [[ -x /usr/bin/time ]]; then
  TIME_BIN="/usr/bin/time"
fi

for step in "${STEPS[@]}"; do
  log="$OUT_DIR/log_${step}.txt"
  time_log="$OUT_DIR/time_${step}.txt"
  echo "=== [$(date -u +%H:%M:%SZ)] START $step (PID neu, threads=1)"
  cmd=("$PYTHON" "$PY_SCRIPT" --scenario "$step" --out-dir "$OUT_DIR" \
       --stage "$STAGE" --run-timestamp-utc "$RUN_TS")
  if [[ "${REUSE_CACHE:-0}" == "1" ]]; then
    cmd+=(--reuse-cache)
  fi
  if [[ "${LOW_PRIO:-1}" == "1" && -x "$LOW_PRIO_WRAPPER" ]]; then
    cmd=("$LOW_PRIO_WRAPPER" "${cmd[@]}")
  fi
  t0=$(date +%s)
  set +e
  if [[ -n "$TIME_BIN" ]]; then
    "$TIME_BIN" -v -o "$time_log" "${cmd[@]}" > "$log" 2>&1
    rc=$?
  else
    "${cmd[@]}" > "$log" 2>&1
    rc=$?
    : > "$time_log"
  fi
  set -e
  t1=$(date +%s)
  elapsed=$((t1 - t0))
  if [[ $rc -ne 0 ]]; then
    echo "FEHLER: Schritt $step beendet mit Exit-Code $rc. Log-Ende:" >&2
    tail -n 25 "$log" >&2 || true
    exit "$rc"
  fi
  rss_kb=""
  if [[ -s "$time_log" ]]; then
    rss_kb=$(awk -F: '/Maximum resident set size/ {gsub(/[[:space:]]/, "", $2); print $2}' "$time_log" | tail -n 1)
  fi
  if [[ -z "$rss_kb" ]]; then
    rss_kb="unknown"
    printf '%s\t%s\t%s\t%s\n' "$step" "$rss_kb" "$MAX_RSS_KB" "$elapsed" >> "$RSS_LOG"
  else
    printf '%s\t%s\t%s\t%s\n' "$step" "$rss_kb" "$MAX_RSS_KB" "$elapsed" >> "$RSS_LOG"
    if (( rss_kb > MAX_RSS_KB )); then
      echo "FEHLER: Peak-RSS $step = ${rss_kb} kB > Schwelle ${MAX_RSS_KB} kB. Lokaler Lauf abgebrochen; bitte GitHub-Actions-Matrix .github/workflows/compute-batch.yml verwenden." >&2
      exit 2
    fi
  fi
  echo "=== [$(date -u +%H:%M:%SZ)] DONE $step (${elapsed}s, Peak-RSS=${rss_kb} kB)"
done

echo "=== ALLE 5 SCHRITTE OK; Peak-RSS-Log: $RSS_LOG"
cat "$RSS_LOG"
