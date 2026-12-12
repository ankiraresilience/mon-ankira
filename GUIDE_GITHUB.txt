MON ANKIRA V0.10.0
Mon foyer : retrait des propositions de reprise d’anciens foyers et du bouton de relecture. Retrait de la ligne visible Poules / autres animaux ; les valeurs précédentes sont conservées dans les données.
La mascotte quitte Mon bilan carbone et rejoint l’encart Mes Actions, juste dessous.
Mes Actions contient les six actions de préparation Eau et une section déroulante de gestes d’économie. Alimentation et Plan 72 h disposent de sections prévues pour leurs futures actions.
Les mêmes interfaces et les mêmes calculs Eau sont utilisés depuis les deux applications. Aucune somme de gains dupliqués entre deux copies d’une action.
Le bandeau version / foyer commun / vérification des mises à jour disparaît pendant l’utilisation des modules. Le retour à l’accueil reste accessible. Les trois modules fournis dans modules/ sont à jour.

MISE À JOUR DU 12 DÉCEMBRE 2026

Installation : remplacez les fichiers dans le dépôt GitHub existant, sans changer l’adresse GitHub Pages. Déposez le contenu du ZIP à la racine du dépôt, pas le ZIP lui-même et pas un dossier supplémentaire. Conservez les fichiers de configuration spécifiques à votre hébergement si vous en avez ajouté (par exemple CNAME).

Avant la mise à jour, exportez vos sauvegardes depuis les applications. Cette mise à jour conserve les clés existantes des stocks, du foyer et des actions ; ne videz pas les données du navigateur.

Après publication GitHub Pages, fermez puis rouvrez l’application avec Internet. Mon Ankira signale la mise à jour prête : appliquez-la depuis son accueil, après avoir enregistré les saisies en cours. Les modules intégrés sont mis à jour avec Mon Ankira.

Synchronisation : les modules intégrés à Mon Ankira utilisent ses propres fichiers modules/. Mettez donc également à jour le dépôt Mon Ankira, même si les applications autonomes ont déjà été mises à jour. Pour partager les actions entre applications autonomes et Mon Ankira, utilisez le même navigateur et exactement la même origine HTTPS (protocole, nom d’hôte et port). Les chemins de dépôts peuvent différer : par exemple https://ankiraresilience.github.io/mon-ankira/ et https://ankiraresilience.github.io/ankira-eau-v3/ partagent la même origine. ankira.fr et ankiraresilience.github.io, deux navigateurs ou deux téléphones ne partagent pas ce stockage. Aucun partage entre appareils n’est ajouté dans cette livraison.

RÉFÉRENCES CONSULTÉES
https://www.anses.fr/fr/article/date-limite-consommation-dlc-date-durabilite-minimale-ddm
https://www.anses.fr/fr/article/eau-bouteille-eau-du-robinet-bonnes-pratiques-consommation
https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
Ces sources fondent la distinction entre dates réelles, conditions de conservation et permission d’accès caméra. Elles ne fournissent pas une durée restante pour chaque produit scanné.
