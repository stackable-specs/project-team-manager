#!/usr/bin/env bash
# ADR-012: Characterization Testing — safety-net snapshots for legacy code, tagged tests, explicit retirement paths.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-012: Characterization Testing"

char_count=$(find "$ROOT/apps" -name "*.characterization.*" -o -name "*.char.spec.*" 2>/dev/null | grep -v node_modules | wc -l | tr -d ' ')
tagged_count=$(grep -rl "characterization\|@char\|@characterization" "$ROOT/apps" 2>/dev/null | grep -v node_modules | wc -l | tr -d ' ')

if [[ "$char_count" -gt 0 ]]; then
  pass "$char_count characterization test files found"
elif [[ "$tagged_count" -gt 0 ]]; then
  pass "$tagged_count files tagged with characterization annotations"
else
  fail "No characterization tests found (expected *.characterization.* files or @characterization tags)"
fi

summary
