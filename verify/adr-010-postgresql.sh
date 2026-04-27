#!/usr/bin/env bash
# ADR-010: PostgreSQL — TypeORM with migrations, timestamptz, connection pooling, least-privilege roles.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-010: PostgreSQL"

be_pkg="apps/backend/package.json"
check_grep '"pg"' "$be_pkg" "pg driver dependency present"
check_grep '"typeorm"' "$be_pkg" "typeorm dependency present"
check_grep '"@nestjs/typeorm"' "$be_pkg" "@nestjs/typeorm dependency present"

src="apps/backend/src"
migration_count=$(find "$ROOT/$src" -name "*.migration.ts" -o -name "*-migration.ts" 2>/dev/null | wc -l | tr -d ' ')
migration_dir=$(find "$ROOT/apps/backend" -type d -name "migrations" ! -path "*/node_modules/*" 2>/dev/null | head -1)
if [[ -n "$migration_dir" ]] || [[ "$migration_count" -gt 0 ]]; then
  pass "TypeORM migrations directory or migration files present"
else
  fail "No TypeORM migrations found under apps/backend"
fi

check_grep_r "timestamptz|TIMESTAMPTZ|CreateDateColumn|UpdateDateColumn" "$src" "Timestamp columns use TypeORM date decorators / timestamptz"
check_grep_r "DATABASE_URL|host.*postgres|port.*5432" "$src" "PostgreSQL connection config in backend src"

summary
