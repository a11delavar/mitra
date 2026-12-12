import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { type NotificationDestination } from '../NotificationDestination.js'

class Parameters {
	@validation(z.string())
	@description('The destination\'s id.')
	readonly id!: string

	@validation(z.string().trim().max(60).nullish())
	@description('A name of the user\'s own; none names it as it describes itself, a browser by its platform and browser.')
	readonly name?: string
}

@operation(Parameters)
@label('Name a notification destination')
@description('Gives a notification destination a name of the user\'s own, or its own description again without one.')
@http({ method: 'PUT', path: '/notifications/destinations/:id/name' })
export class RenameNotificationDestination extends Operation<Parameters, NotificationDestination> {
	async run({ em, user }: OperationContext) {
		const destination = await user.getNotificationDestination(em, this.parameters.id)
		destination.rename(this.parameters.name ?? undefined)
		await em.flush()
		return destination
	}
}
