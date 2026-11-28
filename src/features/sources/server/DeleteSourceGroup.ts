import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { updates } from '#infrastructure/realtime/Updates.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'

class Parameters {
	@validation(z.string())
	@description('The group\'s id.')
	readonly id!: string
}

@operation(Parameters)
@label('Delete a calendar group')
@description('Deletes a group of calendars. Its calendars and their entries stay, in no group.')
@http({ method: 'DELETE', path: '/source-groups/:id' })
@updates('sources')
export class DeleteSourceGroup extends Operation<Parameters, void> {
	async run({ em, user }: OperationContext) {
		const group = await user.getSourceGroup(em, this.parameters.id)

		em.remove(group)
		await em.flush()

		this.logger.debug(`Deleted ${group} (${group.id})`)
	}
}
