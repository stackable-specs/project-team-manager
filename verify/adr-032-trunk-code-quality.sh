#!/usr/bin/env bash
# ADR-032: Trunk Code Quality — .trunk/trunk.yaml committed, tools pinned, trunk check --ci as CI gate.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-032: Trunk Code Quality"

if [[ -f "$ROOT/.trunk/trunk.yaml" ]]; then
  pass ".trunk/trunk.yaml found"
  check_grep "version:" ".trunk/trunk.yaml" "trunk version declared"
  check_grep "tools:" ".trunk/trunk.yaml" "tools section present in trunk.yaml"
else
  fail ".trunk/trunk.yaml missing (Trunk platform not configured)"
fi

ci=".github/workflows/ci.yml"
if grep -qE "trunk check|trunk-io" "$ROOT/$ci" 2>/dev/null; then
  pass "trunk check --ci present in GitHub Actions workflow"
else
  fail "trunk check --ci not found in .github/workflows/ci.yml"
fi

summary
