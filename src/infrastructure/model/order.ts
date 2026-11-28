interface Ordered {
	readonly id: string
	order?: number | null
}

/** Display comparator: the placed rows by their place, then those never placed, as they came. */
export function byOrder(a: Pick<Ordered, 'order'>, b: Pick<Ordered, 'order'>): number {
	return (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER)
}

/**
 * Puts the rows `ids` names in that order, in the places they hold among the others, and numbers every row by its place.
 * A row left out keeps its place, so some rows of a longer list (a group's calendars) are ordered without moving the rest.
 */
export function reorder(rows: ReadonlyArray<Ordered>, ids: ReadonlyArray<string>): void {
	const byId = new Map(rows.map(row => [row.id, row]))
	const placed = ids.flatMap(id => byId.get(id) ?? []).values()
	const listed = new Set(ids)
	rows.toSorted(byOrder)
		.map(row => listed.has(row.id) ? placed.next().value! : row)
		.forEach((row, index) => row.order = index)
}
