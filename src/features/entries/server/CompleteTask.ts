import { description, label } from '@a11d/metadata'
import { converter } from '@a11d/converter'
import { z } from 'zod'
import { EntryOccurrence, EntryOccurrenceChangeScope } from '#features/recurrence'
import { tool } from '#features/agents/server/tool.js'
import { validation, ValidationError } from '#infrastructure/validation'
import { updates } from '#infrastructure/realtime/Updates.js'
import { http, operation, Operation, type OperationContext } from '#infrastructure/operations/Operation.js'
import { type Entry } from '../Entry.js'
import { EntryPatch } from '../EntryPatch.js'

class Parameters {
	@validation(z.string())
	@description('The task\'s id.')
	readonly id!: string

	@validation(z.date().optional())
	@description('The occurrence\'s id, which a repeating task needs: its original start, as the overview names it.')
	@converter(EntryOccurrence.idConverter)
	readonly occurrence?: Date
}

@operation(Parameters)
@label('Complete a task')
@description('Marks a task done, even one still blocked: Mitra lets plans go out of order. The answer carries its relations, each predecessor with its status, so tell the person when one it waits for is still open. A repeating task is done one occurrence at a time: that occurrence leaves the repeating entry as an entry of its own, done, with a new id, which this answers; change it from then on with update_entry. The rest are still to come.')
@http({ method: 'POST', path: '/entries/:id/complete' })
@tool({ name: 'complete_task', annotations: { idempotentHint: true } })
@updates('entries')
export class CompleteTask extends Operation<Parameters, Entry> {
	async run(context: OperationContext) {
		const completed = await this.complete(context)
		// Read back as any read answers it: what it waits for, and whether that is still open, comes along.
		const graph = await context.user.getRelationGraph(context.em, [completed.uid])
		graph.attach([completed])
		return completed
	}

	private async complete({ em, user }: OperationContext) {
		const { id, occurrence } = this.parameters
		const existing = await user.getEntry(em, id)
		if (!existing.type.isTask) {
			throw new ValidationError('Only a task can be completed')
		}

		const completed = existing.clone()
		completed.done = true
		const change = existing.edit(EntryPatch.of(completed, ['status', 'percentComplete']))
		// An occurrence detaches like a 'this' edit.
		const scope = existing.recurrence?.freq ? EntryOccurrenceChangeScope.This : undefined
		const errors = [
			...scope && !occurrence ? [new ValidationError('This task repeats: name the occurrence to complete', ['occurrence'])] : [],
			...change.validate({ scope }),
		]
		if (errors.length) {
			throw new AggregateError(errors)
		}

		if (scope && occurrence) {
			const detached = await existing.occurrences.existing(occurrence).edit(change.patch, EntryOccurrenceChangeScope.This).save(em, change.from.integration)
			await em.flush()
			this.logger.debug(`Completed occurrence ${occurrence.toISOString()} of series ${existing.id} "${existing.heading}"`)
			return detached
		}

		// A second tap must not write to the provider again.
		if (change.edited.status === existing.status && change.edited.percentComplete === existing.percentComplete) {
			return existing
		}

		await change.save(em)
		await em.flush()
		this.logger.debug(`Completed task ${existing.id} "${existing.heading}"`)
		return existing
	}
}
