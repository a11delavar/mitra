---
title: Webhooks
description: Prévenez vos automatisations quand des rappels arrivent et que des entrées changent.
---

Un webhook est une adresse à vous que Mitra tient au courant de ce qui se passe : un outil d'automatisation, Home Assistant ou un script à vous. Chaque événement arrive sous la forme d'un `POST` avec du JSON, signé pour que vous sachiez qu'il vient de votre Mitra. Pour recevoir vos rappels sur un téléphone ou dans une application de notifications, utilisez plutôt les [services de notification](notifications.md).

## Ajouter un webhook

Ouvrez **Paramètres → Notifications**, choisissez **Ajouter** sous **Webhooks**, saisissez l'adresse et choisissez les événements dont il est informé. Ils sont tous activés au départ. Choisissez **Ajouter**, puis copiez le secret de signature : Mitra ne l'affiche que cette fois-ci.

Le menu **⋯** de chaque webhook permet de le renommer, de lui envoyer un rappel de test ou de le retirer. Sous son nom, la liste indique les événements dont il est informé et quand une requête est arrivée pour la dernière fois, ou pourquoi la dernière n'est pas arrivée, par exemple `HTTP 401`.

> [!CAUTION]
> Un webhook reçoit les titres, les horaires et les lieux de vos entrées, ainsi que leurs descriptions.

## Événements

| Événement | Quand |
| --- | --- |
| `reminder.due` | Un rappel arrive à échéance. |
| `entry.created` | Vous créez une entrée dans Mitra. |
| `entry.updated` | Vous modifiez une entrée dans Mitra. |
| `entry.deleted` | Vous supprimez une entrée dans Mitra. |
| `task.completed` | Vous terminez une tâche dans Mitra. |

Les modifications qu'une synchronisation apporte d'une autre application de calendrier ne sont pas envoyées. Modifier une seule date d'une entrée récurrente modifie la série et fait de cette date une entrée à part entière : cela envoie donc `entry.updated` et `entry.created`.

### Rappels

Chaque rappel arrive ainsi, rédigé dans la langue et le fuseau horaire du navigateur depuis lequel vous avez ajouté le webhook :

```json
{
	"type": "reminder.due",
	"timestamp": "2026-10-12T13:00:00.000Z",
	"data": {
		"title": "Dentist",
		"body": "15:30 · Main St 4",
		"url": "https://mitra.example.com/?date=2026-10-12&selected=123",
		"kind": "event",
		"minutesBefore": 30,
		"entry": {
			"@type": "Entry",
			"id": "123",
			"sourceId": "456",
			"heading": "Dentist",
			"description": "Bring the X-rays",
			"location": "Main St 4",
			"start": "2026-10-12T13:30:00.000Z",
			"end": "2026-10-12T14:30:00.000Z",
			"allDay": false,
			"timeZone": "Europe/Berlin",
			"reminders": [30],
			"type": "event"
		}
	}
}
```

`entry` est l'entrée telle que l'API l'écrit, description comprise, avec le début et la fin de la date à laquelle ce rappel se rapporte. Une entrée récurrente porte aussi `occurrence`, le début d'origine qui désigne cette date. Un rappel de test n'en a pas.

### Modifications des entrées

Les autres événements portent le `title` de l'entrée, son `kind` (`event` ou `task`), une `url` qui l'ouvre dans Mitra, sauf si elle a été supprimée, et l'`entry` telle que l'API l'écrit.

## Vérifier la signature

Mitra signe chaque requête comme le décrit [Standard Webhooks](https://www.standardwebhooks.com), avec le secret affiché quand vous avez ajouté le webhook. La vérification est facultative, mais elle vous assure qu'une requête vient bien de votre Mitra :

1. Prenez les en-têtes `webhook-id` et `webhook-timestamp` et le corps brut, et joignez-les par des points : `id.timestamp.body`.
2. Calculez-en un HMAC-SHA256, avec pour clé les octets du secret : le base64 après `whsec_`.
3. Comparez son base64 avec l'en-tête `webhook-signature`, qui contient `v1,` suivi de la signature.

Les bibliothèques Standard Webhooks de la plupart des langages font ces étapes pour vous. Une nouvelle tentative garde son `webhook-id` : vous pouvez donc ignorer une requête que vous avez déjà traitée.

## Quand une requête n'arrive pas

Si un webhook ne répond pas, ou répond par une erreur du serveur, Mitra réessaie après 5 secondes, 30 secondes et 2 minutes : pour un rappel, jamais plus de cinq minutes après le début de l'entrée ; pour une modification, jamais plus de cinq minutes après celle-ci. Les réponses comme `401` ou `404` ne sont pas réessayées, car elles ne se corrigeront pas d'elles-mêmes ; la liste les affiche jusqu'à ce que vous corrigiez l'adresse. Mitra ne suit pas les redirections : indiquez donc l'adresse à laquelle votre webhook répond.

## Sur le serveur

Les liens ont besoin de l'adresse publique de Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Sans elle, Mitra utilise l'adresse par laquelle on l'a joint en dernier, et tant que personne ne l'a ouvert, il envoie les événements sans liens.

Un webhook peut se trouver sur votre propre réseau, comme Home Assistant à `http://192.168.1.20:8123`. Sur un serveur où des inconnus peuvent se connecter, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) limite les webhooks aux adresses publiques sur les ports standard. La démo publique n'a pas de webhooks.
