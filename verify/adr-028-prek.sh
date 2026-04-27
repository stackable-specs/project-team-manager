#!/usr/bin/env bash
# ADR-028: prek — pinned remote rev:, secret scanning, formatter/linter per language, CI mirror.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-028: prek (Git Hooks)"

check_file_exists ".pre-commit-config.yaml"
check_grep "gitleaks" ".pre-commit-config.yaml" "gitleaks secret scanning hook present"
check_grep "rev:" ".pre-commit-config.yaml" "Hook repos use pinned rev:"

hook_versions=$(grep -E "rev: v[0-9]+\.[0-9]+\.[0-9]+|rev: [a-f0-9]{7,40}$" "$ROOT/.pre-commit-config.yaml" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$hook_versions" -gt 0 ]]; then
  pass "Hook revs appear pinned to tags/SHAs ($hook_versions found)"
else
  fail "Hook rev: values may not be pinned to specific tags/SHAs"
fi

check_grep '"prepare".*prek install' "package.json" "prek install in prepare script"

summary
