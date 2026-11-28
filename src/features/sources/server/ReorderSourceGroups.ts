import { NotFoundError } from '@mikro-orm/sqlite'
import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { reorder } from '#infrastructure/model'
import { validation } from '#infrastructure/validation'
import { updates } from '#infrastructure/realtime/Updates.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'

class Parameters {
	@validation(z.array(z.string()).min(1).refine(ids => new Set(ids).size === ids.length, 'A list of unique group ids is required'))
	@description('The groups in their new order, by id.')
	readonly ids!: ReadonlyArray<string>
}

@operation(Parameters)
@label('Reorder calendar groups')
@description('Puts the user\'s groups of calendars in the order of the ids given.')
@http({ method: 'PUT', path: '/source-groups/order' })
@updates('sources')
export class ReorderSourceGroups extends Operation<Parameters, void> {
	async run({ em, user }: OperationContext) {
		const { ids } = this.parameters
		const groups = await user.getSourceGroups(em)
		const owned = new Set(groups.map(group => group.id))
		if (ids.some(id => !owned.has(id))) {
			throw new NotFoundError('Unknown group')
		}
		reorder(groups, ids)
		await em.flush()
		this.logger.debug(`Reordered ${ids.length} group(s)`)
	}
}
