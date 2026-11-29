import { Global, Module } from '@nestjs/common'
import {
	makeCounterProvider,
	makeHistogramProvider,
	PrometheusModule
} from '@willsoto/nestjs-prometheus'

@Global()
@Module({
	imports: [
		PrometheusModule.register({
			path: '/metrics',
			defaultMetrics: { enabled: true }
		})
	],
	providers: [
		makeHistogramProvider({
			name: 'rmq_event_processing_duration_seconds',
			help: 'Duration of RMQ event processing in seconds',
			labelNames: ['service', 'event'],
			buckets: [0.05, 0.1, 0.2, 0.5, 1, 2, 5]
		}),
		makeCounterProvider({
			name: 'rmq_event_total',
			help: 'Total RMQ events processed',
			labelNames: ['service', 'event', 'status_code']
		}),
		makeCounterProvider({
			name: 'rmq_event_ack_total',
			help: 'Total ACKed RMQ events',
			labelNames: ['service', 'event']
		}),
		makeCounterProvider({
			name: 'rmq_event_nack_total',
			help: 'Total NACKed RMQ events',
			labelNames: ['service', 'event']
		})
	],
	exports: [
		'PROM_METRIC_RMQ_EVENT_PROCESSING_DURATION_SECONDS',
		'PROM_METRIC_RMQ_EVENT_TOTAL',
		'PROM_METRIC_RMQ_EVENT_ACK_TOTAL',
		'PROM_METRIC_RMQ_EVENT_NACK_TOTAL'
	]
})
export class MetricsModule {}
