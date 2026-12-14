---
title: Un éditeur Markdown en direct, de meilleures sous-tâches, TickTick, des services de notification et les webhooks
---
Mitra 0.9 est encore en préparation. Il rassemble les plus grands travaux et montre ce qui peut être fait ensuite, laisse la barre latérale suivre votre façon de penser et écrit les dates comme vous les lisez.

## Éditeur Markdown en direct
La description d'une entrée est désormais un seul éditeur : les titres, les listes, les liens, les encadrés et les tableaux apparaissent mis en forme pendant que vous écrivez, et seule la ligne où vous êtes montre son Markdown. Cochez un élément d'une liste de contrôle là où il se trouve, et mettez du texte en gras ou en italique avec Ctrl+B et Ctrl+I (⌘B et ⌘I sur Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="La description d'une tâche avec un titre, une liste de contrôle, un encadré et un tableau, une ligne montrant son Markdown">
</picture>

## De meilleures sous-tâches
Les sous-tâches d'une entrée partagent une même ligne dans les vues mois et année, si bien qu'un projet se lit comme un seul trait, ses courtes sous-tâches repliées dedans. Le tableau range les sous-tâches sous leur parent, et la vue année peut les masquer. La progression d'une tâche pondère chaque sous-tâche selon sa taille, si bien qu'un long travail compte davantage qu'un travail rapide, et un événement affiche la progression des tâches qui en dépendent. Une sous-tâche sans date d'échéance propre prend celle de son parent.

## Regroupement personnalisé des calendriers
Regroupez les calendriers de la barre latérale à votre façon, en plus du regroupement par intégration, et masquez ou affichez tout un groupe d'un coup. Faites glisser des calendriers de n'importe quelle intégration dans un groupe ; ils gardent leur ordre, quel que soit le regroupement.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="La barre latérale avec Personal et Hobbies en haut, puis un groupe Career et un groupe Family qui réunit Partner et School, d'un compte partagé, avec Upkeep, et Nouveau groupe et le bouton de regroupement en fin de liste, son menu ouvert sur Personnalisé">
</picture>

## Paramètres régionaux avancés
Mitra écrit les dates comme le font votre langue et votre région, et vous pouvez désormais changer chaque élément séparément. Ouvrez **Avancé** sous la langue pour choisir la région, le calendrier, une horloge sur 12 ou 24 heures, le jour où commence votre semaine et les chiffres. Chaque option montre un exemple, pour voir le résultat avant de choisir.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="Les réglages ouverts sur Général : la vue avancée de la langue, une ligne pour la région, le calendrier, l’horloge, le premier jour de la semaine et les chiffres, et dessous la date, le week-end, les nombres et les noms de fuseaux horaires qui en découlent">
</picture>

## Les tâches réalisables maintenant
Planification liste dans une section à part les tâches ouvertes qu'aucune autre tâche ouverte ne bloque, pour qu'il soit clair sur quoi vous pouvez travailler tout de suite.

## Avertissement sur les tâches bloquées
Cochez une tâche qui attend encore une autre, et Mitra vous demande d'abord. L'autre est finie aussi et vous avez juste oublié de la cocher ? **Tout marquer comme terminé** les termine ensemble. Vous travaillez volontairement dans le désordre ? **Seulement celle-ci** ne termine que cette tâche. Mitra ne vous bloque jamais, il s'assure seulement que ce n'était pas une erreur.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="La question Encore bloquée au-dessus d'une tâche qui en attend une autre, avec Tout marquer comme terminé et Seulement celle-ci">
</picture>

## TickTick
Connectez votre compte TickTick, et votre Boîte de réception et vos listes prennent place sur la même chronologie que vos événements, synchronisées dans les deux sens.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="La boîte de dialogue Ajouter une intégration, le pointeur sur TickTick parmi les autres fournisseurs">
</picture>

Documentation : [TickTick](../../docs/integrations/ticktick.md)

## Services de notification et webhooks
Les rappels arrivent sur votre téléphone par ntfy, ou par Telegram, Gotify, l'e-mail et les nombreux autres services avec lesquels Apprise communique, sans que Mitra y soit installé. Un webhook prévient vos propres automatisations, comme Home Assistant, quand un rappel arrive à échéance et quand vous créez, modifiez ou supprimez une entrée ou terminez une tâche. Chaque requête est signée, pour qu'on puisse vérifier qu'elle vient de votre Mitra.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="Les paramètres ouverts sur Notifications : les rappels par défaut, puis un sujet ntfy et une discussion de famille via Apprise sous Appareils et services, puis deux webhooks, l'un pour Home Assistant et l'autre qui n'apprend que les tâches terminées">
</picture>

Documentation : [Services de notification](../../docs/notifications.md)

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
