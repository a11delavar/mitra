import { Migration } from '@mikro-orm/migrations'

export class Migration20261213001912_Webhooks extends Migration {
	override up() {
		this.addSql('create table `webhook` (`id` text not null primary key, `user_id` text not null, `endpoint` text not null, `secret` text not null, `name` text null, `events` json not null, `time_zone` text null, `locale` text null, `created_at` datetime not null, `last_delivered_at` datetime null, `last_error` text null, constraint `webhook_user_id_foreign` foreign key (`user_id`) references `user` (`id`) on delete cascade);')
		this.addSql('create index `webhook_user_id_index` on `webhook` (`user_id`);')
	}

	override down() {
		this.addSql('drop table if exists `webhook`;')
	}
}
