#!/usr/bin/env bash
# ADR-018: TDD — test files alongside source, every source file has a spec, tests use Arrange/Act/Assert.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-018: Test-Driven Development (TDD)"

src="apps/backend/src"
check_dir_exists "$src"

spec_count=$(find "$ROOT/$src" -name "*.spec.ts" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$spec_count" -gt 0 ]]; then
  pass "$spec_count .spec.ts test files in backend src"
else
  fail "No .spec.ts files found in $src"
fi

fe_src="apps/frontend/src"
fe_spec_count=$(find "$ROOT/$fe_src" \( -name "*.spec.ts" -o -name "*.test.ts" -o -name "*.spec.tsx" -o -name "*.test.tsx" \) 2>/dev/null | wc -l | tr -d ' ')
if [[ "$fe_spec_count" -gt 0 ]]; then
  pass "$fe_spec_count test files in frontend src"
else
  fail "No test files found in $fe_src"
fi

check_grep_r "describe\(|it\(|test\(" "$src" "Test suite structure (describe/it/test) used in backend"
check_grep_r "expect\(" "$src" "Assertions (expect) used in backend tests"

summary
