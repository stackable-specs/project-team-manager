#!/usr/bin/env bash
# ADR-029: Property-Based Testing — fast-check, custom generators, shrinking enabled, deterministic seed.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-029: Property-Based Testing"

fc_dep=$(grep -r '"fast-check"' "$ROOT/apps/backend/package.json" "$ROOT/apps/frontend/package.json" "$ROOT/package.json" 2>/dev/null || true)
if [[ -n "$fc_dep" ]]; then
  pass "fast-check dependency present"
else
  fail "fast-check not found in any package.json devDependencies"
fi

fc_usage=$(grep -rl "fast-check\|fc\.property\|fc\.assert\|fc\.gen" "$ROOT/apps" 2>/dev/null | grep -v node_modules | wc -l | tr -d ' ')
if [[ "$fc_usage" -gt 0 ]]; then
  pass "fast-check usage found in $fc_usage files"
else
  fail "No fast-check usage (fc.property/fc.assert) found in apps/"
fi

summary
