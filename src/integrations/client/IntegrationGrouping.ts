import { html } from '@a11d/lit'
import { CalendarGroup } from '#features/sources/client/CalendarGroup.js'
import { CalendarGrouping, calendarGrouping } from '#features/sources/client/CalendarGrouping.js'
import { Calendars } from '#features/sources/client/Calendars.js'
import type { Integration } from '../Integration.js'
import { DialogIntegration } from './DialogIntegration.js'

/** An integration's calendars, under the name it goes by, with what an integration can do in its menu. */
class IntegrationGroup extends CalendarGroup {
	constructor(private readonly integration: Integration) { super() }

	get id() { return this.integration.id }
	get heading() { return this.integration.title }
	get sources() { return this.integration.enabledSources }
	override get menuLabel() { return t('Integration options') }

	override rename(name: string) {
		void Calendars.renameIntegration(this.integration, name)
	}

	override get menu() {
		const { integration } = this
		return html`
			${!integration.capabilities.sources.create ? html.nothing : html`
				<mitra-menu-item icon="plus" @click=${() => Calendars.createSource(integration)}>${t('New calendar')}</mitra-menu-item>
			`}
			<mitra-menu-item icon="pencil" @click=${() => new DialogIntegration({ id: integration.id }).confirm()}>${t('Edit')}</mitra-menu-item>
			<mitra-menu-item icon="trash-2" variant="danger" @click=${() => Calendars.disconnect(integration)}>${t('Delete')}</mitra-menu-item>
		`
	}
}

/** One group per integration, in the person's order of them. */
@calendarGrouping()
export class IntegrationGrouping extends CalendarGrouping {
	readonly key = 'integration'
	readonly label = t('Integration')
	readonly icon = 'plug'

	get groups() {
		return Calendars.integrations.map(integration => this.groupOf(integration, () => new IntegrationGroup(integration)))
	}

	reorder(ids: Array<string>) {
		void Calendars.reorderIntegrations(ids)
	}
}
