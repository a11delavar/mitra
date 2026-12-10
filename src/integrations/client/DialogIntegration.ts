import { component, html, css, state, Binder, bind, unsafeHTML, ifDefined, live } from '@a11d/lit'
import { DialogComponent } from '@a11d/lit-application'
import { CreateSource, DiscoverSources, ConnectIntegration, UpdateIntegration, GetGoogleSetup } from '#operations'
import '#design/TextField.js'
import { pressable } from '#design'
import { docsPage } from '#features/about/client/website.js'
import { Calendars } from '#features/sources/client/Calendars.js'
import { integrationClasses, type Integration, type IntegrationClass } from '#integrations'
import { Notion } from '#integrations/registerIntegrations.js'
import mitraLogo from '#integrations/mitra/logo.svg'
import demoLogo from '#integrations/demo/logo.svg'
import caldavLogo from '#integrations/caldav/logo.svg'
import googleLogo from '#integrations/google/logo.svg'
import appleLogo from '#integrations/apple/logo.svg'
import icsLogo from '#integrations/ics/logo.svg'
import notionLogo from '#integrations/notion/logo.svg'
import tempoLogo from '#integrations/tempo/logo.svg'
import todoistLogo from '#integrations/todoist/logo.svg'
import ticktickLogo from '#integrations/ticktick/logo.svg'
import { connectGoogle } from '#infrastructure/http/Api.js'
import { session } from '#infrastructure/http/PageSession.js'

const logos: Record<string, string> = {
	mitra: mitraLogo,
	caldav: caldavLogo,
	google: googleLogo,
	apple: appleLogo,
	ics: icsLogo,
	notion: notionLogo,
	todoist: todoistLogo,
	ticktick: ticktickLogo,
	tempo: tempoLogo,
	demo: demoLogo,
}

@component('mitra-dialog-integration')
export class DialogIntegration extends DialogComponent<{ readonly id?: string, readonly preselectSources?: boolean, readonly prefill?: Integration }, Integration> {
	@state() private entity?: Integration
	@state() private discovering = false
	@state() private discoveryError?: string
	@state() private googleAvailability?: { configured: boolean } | { error: string }
	/** The first calendar's name, for integrations that don't discover sources. */
	@state() calendarName = ''

	private readonly binder = new Binder(this, 'entity')

	protected override createRenderRoot() { return this }

	private get isEdit() { return !!this.parameters.id }

	private get discoversSources() { return this.integrationClass?.discoversSources !== false }

	private get integrationClass(): IntegrationClass | undefined {
		return integrationClasses().find(integrationClass => integrationClass.type === this.entity?.type)
	}

	private get offeredClasses(): Array<IntegrationClass> {
		const connected = new Set(Calendars.integrations.map(integration => integration.type))
		return integrationClasses().filter(integrationClass =>
			(!integrationClass.developmentOnly || !!session.instance.development)
			&& !(integrationClass.onePerUser && connected.has(integrationClass.type)))
	}

	private selectType(integrationClass: IntegrationClass) {
		this.entity = new integrationClass({ sources: [] })
		this.calendarName = ''
		this.discovering = false
		this.discoveryError = undefined
	}

	private async discover() {
		const entity = this.entity!
		this.discovering = true
		this.discoveryError = undefined
		try {
			const sources = await DiscoverSources.call({ integration: entity })
			if (this.entity !== entity) {
				return
			}
			if (!this.isEdit) {
				const seenDataSources = new Set<string>()
				for (const source of sources) {
					const dataSourceId = source.uri?.startsWith(Notion.uriPrefix) ? Notion.idsOf(source).dataSourceId : undefined
					source.enabled = !dataSourceId || !seenDataSources.has(dataSourceId)
					if (dataSourceId) {
						seenDataSources.add(dataSourceId)
					}
				}
			}
			entity.sources = sources
		} catch (error) {
			if (this.entity === entity) {
				this.discoveryError = error instanceof Error ? error.message : String(error)
			}
		} finally {
			if (this.entity === entity) {
				this.discovering = false
			}
		}
	}

	protected override connected() {
		if (!this.isEdit) {
			// A prefilled entity (e.g. a webcal: launch) opens straight on the provider panel for review.
			if (this.parameters.prefill) {
				this.entity = this.parameters.prefill
			}
			GetGoogleSetup.call()
				.then(availability => this.googleAvailability = availability)
				.catch((error: Error) => this.googleAvailability = { error: error.message })
			return
		}
		const integration = Calendars.integrations.find(integration => integration.id === this.parameters.id)
		if (integration) {
			// A clone holds nothing the listed one holds, so editing here changes nothing listed.
			this.entity = integration.clone()
			if (this.parameters.preselectSources) {
				this.entity.sources.forEach(source => source.enabled = true)
			}
		}
	}

