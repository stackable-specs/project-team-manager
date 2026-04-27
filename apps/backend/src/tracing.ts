import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { NodeSDK, metrics } from '@opentelemetry/sdk-node';

const { PeriodicExportingMetricReader } = metrics;

const otlpBase = process.env['OTEL_EXPORTER_OTLP_ENDPOINT'] ?? 'http://localhost:5080/api/default';
const otlpUser = process.env['OTEL_EXPORTER_OTLP_USER'] ?? 'root@example.com';
const otlpPass = process.env['OTEL_EXPORTER_OTLP_PASSWORD'] ?? 'Complexpass#123';
const otlpAuth = `Basic ${Buffer.from(`${otlpUser}:${otlpPass}`).toString('base64')}`;
const otlpHeaders = { Authorization: otlpAuth };

const sdk = new NodeSDK({
  traceExporter: new OTLPTraceExporter({
    url: `${otlpBase}/v1/traces`,
    headers: otlpHeaders,
  }),
  metricReader: new PeriodicExportingMetricReader({
    exporter: new OTLPMetricExporter({
      url: `${otlpBase}/v1/metrics`,
      headers: otlpHeaders,
    }),
    exportIntervalMillis: 30000,
  }),
  instrumentations: [
    getNodeAutoInstrumentations({
      '@opentelemetry/instrumentation-http': { enabled: true },
      '@opentelemetry/instrumentation-express': { enabled: true },
      '@opentelemetry/instrumentation-pg': { enabled: true },
    }),
  ],
  serviceName: 'team-manager-backend',
});

sdk.start();

process.on('SIGTERM', () => {
  sdk.shutdown().finally(() => process.exit(0));
});
