#!/usr/bin/env bash
# Run all ADR verification scripts and print a summary.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

PASSED=()
FAILED=()

run_script() {
  local script="$1"
  local name
  name="$(basename "$script" .sh)"
  echo ""
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  if bash "$script"; then
    PASSED+=("$name")
  else
    FAILED+=("$name")
  fi
}

for script in "$SCRIPT_DIR"/adr-*.sh; do
  run_script "$script"
done

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "SUMMARY"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "  Passed: ${#PASSED[@]} / $((${#PASSED[@]} + ${#FAILED[@]}))"
if [[ ${#PASSED[@]} -gt 0 ]]; then
  for name in "${PASSED[@]}"; do
    echo "    ✓ $name"
  done
fi

if [[ ${#FAILED[@]} -gt 0 ]]; then
  echo ""
  echo "  Failed: ${#FAILED[@]}"
  for name in "${FAILED[@]}"; do
    echo "    ✗ $name"
  done
  echo ""
  exit 1
else
  echo ""
  echo "  All ADR checks passed."
  exit 0
fi
