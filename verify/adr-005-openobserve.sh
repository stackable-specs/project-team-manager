#!/usr/bin/env bash
# ADR-005: OpenObserve — OTLP-native backend, receives traces/metrics/logs, OTEL_EXPORTER_OTLP_ENDPOINT set.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-005: OpenObserve"

check_grep_r "OTEL_EXPORTER_OTLP_ENDPOINT" "k8s" "OTEL_EXPORTER_OTLP_ENDPOINT set in Kubernetes manifests"
check_grep_r "openobserve" "k8s" "OpenObserve referenced in Kubernetes manifests"
check_grep "openobserve" "docker-compose.yml" "OpenObserve referenced in docker-compose.yml"

summary
