import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { webhookSender } from './WebhookSender.js'

class Parameters {
	@validation(z.string())
	@description('The webhook\'s id.')
	readonly id!: string
}

@operation(Parameters)
@label('Test a webhook')
@description('Sends a webhook a rehearsal of an event\'s reminder, as `reminder.due` with `test: true`, whatever it hears of.')
@http({ method: 'POST', path: '/webhooks/:id/test', status: 202 })
export class TestWebhook extends Operation<Parameters, void> {
	async run({ em, user }: OperationContext) {
		await webhookSender.test(await user.getWebhook(em, this.parameters.id))
	}
}
