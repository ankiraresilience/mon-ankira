# Ankira — Plan 72 heures intelligent

Application HTML/PWA V4.1, prête à héberger avec GitHub Pages, sans compilation.

Consultez **DEMARRAGE_GITHUB.txt** pour la mise en ligne pas à pas.

## Fichiers à publier

`index.html`, `manifest.webmanifest`, `sw.js`, `icon-192.png` et `icon-512.png` doivent rester ensemble, directement à la racine du dépôt.

Dans **Settings > Pages**, choisissez **Deploy from a branch**, la branche **main** et le dossier **/ (root)**, puis **Save**. Le lien de votre application apparaîtra dans les réglages GitHub Pages après le déploiement.

## Fonctions incluses

- Catalogue de 170 équipements, inventaire continu par catégorie et recherche.
- Fiches simplifiées : quantités, poids estimé modifiable, origine, sac, rôle, caractéristiques et notes.
- Volumes d’eau déclarés et simulation avec vérifications contextualisées.
- Propositions de réutilisation issues du matériel déclaré.
- Plan familial, adresses facultatives et fiche imprimable.
- Sacs, référence de poids, historique, retrait d’une unité avec félicitation et annulation.
- Contrôles ciblés des filtres, powerbanks, piles, pastilles, rations et médikit.
- Boutons Saphir « VIA ABONNEMENT ACTIF » repris de l’application Eau.
- Sauvegarde et restauration JSON, copie HTML personnelle, mode hors connexion après premier chargement.

## Données et accès

L’application distribuée ne contient aucune donnée personnelle préremplie. Les informations du foyer sont conservées dans le navigateur. Un changement d’adresse ou d’appareil nécessite l’import volontaire d’une sauvegarde. Les fichiers exportés ne doivent pas être publiés dans le dépôt.

Cette distribution GitHub Pages est accessible par son lien, sans la connexion ChatGPT propre à l’ancienne adresse de test.

## Accompagnement

Le parcours consultant conserve l’export volontaire de la demande et l’import d’une réponse. Il n’envoie pas automatiquement l’inventaire. Cette distribution n’ajoute ni serveur de consultation, ni push, ni facturation.

Les boutons Saphir reprennent le fonctionnement de démonstration de Mon Ankira : actif/inactif si ce statut existe sur la même origine ; parcours bêta ouvert sinon. Une mention « VIA ABONNEMENT ACTIF » ne constitue pas un contrôle de droits payants côté serveur.

Le code postal et les scénarios ne déterminent pas à eux seuls l’exposition à un risque. Les consignes des autorités restent prioritaires.

## Contrôles du pack

- Syntaxe du JavaScript et du service worker vérifiée.
- Ressources locales et icônes présentes.
- Chemins relatifs et portée PWA compatibles avec un dépôt sous `/nom-du-depot/`.
- Aucune donnée personnelle intégrée.
- Diagnostic hors connexion ajusté au cache de cette distribution.

Le déploiement effectif sur votre dépôt GitHub reste à réaliser avec le guide fourni.
