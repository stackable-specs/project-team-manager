#!/usr/bin/env bash
# ADR-036: SBOM — SPDX or CycloneDX JSON generated at build, includes transitive deps, signed, attached as OCI referrer.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-036: Software Bill of Materials (SBOM)"

ci=".github/workflows/ci.yml"
check_grep "sbom|SBOM" "$ci" "SBOM generation step in CI"
check_grep "anchore/sbom-action|syft|cyclonedx|spdx" "$ci" "SBOM tool (sbom-action/syft/cyclonedx) in CI"
check_grep "spdx|cyclonedx" "$ci" "SBOM format (SPDX or CycloneDX) specified"
check_grep "name: sbom|sbom\.spdx\|sbom\.json" "$ci" "SBOM artifact uploaded/retained"

summary
