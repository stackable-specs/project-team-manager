#!/usr/bin/env bash
# ADR-027: Playwright — user-facing locators, web-first assertions, per-test browser contexts, trace on retry.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-027: Playwright"

fe_pkg="apps/frontend/package.json"
check_grep '"@playwright/test"' "$fe_pkg" "@playwright/test devDependency present"
check_file_exists "apps/frontend/playwright.config.ts"
check_grep "trace:" "apps/frontend/playwright.config.ts" "trace capture configured in playwright.config"
check_grep "on-first-retry" "apps/frontend/playwright.config.ts" "trace: 'on-first-retry' set"
check_grep '"test:e2e"' "$fe_pkg" "test:e2e script defined"
check_grep "test-e2e|test:e2e|playwright" ".github/workflows/ci.yml" "E2E tests run in CI"

e2e_dir="apps/frontend/e2e"
check_dir_exists "$e2e_dir"

user_locators=$(grep -rE "getByRole|getByLabel|getByText|getByPlaceholder|getByTestId" "$ROOT/$e2e_dir" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$user_locators" -gt 0 ]]; then
  pass "$user_locators user-facing locator usages found in E2E tests"
else
  fail "No user-facing locators (getByRole/getByLabel/getByText) found in E2E tests"
fi

summary
