import { NotFoundError } from '@mikro-orm/sqlite'
import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { byOrder, reorder } from '#infrastructure/model'
import { updates } from '#infrastructure/realtime/Updates.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'

class Parameters {
	@validation(z.array(z.string()).min(1).refine(ids => new Set(ids).size === ids.length, 'A list of unique source ids is required'))
	@description('The calendars in their new order, by id: those listed together, such as one integration\'s or one group\'s.')
	readonly ids!: ReadonlyArray<string>
}

@operation(Parameters)
@label('Reorder calendars')
@description('Puts calendars in the order of the ids given, in the places they hold among the user\'s other calendars, which keep theirs.')
@http({ method: 'PUT', path: '/sources/order' })
@updates('sources')
export class ReorderSources extends Operation<Parameters, void> {
	async run({ em, user }: OperationContext) {
		const { ids } = this.parameters
		const sources = (await user.getIntegrations(em)).sort(byOrder).flatMap(integration => integration.sources)
		const owned = new Set(sources.map(source => source.id))
		if (ids.some(id => !owned.has(id))) {
			throw new NotFoundError('Unknown source')
		}
		reorder(sources, ids)
		await em.flush()
		this.logger.debug(`Reordered ${ids.length} source(s)`)
	}
}
