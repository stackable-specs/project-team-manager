export const configuration = () => ({
  port: parseInt(process.env['PORT'] ?? '3000', 10),
  database: {
    url: process.env['DATABASE_URL'] ?? 'postgres://team_manager:password@localhost:5432/team_manager',
  },
  jwt: {
    secret: process.env['JWT_SECRET'] ?? 'dev-secret-change-in-production',
    expiresIn: process.env['JWT_EXPIRES_IN'] ?? '7d',
  },
  otel: {
    endpoint: process.env['OTEL_EXPORTER_OTLP_ENDPOINT'] ?? 'http://localhost:5080/api/default',
  },
});
