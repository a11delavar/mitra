import { NotFoundError } from '@mikro-orm/sqlite'
import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { updates } from '#infrastructure/realtime/Updates.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'

class Parameters {
	@validation(z.array(z.string()).min(1).refine(ids => new Set(ids).size === ids.length, 'A list of unique source ids is required'))
	@description('The calendars\' ids.')
	readonly ids!: ReadonlyArray<string>

	@validation(z.boolean())
	@description('Whether the calendars are hidden from the views.')
	readonly hidden!: boolean
}

@operation(Parameters)
@label('Show or hide calendars')
@description('Shows or hides the entries of several calendars together, as a group of them does. Hiding is a view preference: the calendars stay places entries can go.')
@http({ method: 'PUT', path: '/sources/visibility' })
@updates('sources')
export class SetSourcesVisibility extends Operation<Parameters, void> {
	async run({ em, user }: OperationContext) {
		const { ids, hidden } = this.parameters
		const sources = await user.filterSources(em, { id: { $in: ids } })
		if (sources.length !== ids.length) {
			throw new NotFoundError('Unknown source')
		}
		for (const source of sources) {
			source.hidden = hidden
		}
		await em.flush()
		this.logger.debug(`${sources.length} source(s) ${hidden ? 'hidden' : 'shown'}`)
	}
}
