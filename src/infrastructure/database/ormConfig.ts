import { UnderscoreNamingStrategy, defineConfig } from '@mikro-orm/sqlite'
import { Migrator } from '@mikro-orm/migrations'
import { User, Identity, AccessToken } from '#features/identity'
import { Source, SourceGroup } from '#features/sources'
import { EntryRelation } from '#features/relations'
import { Entry, EntryFile } from '#features/entries'
import { NotificationDestination } from '#features/notifications/NotificationDestination.js'
import { WebPush } from '#features/notifications/WebPush.js'
import { Ntfy } from '#features/notifications/Ntfy.js'
import { Apprise } from '#features/notifications/Apprise.js'
import { Webhook } from '#features/webhooks/Webhook.js'
import { Session } from '#features/identity/server/Session.js'
import { File } from '#features/files/File.js'
import { Routine } from '#features/routines/Routine.js'
import { RoutineSubscriber } from '#features/routines/server/RoutineSubscriber.js'
import { Integration } from '#integrations'
import { MitraCalendar, CalDAV, GoogleCalendar, AppleCalendar, IcsSubscription, Notion, Todoist, TickTick, Tempo } from '#integrations/registerIntegrations.js'
import { Demo } from '#integrations/demo/Demo.js'
import { children } from '#infrastructure/model'
import { State } from './State.js'
import { domainEvents } from './DomainEvents.js'
import { migrations, nameOf } from './migrations/index.js'

/** ORM configuration shared between runtime (orm.ts) and migration CLI. */
export function ormConfig(dbName: string) {
	return defineConfig({
		entities: [User, Identity, Integration, MitraCalendar, Demo, CalDAV, GoogleCalendar, AppleCalendar, IcsSubscription, Notion, Todoist, TickTick, Tempo, SourceGroup, Source, Entry, EntryRelation, NotificationDestination, WebPush, Ntfy, Apprise, Webhook, Session, AccessToken, File, EntryFile, Routine, State],
		subscribers: [children.subscriber, RoutineSubscriber, domainEvents],
		dbName,
		extensions: [Migrator],
		migrations: {
			migrationsList: migrations.map(migration => ({ name: nameOf(migration), class: migration })),
			snapshot: false,
		},
		namingStrategy: class extends UnderscoreNamingStrategy {
			override joinColumnName(propertyName: string) {
				return this.propertyToColumnName(propertyName)
			}

			override joinKeyColumnName(entityName: string) {
				return this.propertyToColumnName(entityName)
			}
		},
		allowGlobalContext: true,
		// The domain holds no null: an empty column loads as an absent field, which saves as NULL again.
		forceUndefined: true,
	})
}
