import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'

class Parameters {
	@validation(z.string())
	@description('The webhook\'s id.')
	readonly id!: string
}

@operation(Parameters)
@label('Remove a webhook')
@description('Stops telling a webhook anything, by its id; one already gone is not refused.')
@http({ method: 'DELETE', path: '/webhooks/:id' })
export class RemoveWebhook extends Operation<Parameters, void> {
	async run({ em, user }: OperationContext) {
		const webhook = await user.getWebhook(em, this.parameters.id).catch(() => undefined)
		if (webhook) {
			em.remove(webhook)
			await em.flush()
		}
	}
}
