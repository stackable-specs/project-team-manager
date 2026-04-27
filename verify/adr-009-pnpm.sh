#!/usr/bin/env bash
# ADR-009: pnpm — workspace protocol, packageManager field, frozen installs, no shamefully-hoist.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-009: pnpm"

check_file_exists "pnpm-workspace.yaml"
check_file_exists "pnpm-lock.yaml"
check_grep '"packageManager": "pnpm@' "package.json" "packageManager field set in root package.json"

npmrc_files=$(find "$ROOT" -name ".npmrc" ! -path "*/node_modules/*" 2>/dev/null)
if [[ -n "$npmrc_files" ]]; then
  shameful=$(echo "$npmrc_files" | xargs grep -l "shamefully-hoist=true" 2>/dev/null || true)
  if [[ -z "$shameful" ]]; then
    pass "No shamefully-hoist=true in any .npmrc"
  else
    fail "shamefully-hoist=true found in: $shameful"
  fi
else
  pass "No .npmrc files found (no shamefully-hoist risk)"
fi

check_grep "packages:" "pnpm-workspace.yaml" "Workspace packages defined in pnpm-workspace.yaml"
check_grep "frozen-lockfile" ".github/workflows/ci.yml" "pnpm install --frozen-lockfile used in CI"

summary
