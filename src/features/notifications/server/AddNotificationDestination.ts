import { description, label } from '@a11d/metadata'
import { validation, ValidationError } from '#infrastructure/validation'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { NotificationDestination } from '../NotificationDestination.js'

@operation()
@label('Add a notification destination')
@description('Adds somewhere the user\'s notifications arrive, sent as the destination itself, of its kind (`@type`). A browser adds itself as a `WebPush` with its push subscription and the locale and zone its notifications are worded in; adding the same one again updates it, and one naming the endpoint it replaces (`previousEndpoint`) takes over that one\'s name.')
@http({ method: 'POST', path: '/notifications/destinations', body: 'destination' })
export class AddNotificationDestination extends Operation<{ readonly destination: NotificationDestination, readonly previousEndpoint?: string }, NotificationDestination> {
	async run({ em, user }: OperationContext) {
		const { destination, previousEndpoint } = this.parameters
		if (!(destination instanceof NotificationDestination)) {
			throw new ValidationError('Send a destination of a kind Mitra knows, named by its @type', ['destination'])
		}
		const errors = [...validation.errorsIn(destination)]
		if (errors.length) {
			throw new AggregateError(errors)
		}
		const added = await destination.add(em, user, previousEndpoint || undefined)
		await em.flush()
		return added
	}
}
