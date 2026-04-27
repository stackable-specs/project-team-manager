#!/usr/bin/env bash
# ADR-003: NestJS — module/controller/provider architecture, ValidationPipe, Guards, ConfigService, OpenAPI.
set -uo pipefail
source "$(dirname "$0")/lib.sh"
echo "ADR-003: NestJS"

be_pkg="apps/backend/package.json"
check_file_exists "$be_pkg"
check_grep '"@nestjs/common"' "$be_pkg" "@nestjs/common dependency present"
check_grep '"@nestjs/config"' "$be_pkg" "@nestjs/config dependency present"
check_grep '"@nestjs/swagger"' "$be_pkg" "@nestjs/swagger dependency present"
check_grep '"class-validator"' "$be_pkg" "class-validator dependency present"
check_grep '"class-transformer"' "$be_pkg" "class-transformer dependency present"

src="apps/backend/src"
check_dir_exists "$src"
module_count=$(find "$ROOT/$src" -name "*.module.ts" 2>/dev/null | wc -l | tr -d ' ')
if [[ "$module_count" -gt 0 ]]; then
  pass "$module_count .module.ts files found in backend src"
else
  fail "No .module.ts files found in $src"
fi
check_grep_r 'ValidationPipe' "$src" "ValidationPipe used in backend"
check_grep_r '@Injectable\(\)' "$src" "@Injectable() decorator used"
check_grep_r 'ConfigService' "$src" "ConfigService used for configuration"

summary
