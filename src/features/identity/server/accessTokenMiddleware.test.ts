import { describe, it, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { OperationServer } from '#infrastructure/operations/OperationServer.testing.js'
import { CreateAccessToken } from './CreateAccessToken.js'
import { AccessTokenScope } from '../AccessToken.js'

describe('accessTokenMiddleware', () => {
	let server: OperationServer
	before(async () => server = await OperationServer.start())
	after(() => server.close())

	const call = (token: string, method: string, path: string) =>
		fetch(`${server.url}${path}`, { method, headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: method === 'GET' ? undefined : '{}' })

	it('signs an automation in across the API, a read token only to read', async () => {
		const { token: read } = await CreateAccessToken.call({ name: 'Automation', scope: AccessTokenScope.Read })
		assert.equal((await call(read, 'GET', '/notifications/destinations')).status, 200)
		assert.equal((await call(read, 'POST', '/notifications/test')).status, 403)
		const { token: write } = await CreateAccessToken.call({ name: 'Automation', scope: AccessTokenScope.Write })
		assert.equal((await call(write, 'POST', '/notifications/test')).status, 202)
	})

	it('refuses a token that is not one', async () => {
		assert.equal((await call('mitra_nope', 'GET', '/notifications/destinations')).status, 401)
	})
})
