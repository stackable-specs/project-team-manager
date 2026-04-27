#!/usr/bin/env bash
# ADR-011: Behavior Decision Records — BDRs in docs/bdr/, Given/When/Then scenarios, Accepted status.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-011: Behavior Decision Records (BDRs)"

check_dir_exists "docs/bdr"

bdr_count=$(find "$ROOT/docs/bdr" -name "*.md" ! -name "000-*" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$bdr_count" -gt 0 ]]; then
  pass "$bdr_count BDR files found in docs/bdr/"
else
  fail "No BDR files found in docs/bdr/"
fi

check_grep_r "^## Status" "docs/bdr" "BDRs have Status section"

accepted_count=$(grep -rl "^Accepted" "$ROOT/docs/bdr" 2>/dev/null | wc -l | tr -d ' ')
proposed_count=$(grep -rl "^Proposed" "$ROOT/docs/bdr" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$accepted_count" -gt 0 ]]; then
  pass "$accepted_count BDR(s) have Accepted status"
elif [[ "$proposed_count" -gt 0 ]]; then
  fail "All $proposed_count BDR(s) still in Proposed status — none have been accepted yet"
else
  fail "No recognizable BDR status (Accepted/Proposed) found"
fi

check_grep_r "Given|When|Then" "docs/bdr" "BDRs contain Given/When/Then scenarios"

summary
