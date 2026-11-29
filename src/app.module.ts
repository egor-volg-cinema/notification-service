import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { ObservabilityModule } from '@observability/observability.module'
import { LoggerModule } from 'nestjs-pino'

import configs from './config/configs'
import { MailModule } from './infrastructure/mail/mail.module'
import { NotificationsModule } from './modules/notifications/notifications.module'

const configService = new ConfigService()

const LoggerConfig = {
	pinoHttp: {
		level: configService.get<string>('LOG_LVL') ?? 'info',
		transport: {
			target: 'pino/file',
			options: {
				destination: '/var/log/services/notification/notification.log',
				mkdir: true
			}
		},
		messageKey: 'msg',
		customProps: () => ({
			service: 'notification-service'
		})
	}
}

const ModulesConfig = {
	isGlobal: true,
	load: [configs],
	expandVariables: true,
	envFilePath: [
		`.env.${configService.get('NODE_ENV')}.local`,
		`.env.${configService.get('NODE_ENV')}`,
		'.env'
	]
}

@Module({
	imports: [
		LoggerModule.forRoot(LoggerConfig),
		ConfigModule.forRoot(ModulesConfig),
		ObservabilityModule,
		NotificationsModule,
		MailModule
	]
})
export class AppModule {}
