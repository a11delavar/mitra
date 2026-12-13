import { User } from '#features/identity'
import { EntryEvent } from '#features/entries'
import { Source } from '#features/sources'
import { ReminderDue } from '#features/reminders/Reminders.js'
import { ReminderNotification } from '#features/reminders/ReminderNotification.js'
import { notifier } from '#features/notifications/server/Notifier.js'
import { orm } from '#infrastructure/database/orm.js'
import { domainEvents } from '#infrastructure/database/DomainEvents.js'
import { instanceOrigin } from '#infrastructure/http/instanceUrl.js'
import { type DomainEventKind } from '#infrastructure/model'
import { Webhook } from '../Webhook.js'

/**
 * Tells the user's webhooks what happens, each only what it picked: a reminder coming due, and what the user does to
 * entries. Sent by the notifier's means, retried and noted on the webhook as a service's notifications are.
 */
export class WebhookSender {
	/** The user's webhooks hearing of events of `kind`. */
	private static async of(userId: string, kind: DomainEventKind) {
		const em = orm.em.fork()
		const user = await em.findOneOrFail(User, { id: userId })
		return (await user.getWebhooks(em)).filter(webhook => webhook.hears(kind))
	}

	async remind({ userId, notification }: ReminderDue) {
		for (const webhook of await WebhookSender.of(userId, ReminderDue)) {
			void this.sendReminder(webhook, notification)
		}
	}

	async announce(event: EntryEvent) {
		// By the calendar's id: an entry the change made (an occurrence it detached) has not loaded its calendar.
		const { integration } = await orm.em.fork().findOneOrFail(Source, { id: event.entry.sourceId })
		const origin = instanceOrigin()
		for (const webhook of await WebhookSender.of(integration.userId, event.constructor as DomainEventKind)) {
			const now = Date.now()
			void notifier.send(webhook, await webhook.announcing(event, now, origin), now + Webhook.patience)
		}
	}

	/** A rehearsal of an event's reminder, whatever it hears of, answering what the first attempt ran into, if anything. */
	test(webhook: Webhook) {
		return this.sendReminder(webhook, ReminderNotification.rehearsal('event', Date.now()))
	}

	/** Linked under the instance's own address, and retried until the reminder's grace runs out. */
	private async sendReminder(webhook: Webhook, notification: ReminderNotification) {
		const origin = instanceOrigin()
		const linked = notification.linked(origin ? { origin } : undefined)
		const now = Date.now()
		return notifier.send(webhook, await webhook.reminding(linked, now), now + linked.ttlSeconds(now) * 1000)
	}
}

export const webhookSender = new WebhookSender()

domainEvents.subscribe(ReminderDue, event => webhookSender.remind(event))
domainEvents.subscribe(EntryEvent, event => webhookSender.announce(event))
