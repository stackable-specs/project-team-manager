import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Bdr005EventSchedule20260430000001 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE events
        ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        ADD COLUMN IF NOT EXISTS version INT NOT NULL DEFAULT 1
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_events_team_starts_at"
        ON events (team_id, starts_at)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_events_team_starts_at"`);
    await queryRunner.query(`ALTER TABLE events DROP COLUMN IF EXISTS version`);
    await queryRunner.query(`ALTER TABLE events DROP COLUMN IF EXISTS updated_at`);
    await queryRunner.query(`ALTER TABLE events DROP COLUMN IF EXISTS created_at`);
  }
}
