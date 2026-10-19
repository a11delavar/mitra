import { type RequestHandler } from 'express'
import { orm } from '#infrastructure/database/orm.js'
import { User } from '../User.js'
import { AccessToken } from '../AccessToken.js'

/**
 * Signs an agent or an automation in by the access token it sends (`Authorization: Bearer`), as the user who made it, in
 * every mode and anywhere in the API; a token that is not one, or no longer, is refused rather than passed on to a sign-in
 * it cannot do.
 */
export const accessTokenMiddleware: RequestHandler = async (req, res, next) => {
	const token = req.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1]
	if (!token) {
		return next()
	}
	const em = orm.em.fork()
	const accessToken = await em.findOne(AccessToken, { hash: await AccessToken.hashOf(token) })
	const user = accessToken && await em.findOne(User, { id: accessToken.userId })
	if (!accessToken || !user) {
		return res.status(401).set('WWW-Authenticate', 'Bearer error="invalid_token"').json({ error: 'This access token is not valid. It may have been revoked.' })
	}
	// The agents' endpoint offers a read token only its reading tools; anywhere else in the API, reading is what GET does.
	if (!accessToken.writes && !req.originalUrl.startsWith('/api/mcp') && !['GET', 'HEAD'].includes(req.method)) {
		return res.status(403).json({ error: 'This access token may only read' })
	}
	if (accessToken.use()) {
		await em.flush()
	}
	req.user = user
	req.accessToken = accessToken
	return next()
}
