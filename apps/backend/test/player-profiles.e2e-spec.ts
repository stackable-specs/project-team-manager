import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';

describe('Player Profiles — regression (e2e)', () => {
  let app: INestApplication;
  let container: StartedPostgreSqlContainer;
  let coachToken: string;
  let teamId: string;
  let seq = 0;

  async function freshPlayer(): Promise<string> {
    const email = `pp-reg-player-${++seq}@test.com`;
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email, displayName: 'Player', password: 'password123' });
    return res.body.user.id;
  }

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:16.4-alpine')
      .withDatabase('team_manager_test')
      .withUsername('test')
      .withPassword('test')
      .start();

    process.env['DATABASE_URL'] =
      `postgres://test:test@${container.getHost()}:${container.getFirstMappedPort()}/team_manager_test`;
    process.env['JWT_SECRET'] = 'test-secret';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
    );
    await app.init();

    const coachRes = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'pp-reg-coach@test.com', displayName: 'Coach', password: 'password123' });
    coachToken = coachRes.body.accessToken;

    const teamRes = await request(app.getHttpServer())
      .post('/teams')
      .set('Authorization', `Bearer ${coachToken}`)
      .send({ name: 'Regression Team', sport: 'Soccer' });
    teamId = teamRes.body.id;
  }, 60_000);

  afterAll(async () => {
    const ds = app.get(DataSource);
    await ds.destroy();
    await app.close();
    await container.stop();
  });

  // ── OPEN-1: null values bypass @IsInt / @IsString validators ──────────────

  describe('POST /teams/:teamId/roster — null field bypass (B7, B8)', () => {
    it('B7 — rejects jerseyNumber: null with 400', async () => {
      const userId = await freshPlayer();
      await request(app.getHttpServer())
        .post(`/teams/${teamId}/roster`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ userId, jerseyNumber: null, position: 'Forward' })
        .expect(400);
    });

    it('B8 — rejects position: null with 400', async () => {
      const userId = await freshPlayer();
      await request(app.getHttpServer())
        .post(`/teams/${teamId}/roster`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ userId, jerseyNumber: 10, position: null })
        .expect(400);
    });

    it('still accepts omitted jerseyNumber (field truly optional)', async () => {
      const userId = await freshPlayer();
      const res = await request(app.getHttpServer())
        .post(`/teams/${teamId}/roster`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ userId })
        .expect(201);
      expect(res.body.jerseyNumber).toBeNull();
    });

    it('still accepts omitted position (field truly optional)', async () => {
      const userId = await freshPlayer();
      const res = await request(app.getHttpServer())
        .post(`/teams/${teamId}/roster`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ userId, jerseyNumber: 7 })
        .expect(201);
      expect(res.body.position).toBeNull();
    });

    it('still accepts valid jerseyNumber and position', async () => {
      const userId = await freshPlayer();
      const res = await request(app.getHttpServer())
        .post(`/teams/${teamId}/roster`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ userId, jerseyNumber: 10, position: 'Forward' })
        .expect(201);
      expect(res.body.jerseyNumber).toBe(10);
      expect(res.body.position).toBe('Forward');
    });
  });

  describe('PATCH /teams/:teamId/roster/:id — null field bypass', () => {
    let profileId: string;

    beforeAll(async () => {
      const userId = await freshPlayer();
      const res = await request(app.getHttpServer())
        .post(`/teams/${teamId}/roster`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ userId, jerseyNumber: 5, position: 'Guard' });
      profileId = res.body.id;
    });

    it('rejects jerseyNumber: null on PATCH with 400', async () => {
      await request(app.getHttpServer())
        .patch(`/teams/${teamId}/roster/${profileId}`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ jerseyNumber: null })
        .expect(400);
    });

    it('rejects position: null on PATCH with 400', async () => {
      await request(app.getHttpServer())
        .patch(`/teams/${teamId}/roster/${profileId}`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ position: null })
        .expect(400);
    });

    it('still accepts a valid PATCH update', async () => {
      const res = await request(app.getHttpServer())
        .patch(`/teams/${teamId}/roster/${profileId}`)
        .set('Authorization', `Bearer ${coachToken}`)
        .send({ jerseyNumber: 99 })
        .expect(200);
      expect(res.body.jerseyNumber).toBe(99);
    });
  });

  // ── OPEN-2: __proto__ / constructor bypass forbidNonWhitelisted ───────────

  describe('POST /teams/:teamId/roster — prototype-pollution bypass (M6)', () => {
    it('M6a — rejects body with __proto__ key with 400', async () => {
      const userId = await freshPlayer();
      await request(app.getHttpServer())
        .post(`/teams/${teamId}/roster`)
        .set('Authorization', `Bearer ${coachToken}`)
        .type('json')
        .send(`{"userId":"${userId}","jerseyNumber":6,"position":"Forward","__proto__":{"admin":true}}`)
        .expect(400);
    });

    it('M6b — rejects body with constructor key with 400', async () => {
      const userId = await freshPlayer();
      await request(app.getHttpServer())
        .post(`/teams/${teamId}/roster`)
        .set('Authorization', `Bearer ${coachToken}`)
        .type('json')
        .send(`{"userId":"${userId}","jerseyNumber":7,"position":"Forward","constructor":{"prototype":{"admin":true}}}`)
        .expect(400);
    });
  });
});
