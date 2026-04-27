#!/usr/bin/env bash
# ADR-030: Test Coverage Metrics — line + branch thresholds, per-tier floors, coverage in CI.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-030: Test Coverage Metrics"

check_file_exists "apps/backend/jest.config.ts"
check_grep "coverageThreshold" "apps/backend/jest.config.ts" "Coverage thresholds defined in jest.config.ts"
check_grep "branches.*[0-9]" "apps/backend/jest.config.ts" "Branch coverage threshold set"
check_grep "lines.*[0-9]" "apps/backend/jest.config.ts" "Line coverage threshold set"
check_grep "coverageDirectory" "apps/backend/jest.config.ts" "Coverage output directory configured"
check_grep "coverage" ".github/workflows/ci.yml" "Coverage collected in CI"

vitest_config=$(find "$ROOT/apps/frontend" -name "vitest.config.*" ! -path "*/node_modules/*" 2>/dev/null | head -1)
if [[ -n "$vitest_config" ]]; then
  check_grep "coverage\|threshold" "$vitest_config" "Coverage configuration in vitest config" || true
fi

check_grep '"@vitest/coverage-v8"' "apps/frontend/package.json" "@vitest/coverage-v8 devDependency present"

summary
