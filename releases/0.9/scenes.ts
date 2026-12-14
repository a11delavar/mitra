import { aroundEditorWith, aroundOpenDialog, appText, bringIntoView, chipOf, click, details, keys, openChip, press, scrollToMorning, show, waitFor } from '../../scripts/capture.ts'
import { still } from '../../scripts/scenes.ts'

// The captures only 0.9's notes show, shot on the build in development.

/** The week in Japanese, set in its own typeface, a repeating event open in its editor beside its chip. */
still('japanese-week', { language: 'ja' }, async ({ browser, open, text }) => {
	await open()
	await show(browser, 'week')
	await scrollToMorning(browser)
	await browser.evaluate('await document.fonts.ready')
	const heading = text('Weekly Team Sync')
	await openChip(browser, heading)
	return aroundEditorWith(browser, chipOf(heading), 28)
})

/** A task's description as Live Preview shows it: formatted throughout, the line being edited in its Markdown. */
still('markdown-description', async ({ browser, open, origin, text }) => {
	const heading = text('Prepare Q3 Presentation')
	const [entry] = await (await fetch(`${origin}api/entries/search?query=${encodeURIComponent(heading)}`)).json() as Array<{ id: string }>
	const description = [
		'## Outline',
		'Start from the [quarterly deck template](https://example.com/templates/quarterly-deck), **ten slides** at most.',
		'- [x] Results and growth',
		'- [ ] Hiring plan',
		'- [ ] Roadmap for Q4',
		'',
		'> [!tip] Rehearse on Wednesday',
		'',
		'| Section | Minutes |',
		'| --- | --- |',
		'| Results | 10 |',
		'| Plans | 15 |',
	].join('\n')
	await fetch(`${origin}api/entries/${entry!.id}`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ description }) })
	await open()
	await show(browser, 'week')
	await scrollToMorning(browser)
	await openChip(browser, heading)
	await click(browser, `[...document.querySelectorAll('mitra-markdown-editor .cm-line')].find(line => line.textContent.includes('Outline'))`)
	return aroundEditorWith(browser, chipOf(heading), 28)
})

/**
 * The sidebar grouped the user's own way: their own calendars loose on top, Career, and Family, which gathers the
 * calendars a family shares from a second account with the household's, to hide in one click. The list's foot is shown
 * as a hover shows it.
 */
still('calendar-groups', async ({ browser, open, origin }) => {
	const api = async <T>(route: string, method = 'GET', body?: unknown) => {
		const response = await fetch(`${origin}api/${route}`, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
		return (response.status === 204 ? undefined : await response.json()) as T
	}
	type Integration = { id: string, type: string, sources: Array<{ id: string, name: string }> }
	// Both themes are shot on one server, so the second finds the first's account and groups and keeps them.
	const mitra = (await api<Array<Integration>>('integrations')).find(integration => integration.type === 'mitra')
		?? await api<Integration>('integrations', 'POST', { type: 'mitra', sources: [] })
	for (const [name, color] of [['Partner', '#e887b6'], ['School', '#e9967a']]) {
		if (!mitra.sources.some(source => source.name === name)) {
			await api(`integrations/${mitra.id}/sources`, 'POST', { name, color })
		}
	}
	const sources = (await api<Array<Integration>>('integrations')).flatMap(integration => integration.sources)
	const id = (name: string) => sources.find(source => source.name === name)!.id
	const groups = await api<Array<{ id: string, name: string }>>('source-groups')
	for (const [name, members] of [['Career', ['Work', 'University']], ['Family', ['Partner', 'School', 'Upkeep']]] as const) {
		const group = groups.find(group => group.name === name) ?? await api<{ id: string }>('source-groups', 'POST', { name })
		for (const member of members) {
			await api(`sources/${id(member)}/group`, 'PUT', { groupId: group.id })
		}
	}
	await open()
	await scrollToMorning(browser)
	// Custom grouping chosen as a reader would: the button at the list's end, then its menu's second choice.
	if (!await browser.evaluate<boolean>('return !!document.querySelector("mitra-sidebar .new-group")')) {
		await click(browser, `document.querySelector('mitra-sidebar .list-options mitra-icon-button')`)
		await click(browser, `document.querySelectorAll('mitra-sidebar .list-options mitra-menu-item')[1]`)
	}
	await waitFor(() => browser.evaluate<boolean>('return !!document.querySelector("mitra-sidebar .new-group")'), 'the custom groups')
	// The grouping menu open on its button, which keeps the list's foot out as a hover would; the crop reaches down to the menu.
	await click(browser, `document.querySelector('mitra-sidebar .list-options mitra-icon-button')`)
	await waitFor(() => browser.evaluate<boolean>('return !!document.querySelector("mitra-sidebar .list-options mitra-menu:popover-open")'), 'the grouping menu')
	const bottom = await browser.evaluate<number>('return document.querySelector("mitra-sidebar .list-options mitra-menu").getBoundingClientRect().bottom')
	return { x: 0, y: 0, width: details.sidebar.width, height: Math.round(Math.max(details.sidebar.height, bottom + 16)) }
})

/** Ticking off a task that still waits for an open one: the warning, naming what it waits for, with its two ways on. */
still('blocked-warning', async ({ browser, open, text }) => {
	await open()
	await show(browser, 'week')
	await scrollToMorning(browser)
	const heading = text('DA: Solve Practice Exam')
	await bringIntoView(browser, `[...document.querySelectorAll('mitra-entry-segment')].filter(segment => segment.textContent.includes(${JSON.stringify(heading)}))`)
	await click(browser, `${chipOf(heading)}.querySelector('mitra-entry-status button')`)
	await waitFor(() => browser.evaluate<boolean>('return !!document.querySelector("mitra-dialog-complete-blocked")'), 'the blocked warning')
	return aroundOpenDialog(browser, 28)
})

/** The Add integration dialog, the pointer resting on TickTick. */
still('ticktick', async ({ browser, open, language }) => {
	const ui = (english: string) => appText(english, language)
	await open()
	await click(browser, `[...document.querySelectorAll("mitra-sidebar .action")].find(button => button.textContent.trim() === ${JSON.stringify(ui('Add Integration'))})`)
	const ticktick = `[...document.querySelectorAll("mitra-dialog-integration button.type")].find(button => button.querySelector(".name")?.textContent.trim() === ${JSON.stringify(ui('TickTick'))})`
	await waitFor(() => browser.evaluate<boolean>(`return !!${ticktick}`), 'TickTick among the integrations')
	const point = await browser.evaluate<{ x: number, y: number }>(`const { x, y, width, height } = ${ticktick}.getBoundingClientRect(); return { x: x + width / 2, y: y + height / 2 }`)
	await browser.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point, button: 'none' })
	await browser.evaluate('await new Promise(resolve => setTimeout(resolve, 400))')
	return aroundOpenDialog(browser, 28)
})

