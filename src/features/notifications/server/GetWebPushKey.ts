import { description, label } from '@a11d/metadata'
import { http, operation, Operation } from '#infrastructure/operations/Operation.js'
import { Notifier } from './Notifier.js'

@operation()
@label('Read the Web Push key')
@description('Answers the public key a browser subscribes to this instance\'s Web Push notifications with.')
@http({ method: 'GET', path: '/notifications/destinations/web-push/key' })
export class GetWebPushKey extends Operation<object, { readonly key: string }> {
	async run() {
		return { key: await Notifier.publicKey() }
	}
}
