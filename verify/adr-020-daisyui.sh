#!/usr/bin/env bash
# ADR-020: daisyUI — semantic component classes, CSS-variable theming via data-theme, limited themes.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-020: daisyUI"

fe_pkg="apps/frontend/package.json"
check_grep '"daisyui"' "$fe_pkg" "daisyui dependency present"
check_grep '"tailwindcss"' "$fe_pkg" "tailwindcss dependency present"

tailwind_config_abs=$(find "$ROOT/apps/frontend" -name "tailwind.config.*" ! -path "*/node_modules/*" 2>/dev/null | head -1)
if [[ -n "$tailwind_config_abs" ]]; then
  pass "tailwind.config found: $tailwind_config_abs"
  if grep -qE "daisyui" "$tailwind_config_abs" 2>/dev/null; then
    pass "daisyUI registered in tailwind.config"
  else
    fail "daisyUI not referenced in tailwind.config (expected require('daisyui') in plugins)"
  fi
  if grep -qE "themes:" "$tailwind_config_abs" 2>/dev/null; then
    pass "daisyUI themes configured (not 'themes: all')"
  else
    fail "No daisyui.themes in tailwind.config (require explicit theme list per ADR-020)"
  fi
else
  fail "tailwind.config.* not found under apps/frontend"
fi

summary
