# Prototype : transport et relais de colis inter-agences

Prototype interactif en React pour tester quatre espaces : suivi client, agence / entrepôt, transporteur et administration.

Le nom « Votre enseigne », les couleurs, les agences et les tarifs sont provisoires. Toutes les données sont fictives.

## Parcours à essayer

1. **Agence, Nouveau colis** : « Remplir avec un exemple », puis enregistrer. L'étiquette 10×15 et le reçu client s'affichent.
2. **Agence, Stock** : sélectionner les colis et publier un lot vers `HUB-01`.
3. **Transporteur** : prendre le lot, scanner le chargement, valider le dépôt.
4. **Agence, Scanner** : agent entrepôt pour le dispatch, puis agent Lyon pour l'arrivée et le retrait.

Des boutons simulent les scans si vous n'avez pas de douchette.

## Limites

- Les données restent dans le navigateur de chaque personne : rien n'est partagé entre appareils.
- Il n'y a pas de vraie connexion ni de serveur. Les notifications sont simulées.
- N'y saisissez pas de vraies informations de clients.

## Fichiers

| Fichier | Contenu |
| --- | --- |
| `index.html` | Page et bibliothèques |
| `styles.css` | Couleurs (premier bloc) et mise en page |
| `core.js` | Règles métier : prix, statuts, scans, lots, droits par rôle |
| `ui.js` | Nom de l'application, étiquette, QR codes, scan |
| `app.js` | Écrans des quatre espaces |

Aucune compilation. En local : `python3 -m http.server`, puis ouvrir `http://localhost:8000`. Tests des règles : `node tests/regles.test.js`.
