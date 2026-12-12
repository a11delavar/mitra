import { Type } from '@mikro-orm/core'
import { z } from 'zod'
import { ValidationError } from '#infrastructure/validation'

/** An address, its text on the wire and a `URL` in the domain, refused when it names none. */
export const url = {
	schema: z.string(),

	read(text: string) {
		const parsed = URL.parse(text)
		if (!parsed) {
			throw new ValidationError(`"${text}" is not an address. Write it whole, like https://example.com/path.`)
		}
		return parsed
	},

	construct<T extends URL | null | undefined>(value: string | T) {
		return typeof value === 'string' ? url.read(value) : value
	},

	deconstruct: (value: URL | null | undefined) => value?.href,
}

/** Keeps an address as its `href`, so a lookup by one spelled another way still finds it. */
export class UrlMapper extends Type<URL | undefined, string | null> {
	override convertToDatabaseValue(value: URL | string | null | undefined) {
		return value === null || value === undefined ? null : value instanceof URL ? value.href : URL.parse(value)?.href ?? value
	}

	override convertToJSValue(value: URL | string | null | undefined) {
		return value === null || value === undefined ? undefined : value instanceof URL ? value : URL.parse(value) ?? undefined
	}

	override getColumnType() {
		return 'text'
	}
}
