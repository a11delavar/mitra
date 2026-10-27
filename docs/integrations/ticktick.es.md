---
title: TickTick
description: Trae tus listas de TickTick a Mitra como calendarios de tareas que se sincronizan en ambas direcciones.
---

Mitra se conecta con TickTick para las tareas. Tu bandeja de entrada y cada una de tus listas de TickTick se convierten en un calendario de Mitra que guarda sus tareas. El título, la descripción, la fecha, los recordatorios y el estado de una tarea se sincronizan en ambas direcciones.

Te conectas desde la app con un token de API. No hay nada que configurar en el servidor.

## Conectar una cuenta

1. En la app web de TickTick, abre **Configuración** → **Cuenta** → **Claves de API**, crea una clave y cópiala.
2. En Mitra, elige **Añadir integración** al pie de la barra lateral y luego **TickTick**, y pega la clave en **Token de API de TickTick**.
3. Pulsa **Conectar**. Mitra lista primero tu bandeja de entrada y luego tus listas, cada una con su color de TickTick. Una lista dentro de una carpeta lleva el nombre de ambas, como "Trabajo · Lanzamiento".
4. Elige las listas que quieras y pulsa **Guardar**.

Puedes conectar más de una cuenta de TickTick. Las listas de notas y las listas cerradas no aparecen en la lista, y una lista compartida contigo solo para leer o comentar es de solo lectura.

## Qué se sincroniza

El título, la descripción, la fecha, los recordatorios y el estado se sincronizan en ambas direcciones:

| En TickTick | En Mitra |
| --- | --- |
| Fecha | La programación de la tarea: un día o una hora |
| Elementos de la lista de comprobación | Casillas en la descripción |
| Subtarea | Una [subtarea](../subtasks.md) |
| No lo haré | **Cancelado** |

Una tarea sin fecha espera en la lista **Sin programar** de la [pestaña Planificación](../planning.md#the-planning-tab). Las tareas que completaste en las últimas doce semanas llegan al conectar, y después cada finalización.

Una tarea de TickTick tiene una sola fecha, así que en Mitra es un momento o un único día: no tiene fin, [estimación](../planning.md#set-an-estimate) ni [fecha de vencimiento](../planning.md#set-a-due-date). Una hora sigue siendo [la misma en todas partes](../time-zones.md#same-time-everywhere), si es flotante en TickTick, o conserva su zona horaria.

TickTick Premium puede dar a una tarea una duración, de un inicio a un fin. Mitra muestra esa tarea en su inicio. Moverla en Mitra mueve toda la duración y conserva su longitud, y cambiar cualquier otra cosa deja la duración como está. Para cambiar la longitud, edita la tarea en TickTick.

Los elementos de una tarea con lista de comprobación aparecen como casillas debajo de su descripción, así que marcar uno en Mitra lo marca en TickTick. En cualquier otra tarea, las casillas siguen siendo parte del texto.

Mitra no muestra la prioridad, las etiquetas, los comentarios ni los adjuntos de una tarea, y los deja como están en TickTick. Mover una tarea a otro calendario de TickTick la mueve a esa lista, y los conserva todos.

Para abrir una tarea en TickTick, elige **Abrir en TickTick** en el menú **⋯** del editor. Eliminar una tarea en Mitra la mueve a la papelera de TickTick.

TickTick no les dice a las aplicaciones qué ha cambiado, así que Mitra vuelve a leer cada lista cerca de una vez por minuto (consulta [cómo funciona la sincronización](README.md#how-syncing-works)).

## Tareas que se repiten

Una tarea que se repite en TickTick aparece en su próxima fecha, como la guarda TickTick, sin su regla. Completarla en Mitra la completa en TickTick, que la pasa a la fecha siguiente y guarda aparte la completada, como hace siempre. Moverla a otro día cambia solo su próxima fecha, y su regla queda como está. Para cambiar la regla, edita la tarea en TickTick.

## Lo que se queda en Mitra

TickTick no tiene dependencias, así que las [dependencias](../dependencies.md) entre tareas de TickTick se guardan solo en Mitra. Se pierden si desconectas la cuenta. La tarea principal de una subtarea se guarda en ambos, siempre que sea una tarea de la misma cuenta de TickTick.

## Lo que TickTick no puede guardar

- Solo guarda tareas, así que no hay eventos ni [disponibilidad](../availability.md).
- Una tarea está abierta, hecha o no se hará, así que no hay estado **En progreso**.
- No puedes hacer que una tarea se repita desde Mitra.
- En Mitra, una tarea no tiene fin, estimación, fecha de vencimiento, ubicación, participantes, adjuntos, progreso, ocupado o libre ni visibilidad.

Mitra oculta estos campos en las tareas de TickTick, así que nada de lo que escribas ahí desaparece en la siguiente sincronización. Para mover a TickTick entradas que los usan, consulta [Mover o copiar todas las entradas a otro calendario](../calendars.md#move-or-copy-every-entry-to-another-calendar), que muestra primero lo que no llegaría.

## Solución de problemas

- Si Mitra dice que TickTick rechazó el token de API, crea una clave nueva en **Configuración** → **Cuenta** → **Claves de API**, luego abre **⋯ → Editar** de la cuenta en Mitra y pégala.
- Si falta una lista, puede estar cerrada o ser una lista de notas. Después de volver a abrirla en TickTick, abre **⋯ → Editar** de la cuenta en Mitra y pulsa **Actualizar**.
- Una cuenta gratuita de TickTick admite nueve listas. TickTick rechaza una décima sin decir por qué, así que elimina o cierra una lista en TickTick antes de crear una nueva.
