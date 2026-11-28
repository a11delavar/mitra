import { User } from '#features/identity'
import { model, Entity, identity, equality, entity, primaryKey, property, manyToOne } from '#infrastructure/model'

/** A group of the person's own making for their calendars, whichever integrations those come from. A calendar names the one it is in (`Source.groupId`). */
@model('SourceGroup')
@entity({ tableName: 'source_group' })
export class SourceGroup extends Entity {
	@identity()
	@primaryKey() id: string = crypto.randomUUID()

	@manyToOne(() => User, { mapToPk: true, deleteRule: 'cascade' }) userId!: string

	@equality()
	@property({ type: 'string' }) name!: string

	/** Its place among the person's groups (sorted asc nulls last). */
	@equality()
	@property({ type: 'number', nullable: true }) order?: number

	constructor(init?: Partial<SourceGroup>) {
		super()
		Object.assign(this, init)
	}

	override toString() {
		return `group "${this.name}"`
	}
}
