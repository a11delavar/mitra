import { description, label } from '@a11d/metadata'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { type Webhook } from '../Webhook.js'

@operation()
@label('List webhooks')
@description('Lists the user\'s webhooks, the oldest first, each with the events it hears of and how its last delivery went; never a signing secret.')
@http({ method: 'GET', path: '/webhooks' })
export class ListWebhooks extends Operation<object, Array<Webhook>> {
	run({ em, user }: OperationContext) {
		return user.getWebhooks(em)
	}
}
