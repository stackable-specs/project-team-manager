#!/usr/bin/env bash
# ADR-026: Mutation Testing — Stryker, per-module thresholds (70-80%), incremental on PRs, survived mutants investigated.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-026: Mutation Testing"

stryker_config=$(find "$ROOT" -name ".stryker*" -o -name "stryker.config.*" ! -path "*/node_modules/*" 2>/dev/null | head -1)
stryker_dep=$(grep -r '"@stryker-mutator/' "$ROOT/apps/backend/package.json" "$ROOT/apps/frontend/package.json" 2>/dev/null || true)
stryker_script=$(grep -r '"mutation\|"stryker' "$ROOT/apps/backend/package.json" "$ROOT/apps/frontend/package.json" 2>/dev/null || true)

if [[ -n "$stryker_config" ]]; then
  pass "Stryker config found: $stryker_config"
elif [[ -n "$stryker_dep" ]]; then
  pass "@stryker-mutator dependency present"
else
  fail "No Stryker config (.stryker*, stryker.config.*) or @stryker-mutator dependency found"
fi

if [[ -n "$stryker_script" ]]; then
  pass "Stryker/mutation test script defined"
fi

summary