	static override get styles() {
		return css`
			mitra-dialog-integration {
				&:has(.types) {
					--mitra-dialog-width: min(36rem, 92vw);
				}

				.types {
					display: grid;
					grid-template-columns: repeat(auto-fill, minmax(10rem, 1fr));
					gap: 0.625rem;

					.type {
						${pressable};
						display: flex;
						flex-direction: column;
						border: 1px solid color-mix(in srgb, var(--color-text) 8%, transparent);
						border-radius: var(--border-radius);
						transition: border-color 0.15s ease;
						align-items: flex-start;
						justify-content: flex-start;
						gap: 0.125rem;
						padding: 0.875rem;
						text-align: start;
						background: transparent;
						user-select: none;

						&:not(:disabled):hover {
							border-color: color-mix(in srgb, var(--color-accent) 40%, transparent);
						}

						.logo {
							display: inline-flex;
							font-size: 1.75rem;
							margin-block-end: 0.625rem;

							svg {
								width: 1em;
								height: 1em;
							}
						}

						.name {
							font-size: 0.875rem;
							font-weight: 600;
						}

						.description {
							font-size: 0.75rem;
							font-weight: 400;
							color: var(--color-text-muted);
						}
					}
				}

				.content {
					display: flex;
					flex-direction: column;
					gap: 1rem;

					.connect {
						align-self: flex-start;
					}

					.hint {
						margin: 0;
						font-size: 0.8125rem;
						color: var(--color-text-muted);
					}

					.error {
						margin: 0;
						font-size: 0.8125rem;
						color: var(--color-error);
					}
				}

				> mitra-dialog > .guide {
					margin-inline-end: auto;
					font-size: 0.8125rem;
				}

				.sources {
					display: flex;
					flex-direction: column;
					gap: 0.75rem;

					.sources-title {
						font-size: 0.75rem;
						font-weight: 600;
						color: var(--color-text-muted);
					}

					.source {
						font-size: 0.875rem;
						color: var(--color-text);

						&::part(label) {
							gap: 0.625rem;
						}

						mitra-source-icon {
							font-size: 16px;
						}

						.name {
							display: flex;
							align-items: baseline;
							gap: 0.5rem;
							min-width: 0;

							.types {
								font-size: 0.75rem;
								color: var(--color-text-muted);
							}
						}
					}
				}
			}
		`
	}

	private get saveDisabled() {
		if (this.discovering) {
			return true
		}
		return (this.discoversSources || this.isEdit) && !this.entity?.sources.length
	}

	protected override get template() {
		return html`
			<mitra-dialog
				heading=${this.isEdit ? t('Edit integration') : (this.integrationClass ? t(this.integrationClass.label) : t('Add integration'))}
				primaryButtonText=${!this.entity ? html.nothing : t('Save')}
				?primaryButtonDisabled=${this.saveDisabled}
				?primaryOnEnter=${!!this.entity && !this.discoversSources && !this.isEdit}
			>
				${this.isEdit || !this.entity ? html.nothing : html`
					<mitra-icon-button slot="leading" icon="arrow-left" label=${t('Back')}
						@click=${() => this.entity = undefined}
					></mitra-icon-button>
				`}
				${!this.entity ? this.typesTemplate : this.detailsTemplate}
				${!this.entity || !this.guide ? html.nothing : html`
					<mitra-link slot="footer" class="guide" icon="arrow-up-right" href=${this.guide}>${t('Guide')}</mitra-link>
				`}
			</mitra-dialog>
		`
	}

	private get typesTemplate() {
		return html`
			<div class="types">
				${this.offeredClasses.map(integrationClass => html`
					<button class="type" @click=${() => this.selectType(integrationClass)}>
						<span class="logo">${unsafeHTML(logos[integrationClass.logo] ?? '')}</span>
						<span class="name">${t(integrationClass.label)}</span>
						<span class="description">${t(integrationClass.description)}</span>
					</button>
				`)}
			</div>
		`
	}

	private get detailsTemplate() {
		const entity = this.entity!
		return html`
			<form class="content" @submit=${(e: Event) => e.preventDefault()}>
				${this.descriptionTemplate}
				${this.panelTemplate}

				${!entity.sources.length ? html.nothing : html`
					<div class="sources">
						<span class="sources-title">${t('Sources')}</span>
						${entity.sources.map(source => html`
							<mitra-checkbox class="source" .checked=${live(source.enabled)} @change=${() => { source.toggleEnabled(); this.requestUpdate() }}>
								<mitra-source-icon .source=${source} icon=${ifDefined(entity.sourceIcon)}></mitra-source-icon>
								<span class="name">
									${source.name}
									<span class="types">${[
										// Availability fits every calendar, so only what the provider stores is listed.
										...source.supportedEntryTypes.filter(type => !type.isAvailability).map(type => type.formatPlural()),
										...source.readOnly ? [t('read-only')] : [],
									].join(' · ')}</span>
								</span>
							</mitra-checkbox>
						`)}
					</div>
				`}
			</form>
		`
	}

