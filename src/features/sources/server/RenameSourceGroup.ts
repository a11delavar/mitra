import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { updates } from '#infrastructure/realtime/Updates.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import type { SourceGroup } from '../SourceGroup.js'

class Parameters {
	@validation(z.string())
	@description('The group\'s id.')
	readonly id!: string

	@validation(z.string().trim().min(1, 'A name is required'))
	@description('The group\'s name.')
	readonly name!: string
}

@operation(Parameters)
@label('Rename a calendar group')
@description('Gives a group of calendars another name.')
@http({ method: 'PUT', path: '/source-groups/:id/name' })
@updates('sources')
export class RenameSourceGroup extends Operation<Parameters, SourceGroup> {
	async run({ em, user }: OperationContext) {
		const group = await user.getSourceGroup(em, this.parameters.id)

		group.name = this.parameters.name
		await em.flush()

		this.logger.debug(`Group ${group.id} renamed to "${group.name}"`)
		return group
	}
}
