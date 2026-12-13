import { createMetadataDecorator } from '@a11d/metadata'

/** The name a kind of domain event goes out of Mitra under, to whoever hears of it there (a webhook). */
const named = createMetadataDecorator('domainEvent')

/** The named kinds: the metadata answers a class's name, not which classes have one. */
const kinds = new Set<Constructor<DomainEvent>>()

/** Names a kind of domain event for outside Mitra: `entry.created`. */
export function domainEvent(name: string) {
	return (constructor: Constructor<DomainEvent>) => {
		named(name)(constructor)
		kinds.add(constructor)
	}
}

/** A kind of domain event, as its class: what names it, whatever its constructor takes. */
export type DomainEventKind = (abstract new (...args: never) => DomainEvent) & Pick<typeof DomainEvent, 'names'>

/** Something that happened in the domain, dispatched where the domain does it and heard once the change is written. */
export abstract class DomainEvent {
	/** The names of this kind and the kinds of it (`@domainEvent`): on `EntryEvent`, those of the entries'. */
	static get names() {
		return [...kinds].filter(kind => kind.prototype === this.prototype || kind.prototype instanceof this).map(kind => named.get(kind) as string)
	}

	readonly at = new Date()

	/** Its kind's name outside Mitra. */
	get name() {
		return named.resolve(this) as string
	}
}
