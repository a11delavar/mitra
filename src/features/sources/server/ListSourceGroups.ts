import { description, label } from '@a11d/metadata'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import type { SourceGroup } from '../SourceGroup.js'

@operation()
@label('List calendar groups')
@description('Lists the groups the user made for their calendars. Each calendar names the group it is in.')
@http({ method: 'GET', path: '/source-groups' })
export class ListSourceGroups extends Operation<object, Array<SourceGroup>> {
	run({ em, user }: OperationContext) {
		return user.getSourceGroups(em)
	}
}
