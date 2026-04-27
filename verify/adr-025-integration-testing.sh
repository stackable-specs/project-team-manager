#!/usr/bin/env bash
# ADR-025: Integration Testing — Testcontainers, real dependencies, per-test isolation, full suite on every PR.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-025: Integration Testing"

be_pkg="apps/backend/package.json"
check_grep '"testcontainers"' "$be_pkg" "testcontainers devDependency present"
check_grep '"test:integration"' "$be_pkg" "test:integration script defined in backend"

integ_config=$(find "$ROOT/apps/backend" \( -name "jest.integration*" -o -name "*.integration.config.*" \) ! -path "*/node_modules/*" 2>/dev/null | head -1)
if [[ -n "$integ_config" ]]; then
  pass "Integration test config found: $integ_config"
else
  fail "No jest.integration.config.* found under apps/backend"
fi

check_grep "test:integration" ".github/workflows/ci.yml" "Integration tests run in CI"

integ_test_count=$(find "$ROOT/apps/backend" \( -name "*.integration.spec.ts" -o -name "*.int.spec.ts" -o -name "*.e2e-spec.ts" \) ! -path "*/node_modules/*" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$integ_test_count" -gt 0 ]]; then
  pass "$integ_test_count integration test files found"
else
  fail "No integration spec files (*.integration.spec.ts / *.e2e-spec.ts) found under apps/backend"
fi

summary
