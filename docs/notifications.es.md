---
title: Servicios de notificación
description: Envía tus recordatorios a ntfy o Apprise.
---

Además de los navegadores que muestran tus [recordatorios](reminders.md), Mitra puede enviarlos a un servicio que gestionas o ya usas: un tema de [ntfy](https://ntfy.sh) o una API de [Apprise](https://github.com/caronc/apprise-api). Así los recordatorios llegan a tu propia cadena de notificaciones, o a un teléfono donde Mitra no está instalado.

Para avisar a tus automatizaciones cuando venzan recordatorios y cambien entradas, añade en su lugar un [webhook](webhooks.md).

## Añadir un servicio

Abre **Ajustes → Notificaciones**, elige **Añadir** en **Dispositivos y servicios** y luego el servicio. Escribe su dirección y elige **Añadir**. Mitra envía enseguida un recordatorio de prueba, así que la lista muestra al momento si ha llegado.

Un servicio recibe cada recordatorio, igual que cada dispositivo, escrito en el idioma y la zona horaria del navegador desde el que lo añadiste. Aparece en la misma lista que tus dispositivos, donde su menú **⋯** lo renombra, le envía otra prueba o lo quita. Bajo su nombre, la lista muestra cuándo llegó el último recordatorio, o por qué no llegó el último, como `HTTP 401`.

> [!CAUTION]
> Un servicio recibe los títulos, las horas y los lugares de tus entradas. En el ntfy.sh público, un tema no tiene contraseña: cualquiera que conozca o adivine su nombre puede leer cada recordatorio que se envía a él. Elige un nombre largo y aleatorio, o usa un servidor propio que pida un token de acceso.

## ntfy

Escribe la dirección del tema, como `https://ntfy.sh/mis-recordatorios`, o la misma en tu propio servidor. Si el tema está protegido, indica un token de acceso (`tk_…`) o `usuario:contraseña`.

Al tocar la notificación se abre la entrada.

En iOS, ntfy solo entrega al instante a través de ntfy.sh. Si gestionas tu propio servidor de ntfy, pon `upstream-base-url: "https://ntfy.sh"` en su `server.yml`, o los recordatorios pueden llegar con horas de retraso.

## Apprise

Escribe la dirección de tu API de Apprise, como `http://apprise:8000`. Después, una de dos:

- indica la **Clave de configuración** de una configuración guardada allí y, si quieres, una **Etiqueta** para llegar solo a algunos de sus servicios, o
- deja la clave vacía e indica las **URL de Apprise** de los servicios a notificar, separadas por espacios.

Si tu API de Apprise pide una contraseña, indícala como `usuario:contraseña` en **Credenciales**. Apprise no tiene botones, así que el enlace a la entrada es la última línea del mensaje.

## Automatizaciones y la API

Donde se [inicia sesión](sso.md), un token de acceso de **Ajustes → IA** sirve para toda la API, no solo para las [herramientas de IA](ai-connectors.md). Envíalo como `Authorization: Bearer mitra_…`; un token de solo lectura solo puede leer. Sin inicio de sesión, la API no necesita token.

## Cuando un recordatorio no llega

Si un servicio no responde, o responde con un error del servidor, Mitra vuelve a intentarlo a los 5 segundos, a los 30 segundos y a los 2 minutos, pero nunca más de cinco minutos después del inicio de la entrada: un recordatorio que llega después del evento es peor que ninguno. Respuestas como `401` o `404` no se reintentan, porque no se arreglan solas; la lista las muestra hasta que corrijas el servicio o su dirección. Mitra nunca quita un servicio por su cuenta.

Mitra no sigue redirecciones, así que indica la dirección en la que responde el servicio.

## En el servidor

Los enlaces necesitan la dirección pública de Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Sin ella, Mitra usa la dirección por la que se le accedió por última vez y, mientras nadie lo haya abierto, envía los recordatorios sin enlaces.

Un servicio puede estar en tu propia red, como ntfy en `http://192.168.1.20`. En un servidor en el que pueden iniciar sesión personas que no conoces, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) limita los servicios a direcciones públicas en los puertos estándar. La demo pública no envía nada a servicios.
