import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { type Webhook } from '../Webhook.js'

class Parameters {
	@validation(z.string())
	@description('The webhook\'s id.')
	readonly id!: string

	@validation(z.string().trim().max(60).nullish())
	@description('A name of the user\'s own; none names it by its address\'s host.')
	readonly name?: string
}

@operation(Parameters)
@label('Name a webhook')
@description('Gives a webhook a name of the user\'s own, or its address\'s host again without one.')
@http({ method: 'PUT', path: '/webhooks/:id/name' })
export class RenameWebhook extends Operation<Parameters, Webhook> {
	async run({ em, user }: OperationContext) {
		const webhook = await user.getWebhook(em, this.parameters.id)
		webhook.rename(this.parameters.name ?? undefined)
		await em.flush()
		return webhook
	}
}
