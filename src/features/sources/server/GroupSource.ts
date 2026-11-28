import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { reorder } from '#infrastructure/model'
import { validation, ValidationError } from '#infrastructure/validation'
import { updates } from '#infrastructure/realtime/Updates.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import type { Source } from '../Source.js'

class Parameters {
	@validation(z.string())
	@description('The calendar\'s id.')
	readonly id!: string

	@validation(z.string().nullable())
	@description('The id of the group the calendar goes in, or null to take it out of its group.')
	readonly groupId!: string | null

	@validation(z.array(z.string()).refine(ids => new Set(ids).size === ids.length, 'A list of unique source ids is required').optional())
	@description('The calendars of the group it goes in, itself among them, in their new order, by id. Without, it keeps its place among all calendars.')
	readonly ids?: ReadonlyArray<string>
}

@operation(Parameters)
@label('Group a calendar')
@description('Puts a calendar in one of the user\'s groups, out of the one it was in, or in none, optionally at a place among the calendars there.')
@http({ method: 'PUT', path: '/sources/:id/group' })
@updates('sources')
export class GroupSource extends Operation<Parameters, Source> {
	async run({ em, user }: OperationContext) {
		const source = await user.getSource(em, this.parameters.id)
		const group = this.parameters.groupId === null ? undefined : await user.getSourceGroup(em, this.parameters.groupId)

		source.groupId = group?.id
		const { ids } = this.parameters
		if (ids) {
			const sources = await user.getSources(em)
			const inGroup = new Set(sources.filter(each => each.groupId === group?.id).map(each => each.id))
			if (ids.some(id => !inGroup.has(id))) {
				throw new ValidationError('The order may name only the calendars of the group the calendar goes in', ['ids'])
			}
			reorder(sources, ids)
		}
		await em.flush()

		this.logger.debug(`Source ${source.id} is ${group ? `in ${group}` : 'in no group'}`)
		return source
	}
}
