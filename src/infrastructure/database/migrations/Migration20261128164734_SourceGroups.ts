import { Migration } from '@mikro-orm/migrations'

/**
 * Groups of the user's own for their calendars. A calendar's place was told among its integration's until now; it becomes
 * one among all the user's calendars, as every grouping shows them by it: integration by integration, in the order shown.
 */
export class Migration20261128164734_SourceGroups extends Migration {
	override up() {
		this.addSql('create table `source_group` (`id` text not null primary key, `user_id` text not null, `name` text not null, `order` integer null, constraint `source_group_user_id_foreign` foreign key (`user_id`) references `user` (`id`) on delete cascade);')
		this.addSql('create index `source_group_user_id_index` on `source_group` (`user_id`);')

		this.addSql('alter table `source` add column `group_id` text null constraint `source_group_id_foreign` references `source_group` (`id`) on delete set null;')
		this.addSql('create index `source_group_id_index` on `source` (`group_id`);')

		this.addSql(`
			update \`source\` set \`order\` = placed.place from (
				select s.id, row_number() over (
					partition by i.user_id
					order by i.\`order\` is null, i.\`order\`, i.uri, i.rowid, s.\`order\` is null, s.\`order\`, s.rowid
				) - 1 as place
				from \`source\` s join \`integration\` i on i.id = s.integration_id
			) as placed where placed.id = \`source\`.id;
		`)
	}

	override down() {
		this.addSql('drop index `source_group_id_index`;')
		this.addSql('alter table `source` drop column `group_id`;')
		this.addSql('drop table if exists `source_group`;')
	}
}
