import { description, label } from '@a11d/metadata'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { type NotificationDestination } from '../NotificationDestination.js'

@operation()
@label('List notification destinations')
@description('Lists where the user\'s notifications arrive, the one seen last first.')
@http({ method: 'GET', path: '/notifications/destinations' })
export class ListNotificationDestinations extends Operation<object, Array<NotificationDestination>> {
	run({ em, user }: OperationContext) {
		return user.getNotificationDestinations(em)
	}
}
