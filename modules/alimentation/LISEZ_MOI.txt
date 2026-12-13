MISE À JOUR — 13 décembre 2026
Alimentation 3.9 ; Mon Ankira 0.14.0.
Mon Ankira contient Alimentation 3.9, Eau 3.23 et Plan72h 4.6.

1. Décompressez l'archive de l'application concernée.
2. Remplacez TOUT le contenu à la racine du dépôt GitHub existant, sous-dossiers compris. index.html reste directement à la racine : ne déposez pas le dossier englobant ni le fichier ZIP lui-même.
3. Pour Mon Ankira, remplacez aussi le dossier modules complet. L'application Alimentation autonome se met à jour séparément avec son archive.
4. Attendez la fin du déploiement GitHub Pages. Ouvrez ensuite la PWA en ligne pour installer la mise à jour ; fermez puis rouvrez l'application. Versions et caches PWA actualisés. Ne videz pas les données du site : elles contiennent votre stock et vos réglages.
5. Vérifiez l'objectif de jours, les quantités d'eau et une demande réelle au conseiller avec un compte client autorisé.

SUPABASE
Cette évolution Alimentation utilise le contrat existant alimentation / stock_analysis dans ankira-accompagnement V28/V29. Aucun nouveau script SQL ni nouvelle fonction n'est nécessaire pour Alimentation si ce circuit fonctionne déjà.
L'identité est vérifiée par code e-mail ; le compte doit déjà être autorisé dans Supabase. L'envoi n'est confirmé à l'écran qu'après confirmation du serveur. Aucun compte de production n'a été utilisé pour les tests de cette livraison.
Le fichier CONFIG_SUPABASE.sql déjà fourni avec Mon Ankira concerne la précédente évolution Eau / water_advice. S'il a déjà été exécuté, inutile de le rejouer pour cette évolution Alimentation.

DONNÉES PARTAGÉES
Eau et Alimentation doivent être accessibles depuis la même origine HTTPS et le même navigateur pour partager l'inventaire d'eau. Les modules intégrés à Mon Ankira garantissent cette origine commune. Un domaine différent ou un autre appareil ne partage pas automatiquement ces données locales.
Les litres repris sont uniquement ceux des réserves déclarées Eau potable dans Eau. Les bouteilles présentes dans Alimentation ne sont pas ajoutées une seconde fois. Une source absente ou incomplète apparaît « À renseigner », sans être présentée comme un zéro vérifié. Les anciennes saisies d'eau restent archivées dans les données.

CHANGEMENTS
- Objectif de réserve de 1 à 365 jours dans la vue d'ensemble, sous le nombre de références : choix rapides et durée personnalisée. Objectif déjà enregistré repris, sinon « Objectif à définir ».
- Composition en pourcentage des calories connues par famille, dans la vue d'ensemble avant la prochaine mission et dans Faire le point. Poissons et légumineuses séparés ; eau et alimentation animale hors de cette répartition.
- Conseils et compléments fondés sur le foyer, la durée et les données utilisables. Quantités sèches et nettes consommables/égouttées séparées ; aucune conversion de cuisson ou égouttage inventée. Les fiches permettent de préciser la famille, la base du poids et un poids net égoutté différent du poids saisi.
- Compléments génériques en kg de votre choix : aperçu, cases de sélection et quantités modifiables. Répéter l'ajout ne duplique pas une même famille et une même base. Les quantités déjà approuvées sont conservées tant que l'utilisateur ne les met pas explicitement à jour. Elles n'augmentent jamais le stock.
- Les besoins libres et les objectifs existants par produit sont conservés séparément : leur format libre ne permet pas une déduction automatique fiable de tous les recouvrements. Un message invite à les vérifier avant achat. Les anciennes propositions automatiques de l'étude sont archivées et consultables dans la liste de courses.
- Un seul bouton Contacter mon conseiller dans la rubrique d'étude. Huit sujets sélectionnables, texte prérempli modifiable, authentification, envoi privé au circuit existant. Plus d'ouverture de messagerie ni de téléchargement technique dans ce parcours.
