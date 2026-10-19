import { Migration } from '@mikro-orm/migrations'

export class Migration20261128170100_DeliveryStatus extends Migration {
	override up() {
		this.addSql('alter table `notification_subscription` add column `last_delivered_at` datetime null;')
		this.addSql('alter table `notification_subscription` add column `last_error` text null;')
	}

	override down() {
		this.addSql('alter table `notification_subscription` drop column `last_delivered_at`;')
		this.addSql('alter table `notification_subscription` drop column `last_error`;')
	}
}
