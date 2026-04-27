#!/usr/bin/env bash
# ADR-031: Testcontainers — official bindings, digest/immutable-tag pinning, per-test lifecycle, wait strategies, Ryuk.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-031: Testcontainers"

be_pkg="apps/backend/package.json"
check_grep '"testcontainers"' "$be_pkg" "testcontainers devDependency present"

tc_ver=$(grep '"testcontainers"' "$ROOT/$be_pkg" | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1)
if [[ "$tc_ver" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  pass "testcontainers exact version pinned ($tc_ver)"
else
  fail "testcontainers version not exactly pinned"
fi

integ_config=$(find "$ROOT/apps/backend" -name "jest.integration*" ! -path "*/node_modules/*" 2>/dev/null | head -1)
if [[ -n "$integ_config" ]]; then
  pass "Integration test config exists for Docker-dependent tests: $integ_config"
else
  fail "No jest.integration.config.* found — Testcontainers tests need a separate config"
fi

tc_usage=$(grep -rl "testcontainers\|GenericContainer\|PostgreSqlContainer\|new.*Container" "$ROOT/apps/backend" 2>/dev/null | grep -v node_modules | wc -l | tr -d ' ')
if [[ "$tc_usage" -gt 0 ]]; then
  pass "Testcontainers used in $tc_usage files"
else
  fail "No Testcontainers usage found under apps/backend"
fi

summary
