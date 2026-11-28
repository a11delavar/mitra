import { description, label } from '@a11d/metadata'
import { z } from 'zod'
import { validation } from '#infrastructure/validation'
import { updates } from '#infrastructure/realtime/Updates.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { SourceGroup } from '../SourceGroup.js'

class Parameters {
	@validation(z.string().trim().min(1, 'A name is required'))
	@description('The group\'s name.')
	readonly name!: string
}

@operation(Parameters)
@label('Create a calendar group')
@description('Creates a group for the user\'s calendars, after the groups already there. Calendars are put in it one by one.')
@http({ method: 'POST', path: '/source-groups', status: 201 })
@updates('sources')
export class CreateSourceGroup extends Operation<Parameters, SourceGroup> {
	async run({ em, user }: OperationContext) {
		const group = new SourceGroup({ userId: user.id, name: this.parameters.name })
		em.persist(group)
		await em.flush()

		this.logger.debug(`Created ${group} (${group.id})`)
		return group
	}
}
