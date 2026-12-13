import { description, label } from '@a11d/metadata'
import { validation, ValidationError, NotAllowed } from '#infrastructure/validation'
import { environment } from '#infrastructure/server/Environment.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { Webhook } from '../Webhook.js'

@operation()
@label('Add a webhook')
@description('Adds an address of the user\'s own that Mitra tells what happens, sent as the webhook itself: the events it hears of (`reminder.due`, `entry.created`, `entry.updated`, `entry.deleted`, `task.completed`), the signing secret the browser made for it, and the locale and zone a reminder\'s text is written for. The demo refuses one.')
@http({ method: 'POST', path: '/webhooks', body: 'webhook' })
export class AddWebhook extends Operation<{ readonly webhook: Webhook }, Webhook> {
	async run({ em, user }: OperationContext) {
		const { webhook } = this.parameters
		if (!(webhook instanceof Webhook)) {
			throw new ValidationError('Send a webhook, named by its @type', ['webhook'])
		}
		if (environment.demo) {
			throw new NotAllowed('Adding webhooks is turned off in the demo')
		}
		const errors = [...validation.errorsIn(webhook)]
		if (errors.length) {
			throw new AggregateError(errors)
		}
		const added = Webhook.of(user, webhook)
		em.persist(added)
		await em.flush()
		return added
	}
}
