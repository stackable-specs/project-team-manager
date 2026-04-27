#!/usr/bin/env bash
# ADR-007: Kubernetes — non-root, readOnlyRootFilesystem, resource limits, drop ALL capabilities, liveness/readiness probes.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-007: Kubernetes"

check_dir_exists "k8s"
check_file_exists "k8s/backend-deployment.yaml"
check_file_exists "k8s/frontend-deployment.yaml"
check_file_exists "k8s/namespace.yaml"
check_file_exists "k8s/postgres-statefulset.yaml"

check_grep_r "runAsNonRoot: true" "k8s" "runAsNonRoot: true in k8s manifests"
check_grep_r "readOnlyRootFilesystem: true" "k8s" "readOnlyRootFilesystem: true in k8s manifests"
check_grep_r "allowPrivilegeEscalation: false" "k8s" "allowPrivilegeEscalation: false in k8s manifests"
check_grep_r "drop:" "k8s" "capabilities.drop in k8s manifests"
check_grep_r "requests:" "k8s" "Resource requests defined in k8s manifests"
check_grep_r "limits:" "k8s" "Resource limits defined in k8s manifests"
check_grep_r "readinessProbe:" "k8s" "readinessProbe defined in k8s manifests"
check_grep_r "livenessProbe:" "k8s" "livenessProbe defined in k8s manifests"
check_grep_r "secretKeyRef:" "k8s" "Secrets injected via secretKeyRef (not plain env vars)"

summary
