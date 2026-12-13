import { type EntityManager, type EventSubscriber, type FlushEventArgs } from '@mikro-orm/core'
import { createLogger } from '#infrastructure/logging/Logger.js'
import { Entity, type DomainEvent } from '#infrastructure/model'

type Listener<Event extends DomainEvent> = (event: Event) => Promise<void>

/**
 * Hands the events entities dispatched to their subscribers, once the flush writing them is done: a write that fails
 * tells nobody. The domain dispatches them where it does what they tell of (`Entity.dispatch`), and a subscriber
 * subscribes here to the kinds it hears of, so the domain never knows who listens. Registered in the ORM config.
 */
export class DomainEvents implements EventSubscriber {
	private readonly logger = createLogger('DomainEvents')
	private listeners = new Array<{ readonly type: abstract new (...args: never) => DomainEvent, readonly listener: Listener<DomainEvent> }>()
	/** What each flush in progress took from its entities, to hand out once it is written. */
	private readonly pending = new WeakMap<EntityManager, ReadonlyArray<DomainEvent>>()

	/** Calls `listener` with every event of `type` once it is written, apart from the write, which it neither holds up nor undoes. */
	subscribe<Event extends DomainEvent>(type: abstract new (...args: never) => Event, listener: Listener<Event>) {
		this.listeners.push({ type, listener: listener as Listener<DomainEvent> })
	}

	/** Stops calling `listener` with the events of `type`. */
	unsubscribe<Event extends DomainEvent>(type: abstract new (...args: never) => Event, listener: Listener<Event>) {
		this.listeners = this.listeners.filter(subscription => subscription.type !== type || subscription.listener !== listener)
	}

	beforeFlush({ em, uow }: FlushEventArgs) {
		const entities = new Set([...uow.getIdentityMap(), ...uow.getPersistStack(), ...uow.getRemoveStack()])
		this.pending.set(em, [...entities].flatMap(entity => entity instanceof Entity ? entity.pullEvents() : []))
	}

	afterFlush({ em }: FlushEventArgs) {
		const events = this.pending.get(em) ?? []
		this.pending.delete(em)
		for (const event of events) {
			this.dispatch(event)
		}
	}

	/** Hands `event` to its subscribers now: one that nothing writes, as a reminder coming due. */
	dispatch(event: DomainEvent) {
		for (const { listener } of this.listeners.filter(({ type }) => event instanceof type)) {
			void listener(event).catch(error => this.logger.warn(`Could not hand on ${event.name}:`, error instanceof Error ? error.message : error))
		}
	}
}

export const domainEvents = new DomainEvents()
