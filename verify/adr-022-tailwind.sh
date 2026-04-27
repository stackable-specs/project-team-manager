#!/usr/bin/env bash
# ADR-022: Tailwind CSS — utility-first, static class strings only, @theme extension, no dynamic construction.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-022: Tailwind CSS"

fe_pkg="apps/frontend/package.json"
check_grep '"tailwindcss"' "$fe_pkg" "tailwindcss dependency present"
check_grep '"postcss"' "$fe_pkg" "postcss dependency present"
check_grep '"autoprefixer"' "$fe_pkg" "autoprefixer dependency present"

tailwind_config_abs=$(find "$ROOT/apps/frontend" -name "tailwind.config.*" ! -path "*/node_modules/*" 2>/dev/null | head -1)
postcss_config_abs=$(find "$ROOT/apps/frontend" -name "postcss.config.*" ! -path "*/node_modules/*" 2>/dev/null | head -1)

if [[ -n "$tailwind_config_abs" ]]; then
  pass "tailwind.config found: $tailwind_config_abs"
else
  fail "tailwind.config.* not found under apps/frontend"
fi

if [[ -n "$postcss_config_abs" ]]; then
  pass "postcss.config found: $postcss_config_abs"
else
  fail "postcss.config.* not found under apps/frontend"
fi

fe_src="apps/frontend/src"
dynamic_classes=$(grep -rE '`[^`]*(text-|bg-|flex|p-|m-|w-|h-)[^`]*\$\{' "$ROOT/$fe_src" 2>/dev/null | grep -v node_modules | wc -l | tr -d ' ')
if [[ "$dynamic_classes" -eq 0 ]]; then
  pass "No dynamic Tailwind class construction found"
else
  fail "$dynamic_classes potential dynamic Tailwind class constructions found (violates static-class rule)"
fi

summary
