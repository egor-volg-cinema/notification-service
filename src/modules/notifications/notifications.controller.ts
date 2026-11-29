import { RmqService } from '@infrastructure/rmq/rmq.service'
import { Controller, Logger } from '@nestjs/common'
import { Ctx, EventPattern, Payload, RmqContext } from '@nestjs/microservices'
import type { EmailChangedEvent, OtpRequestedEvent } from '@teacinema/contracts'
import { InjectMetric } from '@willsoto/nestjs-prometheus'
import { Counter, Histogram } from 'prom-client'

import { NotificationsService } from './notifications.service'

@Controller()
export class NotificationsController {
	private readonly SERVICE_NAME: string

	private readonly logger = new Logger(NotificationsController.name)

	public constructor(
		private readonly rmqService: RmqService,
		private readonly notificationsService: NotificationsService,

		@InjectMetric('rmq_event_processing_duration_seconds')
		private readonly processingDuration: Histogram<string>,
		@InjectMetric('rmq_events_total')
		private readonly eventsTotal: Counter<string>
	) {
		this.SERVICE_NAME = 'notification-service'
	}

	@EventPattern('auth.otp.requested')
	public async otpRequested(
		@Payload() data: OtpRequestedEvent,
		@Ctx() ctx: RmqContext
	): Promise<void> {
		const event = 'auth.otp.requested'

		const endTimer = this.processingDuration.startTimer({
			service: this.SERVICE_NAME,
			event
		})

		try {
			await this.notificationsService.sendOtp(data)

			this.eventsTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'success'
			})

			this.rmqService.ack(ctx, event)
		} catch (error) {
			this.eventsTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'error'
			})

			this.logger.error(
				'OTP processing error: ',
				(error as Error).message ?? error
			)

			this.rmqService.nack(ctx, event)

			throw error
		} finally {
			endTimer()
		}
	}

	@EventPattern('account.email.changed')
	public async emailChanged(
		@Payload() data: EmailChangedEvent,
		@Ctx() ctx: RmqContext
	): Promise<void> {
		const event = 'account.email.changed'

		const endTimer = this.processingDuration.startTimer({
			service: this.SERVICE_NAME,
			event
		})

		try {
			await this.notificationsService.sendEmailChanged(data)

			this.eventsTotal.inc({
				service: this.SERVICE_NAME,
				event,
				status: 'success'
			})

			this.rmqService.ack(ctx, event)
		} catch (error) {
			this.logger.error(
				'OTP processing error: ',
				(error as Error).message ?? error
			)

			this.rmqService.nack(ctx, event)
		} finally {
			endTimer()
		}
	}
}
