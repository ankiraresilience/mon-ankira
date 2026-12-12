ALIMENTATION V3.7
Le scanner peut démarrer dans Mon Ankira : suppression du refus systématique des pages intégrées. Les permissions HTTPS, du navigateur et du téléphone restent nécessaires. Le cadre Mon Ankira autorise la caméra.
Nouvelle illustration vectorielle du téléphone scannant une conserve. Texte : « Scannez comme à une caisse. Un bip = une entrée en stock automatique sans autre validation. »
Le bip de réussite intervient après l’ajout au stock, pas au simple décodage. Une référence introuvable n’est pas ajoutée automatiquement : utilisez la saisie manuelle. Les nouvelles recherches nécessitent Internet ; les références déjà mémorisées peuvent être réutilisées.
Suppression de l’import de photos, de la dictée multiple, du guide commercial de support de téléphone et des anciennes consignes d’ouverture dans un nouvel onglet pour scanner.
Aucune DLC/DDM n’est déduite d’une date de scan, pour l’eau fermée, les conserves, produits secs, lait UHT, produits frais ou surgelés. Sans date réelle : « Date à vérifier sur l’emballage ». L’ajout reste possible sans date. Date de scan, date d’ouverture, DLC/DDM et rappel personnel sont distincts.
Les anciens rappels marqués rotationSource=estimated sont retirés ; les dates d’étiquette et rappels personnels sont conservés. Une ancienne date dépourvue d’indication de source n’est pas effacée arbitrairement.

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
