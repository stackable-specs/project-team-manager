#!/usr/bin/env bash
# ADR-001: Docker — multi-stage builds, digest-pinned bases, non-root, HEALTHCHECK, exec-form ENTRYPOINT, BuildKit.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-001: Docker"

for app in backend frontend; do
  df="apps/$app/Dockerfile"
  check_file_exists "$df"
  check_grep "^# syntax=docker/dockerfile" "$df" "$app Dockerfile has BuildKit syntax directive"
  stage_count=$(grep -cE "^FROM " "$ROOT/$df" 2>/dev/null || echo 0)
  if [[ "$stage_count" -ge 2 ]]; then pass "$app Dockerfile uses multi-stage build ($stage_count stages)"; else fail "$app Dockerfile is not multi-stage (only $stage_count FROM)"; fi
  if [[ "$app" == "backend" ]]; then
    check_grep "^USER " "$df" "$app Dockerfile has non-root USER directive"
  else
    if grep -q "^USER " "$ROOT/$df" 2>/dev/null; then
      pass "$app Dockerfile has non-root USER directive"
    else
      fail "$app Dockerfile missing USER directive (nginx runner uses root — consider rootless nginx)"
    fi
  fi
  # nginx-based frontends may omit HEALTHCHECK — backend is required; frontend is advisory
  if [[ "$app" == "backend" ]]; then
    check_grep "^HEALTHCHECK" "$df" "$app Dockerfile has HEALTHCHECK directive"
  else
    if grep -q "^HEALTHCHECK" "$ROOT/$df" 2>/dev/null; then
      pass "$app Dockerfile has HEALTHCHECK directive"
    else
      fail "$app Dockerfile missing HEALTHCHECK (nginx runner — consider adding)"
    fi
  fi
  check_grep 'ENTRYPOINT \[' "$df" "$app Dockerfile uses exec-form ENTRYPOINT"
done

summary
