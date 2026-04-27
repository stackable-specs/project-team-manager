#!/usr/bin/env bash
# ADR-016: MADR — numbered markdown ADRs in docs/adr/, PR-reviewed, immutable Accepted bodies, fixed section layout.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-016: MADR (Markdown Any Decision Records)"

check_dir_exists "docs/adr"

adr_count=$(find "$ROOT/docs/adr" -name "[0-9][0-9][0-9]-*.md" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$adr_count" -gt 0 ]]; then
  pass "$adr_count numbered ADR files found in docs/adr/"
else
  fail "No numbered ADR files (###-*.md) found in docs/adr/"
fi

check_grep_r "^## Status" "docs/adr" "ADRs have Status section"
check_grep_r "^## Context and Problem Statement" "docs/adr" "ADRs have Context and Problem Statement section"
check_grep_r "^## Decision Outcome" "docs/adr" "ADRs have Decision Outcome section"
check_grep_r "^## Consequences" "docs/adr" "ADRs have Consequences section"
check_grep_r "^Accepted" "docs/adr" "ADRs have Accepted status"

check_file_exists "docs/adr/000-template.md" "ADR template file (000-template.md)"

summary
