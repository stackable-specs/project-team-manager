#!/usr/bin/env bash
# ADR-014: Change Data Capture — log-based CDC via PostgreSQL WAL, per-table topics, idempotent consumers.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-014: Change Data Capture (CDC)"

cdc_in_compose=$(grep -i "debezium\|kafka\|CDC\|wal2json\|logical_replication" "$ROOT/docker-compose.yml" 2>/dev/null || true)
cdc_in_k8s=$(grep -ril "debezium\|kafka\|cdc\|connector" "$ROOT/k8s/" 2>/dev/null || true)
cdc_in_docs=$(find "$ROOT/docs" -name "*cdc*" -o -name "*debezium*" 2>/dev/null || true)
cdc_in_src=$(grep -rl "debezium\|KafkaConsumer\|kafka\|change.*data.*capture\|wal_level" "$ROOT/apps" 2>/dev/null | grep -v node_modules || true)

if [[ -n "$cdc_in_compose" ]]; then
  pass "CDC/Kafka/Debezium referenced in docker-compose.yml"
elif [[ -n "$cdc_in_k8s" ]]; then
  pass "CDC connector referenced in k8s manifests"
elif [[ -n "$cdc_in_src" ]]; then
  pass "CDC references found in application source"
elif [[ -n "$cdc_in_docs" ]]; then
  pass "CDC documentation exists: $cdc_in_docs"
else
  fail "No CDC (Debezium/Kafka/WAL) references found in project"
fi

summary