/**
 * Settings open on Notifications: a phone's ntfy topic and a family's Apprise beside the browser, then two webhooks, one
 * hearing everything and one only completed tasks. Every address is made up; none is ever sent to.
 */
still('notifications', async ({ browser, open, origin, language }) => {
	const ui = (english: string) => appText(english, language)
	const api = async <T>(route: string, method = 'GET', body?: unknown) => {
		const response = await fetch(`${origin}api/${route}`, { method, headers: { 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) })
		if (!response.ok) {
			throw new Error(`${method} ${route} answered ${response.status}: ${await response.text()}`)
		}
		return (response.status === 204 ? undefined : await response.json()) as T
	}
	const reader = { timeZone: 'Europe/Berlin', locale: 'en-150' }
	const secret = `whsec_${Buffer.from(Array.from({ length: 24 }, (_, index) => index * 7 + 3)).toString('base64')}`
	// Both themes are shot on one server, so the second finds the first's and keeps them.
	if (!(await api<Array<unknown>>('notifications/destinations')).length) {
		await api('notifications/destinations', 'POST', { '@type': 'Ntfy', endpoint: 'https://ntfy.example.net/reminders', name: 'Phone', ...reader })
		await api('notifications/destinations', 'POST', { '@type': 'Apprise', endpoint: 'https://apprise.example.net/notify/family', name: 'Family chat', ...reader })
	}
	if (!(await api<Array<unknown>>('webhooks')).length) {
		await api('webhooks', 'POST', { '@type': 'Webhook', endpoint: 'http://homeassistant.local:8123/api/webhook/mitra', name: 'Home Assistant', secret, events: ['reminder.due', 'entry.created', 'entry.updated', 'entry.deleted', 'task.completed'], ...reader })
		await api('webhooks', 'POST', { '@type': 'Webhook', endpoint: 'https://timelog.example.org/hooks/done', name: 'Time log', secret, events: ['task.completed'], ...reader })
	}
	await open()
	await press(browser, ...keys.comma())
	await click(browser, `[...document.querySelectorAll("mitra-dialog-settings nav button.page")].find(button => button.textContent.trim() === ${JSON.stringify(ui('Notifications'))})`)
	await waitFor(() => browser.evaluate<boolean>('return document.querySelectorAll("mitra-webhook-list li").length >= 2 && document.querySelectorAll("mitra-notification-destination-list li").length >= 2'), 'the services and webhooks')
	return aroundOpenDialog(browser, 28)
})

/** Settings open on General, the language's Advanced view open: each format a row of its own, then what they give. */
still('locale-builder', async ({ browser, open, language }) => {
	const ui = (english: string) => appText(english, language)
	await open()
	await press(browser, ...keys.comma())
	await click(browser, `[...document.querySelectorAll("mitra-dialog-settings nav button.page")].find(button => button.textContent.trim() === ${JSON.stringify(ui('General'))})`)
	await waitFor(() => browser.evaluate<boolean>('return !!document.querySelector("mitra-locale-preview .more")'), 'the language preview')
	// The device remembers the view, so the second theme finds it open.
	if (!await browser.evaluate<boolean>('return !!document.querySelector("mitra-locale-preview .choices[data-open]")')) {
		await click(browser, 'document.querySelector("mitra-locale-preview .more")')
	}
	await waitFor(() => browser.evaluate<boolean>('return !!document.querySelector("mitra-locale-preview .choices[data-open]")'), 'the Advanced view')
	await bringIntoView(browser, '[...document.querySelectorAll("mitra-dialog-settings mitra-locale-preview")]')
	return aroundOpenDialog(browser, 28)
})
