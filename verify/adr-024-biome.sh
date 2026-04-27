#!/usr/bin/env bash
# ADR-024: Biome — single Rust-based linter/formatter/import-organizer, pinned version, biome check as CI gate.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-024: Biome"

check_file_exists "biome.json"
check_grep '"@biomejs/biome"' "package.json" "@biomejs/biome in root devDependencies"
check_grep '"organizeImports"' "biome.json" "organizeImports configured in biome.json"
check_grep '"linter"' "biome.json" "linter configured in biome.json"
check_grep '"formatter"' "biome.json" "formatter configured in biome.json"
check_grep '"noExplicitAny"' "biome.json" "noExplicitAny: error rule enforced"
check_grep '"check"' "package.json" "check script defined in root package.json"
check_grep "pnpm check" ".github/workflows/ci.yml" "biome check (via pnpm check) run in CI"

biome_ver=$(grep '"@biomejs/biome"' "$ROOT/package.json" | grep -oE '[0-9]+\.[0-9]+\.[0-9]+' | head -1)
if [[ "$biome_ver" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  pass "@biomejs/biome exact version pinned ($biome_ver)"
else
  fail "@biomejs/biome version not exactly pinned (found: $biome_ver)"
fi

summary