	/** What the integration is, above everything the dialog asks of it. */
	private get descriptionTemplate() {
		switch (this.entity!.type) {
			case 'mitra': return html`<p class="hint">${t('Mitra.Hint')}</p>`
			case 'demo': return html`<p class="hint">${t('Demo.Hint')}</p>`
			default: return html.nothing
		}
	}

	private get panelTemplate() {
		switch (this.entity!.type) {
			case 'mitra': return this.mitraTemplate
			case 'demo': return this.demoTemplate
			case 'google': return this.googleTemplate
			case 'apple': return this.appleTemplate
			case 'ics': return this.icsTemplate
			case 'notion': return this.notionTemplate
			case 'todoist': return this.todoistTemplate
			case 'ticktick': return this.ticktickTemplate
			case 'tempo': return this.tempoTemplate
			default: return this.caldavTemplate
		}
	}

	private get guide() {
		const docs = this.integrationClass?.docs
		return docs ? docsPage(docs) : undefined
	}

	private get mitraTemplate() {
		return this.isEdit ? html.nothing : html`
			<mitra-text-field label=${t('Calendar name')} placeholder=${t('Calendar')} ${bind(this, 'calendarName', { event: 'input' })}></mitra-text-field>
		`
	}

	private get demoTemplate() {
		return this.connectTemplate
	}

	private get appleTemplate() {
		const { bind } = this.binder
		return html`
			<mitra-text-field label=${t('Apple ID')} ${bind({ keyPath: 'credentials.username' })} ?readonly=${this.isEdit} placeholder="email@icloud.com"></mitra-text-field>
			<mitra-text-field label=${t('App-Specific Password')} type="password" ${bind({ keyPath: 'credentials.password' })} placeholder=${this.isEdit ? t('unchanged') : ''}></mitra-text-field>
			${this.connectTemplate}
		`
	}

	private get icsTemplate() {
		const { bind } = this.binder
		return html`
			${!this.isEdit ? html`<p class="hint">${t('Ics.UrlHint')}</p>` : html`
				<mitra-text-field label=${t('Calendar')} readonly .value=${this.entity!.credentials.username ?? ''}></mitra-text-field>
			`}
			<mitra-text-field label=${t('Calendar URL')} ${bind({ keyPath: 'uri' })} ?readonly=${this.isEdit} placeholder="https://example.com/calendar.ics"></mitra-text-field>
			<mitra-text-field label=${t('Username (optional)')} ${bind({ keyPath: 'credentials.authUsername' })}></mitra-text-field>
			<mitra-text-field label=${t('Password (optional)')} type="password" ${bind({ keyPath: 'credentials.password' })} placeholder=${this.isEdit ? t('unchanged') : ''}></mitra-text-field>
			${this.connectTemplate}
		`
	}

	private get caldavTemplate() {
		const { bind } = this.binder
		return html`
			<mitra-text-field label=${t('Server URL')} ${bind({ keyPath: 'uri' })} ?readonly=${this.isEdit} placeholder="https://caldav.example.com"></mitra-text-field>
			<mitra-text-field label=${t('Username')} ${bind({ keyPath: 'credentials.username' })} ?readonly=${this.isEdit}></mitra-text-field>
			<mitra-text-field label=${t('Password')} type="password" ${bind({ keyPath: 'credentials.password' })} placeholder=${this.isEdit ? t('unchanged') : ''}></mitra-text-field>
			${this.connectTemplate}
		`
	}

	private get googleTemplate() {
		if (this.isEdit) {
			return html`
				<mitra-text-field label=${t('Google account')} readonly .value=${this.entity!.credentials.username}></mitra-text-field>
				${this.sharedCalendarsHint}
				${this.connectTemplate}
			`
		}
		const availability = this.googleAvailability
		return !availability ? html`
			<mitra-button class="connect" disabled>${t('Continue with Google')}</mitra-button>
		` : 'error' in availability ? html`
			<p class="error">${availability.error}</p>
		` : !availability.configured ? html`
			<p class="hint">${t('Google.ConfigurationHint')}</p>
		` : html`
			<p class="hint">${t('Google.ConsentHint')}</p>
			${this.sharedCalendarsHint}
			<mitra-button class="connect" @click=${() => connectGoogle()}>${t('Continue with Google')}</mitra-button>
		`
	}

