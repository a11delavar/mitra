import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { MikroORM } from '@mikro-orm/sqlite'
import { User } from '#features/identity'
import { Source } from '#features/sources'
import { EntryType } from '#features/entries'
import { Recurrence } from '#features/recurrence'
import { ormConfig } from './ormConfig.js'
import { migrate } from './migrations/migrate.js'
import { migrations, nameOf } from './migrations/index.js'
import { Migration20260802230147_MergeSourceTypes } from './migrations/Migration20260802230147_MergeSourceTypes.js'

// Every boot runs the shipped migrations: fresh databases build their schema with them, instances predating migrations
// get baselined instead of crashing on `create table`, and a second boot is a no-op.

/** An in-memory ORM on the real config, its schema not created yet. */
function inMemoryOrm() {
	return MikroORM.init(ormConfig(':memory:'))
}

describe('migrate', () => {
	it('builds a fresh database by running every shipped migration', async () => {
		const orm = await inMemoryOrm()
		try {
			await migrate(orm)

			const executed = await orm.migrator.getStorage().executed()
			assert.deepEqual(executed, migrations.map(nameOf))
			assert.deepEqual(await orm.migrator.getPending(), [])

			// The schema is actually usable, not just logged as such.
			const em = orm.em.fork()
			em.persist(new User({ username: 'fresh' }))
			await em.flush()
			assert.ok(await em.findOne(User, { username: 'fresh' }))
		} finally {
			await orm.close()
		}
	})

	// Constraints aside: the initial migration's CHECK on the integration discriminator stays, as dropping it rebuilds a
	// table whose drop cascades to every source.
	it('builds every table the entities declare, column by column', async () => {
		const [migrated, synced] = [await inMemoryOrm(), await inMemoryOrm()]
		try {
			await migrate(migrated)
			await synced.schema.update()
			const columnsOf = async (orm: MikroORM) => {
				const tables = await orm.em.getConnection().execute<Array<{ name: string }>>('select name from sqlite_master where type = \'table\' and name not like \'sqlite_%\' and name != \'mikro_orm_migrations\' order by name')
				return Promise.all(tables.map(async ({ name }) => [name, await orm.em.getConnection().execute(`select name, type, "notnull" from pragma_table_info('${name}') order by name`)]))
			}
			assert.deepEqual(await columnsOf(migrated), await columnsOf(synced))
		} finally {
			await migrated.close()
			await synced.close()
		}
	})

	it('baselines a pre-migrations database instead of re-running its DDL', async () => {
		const orm = await inMemoryOrm()
		try {
			// A legacy instance: schema built by `orm.schema.update()`, no migrations log, live data.
			await orm.schema.update()
			const em = orm.em.fork()
			em.persist(new User({ username: 'legacy' }))
			await em.flush()

			await migrate(orm) // would throw 'table already exists' if the initial migration ran

			assert.deepEqual(await orm.migrator.getStorage().executed(), migrations.map(nameOf))
			assert.ok(await orm.em.fork().findOne(User, { username: 'legacy' }), 'baselining must preserve existing data')
		} finally {
			await orm.close()
		}
	})

	it('resumes a database built without the log where its tables stand, so the migrations after run on its data', async () => {
		// A dev database from before every boot ran the chain: the schema of its day, synced, and no log.
		const file = join(mkdtempSync(join(tmpdir(), 'mitra-')), 'database.sqlite')
		const old = await MikroORM.init(ormConfig(file))
		await old.migrator.up({ to: 'Migration20261013165004_NotificationSubscriptionLocale' })
		const sql = (query: string) => old.em.getConnection().execute(query)
		await sql('insert into `user` (`id`, `username`) values (\'u\', \'developer\')')
		await sql('insert into `integration` (`id`, `user_id`, `uri`, `type`, `credentials`) values (\'i\', \'u\', \'mitra://local\', \'mitra\', \'{}\')')
		await sql('insert into `source` (`id`, `integration_id`, `uri`, `entry_types`, `name`, `enabled`, `hidden`) values (\'s\', \'i\', \'mitra://local/home\', \'["event"]\', \'Home\', 1, 0)')
		await sql('insert into `entry` (`id`, `source_id`, `type`, `recurrence_freq`, `recurrence_byday`) values (\'gym\', \'s\', \'event\', \'WEEKLY\', \'["MO","WE","FR"]\')')
		await sql('drop table `mikro_orm_migrations`')
		await old.close()

		const orm = await MikroORM.init(ormConfig(file))
		try {
			await migrate(orm)

			assert.deepEqual(await orm.em.getConnection().execute('select `recurrence` from `entry`'), [{ recurrence: 'FREQ=WEEKLY;BYDAY=MO,WE,FR' }])
			assert.deepEqual(await orm.migrator.getStorage().executed(), migrations.map(nameOf))
		} finally {
			await orm.close()
		}
	})

	it('moves a device\'s locale out of the column named for languages', async () => {
		const orm = await inMemoryOrm()
		try {
			const connection = orm.em.getConnection()
			await orm.migrator.up({ to: 'Migration20261003010248_EntryRank' })
			await connection.execute('insert into `user` (`id`, `username`) values (\'u\', \'legacy\')')
			await connection.execute('insert into `notification_subscription` (`id`, `endpoint`, `keys`, `user_id`, `language`) values (\'s\', \'e\', \'{}\', \'u\', \'en-GB\')')

			await orm.migrator.up()

			// The table has since become `notification_destination`, its rows kept.
			const columns = await connection.execute<Array<{ name: string }>>('select name from pragma_table_info(\'notification_destination\')')
			assert.ok(!columns.some(column => column.name === 'language'))
			assert.deepEqual(await connection.execute('select `locale` from `notification_destination`'), [{ locale: 'en-GB' }])
		} finally {
			await orm.close()
		}
	})

	it('widens STATUS to an event\'s words, keeping the entries\' relations, files and overrides through the rebuild', async () => {
		const orm = await inMemoryOrm()
		try {
			const connection = orm.em.getConnection()
			await orm.migrator.up({ to: 'Migration20261025141203_IntegrationName' })
			await connection.execute('insert into `user` (`id`, `username`) values (\'u\', \'legacy\')')
			await connection.execute('insert into `integration` (`id`, `user_id`, `uri`, `type`, `credentials`) values (\'i\', \'u\', \'mitra://local\', \'mitra\', \'{}\')')
			await connection.execute('insert into `source` (`id`, `integration_id`, `uri`, `entry_types`, `name`, `enabled`, `hidden`) values (\'s\', \'i\', \'mitra://local/home\', \'["event","task"]\', \'Home\', 1, 0)')
			await connection.execute('insert into `entry` (`id`, `source_id`, `type`, `heading`, `recurrence`) values (\'gym\', \'s\', \'event\', \'Gym\', \'FREQ=WEEKLY\')')
			await connection.execute('insert into `entry` (`id`, `source_id`, `type`, `heading`, `recurring_entry_id`, `recurrence_id`) values (\'skipped\', \'s\', \'event\', \'Gym\', \'gym\', 1)')
			await connection.execute('insert into `entry` (`id`, `source_id`, `type`, `heading`, `status`) values (\'report\', \'s\', \'task\', \'Report\', \'done\')')
			await connection.execute('insert into `entry_relation` (`id`, `entry_id`, `target_uid`, `type`) values (\'r\', \'report\', \'gym\', \'PARENT\')')
			await connection.execute('insert into `entry_file` (`id`, `entry_id`, `type`, `created_at`, `sha256`) values (\'f\', \'report\', \'attachment\', 0, \'abc\')')

			await orm.migrator.up()

			assert.deepEqual(await connection.execute('select `id`, `status`, `recurring_entry_id` from `entry` order by `id`'), [
				{ id: 'gym', status: null, recurring_entry_id: null }, { id: 'report', status: 'done', recurring_entry_id: null }, { id: 'skipped', status: null, recurring_entry_id: 'gym' },
			])
			assert.deepEqual(await connection.execute('select `id`, `entry_id` from `entry_relation`'), [{ id: 'r', entry_id: 'report' }])
			assert.deepEqual(await connection.execute('select `id`, `entry_id` from `entry_file`'), [{ id: 'f', entry_id: 'report' }])
			await connection.execute('update `entry` set `status` = \'cancelled\' where `id` = \'skipped\'')
			await connection.execute('update `entry` set `status` = \'tentative\' where `id` = \'gym\'')
			await assert.rejects(connection.execute('update `entry` set `status` = \'maybe\' where `id` = \'gym\''))
			// The children still follow their entry.
			await connection.execute('delete from `entry` where `id` = \'report\'')
			assert.deepEqual(await connection.execute('select count(*) as `count` from `entry_relation`'), [{ count: 0 }])
		} finally {
			await orm.close()
		}
	})

	it('renames what earlier builds logged under esbuild\'s names, so nothing runs twice', async () => {
		const orm = await inMemoryOrm()
		try {
			await migrate(orm)
			const connection = orm.em.getConnection()
			await connection.execute('update `mikro_orm_migrations` set name = \'_\' || name where name like \'%Device%\' or name like \'%DueAndEstimate\'')

			await migrate(orm)

			assert.deepEqual(await orm.migrator.getStorage().executed(), migrations.map(nameOf))
		} finally {
			await orm.close()
		}
	})

	it('is a no-op on an already migrated database', async () => {
		const orm = await inMemoryOrm()
		try {
			await migrate(orm)
			const executed = await orm.migrator.getStorage().getExecutedMigrations()

			await migrate(orm)

			assert.deepEqual(await orm.migrator.getStorage().getExecutedMigrations(), executed)
		} finally {
			await orm.close()
		}
	})

	it('replays the source-type merge when baselining the previous release\'s schema', async () => {
		const orm = await inMemoryOrm()
		try {
			// A real pre-migrations instance: the last pre-migrations release's schema (exactly what the
			// initial migration creates) with live data and no migrations log. The initial migration's SQL
			// is executed directly rather than via the migrator, which would create (and cache) the log table.
			const sql = (query: string) => orm.em.getConnection().execute(query)
			const initial = new (migrations[0]!)(orm.em.getDriver() as never, orm.config)
			await initial.up()
			for (const query of initial.getQueries()) {
				await sql(query as string)
			}

			await sql('insert into user (id, username) values (\'u1\', \'someone\')')
			await sql('insert into integration (id, user_id, uri, type, credentials) values (\'i1\', \'u1\', \'caldav://example\', \'caldav\', \'{}\')')
			// An event/task sibling pair for one collection (the old CalDAV discovery shape). The enabled
			// event row must survive and inherit the pair, plus a single-type source that must stay untouched.
			await sql('insert into source (id, integration_id, uri, type, name, enabled, hidden, sync_state) values (\'s-event\', \'i1\', \'https://example/cal\', \'event\', \'Calendar\', 1, 0, \'{"token":"e"}\')')
			await sql('insert into source (id, integration_id, uri, type, name, enabled, hidden, sync_state) values (\'s-task\', \'i1\', \'https://example/cal\', \'task\', \'Calendar\', 0, 1, \'{"token":"t"}\')')
			await sql('insert into source (id, integration_id, uri, type, name, enabled, hidden, sync_state) values (\'s-solo\', \'i1\', \'https://example/todos\', \'task\', \'Todos\', 1, 0, \'{"token":"solo"}\')')
			await sql('insert into entry (id, source_id, uri, type) values (\'e1\', \'s-event\', \'https://example/cal/1.ics\', \'event\')')
			await sql('insert into entry (id, source_id, uri, type) values (\'e2\', \'s-task\', \'https://example/cal/2.ics\', \'task\')')
			await sql('insert into entry (id, source_id, uri, type) values (\'e3\', \'s-solo\', \'https://example/todos/3.ics\', \'task\')')

			await migrate(orm)

			const sources = await orm.em.fork().find(Source, {}, { orderBy: { id: 'asc' } })
			assert.deepEqual(sources.map(source => source.id), ['s-event', 's-solo'], 'the task sibling merges into the surviving event row')

			const merged = sources[0]!
			assert.deepEqual([...merged.entryTypes], [EntryType.Event, EntryType.Task])
			assert.equal(merged.enabled, true, 'either sibling on show means the collection is')
			assert.equal(merged.hidden, false)
			assert.equal(merged.syncState ?? null, null, 'merged sibling tokens are void, the next sync re-lists')

			const solo = sources[1]!
			assert.deepEqual([...solo.entryTypes], [EntryType.Task])
			assert.deepEqual(solo.syncState, { token: 'solo' }, 'an unmerged source keeps its token')

			const entries = await sql('select id, source_id from entry order by id') as Array<{ id: string, source_id: string }>
			assert.deepEqual(entries, [
				{ id: 'e1', source_id: 's-event' },
				{ id: 'e2', source_id: 's-event' },
				{ id: 'e3', source_id: 's-solo' },
			], 'the sibling\'s entries re-point; nothing is lost')

			assert.deepEqual(await orm.migrator.getStorage().executed(), migrations.map(nameOf))
			assert.deepEqual(await orm.migrator.getPending(), [])
		} finally {
			await orm.close()
		}
	})

	it('splits merged collections back apart on migration down', async () => {
		const orm = await inMemoryOrm()
		try {
			// Up to the merge alone, as a rollback reverts every later migration first.
			await orm.migrator.up({ to: nameOf(Migration20260802230147_MergeSourceTypes) })
			const sql = (query: string) => orm.em.getConnection().execute(query)
			await sql('insert into user (id, username) values (\'u1\', \'someone\')')
			await sql('insert into integration (id, user_id, uri, type, credentials) values (\'i1\', \'u1\', \'caldav://example\', \'caldav\', \'{}\')')
			await sql('insert into source (id, integration_id, uri, entry_types, name, enabled, hidden) values (\'s1\', \'i1\', \'https://example/cal\', \'["event","task"]\', \'Calendar\', 1, 0)')
			await sql('insert into entry (id, source_id, uri, type) values (\'e1\', \'s1\', \'https://example/cal/1.ics\', \'event\')')
			await sql('insert into entry (id, source_id, uri, type) values (\'e2\', \'s1\', \'https://example/cal/2.ics\', \'task\')')

			// Named, not a bare `down()`: that reverts whatever is LAST, so this stopped testing the split
			// the day a migration was appended after the merge.
			await orm.migrator.down({ migrations: [nameOf(Migration20260802230147_MergeSourceTypes)] })

			const sources = await sql('select id, uri, type from source order by type') as Array<{ id: string, uri: string, type: string }>
			assert.equal(sources.length, 2, 'a both-types collection becomes an event/task sibling pair again')
			assert.deepEqual(sources.map(source => source.type), ['event', 'task'])
			assert.equal(sources[0]!.id, 's1', 'the merged row stays the event source')
			assert.equal(sources[1]!.uri, 'https://example/cal')

			const entries = await sql('select id, source_id from entry order by id') as Array<{ id: string, source_id: string }>
			assert.equal(entries[0]!.source_id, 's1')
			assert.equal(entries[1]!.source_id, sources[1]!.id, 'task entries move to the re-created task sibling')
		} finally {
			await orm.close()
		}
	})

	it('keeps each rule as its RRULE, a synced one whole and with its exclusions from its .ics', async () => {
		const orm = await inMemoryOrm()
		try {
			const connection = orm.em.getConnection()
			await orm.migrator.up({ to: 'Migration20261013165004_NotificationSubscriptionLocale' })
			const raw = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//t//EN', 'BEGIN:VEVENT', 'UID:u', 'DTSTAMP:20260101T000000Z',
				'DTSTART:20260630T090000Z', 'DTEND:20260630T093000Z', 'RRULE:FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1', 'EXDATE:20260731T090000Z',
				'END:VEVENT', 'END:VCALENDAR'].join('\r\n')
			await connection.execute('insert into `user` (`id`, `username`) values (\'u\', \'legacy\')')
			await connection.execute('insert into `integration` (`id`, `user_id`, `uri`, `type`, `credentials`) values (\'i\', \'u\', \'caldav://example\', \'caldav\', \'{}\')')
			await connection.execute('insert into `source` (`id`, `integration_id`, `uri`, `entry_types`, `name`, `enabled`, `hidden`) values (\'s\', \'i\', \'https://example/cal\', \'["event"]\', \'Calendar\', 1, 0)')
			await connection.execute('insert into `entry` (`id`, `source_id`, `type`, `recurrence_freq`, `recurrence_interval`, `recurrence_byday`, `recurrence_until`) values (\'local\', \'s\', \'event\', \'WEEKLY\', 2, \'["MO","FR"]\', ?)', [Date.parse('2026-07-18T00:00:00Z')])
			await connection.execute('insert into `entry` (`id`, `source_id`, `type`, `recurrence_freq`, `recurrence_byday`, `data`) values (\'synced\', \'s\', \'event\', \'MONTHLY\', \'["MO","TU","WE","TH","FR"]\', ?)', [JSON.stringify({ raw })])
			// A TZID whose VTIMEZONE the resource leaves out, which ical.js reads as floating.
			const zoned = raw.replace('DTSTART:20260630T090000Z', 'DTSTART;TZID=Europe/Berlin:20260630T090000').replace('EXDATE:20260731T090000Z', 'EXDATE;TZID=Europe/Berlin:20261130T090000')
			await connection.execute('insert into `entry` (`id`, `source_id`, `type`, `recurrence_freq`, `recurrence_byday`, `time_zone`, `data`) values (\'zoned\', \'s\', \'event\', \'MONTHLY\', \'["MO","TU","WE","TH","FR"]\', \'Europe/Berlin\', ?)', [JSON.stringify({ raw: zoned })])
			await connection.execute('insert into `entry` (`id`, `source_id`, `type`) values (\'once\', \'s\', \'event\')')

			const parts = 'select `id`, `recurrence_freq`, `recurrence_interval`, `recurrence_byday`, `recurrence_bymonthday`, `recurrence_count`, `recurrence_until` from `entry` order by `id`'
			const before = await connection.execute(parts)

			await orm.migrator.up()

			const rows = await connection.execute('select `id`, `recurrence`, `exdates` from `entry` order by `id`') as Array<{ id: string, recurrence: string | null, exdates: string | null }>
			assert.deepEqual(rows.map(row => [row.id, row.recurrence && Recurrence.fromRRule(row.recurrence)?.toRRule(), row.exdates]), [
				['local', 'FREQ=WEEKLY;INTERVAL=2;BYDAY=MO,FR;UNTIL=20260718T235959Z', null],
				['once', null, null],
				['synced', 'FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1', JSON.stringify([Date.parse('2026-07-31T09:00:00Z')])],
				['zoned', 'FREQ=MONTHLY;BYDAY=MO,TU,WE,TH,FR;BYSETPOS=-1', JSON.stringify([Date.parse('2026-11-30T08:00:00Z')])],
			])
			const columns = await connection.execute('select name from pragma_table_info(\'entry\')') as Array<{ name: string }>
			assert.ok(!columns.some(column => column.name.startsWith('recurrence_') && column.name !== 'recurrence_id'))

			// A rollback puts each rule back in the columns it came from, and a second upgrade reads it as the first did.
			await orm.migrator.down({ migrations: ['Migration20261014210517_RecurrenceAsRule'] })
			assert.deepEqual(await connection.execute(parts), before)
			await orm.migrator.up()
			assert.deepEqual(await connection.execute('select `id`, `recurrence`, `exdates` from `entry` order by `id`'), rows)
		} finally {
			await orm.close()
		}
	})
	it('makes room for routines, and asks for the entries already there to be placed once the server starts', async () => {
		const orm = await inMemoryOrm()
		try {
			const connection = orm.em.getConnection()
			await orm.migrator.up()
			const columnsOf = async (table: string) => (await connection.execute(`select name from pragma_table_info('${table}')`) as Array<{ name: string }>).map(column => column.name)
			assert.deepEqual(await columnsOf('routine'), ['id', 'source_id', 'name', 'dissolved', 'untracked'])
			assert.ok((await columnsOf('entry')).includes('routine_id') && (await columnsOf('entry')).includes('routine_declined'))
			assert.deepEqual(await connection.execute('select `key` from `state` where `key` like \'backfill:%\''), [{ key: 'backfill:recognize-stored-entries' }])

			await orm.migrator.down({ migrations: ['Migration20261112090000_Routines'] })
			assert.ok(!(await columnsOf('entry')).some(column => column === 'routine_id' || column === 'routine_declined'))
			assert.deepEqual(await columnsOf('routine'), [])
		} finally {
			await orm.close()
		}
	})

	it('places each calendar among all its user\'s, integration by integration as they were shown', async () => {
		const orm = await inMemoryOrm()
		try {
			const connection = orm.em.getConnection()
			await orm.migrator.up({ to: 'Migration20261115000828_SourceRoutinesDisabled' })
			await connection.execute('insert into `user` (`id`, `username`) values (\'u\', \'one\'), (\'v\', \'other\')')
			const integration = (id: string, user: string, order: number | null) =>
				connection.execute('insert into `integration` (`id`, `user_id`, `uri`, `type`, `credentials`, `order`) values (?, ?, ?, \'mitra\', \'{}\', ?)', [id, user, `mitra://${id}`, order])
			const source = (id: string, integration: string, order: number | null) =>
				connection.execute('insert into `source` (`id`, `integration_id`, `uri`, `entry_types`, `name`, `enabled`, `hidden`, `routines_disabled`, `order`) values (?, ?, ?, \'["event"]\', ?, 1, 0, 0, ?)', [id, integration, id, id, order])
			await integration('late', 'u', 1)
			await integration('early', 'u', 0)
			await integration('unplaced', 'u', null)
			await integration('theirs', 'v', 0)
			await source('late-b', 'late', 1)
			await source('late-a', 'late', 0)
			await source('late-new', 'late', null)
			await source('early-a', 'early', 0)
			await source('unplaced-a', 'unplaced', null)
			await source('theirs-b', 'theirs', 1)
			await source('theirs-a', 'theirs', 0)

			await orm.migrator.up()

			const placed = await connection.execute<Array<{ id: string }>>('select s.`id` from `source` s join `integration` i on i.`id` = s.`integration_id` order by i.`user_id`, s.`order`')
			assert.deepEqual(placed.map(({ id }) => id), ['early-a', 'late-a', 'late-b', 'late-new', 'unplaced-a', 'theirs-a', 'theirs-b'])
			assert.deepEqual(await connection.execute('select `order` from `source` where `id` in (\'early-a\', \'theirs-a\')'), [{ order: 0 }, { order: 0 }])
		} finally {
			await orm.close()
		}
	})

	it('makes the first account that signs in the administrator, else the local one, never a sandbox', async () => {
		const roles = async (...users: Array<[username: string, issuer?: string]>) => {
			const orm = await inMemoryOrm()
			try {
				const connection = orm.em.getConnection()
				await orm.migrator.up({ to: 'Migration20261114184035_RoutineUntracked' })
				for (const [username, issuer] of users) {
					await connection.execute('insert into `user` (`id`, `username`, `oidc_issuer`) values (?, ?, ?)', [username, username, issuer ?? null])
				}
				await orm.migrator.up()
				return Object.fromEntries((await connection.execute<Array<{ username: string, role: string }>>('select `username`, `role` from `user`')).map(({ username, role }) => [username, role]))
			} finally {
				await orm.close()
			}
		}
		assert.deepEqual(await roles(['demo-1'], ['[default_local_user]'], ['person-1', 'https://idp.example.com'], ['person-2', 'https://idp.example.com']),
			{ 'demo-1': 'member', '[default_local_user]': 'member', 'person-1': 'administrator', 'person-2': 'member' })
		assert.deepEqual(await roles(['demo-1'], ['[default_local_user]']), { 'demo-1': 'member', '[default_local_user]': 'administrator' })
	})
})
