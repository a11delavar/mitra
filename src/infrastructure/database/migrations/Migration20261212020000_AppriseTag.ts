import { Migration } from '@mikro-orm/migrations'

export class Migration20261212020000_AppriseTag extends Migration {
	override up() {
		this.addSql('alter table `notification_destination` add column `tag` text null;')
	}

	override down() {
		this.addSql('alter table `notification_destination` drop column `tag`;')
	}
}
