#!/usr/bin/env bash
# Niedrigpriorisierter Wrapper für lokale Rechenjobs (Homelab-Schutz).
#
# Verwendung:
#   scripts/run_low_prio.sh <cmd> [args...]
#
# Standard: nice -n 19 + ionice -c 3 (best effort, Klasse idle).
# Optional systemd-User-Scope mit CPU-/RAM-Limit:
#   USE_SYSTEMD=1 CPU_WEIGHT=10 MEM_HIGH_MB=4096 MEM_MAX_MB=6144 \
#     scripts/run_low_prio.sh <cmd> [args...]
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Verwendung: $0 <command> [args...]" >&2
  exit 2
fi

if [[ "${USE_SYSTEMD:-0}" == "1" ]]; then
  if ! command -v systemd-run >/dev/null 2>&1; then
    echo "FEHLER: USE_SYSTEMD=1, aber systemd-run ist nicht verfügbar." >&2
    exit 127
  fi
  unit_args=(
    --user --scope --quiet --same-dir
    -p "CPUWeight=${CPU_WEIGHT:-10}"
  )
  if [[ -n "${MEM_HIGH_MB:-}" ]]; then
    unit_args+=(-p "MemoryHigh=${MEM_HIGH_MB}M")
  fi
  if [[ -n "${MEM_MAX_MB:-}" ]]; then
    unit_args+=(-p "MemoryMax=${MEM_MAX_MB}M")
  fi
  exec systemd-run "${unit_args[@]}" "$@"
fi

NICE_LEVEL="${NICE_LEVEL:-19}"
IONICE_CLASS="${IONICE_CLASS:-3}"
if command -v ionice >/dev/null 2>&1; then
  exec nice -n "$NICE_LEVEL" ionice -c "$IONICE_CLASS" "$@"
fi
exec nice -n "$NICE_LEVEL" "$@"
