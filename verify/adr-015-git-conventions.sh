#!/usr/bin/env bash
# ADR-015: Git Conventions — trunk-based with main, signed commits, pre-commit hooks, no force-push to main.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-015: Git Conventions"

check_file_exists ".pre-commit-config.yaml"
check_grep "gitleaks" ".pre-commit-config.yaml" "Secret scanning (gitleaks) hook configured"
check_grep "rev:" ".pre-commit-config.yaml" "Hook repos pinned with rev:"

ci=".github/workflows/ci.yml"
check_grep "branches: \[main\]" "$ci" "CI triggers on main branch"

hook_pinned=$(grep -E "rev: v[0-9]|rev: [a-f0-9]{7,}" "$ROOT/.pre-commit-config.yaml" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$hook_pinned" -gt 0 ]]; then
  pass "Pre-commit hooks pinned with tags/SHAs ($hook_pinned repos)"
else
  fail "Pre-commit hooks may not be pinned (no rev: tags/SHAs found)"
fi

summary
