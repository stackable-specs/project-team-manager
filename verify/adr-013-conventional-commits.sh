#!/usr/bin/env bash
# ADR-013: Conventional Commits — commitlint config, type vocabulary, SemVer discipline.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-013: Conventional Commits"

commitlint_config=$(find "$ROOT" \( -name ".commitlintrc*" -o -name "commitlint.config.*" \) ! -path "*/node_modules/*" 2>/dev/null | head -1)
commitlint_dep=$(grep -r '"@commitlint/' "$ROOT/package.json" 2>/dev/null || true)

if [[ -n "$commitlint_config" ]]; then
  pass "commitlint config found: $commitlint_config"
elif [[ -n "$commitlint_dep" ]]; then
  pass "@commitlint dependency present in root package.json"
else
  fail "No commitlint config (.commitlintrc*) or @commitlint dependency found"
fi

ci_has_lint=$(grep -E "commitlint|conventional-commits|commit-msg" "$ROOT/.github/workflows/ci.yml" 2>/dev/null || true)
hook_has_lint=$(grep -E "conventional-commits|commitlint|commit-msg" "$ROOT/.pre-commit-config.yaml" 2>/dev/null || true)
if [[ -n "$ci_has_lint" ]]; then
  pass "Conventional commit enforcement found in CI"
elif [[ -n "$hook_has_lint" ]]; then
  pass "Conventional commit hook configured in pre-commit"
else
  fail "No conventional commit enforcement in CI or pre-commit hooks"
fi

summary
