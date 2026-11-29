import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { MetricsModule } from '@observability/metrics/metrics.module'
import { ObservabilityModule } from '@observability/observability.module'

import configs from './config/configs'
import { MailModule } from './infrastructure/mail/mail.module'
import { NotificationsModule } from './modules/notifications/notifications.module'

@Module({
	imports: [
		ConfigModule.forRoot({
			isGlobal: true,
			load: [configs],
			expandVariables: true,
			envFilePath: [
				`.env.${process.env.NODE_ENV}.local`,
				`.env.${process.env.NODE_ENV}`,
				'.env'
			]
		}),
		MetricsModule,
		ObservabilityModule,
		NotificationsModule,
		MailModule
	]
})
export class AppModule {}
