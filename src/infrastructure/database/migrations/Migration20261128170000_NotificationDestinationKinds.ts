import { Migration } from '@mikro-orm/migrations'

export class Migration20261128170000_NotificationDestinationKinds extends Migration {
	override up() {
		// Every subscription so far is a browser's.
		this.addSql('alter table `notification_subscription` add column `type` text not null default \'web-push\';')
		this.addSql('create index `notification_subscription_type_index` on `notification_subscription` (`type`);')
		this.addSql('drop index `notification_subscription_endpoint_unique`;')
		this.addSql('create unique index `notification_subscription_endpoint_unique` on `notification_subscription` (`endpoint`) where `type` = \'web-push\';')
	}

	override down() {
		this.addSql('delete from `notification_subscription` where `type` != \'web-push\';')
		this.addSql('drop index `notification_subscription_endpoint_unique`;')
		this.addSql('create unique index `notification_subscription_endpoint_unique` on `notification_subscription` (`endpoint`);')
		this.addSql('drop index `notification_subscription_type_index`;')
		this.addSql('alter table `notification_subscription` drop column `type`;')
	}
}
