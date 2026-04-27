#!/usr/bin/env bash
# ADR-008: npm — exact version pins in package.json files, lockfile committed, no git/URL dependencies.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-008: npm"

check_file_exists "pnpm-lock.yaml" "pnpm-lock.yaml (lockfile committed)"

for pkg in package.json apps/backend/package.json apps/frontend/package.json; do
  range_count=$(grep -E '["'"'"'][~^]' "$ROOT/$pkg" 2>/dev/null | wc -l | tr -d ' ')
  if [[ "$range_count" -eq 0 ]]; then
    pass "No range specifiers (^/~) in $pkg"
  else
    fail "$range_count range specifiers (^/~) found in $pkg"
  fi

  git_dep=$(grep -E '"git\+|"github:|"bitbucket:|\.git#' "$ROOT/$pkg" 2>/dev/null | wc -l | tr -d ' ')
  if [[ "$git_dep" -eq 0 ]]; then
    pass "No git/URL dependencies in $pkg"
  else
    fail "$git_dep git/URL dependencies found in $pkg"
  fi
done

summary
