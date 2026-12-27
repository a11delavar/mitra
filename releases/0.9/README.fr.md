---
title: Un éditeur Markdown en direct, des services de notification et les webhooks, le regroupement des calendriers et TickTick
---
Mitra 0.9 rend les descriptions plus faciles à écrire et les rappels plus faciles à recevoir. La barre latérale regroupe désormais les calendriers comme vous les concevez, Mitra vous demande d'abord confirmation quand vous cochez une tâche encore bloquée, et les dates suivent vos paramètres régionaux jusqu'aux chiffres. Mitra parle aussi japonais, coréen et vietnamien.

## Pourquoi Mitra
Dernière version de l'année (grégorienne) !

Mitra a commencé plus tôt cette année par l'envie d'un calendrier qui ne vous demande pas de choisir entre être capable et vous appartenir. Au fil des mois, il est devenu le calendrier que j'avais toujours rêvé d'avoir. Il est calme à ouvrir chaque matin, assez fiable pour ne plus avoir à y penser, et désormais l'endroit où les propres versions de Mitra sont planifiées.

En regardant là où il a commencé il y a quelques mois et là où il en est aujourd'hui, je suis fier du chemin parcouru. Merci à toutes celles et ceux qui l'ont utilisé, signalé des bugs, participé aux discussions et envoyé des pull requests. Il reste encore beaucoup de choses prévues pour l'année à venir, alors faisons-en une bonne année.

[@a11delavar](https://github.com/a11delavar)

## Éditeur Markdown en direct
La description d'une entrée est désormais un seul éditeur : les titres, les listes, les liens, les encadrés et les tableaux apparaissent mis en forme pendant que vous écrivez, et seule la ligne où vous êtes montre son Markdown. Cochez un élément d'une liste de contrôle là où il se trouve, et mettez du texte en gras ou en italique avec Ctrl+B et Ctrl+I (⌘B et ⌘I sur Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="La description d'une tâche avec un titre, une liste de contrôle, un encadré et un tableau, une ligne montrant son Markdown">
</picture>

## Services de notification et webhooks
Les rappels arrivent sur votre téléphone par ntfy, ou par Telegram, Gotify, l'e-mail et les nombreux autres services avec lesquels Apprise communique, sans que Mitra y soit installé. Un webhook prévient vos propres automatisations, comme Home Assistant, quand un rappel arrive à échéance et quand vous créez, modifiez ou supprimez une entrée ou terminez une tâche. Chaque requête est signée, pour qu'on puisse vérifier qu'elle vient de votre Mitra.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Les paramètres ouverts sur Notifications : les rappels par défaut, puis un sujet ntfy et une discussion de famille via Apprise sous Appareils et services, puis deux webhooks, l'un pour Home Assistant et l'autre qui n'apprend que les tâches terminées">
</picture>

Documentation : [Services de notification](../../docs/notifications.md)

## Regroupement personnalisé des calendriers
Regroupez les calendriers de la barre latérale à votre façon, en plus du regroupement par intégration, et masquez ou affichez tout un groupe d'un coup. Faites glisser des calendriers de n'importe quelle intégration dans un groupe ; ils gardent leur ordre, quel que soit le regroupement.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="La barre latérale avec Personal et Hobbies en haut, puis un groupe Career et un groupe Family qui réunit Partner et School, d'un compte partagé, avec Upkeep, et Nouveau groupe et le bouton de regroupement en fin de liste, son menu ouvert sur Personnalisé">
</picture>

## Avertissement sur les tâches bloquées
Cochez une tâche qui attend encore une autre, et Mitra vous demande d'abord. L'autre est finie aussi et vous avez juste oublié de la cocher ? **Tout marquer comme terminé** les termine ensemble. Vous travaillez volontairement dans le désordre ? **Seulement celle-ci** ne termine que cette tâche. Mitra ne vous bloque jamais, il s'assure seulement que ce n'était pas une erreur.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="La question Encore bloquée au-dessus d'une tâche qui en attend une autre, avec Tout marquer comme terminé et Seulement celle-ci">
</picture>

## Paramètres régionaux avancés
Mitra écrit les dates comme le font votre langue et votre région, et vous pouvez désormais changer chaque élément séparément. Ouvrez **Avancé** sous la langue pour choisir la région, le calendrier, une horloge sur 12 ou 24 heures, le jour où commence votre semaine et les chiffres. Chaque option montre un exemple, pour voir le résultat avant de choisir.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Les réglages ouverts sur Général : la vue avancée de la langue, une ligne pour la région, le calendrier, l’horloge, le premier jour de la semaine et les chiffres, et dessous la date, le week-end, les nombres et les noms de fuseaux horaires qui en découlent">
</picture>

## TickTick
Connectez votre compte TickTick, et votre Boîte de réception et vos listes prennent place sur la même chronologie que vos événements, synchronisées dans les deux sens.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="La boîte de dialogue Ajouter une intégration, le pointeur sur TickTick parmi les autres fournisseurs">
</picture>

Documentation : [TickTick](../../docs/integrations/ticktick.md)

## Plus de langues
Mitra parle désormais japonais, coréen et vietnamien, chaque langue entièrement traduite, documentation et site web compris. Le japonais et le coréen s’affichent dans des polices faites pour eux.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="La semaine en japonais, avec un événement récurrent ouvert dans son éditeur">
</picture>

## Contributeurs
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
