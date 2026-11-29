import { ConfigService } from '@nestjs/config'
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto'
import { resourceFromAttributes } from '@opentelemetry/resources'
import { NodeSDK } from '@opentelemetry/sdk-node'
import { ATTR_SERVICE_NAME } from '@opentelemetry/semantic-conventions'

const configService: ConfigService = new ConfigService()

const traceExporter = new OTLPTraceExporter({
	url: `${configService.getOrThrow('JAEGER_URL')}:${configService.getOrThrow('JAEGER_PORT')}/v1/traces`
})

export const otelSdk = new NodeSDK({
	traceExporter,
	resource: resourceFromAttributes({
		[ATTR_SERVICE_NAME]: 'notification-service'
	}),
	instrumentations: [
		getNodeAutoInstrumentations({
			'@opentelemetry/instrumentation-http': { enabled: true },
			'@opentelemetry/instrumentation-nestjs-core': {
				enabled: true
			}
		})
	]
})

otelSdk.start()
