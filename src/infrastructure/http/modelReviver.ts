import { ModelValueConstructor } from '@a11d/api-model-value-constructor'

/**
 * Rebuilds the domain models in a JSON body as it is parsed. A model refusing a value it was sent (a time zone Mitra knows
 * none by) answers 400 in its own words: the parser stamps a status on what the reviver throws, which a `ValidationError`'s
 * own status, a getter, would refuse, leaving the request unanswered.
 */
export function modelReviver() {
	const models = new ModelValueConstructor()
	return (_key: string, value: unknown) => {
		if (!models.shallConstruct(value)) {
			return value
		}
		try {
			return models.construct(value)
		} catch (error) {
			throw Object.assign(new Error(error instanceof Error ? error.message : String(error)), { status: 400 })
		}
	}
}
