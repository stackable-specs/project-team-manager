import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Bdr002Constraints20260427000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    // Resize name column to 100 chars
    await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "name" TYPE VARCHAR(100)`);

    // Add creator column (backfill with a sentinel; real data requires a separate data migration)
    await queryRunner.query(`ALTER TABLE "teams" ADD COLUMN IF NOT EXISTS "creator_user_id" UUID`);

    // Enforce non-empty trimmed name
    await queryRunner.query(`
      ALTER TABLE "teams"
        ADD CONSTRAINT "chk_team_name_notempty" CHECK (trim(name) <> '')
    `);

    // Soft-delete duplicates, keeping the oldest row per (lower(name), creator_user_id)
    await queryRunner.query(`
      UPDATE "teams" t
      SET "deleted_at" = NOW()
      WHERE t."deleted_at" IS NULL
        AND t."id" NOT IN (
          SELECT MIN(id)
          FROM "teams"
          WHERE "deleted_at" IS NULL
          GROUP BY lower(name), "creator_user_id"
        )
    `);

    // Unique index enforcing per-user team name uniqueness (case-insensitive)
    await queryRunner.query(`
      CREATE UNIQUE INDEX "uq_team_name_user"
        ON "teams" (lower(name), "creator_user_id")
        WHERE "deleted_at" IS NULL
    `);

    // Extend memberships role enum with new values
    await queryRunner.query(`ALTER TYPE "memberships_role_enum" ADD VALUE IF NOT EXISTS 'assistant_coach'`);
    await queryRunner.query(`ALTER TYPE "memberships_role_enum" ADD VALUE IF NOT EXISTS 'team_manager'`);
    await queryRunner.query(`ALTER TYPE "memberships_role_enum" ADD VALUE IF NOT EXISTS 'scorekeeper'`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_team_name_user"`);
    await queryRunner.query(`ALTER TABLE "teams" DROP CONSTRAINT IF EXISTS "chk_team_name_notempty"`);
    await queryRunner.query(`ALTER TABLE "teams" DROP COLUMN IF EXISTS "creator_user_id"`);
    await queryRunner.query(`ALTER TABLE "teams" ALTER COLUMN "name" TYPE VARCHAR`);
    // Postgres does not support removing enum values; down migration leaves the extra roles in place.
  }
}
