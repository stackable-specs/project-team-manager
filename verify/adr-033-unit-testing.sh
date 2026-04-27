#!/usr/bin/env bash
# ADR-033: Unit Testing — dedicated framework, fast isolated tests (≤60s), AAA structure, fakes over mocks.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-033: Unit Testing"

check_grep '"jest"' "apps/backend/package.json" "jest devDependency present in backend"
check_grep '"vitest"' "apps/frontend/package.json" "vitest devDependency present in frontend"
check_file_exists "apps/backend/jest.config.ts"

fe_vitest=$(find "$ROOT/apps/frontend" -name "vitest.config.*" ! -path "*/node_modules/*" 2>/dev/null | head -1)
vite_cfg_abs=$(find "$ROOT/apps/frontend" -name "vite.config.*" ! -path "*/node_modules/*" 2>/dev/null | head -1)
if [[ -n "$fe_vitest" ]]; then
  pass "vitest.config found: $fe_vitest"
elif [[ -n "$vite_cfg_abs" ]] && grep -q "test:" "$vite_cfg_abs" 2>/dev/null; then
  pass "vitest config embedded in vite.config"
else
  fail "No vitest.config.* or vitest test: section in vite.config found for frontend"
fi

check_grep '"test".*jest|"test".*vitest' "apps/backend/package.json" "test script uses jest in backend"
check_grep '"test".*vitest' "apps/frontend/package.json" "test script uses vitest in frontend"

be_spec_count=$(find "$ROOT/apps/backend/src" -name "*.spec.ts" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$be_spec_count" -gt 0 ]]; then
  pass "$be_spec_count unit test files (.spec.ts) in backend"
else
  fail "No .spec.ts unit test files in apps/backend/src"
fi

summary
