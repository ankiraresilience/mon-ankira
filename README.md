# Mon Ankira — PWA de test V0.8

Dépôt prévu : mon-ankira. Les fichiers de ce dossier se déposent directement à la racine du dépôt GitHub. Aucun outil de compilation ni installation de dépendances n’est nécessaire.

## Mise en ligne

1. Extraire le ZIP sur l’ordinateur.
2. Créer un dépôt GitHub nommé mon-ankira, public pour cette procédure GitHub Pages, en ajoutant un README pour initialiser la branche main.
3. Dans ce dépôt, ouvrir Add file → Upload files. Glisser les fichiers ET les dossiers extraits à la racine. Le fichier index.html doit être visible directement à côté de README.md, avec les dossiers assets et modules. Ne pas déposer le ZIP et ne pas déposer un dossier app supplémentaire. Valider avec Commit changes.
4. Ouvrir Settings → Pages. Dans Build and deployment : Source = Deploy from a branch ; Branch = main ; Folder = /(root). Enregistrer avec Save.
5. Attendre la publication. Le lien à utiliser est celui affiché dans Settings → Pages avec Visit site. Avec le compte ankiraresilience et le dépôt mon-ankira, le chemin attendu est /mon-ankira/ sur le domaine GitHub Pages du compte.
6. Sur le téléphone, ouvrir ce lien HTTPS dans Chrome sur Android, puis Installer Mon Ankira. Ouvrir ensuite l’application depuis son icône. Sur iPhone : Safari → Partager → Sur l’écran d’accueil.

Le fichier .nojekyll est inclus pour publier les fichiers statiques sans traitement Jekyll. S’il n’apparaît pas dans l’explorateur de fichiers, l’ajouter via Add file → Create new file, nom .nojekyll, contenu vide, puis enregistrer.

## Première vérification

Configurer Mon foyer, enregistrer, fermer puis rouvrir depuis l’icône. Vérifier les champs et la reprise des informations. Le clic Eau est volontairement sans ouverture de module dans cette version, conformément au choix de la maquette. Alimentation et Plan 72H sont grisés. Les versions récentes de ces trois applications devront être intégrées lors d’une étape suivante.

Les rubriques Mon compte et Associatif sont des simulations locales. Achats, abonnement, dates et statuts ne correspondent pas à des droits réels. Les demandes consultant peuvent préparer un e-mail, mais aucun message n’est envoyé automatiquement. Paiement, droits serveur, synchronisation et accès associatif réel ne sont pas raccordés.

Le service worker conserve les ressources de l’interface et le module Eau intégré pour les fonctions prévues hors connexion après le chargement initial. Les recherches, messages et services externes nécessitent Internet. L’installation réelle et le mode avion restent à valider sur téléphone après publication.

## Mise à jour

Remplacer les fichiers au même emplacement dans ce dépôt. Une évolution du code et du cache nécessite une nouvelle version du service worker. Les données du foyer sont conservées dans le navigateur : ne pas les effacer pour forcer une mise à jour. Effectuer régulièrement un export depuis Mon foyer → Mes sauvegardes.

## Domaine personnalisé

Le domaine app.ankira.fr n’est pas configuré par ce ZIP. Aucun fichier CNAME n’est fourni. Le domaine sera relié séparément, après validation de la première publication GitHub Pages. Un changement d’adresse ne déplace pas automatiquement les données locales ni les abonnements push.

## Documentation officielle

https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## Contenu

index.html : entrée de la PWA ; manifest.webmanifest : identité d’installation ; sw.js : cache hors connexion ; fichiers JavaScript et style.css : interface ; assets : logo, icônes et mascotte ; modules : copies intégrées de préparation (non ouvertes dans l’interface actuelle).
