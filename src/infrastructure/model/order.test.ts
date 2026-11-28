import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { byOrder, reorder } from './order.js'

const rowsOf = (...orders: Array<number | undefined>) => orders.map((order, index) => ({ id: 'abcdef'[index]!, order }))
const shown = (rows: Array<{ id: string, order?: number | null }>) => rows.toSorted(byOrder).map(row => row.id).join('')

describe('reorder', () => {
	it('numbers every row by its place when all are named', () => {
		const rows = rowsOf(undefined, undefined, undefined)
		reorder(rows, ['c', 'a', 'b'])
		assert.equal(shown(rows), 'cab')
		assert.deepEqual(rows.map(row => row.order), [1, 2, 0])
	})

	it('orders the rows named in the places they hold, leaving the others where they are', () => {
		const rows = rowsOf(0, 1, 2, 3, 4)
		reorder(rows, ['e', 'c', 'a'])
		assert.equal(shown(rows), 'ebcda')
	})

	it('keeps rows never placed after the placed ones, in the order they came', () => {
		const rows = rowsOf(undefined, 0, undefined, 1)
		reorder(rows, ['d', 'b'])
		assert.equal(shown(rows), 'dbac')
	})

	it('leaves out an id it has no row for', () => {
		const rows = rowsOf(0, 1)
		reorder(rows, ['b', 'z', 'a'])
		assert.equal(shown(rows), 'ba')
	})
})
