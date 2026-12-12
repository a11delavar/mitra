import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { notifier } from './Notifier.js'

class Parameters {
	@validation(z.enum(['event', 'task']).optional())
	@description('Whether it rehearses an event\'s reminder or a task\'s; an event\'s without one.')
	readonly kind?: 'event' | 'task'

	@validation(z.string().optional())
	@description('A destination to send it to alone, as when it was just added; without one, every one.')
	readonly id?: string
}

@operation(Parameters)
@label('Send a test notification')
@description('Sends every notification destination of the user, or the one named, a rehearsal of a reminder for an event or a task.')
@http({ method: 'POST', path: '/notifications/test', status: 202 })
export class SendTestNotification extends Operation<Parameters, void> {
	async run({ user }: OperationContext) {
		await notifier.notify(user, ReminderNotification.rehearsal(this.parameters.kind ?? 'event', Date.now()), this.parameters.id)
	}
}
