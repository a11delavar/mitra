import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'

class Parameters {
	@validation(z.string())
	@description('The destination\'s id.')
	readonly id!: string
}

@operation(Parameters)
@label('Remove a notification destination')
@description('Stops sending notifications to a destination, by its id; one already gone is not refused.')
@http({ method: 'DELETE', path: '/notifications/destinations/:id' })
export class RemoveNotificationDestination extends Operation<Parameters, void> {
	async run({ em, user }: OperationContext) {
		const [destination] = await user.filterNotificationDestinations(em, { id: this.parameters.id })
		if (destination) {
			em.remove(destination)
			await em.flush()
		}
	}
}
