#!/usr/bin/env bash
# Shared helpers for ADR verification scripts.

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

PASS=0
FAIL=0

pass() { echo "  ✓ $1"; PASS=$((PASS + 1)); }
fail() { echo "  ✗ $1"; FAIL=$((FAIL + 1)); }

check_file_exists() {
  local path="$1" label="${2:-$1}"
  if [[ -f "$ROOT/$path" ]]; then pass "$label exists"; else fail "$label missing: $ROOT/$path"; fi
}

check_dir_exists() {
  local path="$1" label="${2:-$1}"
  if [[ -d "$ROOT/$path" ]]; then pass "$label exists"; else fail "$label missing: $ROOT/$path"; fi
}

check_grep() {
  local pattern="$1" file="$2" label="$3"
  if grep -qE "$pattern" "$ROOT/$file" 2>/dev/null; then
    pass "$label"
  else
    fail "$label (pattern '$pattern' not found in $file)"
  fi
}

check_grep_r() {
  local pattern="$1" dir="$2" label="$3"
  if grep -rqE "$pattern" "$ROOT/$dir" 2>/dev/null; then
    pass "$label"
  else
    fail "$label (pattern '$pattern' not found under $dir)"
  fi
}

check_no_grep_r() {
  local pattern="$1" dir="$2" label="$3"
  if ! grep -rqE "$pattern" "$ROOT/$dir" 2>/dev/null; then
    pass "$label"
  else
    fail "$label (forbidden pattern '$pattern' found under $dir)"
  fi
}

summary() {
  echo ""
  echo "  Results: $PASS passed, $FAIL failed"
  if [[ $FAIL -gt 0 ]]; then exit 1; else exit 0; fi
}
