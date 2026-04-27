#!/usr/bin/env bash
# ADR-034: Dependency Management — pinned versions, frozen CI installs, lockfile committed, no git/URL deps in prod.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-034: Dependency Management"

check_file_exists "pnpm-lock.yaml" "Lockfile (pnpm-lock.yaml) committed"
check_grep "frozen-lockfile" ".github/workflows/ci.yml" "Frozen lockfile install in CI"

for pkg in package.json apps/backend/package.json apps/frontend/package.json; do
  if [[ ! -f "$ROOT/$pkg" ]]; then continue; fi

  range_count=$(grep -E ': "[~^]' "$ROOT/$pkg" 2>/dev/null | wc -l | tr -d ' ')
  if [[ "$range_count" -eq 0 ]]; then
    pass "No range specifiers (^/~) in $pkg dependencies"
  else
    fail "$range_count range specifier(s) in $pkg"
  fi

  git_dep=$(grep -E '"git\+|"github:|\.git#' "$ROOT/$pkg" 2>/dev/null | wc -l | tr -d ' ')
  if [[ "$git_dep" -eq 0 ]]; then
    pass "No git/URL dependencies in $pkg"
  else
    fail "$git_dep git/URL dependency in $pkg"
  fi
done

check_grep '"pinVersions"|"rangeStrategy"' "renovate.json" "Renovate configured to pin versions"

summary
