import { themeStyles } from '../../src/design/theme.css.js'
import { entryGround, entryInk } from '../../src/features/entries/client/entryColors.css.js'
import { Color } from '../../src/features/sources/Color.js'
import { releaseColors, releaseNotes } from '../../src/features/about/releaseNotes.css.js'

const presets = Object.entries(Color).filter((entry): entry is [string, Color] => entry[1] instanceof Color)
if (!presets.length) {
	throw new Error('No calendar colours found in Color.ts.')
}

/** The calendar colours, as `--mitra-color-red` and so on. */
const palette = {
	cssText: `:root {\n${presets.map(([name, { value }]) => `\t--mitra-color-${name.toLowerCase()}: ${value};`).join('\n')}\n}`,
}

/** The release colours on every page, since the list and the homepage show releases too. */
const channels = { cssText: `:root {${releaseColors.cssText}}` }

/** An entry as the app colours its chip, from `--mitra-entry-segment-color`, for the entries the homepage draws. */
const entry = { cssText: `.entry-colors {\n\tbackground-color: ${entryGround};\n\tcolor: ${entryInk};\n}` }

/** Served to the site as they are, so only add fragments that make sense on a web page. */
export const fragments = [themeStyles, palette, channels, entry]

/** How a release reads, which the app's About dialog wears too; only a release's page imports it. */
export const release = releaseNotes
