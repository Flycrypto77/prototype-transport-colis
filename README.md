# Prototype : transport et relais de colis entre l'Europe et le Maroc

Prototype interactif en React. La page principale est destinée aux particuliers : suivi, calcul de prix et carte des agences. Le **menu** donne accès à l'**espace professionnel** : agence ou entrepôt, transporteur, administration.

Le nom « Votre enseigne », les agences, les tarifs et les taux de change sont provisoires. Toutes les données sont fictives.

## Parcours à essayer

Les étapes 1 à 7 commencent par **Menu, Espace professionnel**.

1. **Agence, Guichet** : « Remplir avec un exemple », puis « Encaisser et valider ». Une étiquette par colis et un seul reçu pour le client.
2. **Agence, Stock** : « Tout envoyer vers HUB-01 », puis « Publier dans la bourse ».
3. **Transporteur** : prendre le lot, scanner le chargement, puis scanner et valider le dépôt.
4. **Agence, Scanner** : agent entrepôt (Dispatch, puis Départ), puis agent Casablanca (Arrivée, puis Retrait client).
5. **Imprévus** : ouvrir un colis depuis Stock ou Envois pour l'annuler, le corriger, ou signaler un problème.
6. **Agence, Caisse** : encaissements et remboursements du jour, dans la monnaie de l'agence.
7. **Admin, Tarifs** : prix au kilo par pays, prix minimum, taux de change.

Le téléphone sert de lecteur (bouton « Scanner avec le téléphone »). Une douchette USB marche aussi, et des boutons simulent les scans.

## Essayer un nom

Le bandeau du haut change le nom partout, reçus compris. Lien direct : `?nom=Qantara`. Une fois le nom choisi, l'écrire dans `ui.js` (`APP_NAME`) et retirer `NameBar` de `app.js`.

## Limites

- Les données restent dans le navigateur de chaque personne : rien n'est partagé entre appareils.
- Il n'y a pas de vraie connexion ni de serveur. Les notifications sont simulées ; WhatsApp s'ouvre avec un message prêt, que l'agent envoie lui-même.
- Les formalités de douane sont faites par les agences de départ et d'arrivée, en dehors de l'application. Le contenu et la valeur sont des notes facultatives.
- N'y saisissez pas de vraies informations de clients.

## Fichiers

| Fichier | Contenu |
| --- | --- |
| `index.html` | Page et bibliothèques |
| `styles.css` | Style Zellige (premier bloc) et mise en page |
| `core.js` | Règles métier : prix, caisse, statuts, scans, lots, imprévus, droits par rôle |
| `carte.js` | Fond de carte (Natural Earth, domaine public) et position des villes |
| `ui.js` | Nom de l'application, étiquette, reçu, QR codes, scan, carte |
| `app.js` | Écrans des quatre espaces |

Avant chaque envoi sur GitHub, lancer `./version.sh` : la page se recharge alors d'elle-même chez ceux qui ont l'ancienne version.

Aucune compilation. En local : `python3 -m http.server`, puis ouvrir `http://localhost:8000`. Tests des règles : `node tests/regles.test.js`.
