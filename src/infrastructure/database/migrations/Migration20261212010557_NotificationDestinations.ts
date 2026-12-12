import { Migration } from '@mikro-orm/migrations'

/** Where notifications arrive is a notification destination, a browser one kind of them: the table takes that name, its rows kept. */
export class Migration20261212010557_NotificationDestinations extends Migration {
	override up() {
		this.addSql('alter table `notification_subscription` rename to `notification_destination`;')
		// SQLite renames no index: each is made again under the table's new name.
		this.addSql('drop index `notification_subscription_endpoint_unique`;')
		this.addSql('create unique index `notification_destination_endpoint_unique` on `notification_destination` (`endpoint`) where `type` = \'web-push\';')
		this.addSql('drop index `notification_subscription_type_index`;')
		this.addSql('create index `notification_destination_type_index` on `notification_destination` (`type`);')
		this.addSql('drop index `notification_subscription_user_id_index`;')
		this.addSql('create index `notification_destination_user_id_index` on `notification_destination` (`user_id`);')
	}

	override down() {
		this.addSql('alter table `notification_destination` rename to `notification_subscription`;')
		this.addSql('drop index `notification_destination_endpoint_unique`;')
		this.addSql('create unique index `notification_subscription_endpoint_unique` on `notification_subscription` (`endpoint`) where `type` = \'web-push\';')
		this.addSql('drop index `notification_destination_type_index`;')
		this.addSql('create index `notification_subscription_type_index` on `notification_subscription` (`type`);')
		this.addSql('drop index `notification_destination_user_id_index`;')
		this.addSql('create index `notification_subscription_user_id_index` on `notification_subscription` (`user_id`);')
	}
}
