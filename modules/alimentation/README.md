# Ankira Alimentation — V3.5 pour GitHub Pages

Version complète du 11 décembre 2026 : scan continu, scans répétés avec bip, boutons +1, confirmation de fin de série, inventaire, autonomie, simulations, menus, antigaspillage, missions, économies, bilan carbone et boutons Saphir « VIA ABONNEMENT ACTIF ».

## 1. Avant de changer de lien : conserver vos stocks

Dans l’application actuelle, cliquez sur Sauvegarder et conservez le fichier JSON.
Le nouveau lien GitHub Pages a une adresse différente : les données du navigateur ne seront pas transférées automatiquement.
Dans la nouvelle application : Mon foyer & mes données > Importer une sauvegarde, puis sélectionnez votre JSON. Vérifiez vos quantités. Conservez votre sauvegarde.

## 2. Créer le dépôt et déposer les fichiers

1. Connectez-vous à GitHub.
2. Créez un nouveau dépôt nommé ankira-alimentation. Pour un hébergement GitHub Pages gratuit standard, choisissez Public. Vous pouvez initialiser le dépôt avec un README.
3. Extrayez entièrement ce ZIP sur votre ordinateur.
4. Dans le dépôt, cliquez sur Add file > Upload files.
5. Ouvrez le dossier extrait et déposez TOUS les fichiers qu’il contient, pas seulement index.html et pas le ZIP lui-même. index.html doit apparaître directement à la racine du dépôt, avec les fichiers .js, .css, .png et .webmanifest.
6. Cliquez sur Commit changes. Si GitHub demande où enregistrer, choisissez la branche main.

Le fichier .nojekyll est fourni pour désactiver le traitement Jekyll. S’il n’est pas visible dans le sélecteur de fichiers, vous pouvez le créer sur GitHub avec Add file > Create new file, nom .nojekyll, contenu vide, puis Commit changes. Aucun outil de compilation n’est nécessaire.

## 3. Activer GitHub Pages

Dans le dépôt : Settings > Pages > Build and deployment.
- Source : Deploy from a branch.
- Branch : main.
- Folder : / (root).
- Cliquez sur Save.

Attendez que GitHub indique que le site est publié, puis ouvrez le lien affiché dans Settings > Pages. Utilisez ce lien HTTPS pour scanner et installer la PWA. Le lien du dépôt github.com ne suffit pas.

Documentation officielle : https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 4. Installer sur le téléphone

- Android : ouvrez le lien HTTPS GitHub Pages directement dans Chrome, puis Installer Ankira ou le menu Chrome > Ajouter à l’écran d’accueil / Installer.
- iPhone : ouvrez le lien dans Safari, puis Partager > Sur l’écran d’accueil.
- Lancez le scan depuis Ajouter au stock et autorisez la caméra. Réglez le volume multimédia pour entendre les bips.
- Le premier chargement doit se faire en ligne. Le stock et les calculs restent utilisables hors connexion ; les nouvelles recherches Open Food Facts et les rappels officiels nécessitent Internet.

## 5. Ce qui est inclus

Tous les fichiers de l’application sont relatifs à son dossier : le site peut être installé dans un dépôt de projet GitHub Pages sans modifier les chemins.
Le lecteur de codes-barres est embarqué dans index.html. Aucun secret, jeton GitHub, clé Supabase ou donnée personnelle de stock n’est livré.
Les prix non renseignés peuvent être estimés avec des hypothèses modifiables. Les repères de rotation sont distincts des vraies DLC/DDM de l’étiquette. Le bilan carbone fournit un ordre de grandeur associé aux aliments préservés, pas une réduction d’émissions vérifiée.

## 6. Limites actuelles

- Stockage local sur l’appareil : pas de synchronisation entre téléphones et ordinateurs. Exportez régulièrement une sauvegarde JSON.
- Le site GitHub Pages standard est accessible aux personnes disposant du lien. L’authentification ChatGPT du site précédent ne fait pas partie de ce paquet. Le code est public si votre dépôt l’est ; vos stocks locaux ne sont pas inclus dans le dépôt.
- Les boutons Saphir distinguent les demandes à un conseiller et reprennent le statut de démonstration Mon Ankira quand il est disponible dans le même contexte. Ce n’est pas un contrôle réel de paiement ou d’abonnement. En bêta sans statut, les demandes restent accessibles.
- Les demandes préparent un document ou ouvrent la messagerie : rien n’est envoyé automatiquement. L’adresse de contact par défaut est ankira.resilience@gmail.com.
- Pas de notifications push page fermée, pas de serveur de comptes et pas de Supabase dans cette version. La reprise des synthèses dans l’application mère est préparée par export ; la synchronisation reste à raccorder.

## 7. Mises à jour

Remplacez les fichiers modifiés dans le même dépôt et conservez la même adresse. Ne supprimez pas les données du site dans Chrome si vous souhaitez conserver le stock local.
Le numéro du cache est dans ankira-food-sw.js. Pour une future modification du code, changez aussi ce numéro et les versions de ressources. Si l’application propose Mettre à jour, cliquez dessus, puis vérifiez la version affichée.

## Vérifications du paquet

Chemins du manifeste et des ressources contrôlés pour une publication en sous-dossier GitHub Pages ; présence de tous les fichiers du cache hors connexion ; syntaxe des scripts et archive ZIP contrôlées. Le scan physique et l’installation doivent être vérifiés depuis votre futur lien GitHub Pages sur votre téléphone.
