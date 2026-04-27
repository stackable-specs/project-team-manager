#!/usr/bin/env bash
# ADR-002: GitHub Actions — SHA-pinned actions, explicit permissions, concurrency, timeout-minutes, OIDC.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-002: GitHub Actions"

ci=".github/workflows/ci.yml"
check_file_exists "$ci"
check_grep "^permissions:" "$ci" "Top-level permissions block defined"
check_grep "^concurrency:" "$ci" "Concurrency group defined"
check_grep "timeout-minutes:" "$ci" "Jobs have timeout-minutes"
check_grep "id-token: write" "$ci" "OIDC id-token permission present"
check_grep "contents: read" "$ci" "Least-privilege contents: read present"
check_grep "pnpm install --frozen-lockfile" "$ci" "Frozen lockfile install in CI"

summary
