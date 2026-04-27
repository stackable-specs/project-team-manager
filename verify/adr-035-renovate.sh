#!/usr/bin/env bash
# ADR-035: Renovate — config-as-code in renovate.json, pinned presets, scheduled batching, security updates separate.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-035: Renovate"

check_file_exists "renovate.json"
check_grep '"\$schema"' "renovate.json" "renovate.json has \$schema field"
check_grep '"extends"' "renovate.json" "renovate.json has extends field"
check_grep '"pinVersions"|"rangeStrategy"' "renovate.json" "Version pinning strategy configured"
check_grep '"packageRules"|"automerge"' "renovate.json" "packageRules defined (automerge restrictions)"
check_grep '"commitMessagePrefix"|"commitMessage"' "renovate.json" "Conventional commit prefix for Renovate PRs"

summary
