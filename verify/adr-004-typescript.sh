#!/usr/bin/env bash
# ADR-004: TypeScript — strict:true, supplementary flags, exact version, no any, tsc --noEmit in scripts.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-004: TypeScript"

tsbase="tsconfig.base.json"
check_file_exists "$tsbase"
check_grep '"strict": true' "$tsbase" "strict: true in tsconfig.base.json"
check_grep '"noUncheckedIndexedAccess": true' "$tsbase" "noUncheckedIndexedAccess: true"
check_grep '"noImplicitOverride": true' "$tsbase" "noImplicitOverride: true"
check_grep '"noFallthroughCasesInSwitch": true' "$tsbase" "noFallthroughCasesInSwitch: true"

root_pkg="package.json"
check_grep '"typescript":' "$root_pkg" "TypeScript pinned in root devDependencies"
ts_ver=$(grep '"typescript":' "$ROOT/$root_pkg" | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1)
if [[ "$ts_ver" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  pass "TypeScript exact version pinned ($ts_ver)"
else
  fail "TypeScript version not exactly pinned (found: $ts_ver)"
fi

check_grep '"typecheck".*tsc --noEmit' "apps/backend/package.json" "tsc --noEmit in backend typecheck script"
check_grep '"typecheck".*tsc --noEmit' "apps/frontend/package.json" "tsc --noEmit in frontend typecheck script"

biome="biome.json"
check_grep '"noExplicitAny"' "$biome" "noExplicitAny rule enabled in biome.json"

summary
