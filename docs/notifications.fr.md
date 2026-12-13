---
title: Services de notification
description: Envoyez vos rappels vers ntfy ou Apprise.
---

En plus des navigateurs qui affichent vos [rappels](reminders.md), Mitra peut les envoyer à un service que vous hébergez ou utilisez déjà : un sujet [ntfy](https://ntfy.sh) ou une API [Apprise](https://github.com/caronc/apprise-api). C'est ainsi que les rappels rejoignent votre propre chaîne de notifications, ou un téléphone où Mitra n'est pas installé.

Pour prévenir vos automatisations quand des rappels arrivent et que des entrées changent, ajoutez plutôt un [webhook](webhooks.md).

## Ajouter un service

Ouvrez **Paramètres → Notifications**, choisissez **Ajouter** sous **Appareils et services**, puis le service. Saisissez son adresse et choisissez **Ajouter**. Mitra envoie aussitôt un rappel de test, pour que la liste montre tout de suite s'il est arrivé.

Un service reçoit chaque rappel, comme chaque appareil, rédigé dans la langue et le fuseau horaire du navigateur depuis lequel vous l'avez ajouté. Il apparaît dans la même liste que vos appareils, où son menu **⋯** permet de le renommer, de lui envoyer un autre test ou de le retirer. Sous son nom, la liste indique quand un rappel est arrivé pour la dernière fois, ou pourquoi le dernier n'est pas arrivé, par exemple `HTTP 401`.

> [!CAUTION]
> Un service reçoit les titres, les horaires et les lieux de vos entrées. Sur le ntfy.sh public, un sujet n'a pas de mot de passe : toute personne qui connaît ou devine son nom peut lire chaque rappel qui y est envoyé. Choisissez un nom long et aléatoire, ou utilisez votre propre serveur, qui demande un jeton d'accès.

## ntfy

Saisissez l'adresse du sujet, par exemple `https://ntfy.sh/mes-rappels`, ou la même sur votre propre serveur. Si le sujet est protégé, indiquez un jeton d'accès (`tk_…`) ou `utilisateur:mot de passe`.

Toucher la notification ouvre l'entrée.

Sur iOS, ntfy ne livre instantanément que par ntfy.sh. Si vous hébergez votre propre serveur ntfy, définissez `upstream-base-url: "https://ntfy.sh"` dans son `server.yml`, sinon les rappels peuvent arriver avec des heures de retard.

## Apprise

Saisissez l'adresse de votre API Apprise, par exemple `http://apprise:8000`. Ensuite, au choix :

- indiquez la **Clé de configuration** d'une configuration enregistrée sur l'API, et éventuellement une **Étiquette** pour n'atteindre que certains de ses services, ou
- laissez la clé vide et indiquez les **URL Apprise** des services à notifier, séparées par des espaces.

Si votre API Apprise demande un mot de passe, indiquez-le sous la forme `utilisateur:mot de passe` dans **Identifiants**. Apprise n'a pas de boutons : le lien vers l'entrée est donc la dernière ligne du message.

## Automatisations et API

Là où l'on [se connecte](sso.md), un jeton d'accès créé dans **Paramètres → IA** vaut pour toute l'API, pas seulement pour les [outils d'IA](ai-connectors.md). Envoyez-le sous la forme `Authorization: Bearer mitra_…` ; un jeton en lecture seule ne peut que lire. Sans connexion, l'API n'a besoin d'aucun jeton.

## Quand un rappel n'arrive pas

Si un service ne répond pas, ou répond par une erreur du serveur, Mitra réessaie après 5 secondes, 30 secondes et 2 minutes, mais jamais plus de cinq minutes après le début de l'entrée : un rappel qui arrive après l'événement est pire que pas de rappel du tout. Les réponses comme `401` ou `404` ne sont pas réessayées, car elles ne se corrigeront pas d'elles-mêmes ; la liste les affiche jusqu'à ce que vous corrigiez le service ou son adresse. Mitra ne retire jamais un service de lui-même.

Mitra ne suit pas les redirections : indiquez donc l'adresse à laquelle le service répond.

## Sur le serveur

Les liens ont besoin de l'adresse publique de Mitra, [`MITRA_URL`](configuration.md#set-the-public-url). Sans elle, Mitra utilise l'adresse par laquelle on l'a joint en dernier, et tant que personne ne l'a ouvert, il envoie les rappels sans liens.

Un service peut se trouver sur votre propre réseau, comme ntfy à `http://192.168.1.20`. Sur un serveur où des inconnus peuvent se connecter, [`MITRA_BLOCK_PRIVATE_NETWORK`](configuration.md#single-sign-on) limite les services aux adresses publiques sur les ports standard. La démo publique n'envoie rien aux services.
