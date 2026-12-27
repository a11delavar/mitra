/** The parts a page is read in, by the links leading to them, and where the window stands among them. */
export class PageParts {
	/** How far down the window the eye rests: what lies there is being read. */
	private static readonly eye = 0.35

	private readonly main = document.querySelector('main')!
	private readonly elements: Array<Element>

	constructor(links: Iterable<HTMLAnchorElement>) {
		this.elements = [...links].map(link => document.getElementById(decodeURIComponent(link.hash.slice(1)))!)
	}

	/** The index of the part being read, or -1 above the first. The page's end reads its last, however short that is. */
	get reading() {
		const ended = scrollY + innerHeight >= document.documentElement.scrollHeight - 1
		return this.at(ended ? innerHeight : innerHeight * PageParts.eye)
	}

	/** Where a height of the window falls, counted in parts: 2.5 is halfway through the third. */
	positionOf(y: number) {
		const index = this.at(y)
		if (index < 0) {
			return 0
		}
		const start = this.topOf(index)
		const end = index + 1 < this.elements.length ? this.topOf(index + 1) : this.main.getBoundingClientRect().bottom
		return index + Math.min(1, (y - start) / (end - start))
	}

	/** Calls `read` now, and once a frame while the page scrolls or its layout changes. */
	follow(read: () => void) {
		let queued = false
		const queue = () => {
			if (!queued) {
				queued = true
				requestAnimationFrame(() => {
					queued = false
					read()
				})
			}
		}
		addEventListener('scroll', queue, { passive: true })
		addEventListener('resize', queue)
		new ResizeObserver(queue).observe(this.main)
		read()
	}

	private at(y: number) {
		return this.elements.findLastIndex(element => element.getBoundingClientRect().top <= y)
	}

	private topOf(index: number) {
		return this.elements[index]!.getBoundingClientRect().top
	}
}
