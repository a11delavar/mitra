---
title: Webhooks
description: Avisa a tus automatizaciones cuando venzan recordatorios y cambien entradas.
---

Un webhook es una dirección tuya a la que Mitra avisa de lo que pasa: una herramienta de automatización, Home Assistant o un script tuyo. Cada evento llega como un `POST` con JSON, firmado para que sepas que viene de tu Mitra. Para recibir tus recordatorios en un teléfono o en una app de notificaciones, usa en su lugar los [servicios de notificación](notifications.md).

## Añadir un webhook

Abre **Ajustes → Notificaciones**, elige **Añadir** en **Webhooks**, escribe la dirección y elige los eventos de los que se entera. Al principio están todos activados. Elige **Añadir** y copia el secreto de firma: Mitra solo lo muestra esta vez.

El menú **⋯** de cada webhook lo renombra, le envía un recordatorio de prueba o lo quita. Bajo su nombre, la lista muestra los eventos de los que se entera y cuándo llegó la última petición, o por qué no llegó la última, como `HTTP 401`.

> [!CAUTION]
> Un webhook recibe los títulos, las horas y los lugares de tus entradas, y también sus descripciones.

## Eventos

| Evento | Cuándo |
| --- | --- |
| `reminder.due` | Vence un recordatorio. |
| `entry.created` | Creas una entrada en Mitra. |
| `entry.updated` | Cambias una entrada en Mitra. |
| `entry.deleted` | Eliminas una entrada en Mitra. |
| `task.completed` | Completas una tarea en Mitra. |

Los cambios que trae una sincronización desde otra app de calendario no se envían. Cambiar una sola fecha de una entrada que se repite cambia la serie y convierte esa fecha en una entrada propia, así que se envían `entry.updated` y `entry.created`.

### Recordatorios

Cada recordatorio llega así, escrito en el idioma y la zona horaria del navegador desde el que añadiste el webhook:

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

`entry` es la entrada tal como la escribe la API, con su descripción, y con el inicio y el fin de la fecha a la que se refiere este recordatorio. Una que se repite lleva además `occurrence`, el inicio original que nombra esa fecha. Un recordatorio de prueba no tiene ninguna.

### Cambios en las entradas

Los demás eventos llevan el `title` de la entrada, su `kind` (`event` o `task`), una `url` que la abre en Mitra, salvo que se haya eliminado, y la `entry` tal como la escribe la API.

## Comprobar la firma

Mitra firma cada petición como describe [Standard Webhooks](https://www.standardwebhooks.com), con el secreto que se mostró al añadir el webhook. Comprobarla es opcional, pero te confirma que una petición viene de verdad de tu Mitra:

1. Toma las cabeceras `webhook-id` y `webhook-timestamp` y el cuerpo sin modificar, y únelos con puntos: `id.timestamp.body`.
2. Calcula un HMAC-SHA256 de eso, con los bytes del secreto como clave: el base64 que sigue a `whsec_`.
3. Compara su base64 con la cabecera `webhook-signature`, que contiene `v1,` y la firma.

Las bibliotecas de Standard Webhooks para la mayoría de los lenguajes hacen estos pasos por ti. Un reintento conserva su `webhook-id`, así que puedes descartar uno que ya hayas procesado.

## Cuando una petición no llega

Si un webhook no responde, o responde con un error del servidor, Mitra vuelve a intentarlo a los 5 segundos, a los 30 segundos y a los 2 minutos: para un recordatorio, nunca más de cinco minutos después del inicio de la entrada; para un cambio, nunca más de cinco minutos después de él. Respuestas como `401` o `404` no se reintentan, porque no se arreglan solas; la lista las muestra hasta que corrijas la dirección. Mitra no sigue redirecciones, así que indica la dirección en la que responde tu webhook.

## En el servidor

Los enlaces necesitan la dirección pública de Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Sin ella, Mitra usa la dirección por la que se le accedió por última vez y, mientras nadie lo haya abierto, envía los eventos sin enlaces.

Un webhook puede estar en tu propia red, como Home Assistant en `http://192.168.1.20:8123`. En un servidor en el que pueden iniciar sesión personas que no conoces, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) limita los webhooks a direcciones públicas en los puertos estándar. La demo pública no tiene webhooks.