	private get sharedCalendarsHint() {
		return html`
			<p class="hint">
				${t('Google.SharedCalendarsHint')}
				<a href="https://calendar.google.com/calendar/syncselect" target="_blank" rel="noopener noreferrer">calendar.google.com/calendar/syncselect</a>
			</p>
		`
	}

	private get notionTemplate() {
		const { bind } = this.binder
		return html`
			${this.isEdit ? html`
				<mitra-text-field label=${t('Workspace')} readonly .value=${this.entity!.credentials.username ?? ''}></mitra-text-field>
			` : html`
				<p class="hint">${t('Notion.TokenHint')}</p>
			`}
			<mitra-text-field label=${t('Integration Token')} type="password" ${bind({ keyPath: 'credentials.token' })} placeholder=${this.isEdit ? t('unchanged') : 'ntn_…'}></mitra-text-field>
			${this.connectTemplate}
		`
	}

	private get todoistTemplate() {
		const { bind } = this.binder
		return html`
			${this.isEdit ? html`
				<mitra-text-field label=${t('Todoist account')} readonly .value=${this.entity!.credentials.username ?? ''}></mitra-text-field>
			` : html`
				<p class="hint">${t('Todoist.TokenHint')}</p>
			`}
			<mitra-text-field label=${t('Todoist API Token')} type="password" ${bind({ keyPath: 'credentials.token' })} placeholder=${this.isEdit ? t('unchanged') : ''}></mitra-text-field>
			${this.connectTemplate}
		`
	}

	private get ticktickTemplate() {
		const { bind } = this.binder
		return html`
			${this.isEdit ? html`
				<mitra-text-field label=${t('TickTick account')} readonly .value=${this.entity!.credentials.username ?? ''}></mitra-text-field>
			` : html`
				<p class="hint">${t('TickTick.TokenHint')}</p>
			`}
			<mitra-text-field label=${t('TickTick API Token')} type="password" ${bind({ keyPath: 'credentials.token' })} placeholder=${this.isEdit ? t('unchanged') : ''}></mitra-text-field>
			${this.connectTemplate}
		`
	}

	private get tempoTemplate() {
		const { bind } = this.binder
		return html`
			${this.isEdit ? html`
				<mitra-text-field label=${t('Atlassian Account')} readonly .value=${this.entity!.credentials.username ?? ''}></mitra-text-field>
			` : html`
				<p class="hint">${t('Tempo.TokenHint')}</p>
			`}
			<mitra-text-field label=${t('Site URL')} ${bind({ keyPath: 'credentials.site' })} ?readonly=${this.isEdit} placeholder="https://example.atlassian.net"></mitra-text-field>
			<mitra-text-field label=${t('Tempo API Token')} type="password" ${bind({ keyPath: 'credentials.token' })} placeholder=${this.isEdit ? t('unchanged') : ''}></mitra-text-field>
			<mitra-text-field label=${t('Atlassian Account E-mail')} ${bind({ keyPath: 'credentials.jiraEmail' })} placeholder="email@example.com"></mitra-text-field>
			<mitra-text-field label=${t('Atlassian API Token')} type="password" ${bind({ keyPath: 'credentials.jiraToken' })} placeholder=${this.isEdit ? t('unchanged') : ''}></mitra-text-field>
			${this.connectTemplate}
		`
	}

	private get connectDisabled(): boolean {
		return !this.isEdit && !this.entity!.canConnect
	}

	private get connectTemplate() {
		return this.discovering ? html`
			<mitra-button class="connect" disabled>${t('Connecting…')}</mitra-button>
		` : html`
			<mitra-button class="connect" @click=${() => this.discover()} ?disabled=${this.connectDisabled}>
				${this.entity!.sources.length ? t('Refresh') : t('Connect')}
			</mitra-button>
			${!this.discoveryError ? html.nothing : html`<p class="error">${this.discoveryError}</p>`}
		`
	}

	protected override async primaryAction() {
		// Nothing was discovered, so create the first calendar through the regular source endpoint.
		if (!this.discoversSources && !this.isEdit) {
			const integration = await ConnectIntegration.call({ integration: this.entity! })
			await CreateSource.call({ id: integration.id, name: this.calendarName.trim() || String(t('Calendar')) })
			await Calendars.fetch()
			return integration
		}
		const integration = this.isEdit ? await UpdateIntegration.call({ id: this.entity!.id, integration: this.entity! }) : await ConnectIntegration.call({ integration: this.entity! })
		await Calendars.fetch()
		return integration
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-dialog-integration': DialogIntegration
	}
}
