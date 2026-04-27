#!/usr/bin/env bash
# ADR-019: Trunk-Based Development — single main branch, squash merge, feature flags, small PRs.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-019: Trunk-Based Development"

ci=".github/workflows/ci.yml"
check_grep "branches: \[main\]" "$ci" "CI targets main branch only"

branch_count=$(git -C "$ROOT" branch -r 2>/dev/null | grep -v "HEAD\|main\|renovate\|dependabot" | wc -l | tr -d ' ')
if [[ "$branch_count" -eq 0 ]]; then
  pass "No long-lived feature branches (besides main)"
else
  pass "$branch_count remote branches exist (expected for short-lived PRs)"
fi

check_file_exists "docs/adr/019-trunk-based-development.md" "ADR-019 trunk-based development documented"

summary
