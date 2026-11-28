import { Component, component, css, event, eventListener, property, type PropertyValues } from '@a11d/lit'

/**
 * A name edited in place, as an input is: a double-click or `editing` makes it editable, Enter or leaving it commits it
 * (`change`), Escape keeps it.
 * It writes its text itself and renders nothing into itself: typing over a part lit renders deletes lit's markers, and
 * every later update of that part went nowhere, which is why a rename used to fail on the third try.
 */
@component('mitra-sidebar-name')
export class SidebarName extends Component {
	/** The name typed into it, once committed. It shows `value` again either way, so a listener taking the name sets that. */
	@event() readonly change!: EventDispatcher<string>
	@event() readonly editingChange!: EventDispatcher<boolean>

	@property() value = ''
	/** Whether it is typed into, which binds both ways. */
	@property({ type: Boolean }) editing = false

	static override get styles() {
		return css`
			mitra-sidebar-name {
				min-width: 0;
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;

				/* Scrolls rather than clips while typed into, outlined like a field. */
				&[contenteditable] {
					cursor: text;
					user-select: text;
					-webkit-user-select: text;
					text-overflow: clip;
					outline: 1px solid var(--color-accent);
					outline-offset: 2px;
					border-radius: 2px;
				}
			}
		`
	}

	protected override createRenderRoot() {
		return document.createDocumentFragment()
	}

	protected override updated(changed: PropertyValues<this>) {
		super.updated(changed)
		this.title = `${this.value}\n${t('Double-click to rename')}`
		const toggled = changed.has('editing')
		// Never while typed into: the text there is the user's until they are done.
		if (toggled || !this.editing) {
			this.textContent = this.value
		}
		if (toggled && this.editing) {
			this.setAttribute('contenteditable', 'plaintext-only')
			this.focus()
			getSelection()?.selectAllChildren(this)
		} else if (toggled) {
			this.removeAttribute('contenteditable')
			this.blur()
		}
	}

	@eventListener('dblclick')
	protected handleDoubleClick() {
		if (!this.editing) {
			this.setEditing(true)
		}
	}

	@eventListener('keydown')
	protected handleKeyDown(e: KeyboardEvent) {
		if (!this.editing) {
			return
		}
		if (e.key === 'Enter') {
			e.preventDefault()
			this.finish(true)
		} else if (e.key === 'Escape') {
			e.preventDefault()
			this.finish(false)
		}
	}

	@eventListener('blur')
	protected handleBlur() {
		if (this.editing) {
			this.finish(true)
		}
	}

	private setEditing(editing: boolean) {
		this.editing = editing
		this.editingChange.dispatch(editing)
	}

	private finish(commits: boolean) {
		const name = (this.textContent ?? '').trim()
		this.setEditing(false)
		if (commits && name !== this.value) {
			this.change.dispatch(name)
		}
	}
}

declare global {
	interface HTMLElementTagNameMap {
		'mitra-sidebar-name': SidebarName
	}
}
