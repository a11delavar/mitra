import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import '@3mo/localization'

// The renderer's module defines its elements, which Node lacks; rendering to text never makes one.
globalThis.HTMLElement ??= class {} as typeof HTMLElement
globalThis.customElements ??= { define() { }, get() { } } as unknown as CustomElementRegistry
// A page has an address, against which one without a scheme is a link.
globalThis.location = { href: 'https://mitra.example.com/' } as Location
const { MarkdownRenderer } = await import('./Markdown.js')

const render = (markdown: string) => new MarkdownRenderer().render(markdown).trim()

/** The tags of a rendered text as the browser reads them: everything from a `<` to its `>`. */
const tagsIn = (markdown: string) => render(markdown).match(/<[^>]*>?/g) ?? []

describe('MarkdownRenderer', () => {
	it('shows the words of raw HTML in inert elements that keep their name alone', () => {
		assert.equal(render('<div onmouseover="alert(1)">test</div>'), '<p><mitra-markdown-div>test</mitra-markdown-div></p>')
		assert.equal(render('a <span style="position:fixed;inset:0" id="x" class="calendar">b</span> **c**'), '<p>a <mitra-markdown-span>b</mitra-markdown-span> <strong>c</strong></p>')
		assert.equal(render('<svg tabindex=0 autofocus onfocus=alert(1)><math>b</math></svg>'), '<p><mitra-markdown-svg><mitra-markdown-math>b</mitra-markdown-math></mitra-markdown-svg></p>')
		assert.equal(render('<a href="javascript:alert(1)">b</a>'), '<p><mitra-markdown-a>b</mitra-markdown-a></p>')
	})

	it('leaves no attribute and no element of its own to raw HTML, however it is written', () => {
		const inert = /^<\/?(mitra-markdown-[a-zA-Z0-9-]*|[a-zA-Z]|p|ul|li|blockquote|div class="(callout-title|row|cell)".*|div|mitra-markdown-callout data-type="note"|mitra-markdown-table role="table" style="--columns: 1"|mitra-icon .*|mitra-icon|h2|main)>$/
		for (const html of [
			'<div onmouseover="alert(1)">test</div>',
			'<DIV\nONMOUSEOVER=alert(1)>test</DIV>',
			'<div>\n<img/src="x"/onerror="alert(1)"//@x>\n</div>',
			'<div>\n<img:/onerror=alert(1)>\n</div>',
			'<iframe onload="alert(1)"\n\nrest',
			'<iframe src="javascript:alert(1)"\n\n> quote',
			'<div title="a>b" onclick="alert(1)">test</div>',
			'<div>\n<img src=x onerror=alert(1)\n\n# Title',
			'<script>alert(1)</script>',
			'<style>* { display: none }</style>',
			'<p onclick=alert(1)>a</p>',
			'<b onclick=alert(1)>a</b>',
			'<b/onclick=alert(1)>a</b>',
			'<!-- <img src=x onerror=alert(1)> -->',
			'<mitra-link href="javascript:alert(1)">a</mitra-link>',
			'<<img src=x onerror=alert(1)>',
			'- <img src=x onerror=alert(1)>',
			'> [!note] <img src=x onerror=alert(1)>\n> <div>\n> <img/src=x/onerror=alert(1)//@x>',
			'| a |\n|---|\n| <img src=x onerror=alert(1)> |',
			'<pre onclick=alert(1)>a <img src=x onerror=alert(1)',
		]) {
			for (const tag of tagsIn(html)) {
				assert.match(tag, inert, html)
			}
		}
	})

	it('takes the address from a link that would run code, however it is written', () => {
		for (const link of ['[a](javascript:alert(1))', '[a](javascript&#58;alert(1))', '[a](javascript&colon;alert(1))', '[a](java&Tab;script:alert(1))', '[a](data:text/html,x)']) {
			assert.equal(render(link), '<p>a</p>', link)
		}
		assert.equal(render('[a](https://example.com/?a=1&amp;b=2)'), '<p><mitra-link href="https://example.com/?a=1&amp;b=2">a</mitra-link></p>')
	})

	it('keeps what a link or an image is written with inside its attribute', () => {
		assert.equal(render('![a" onerror="b](x"onerror="c \'t" onload="d\')'), '<p><img src="x%22onerror=%22c" alt="a&quot; onerror=&quot;b" title="t&quot; onload=&quot;d"></p>')
	})
})
