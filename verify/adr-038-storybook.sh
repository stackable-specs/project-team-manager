#!/usr/bin/env bash
# ADR-038: Storybook — CSF3, colocated stories, interaction tests, MSW mocking, a11y checks, test-runner CI gate.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-038: Storybook"

fe_pkg="apps/frontend/package.json"
check_grep '"storybook"' "$fe_pkg" "storybook devDependency present"
check_grep '"@storybook/react"' "$fe_pkg" "@storybook/react devDependency present"
check_grep '"@storybook/addon-a11y"' "$fe_pkg" "@storybook/addon-a11y (accessibility addon) present"
check_grep '"@storybook/test-runner"' "$fe_pkg" "@storybook/test-runner devDependency present"
check_grep '"msw"' "$fe_pkg" "msw (Mock Service Worker) devDependency present"
check_grep '"msw-storybook-addon"' "$fe_pkg" "msw-storybook-addon devDependency present"
check_grep '"build-storybook"' "$fe_pkg" "build-storybook script defined"
check_grep '"test:storybook"' "$fe_pkg" "test:storybook script defined"

storybook_cfg=$(find "$ROOT/apps/frontend" -name ".storybook" -type d 2>/dev/null | head -1)
if [[ -n "$storybook_cfg" ]]; then
  pass ".storybook/ configuration directory found"
else
  fail ".storybook/ directory not found under apps/frontend"
fi

story_count=$(find "$ROOT/apps/frontend/src" -name "*.stories.tsx" -o -name "*.stories.ts" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$story_count" -gt 0 ]]; then
  pass "$story_count story files found in frontend src"
else
  fail "No *.stories.tsx files found in apps/frontend/src (colocated stories required)"
fi

check_grep "storybook-test|test:storybook|storybook" ".github/workflows/ci.yml" "Storybook tests in CI"

summary
