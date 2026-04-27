#!/usr/bin/env bash
# ADR-021: React — function components only, hook discipline, pure components, semantic HTML, accessibility.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-021: React"

fe_pkg="apps/frontend/package.json"
check_grep '"react"' "$fe_pkg" "react dependency present"
check_grep '"react-dom"' "$fe_pkg" "react-dom dependency present"

fe_src="apps/frontend/src"
check_dir_exists "$fe_src"

class_components=$(grep -rE "extends (React\.Component|Component|PureComponent)" "$ROOT/$fe_src" 2>/dev/null | grep -v node_modules | wc -l | tr -d ' ')
if [[ "$class_components" -eq 0 ]]; then
  pass "No class components found (function components only)"
else
  fail "$class_components class component(s) found — only function components are allowed"
fi

check_grep_r "useState|useEffect|useCallback|useMemo|useRef|useContext" "$fe_src" "React hooks used in frontend"

fc_count=$(find "$ROOT/$fe_src" -name "*.tsx" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$fc_count" -gt 0 ]]; then
  pass "$fc_count .tsx component files found"
else
  fail "No .tsx files found in $fe_src"
fi

summary
