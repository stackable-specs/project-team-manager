#!/usr/bin/env bash
# ADR-017: Spikes — time-boxed investigations, charter + written outcomes, disposable code on named branches.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-017: Spikes"

spike_dir=$(find "$ROOT/docs" -type d -name "spikes" -o -name "spike*" 2>/dev/null | head -1)
spike_files=$(find "$ROOT/docs" -name "*spike*" 2>/dev/null | wc -l | tr -d ' ')
spike_adr=$(grep -rl "spike\|Spike" "$ROOT/docs/adr" 2>/dev/null | wc -l | tr -d ' ')

if [[ -n "$spike_dir" ]]; then
  pass "Spikes directory found: $spike_dir"
elif [[ "$spike_files" -gt 0 ]]; then
  pass "$spike_files spike-related docs found"
elif [[ "$spike_adr" -gt 0 ]]; then
  pass "Spike process documented in ADRs"
else
  fail "No spike documentation found (expected docs/spikes/ directory or spike docs)"
fi

adr_spike=$(find "$ROOT/docs/adr" -name "017-spike*.md" 2>/dev/null | head -1)
if [[ -n "$adr_spike" ]]; then
  pass "ADR-017 spikes process documented: $adr_spike"
else
  fail "ADR-017 spikes ADR not found under docs/adr/"
fi

summary
