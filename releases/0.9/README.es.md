---
title: Editor de Markdown en vivo, servicios de notificación y webhooks, agrupación de calendarios y TickTick
---
Mitra 0.9 hace que las descripciones sean más fáciles de escribir y los recordatorios, más fáciles de recibir. La barra lateral ahora agrupa los calendarios como tú piensas en ellos, Mitra te pregunta antes de que marques una tarea que sigue bloqueada, y las fechas siguen tu configuración regional hasta en los dígitos. Además, ya habla japonés, coreano y vietnamita.

## Por qué Mitra
¡Último lanzamiento del año (gregoriano)!

Mitra empezó a principios de este año con ganas de tener un calendario que no te obligara a elegir entre ser capaz y pertenecerte. Con los meses que han pasado desde entonces, se ha convertido en el calendario que siempre deseé tener. Es tranquilo de abrir cada mañana, lo bastante fiable como para dejar de pensar en él, y a estas alturas es el lugar donde se planifican los propios lanzamientos de Mitra.

Al mirar atrás hacia donde empezó hace unos meses y ver dónde está ahora, estoy orgulloso de lo lejos que ha llegado. Gracias a todos los que lo usaron, informaron de errores, participaron en las discusiones y enviaron pull requests. Hay mucho más planeado para el año que viene, así que hagamos que sea bueno.

[@a11delavar](https://github.com/a11delavar)

## Editor de Markdown en vivo
La descripción de una entrada es ahora un solo editor: los títulos, las listas, los enlaces, los avisos y las tablas se ven con formato mientras escribes, y solo la línea en la que estás muestra su Markdown. Marca un elemento de una lista de comprobación justo donde está, y pon el texto en negrita o cursiva con Ctrl+B y Ctrl+I (⌘B y ⌘I en un Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="La descripción de una tarea con un título, una lista de comprobación, un aviso y una tabla, con una línea que muestra su Markdown">
</picture>

## Servicios de notificación y webhooks
Los recordatorios llegan a tu teléfono por ntfy, o por Telegram, Gotify, el correo electrónico y los muchos otros servicios con los que habla Apprise, sin tener Mitra instalado allí. Un webhook avisa a tus propias automatizaciones, como Home Assistant, cuando vence un recordatorio y cuando creas, cambias o eliminas una entrada o completas una tarea, y cada solicitud va firmada para que se sepa que viene de tu Mitra.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Los ajustes abiertos en Notificaciones: los recordatorios predeterminados, luego un tema de ntfy y un chat familiar a través de Apprise en Dispositivos y servicios, y después dos webhooks, uno para Home Assistant y otro que solo se entera de las tareas completadas">
</picture>

Docs: [Servicios de notificación](../../docs/notifications.md)

## Agrupación propia de calendarios
Agrupa los calendarios de la barra lateral a tu manera, junto a la agrupación por integración, y oculta o muestra un grupo entero de una vez. Arrastra calendarios de cualquier integración a un grupo, y conservan su orden los agrupes como los agrupes.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="La barra lateral con Personal y Hobbies arriba, luego un grupo Career y un grupo Family que reúne Partner y School, de una cuenta compartida, con Upkeep, y Nuevo grupo y el botón de agrupación al final de la lista, con su menú abierto en Personalizado">
</picture>

## Aviso en tareas bloqueadas
Marca una tarea que todavía espera a otra y Mitra te pregunta primero. ¿La otra también está terminada y solo olvidaste marcarla? **Marcar todas como hechas** las cierra juntas. ¿Vas fuera de orden a propósito? **Solo esta** completa únicamente esta tarea. Mitra nunca se interpone, solo se asegura de que no fue un descuido.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="La pregunta Aún bloqueada sobre una tarea que espera a otra, con Marcar todas como hechas y Solo esta">
</picture>

## Configuración regional avanzada
Mitra escribe las fechas como lo hacen tu idioma y tu región, y ahora puedes cambiar cada parte por separado. Abre **Avanzado** bajo el idioma para elegir la región, el calendario, un reloj de 12 o 24 horas, el día en que empieza tu semana y los dígitos. Cada opción muestra un ejemplo, así ves lo que obtienes antes de elegirlo.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Los ajustes abiertos en General: la vista avanzada del idioma, con una fila para la región, el calendario, el reloj, el primer día de la semana y los dígitos, y debajo la fecha, el fin de semana, los números y los nombres de zonas horarias que resultan">
</picture>

## TickTick
Conecta tu cuenta de TickTick y tu Bandeja de entrada y tus listas estarán en la misma línea de tiempo que tus eventos, sincronizadas en ambos sentidos.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="El diálogo Añadir integración, con el puntero sobre TickTick entre los demás proveedores">
</picture>

Docs: [TickTick](../../docs/integrations/ticktick.md)

## Más idiomas
Mitra ya habla japonés, coreano y vietnamita, cada uno traducido por completo, incluidos la documentación y el sitio web. El japonés y el coreano se muestran en tipografías hechas para ellos.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="La semana en japonés, con un evento que se repite abierto en su editor">
</picture>

## Colaboradores
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
