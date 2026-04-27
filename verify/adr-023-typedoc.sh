#!/usr/bin/env bash
# ADR-023: TypeDoc — generated API reference, invalidLink/notExported validation, @public/@beta/@alpha/@internal tags.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-023: TypeDoc"

typedoc_config=$(find "$ROOT" -name "typedoc.json" -o -name "typedoc.config.*" ! -path "*/node_modules/*" 2>/dev/null | head -1)
typedoc_dep=$(grep -r '"typedoc"' "$ROOT/apps/backend/package.json" "$ROOT/apps/frontend/package.json" "$ROOT/package.json" 2>/dev/null || true)
typedoc_script=$(grep -r '"typedoc\|"docs"' "$ROOT/apps/backend/package.json" "$ROOT/apps/frontend/package.json" 2>/dev/null || true)

if [[ -n "$typedoc_config" ]]; then
  pass "TypeDoc config found: $typedoc_config"
elif [[ -n "$typedoc_dep" ]]; then
  pass "typedoc dependency present"
else
  fail "No TypeDoc config or dependency found"
fi

if [[ -n "$typedoc_script" ]]; then
  pass "TypeDoc script defined in package.json"
else
  fail "No typedoc/docs script found in package.json scripts"
fi

summary
