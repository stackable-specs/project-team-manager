import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import { AppModule } from '../src/app.module';

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let container: StartedPostgreSqlContainer;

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
  }, 60000);

  afterAll(async () => {
    const ds = app.get(DataSource);
    await ds.destroy();
    await app.close();
    await container.stop();
  });

  describe('POST /auth/register', () => {
    it('creates an account and returns a JWT', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'coach@example.com', displayName: 'Coach', password: 'password123' })
        .expect(201);

      expect(res.body.accessToken).toBeDefined();
      expect(res.body.user.email).toBe('coach@example.com');
    });

    it('rejects duplicate email', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'dup@example.com', displayName: 'A', password: 'password123' });

      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'dup@example.com', displayName: 'B', password: 'password123' })
        .expect(409);
    });

    it('rejects weak password', async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'weak@example.com', displayName: 'W', password: 'short' })
        .expect(400);
    });
  });

  describe('POST /auth/login', () => {
    beforeAll(async () => {
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({ email: 'login-test@example.com', displayName: 'Login', password: 'password123' });
    });

    it('returns a JWT for valid credentials', async () => {
      const res = await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'login-test@example.com', password: 'password123' })
        .expect(200);

      expect(res.body.accessToken).toBeDefined();
    });

    it('returns 401 for wrong password', async () => {
      await request(app.getHttpServer())
        .post('/auth/login')
        .send({ email: 'login-test@example.com', password: 'wrong' })
        .expect(401);
    });
  });
});
