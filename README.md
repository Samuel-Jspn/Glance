# Glance

Glance réunit trois widgets Scriptable à poser individuellement sur l’écran verrouillé de l’iPhone. Chacun ouvre sa propre vue au toucher. Le premier que tu peux essayer est **Food Tracker**.

## Essayer Food Tracker

Le pilote enregistre des prises fictives Rose et Bleu, puis affiche leur somme dans le cercle. Avec 25 g Rose et 17 g Bleu, tu dois lire **42g** au-dessus du trait, puis **25 / 17** et **R / B**. La saisie fonctionne hors ligne. Le dossier d’essai est distinct du futur journal alimentaire.

[Télécharger pour Scriptable](https://github.com/Samuel-Jspn/Glance/raw/d82602ccc799c0c0198f0687c6025a47f21e36d5/dist/FoodTracker-Pilot.scriptable) · [Guide du test sur iPhone](https://github.com/Samuel-Jspn/Glance/blob/d82602ccc799c0c0198f0687c6025a47f21e36d5/docs/test-iphone.md) · [Signaler le résultat](https://github.com/Samuel-Jspn/Glance/issues/3)

## Les trois widgets

| Widget            | Usage prévu                                                                                                                   | Avancement                                                                                                                                                            |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Smart Weather** | Montrer la condition météo prioritaire, par exemple la fin estimée de la pluie ou une rafale.                                 | Spécification prête. [Issue météo](https://github.com/Samuel-Jspn/Glance/issues/4)                                                                                    |
| **Smart Agenda**  | Lire le créneau complet et le poste actuel ou suivant dans un planning fixe local.                                            | Spécification prête. [Issue agenda](https://github.com/Samuel-Jspn/Glance/issues/5)                                                                                   |
| **Food Tracker**  | Additionner les prises Rose/Bleu et ouvrir la saisie au toucher. La journée alimentaire sera clôturée manuellement au réveil. | Pilote circulaire à tester. [Sessions](https://github.com/Samuel-Jspn/Glance/issues/6) · [Historique et statistiques](https://github.com/Samuel-Jspn/Glance/issues/7) |

**Glance Manager** sera le script de gestion à lancer dans l’app. Il installera les versions stables, proposera leurs mises à jour et permettra de sauvegarder ou restaurer les données. [Installation et mises à jour](https://github.com/Samuel-Jspn/Glance/issues/8) · [Sauvegardes](https://github.com/Samuel-Jspn/Glance/issues/9)

## Comment les scripts fonctionnent

- **Sur l’écran verrouillé**, Scriptable exécute le point d’entrée du widget choisi. `ListWidget` expose les formats circulaire, rectangulaire et textuel. Le pilote laisse iOS appliquer sa teinte. Son URL relance le même script dans l’app pour présenter la saisie HTML. L’aperçu dans Scriptable est approximatif, et iOS décide de l’instant effectif du rafraîchissement. [Formats et actualisation](https://scriptable.app/docs/reference/listwidget/) · [Liens vers un script](https://scriptable.app/docs/reference/urlscheme/) · [WebView](https://scriptable.app/docs/reference/webview/)
- **Sur l’iPhone**, le pilote utilise `FileManager.local().documentsDirectory()` et son propre sous-dossier `Glance-Pilot-Food-v1`. Chaque prise confirmée occupe un fichier JSON. Les chiffres affichés se recalculent à la lecture. Scriptable peut aussi ranger le _code_ dans iCloud selon son réglage. Le pilote choisit explicitement le stockage local pour les _saisies_. Le test sur appareil vérifie la lecture entre l’app et l’extension. [Stockage Scriptable](https://scriptable.app/docs/reference/filemanager/)
- **Dans le dépôt**, la logique de calcul vit dans `src/widgets/food/`, le rendu partagé dans `src/core/` et la saisie dans `src/views/food/`. L’outil de construction assemble ces modules et le HTML en un script JavaScript autonome pour l’iPhone. Le fichier `.scriptable` contient le même code et son nom d’importation.
- **Pour la météo**, l’intégration prévue commence par les modèles Météo-France d’Open-Meteo. Le pas de 15 minutes et les champs disponibles dépendent du modèle et du lieu. La phase météo vérifiera la résolution de chaque variable avant d’annoncer un horaire estimé. [Documentation des modèles](https://open-meteo.com/en/docs/meteofrance-api)
- **Pour les versions stables**, le futur Manager consultera GitHub Releases. L’installation demandera confirmation après vérification du manifeste, avec sauvegarde et retour à la version précédente en cas d’échec. Il faudra vérifier sur iPhone qu’un script écrit dans le répertoire actif de Scriptable apparaît dans le sélecteur, avec et sans iCloud. Le pilote dispose d’un import manuel utilisable dès maintenant. [API des releases](https://docs.github.com/en/rest/releases/releases#get-the-latest-release)

## Développer et vérifier le pilote

Sur la révision du pilote, utilise Node.js 22 ou plus récent. La CI utilise Node.js 24. Node et esbuild servent uniquement sur la machine de développement.

```sh
npm ci
npm run build
npm run check
```

`build` régénère les deux fichiers de `dist/`. `check` les compare aux sources, puis exécute les tests Node. Ces tests couvrent les calculs, la persistance et les chemins d’exécution avec des doublures de Scriptable. La recette iPhone couvre l’import, le toucher, la teinte, l’actualisation et la lecture hors ligne sur appareil.

Le dépôt accueille le code, les exemples fictifs et les tests. Conserve planning, positions, prises et sauvegardes personnels sur le téléphone. [Contribuer](CONTRIBUTING.md) · [Suivre le projet](https://github.com/Samuel-Jspn/Glance/issues)

## Licence

Le choix de la licence reste ouvert.
