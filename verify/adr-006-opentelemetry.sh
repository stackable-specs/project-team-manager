#!/usr/bin/env bash
# ADR-006: OpenTelemetry — standard SDK, OTEL_* env vars, OTLP exporters, resource attributes.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-006: OpenTelemetry"

be_pkg="apps/backend/package.json"
check_grep '"@opentelemetry/api"' "$be_pkg" "@opentelemetry/api dependency present"
check_grep '"@opentelemetry/sdk-node"' "$be_pkg" "@opentelemetry/sdk-node dependency present"
check_grep '"@opentelemetry/exporter-trace-otlp-http"' "$be_pkg" "OTLP trace exporter present"
check_grep '"@opentelemetry/exporter-metrics-otlp-http"' "$be_pkg" "OTLP metrics exporter present"
check_grep '"@opentelemetry/auto-instrumentations-node"' "$be_pkg" "Auto-instrumentations package present"
check_grep_r "OTEL_EXPORTER_OTLP_ENDPOINT" "k8s" "OTEL_EXPORTER_OTLP_ENDPOINT configured in k8s"

summary
