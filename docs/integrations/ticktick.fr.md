---
title: TickTick
description: Faites entrer vos listes TickTick dans Mitra sous forme de calendriers de tâches synchronisés dans les deux sens.
---

Mitra se connecte à TickTick pour les tâches. Votre boîte de réception et chacune de vos listes TickTick deviennent dans Mitra un calendrier qui contient leurs tâches. Le titre, la description, la date, les rappels et le statut d'une tâche sont synchronisés dans les deux sens.

Vous vous connectez depuis l'application avec un jeton d'API. Il n'y a rien à configurer sur le serveur.

## Connecter un compte

1. Dans l'application web de TickTick, ouvrez **Paramètres** → **Compte** → **Clés API**, créez une clé et copiez-la.
2. Dans Mitra, choisissez **Ajouter une intégration** au bas de la barre latérale, puis **TickTick**, et collez la clé dans **Jeton d'API TickTick**.
3. Appuyez sur **Connecter**. Mitra liste d'abord votre boîte de réception, puis vos listes, chacune avec sa couleur de TickTick. Une liste placée dans un dossier porte le nom des deux, comme « Travail · Lancement ».
4. Choisissez les listes que vous voulez, puis appuyez sur **Enregistrer**.

Vous pouvez connecter plusieurs comptes TickTick. Les listes de notes et les listes fermées ne sont pas listées, et une liste partagée avec vous en lecture ou en commentaire seulement est en lecture seule.

## Ce qui est synchronisé

Le titre, la description, la date, les rappels et le statut sont synchronisés dans les deux sens :

| Dans TickTick | Dans Mitra |
| --- | --- |
| Date | La planification de la tâche : un jour ou une heure |
| Éléments de liste de contrôle | Des cases à cocher dans la description |
| Sous-tâche | Une [sous-tâche](../subtasks.md) |
| Ne sera pas fait | **Annulé** |

Une tâche sans date attend dans la liste **Non planifié** de l'[onglet Planification](../planning.md#the-planning-tab). Les tâches que vous avez terminées ces douze dernières semaines arrivent à la connexion, puis chaque achèvement par la suite.

Une tâche TickTick a une seule date : dans Mitra, c'est donc un instant ou un seul jour, sans fin, ni [estimation](../planning.md#set-an-estimate), ni [date d'échéance](../planning.md#set-a-due-date). Une heure reste soit [la même partout](../time-zones.md#same-time-everywhere), si elle est flottante dans TickTick, soit garde son fuseau horaire.

TickTick Premium peut donner une durée à une tâche, d'un début à une fin. Mitra affiche une telle tâche à son début. La déplacer dans Mitra déplace toute la durée en gardant sa longueur, et modifier autre chose laisse la durée telle quelle. Pour changer la longueur elle-même, modifiez la tâche dans TickTick.

Les éléments d'une tâche avec liste de contrôle s'affichent comme des cases à cocher sous sa description : en cocher une dans Mitra la coche dans TickTick. Dans toute autre tâche, les cases à cocher restent une partie du texte.

Mitra n'affiche pas la priorité, les étiquettes, les commentaires ni les pièces jointes d'une tâche, et les laisse tels quels dans TickTick. Déplacer une tâche vers un autre calendrier TickTick la déplace dans cette liste, en les gardant tous.

Pour ouvrir une tâche dans TickTick, choisissez **Ouvrir dans TickTick** dans le menu **⋯** de l'éditeur. Supprimer une tâche dans Mitra la place dans la corbeille de TickTick.

TickTick ne dit pas aux applications ce qui a changé : Mitra relit donc chaque liste environ une fois par minute (voir [comment fonctionne la synchronisation](README.md#how-syncing-works)).

## Tâches récurrentes

Une tâche récurrente dans TickTick apparaît à sa prochaine date, comme TickTick la garde, sans sa règle. La terminer dans Mitra la termine dans TickTick, qui la fait passer à la date suivante et garde à part celle qui est terminée, comme toujours. La déplacer à un autre jour ne change que sa prochaine date, et sa règle reste telle quelle. Pour changer la règle elle-même, modifiez la tâche dans TickTick.

## Ce qui reste dans Mitra

TickTick n'a pas de dépendances : les [dépendances](../dependencies.md) entre tâches TickTick ne sont gardées que dans Mitra. Elles sont perdues si vous déconnectez le compte. La tâche parente d'une sous-tâche est gardée des deux côtés, tant qu'elle est une tâche du même compte TickTick.

## Ce que TickTick ne peut pas contenir

- Il ne contient que des tâches : pas d'événements, ni de [disponibilité](../availability.md).
- Une tâche est ouverte, terminée ou ne sera pas faite, donc il n'y a pas de statut **En cours**.
- Vous ne pouvez pas rendre une tâche récurrente depuis Mitra.
- Dans Mitra, une tâche n'a ni fin, ni estimation, ni date d'échéance, ni lieu, ni participants, ni pièces jointes, ni progression, ni occupé ou libre, ni visibilité.

Mitra masque ces champs sur les tâches TickTick, pour que rien de ce que vous y saisissez ne disparaisse à la synchronisation suivante. Pour déplacer vers TickTick des entrées qui les utilisent, voir [Déplacer ou copier toutes les entrées vers un autre calendrier](../calendars.md#move-or-copy-every-entry-to-another-calendar), qui montre d'abord ce qui ne suivrait pas.

## Dépannage

- Si Mitra indique que TickTick a refusé le jeton d'API, créez une nouvelle clé dans **Paramètres** → **Compte** → **Clés API**, puis ouvrez **⋯ → Modifier** du compte dans Mitra et collez-la.
- Si une liste manque, elle est peut-être fermée ou c'est une liste de notes. Après l'avoir rouverte dans TickTick, ouvrez **⋯ → Modifier** du compte dans Mitra et appuyez sur **Actualiser**.
- Un compte TickTick gratuit contient neuf listes. TickTick en refuse une dixième sans dire pourquoi : supprimez ou fermez donc une liste dans TickTick avant d'en créer une nouvelle.
