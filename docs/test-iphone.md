# Essayer Food Tracker sur l’iPhone

Cet essai sert à vérifier le cercle de l’écran verrouillé, le toucher et la lecture du même total dans l’app et le widget. Utilise des quantités fictives. Les ajouts restent dans un dossier d’essai sur cet iPhone. Les journées et leur historique seront disponibles dans la version de suivi.

## Installer le script

1. Installe et ouvre [Scriptable sur l’App Store](https://apps.apple.com/fr/app/scriptable/id1405459188).
2. Depuis Safari, télécharge [FoodTracker-Pilot.scriptable](../dist/FoodTracker-Pilot.scriptable?raw=true). Si Safari affiche le texte du fichier, maintiens le lien et choisis l’option de téléchargement.
3. Dans **Fichiers → Téléchargements**, ouvre le fichier avec Scriptable, ou utilise **Partager → Scriptable**. Confirme l’ajout et lance **Food Tracker - Essai** une fois. Une fenêtre Scriptable affiche le total et un champ en grammes. Entre une quantité puis touche **Ajouter en Rose** ou **Ajouter en Bleu**. **Formulaire détaillé** ouvre la vue avec les raccourcis.

**Si l’import ne s’affiche pas**, ouvre le [JavaScript complet](../dist/FoodTracker-Pilot.js) sur GitHub, copie le contenu brut du fichier, puis touche **+** dans Scriptable. Colle le code, nomme le script **Food Tracker - Essai**, puis lance-le. Ces deux méthodes installent le même programme.

## Ajouter le cercle

1. Appui long sur l’écran verrouillé → **Personnaliser** → **Écran verrouillé**.
2. Touche la zone sous l’heure, choisis **Scriptable**, puis le widget circulaire.
3. Ferme le sélecteur. Pendant la personnalisation, touche le cercle ajouté, choisis **Food Tracker - Essai** dans le champ du script et valide. Laisse le paramètre du widget vide.

## Vérifier le résultat

| Manipulation                                                                    | Résultat attendu                                                                                                                                                |
| ------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Touche le widget et déverrouille l’iPhone si iOS le demande.                    | La saisie Rose/Bleu s’ouvre directement dans Scriptable.                                                                                                        |
| Note les totaux de départ. Ouvre **Formulaire détaillé**, choisis Rose, puis touche **5 g**.                   | Le champ affiche 5 et les totaux restent identiques.                                                                                                            |
| Remplace 5 par **25**, puis touche **Ajouter**. Choisis Bleu et ajoute **17**.  | La saisie affiche immédiatement 42 g sur une installation neuve, avec 25 g Rose et 17 g Bleu. Sur un essai repris, ces valeurs s’ajoutent aux totaux de départ. |
| Essaie 0, 1,5 et 1.5.                                                           | La saisie refuse ces trois valeurs et conserve les totaux.                                                                                                      |
| Ferme la vue, quitte Scriptable, passe en mode avion et relance le script.      | Les trois valeurs sont encore présentes.                                                                                                                        |
| Reviens à l’écran verrouillé et vérifie le cercle après une actualisation iOS.  | Le total est au-dessus du trait, Rose et R à gauche, Bleu et B à droite. Les valeurs correspondent à l’app.                                                     |
| Essaie deux teintes d’horloge et, si possible, un fond clair et un fond sombre. | Le cercle suit la teinte, son fond reste transparent et ses chiffres restent lisibles.                                                                          |

Le widget demande un prochain passage après cinq minutes. iOS choisit l’heure effective. Un ancien total à l’écran suivi d’un total correct à la réouverture permet de distinguer un retard d’affichage d’une perte de saisie. Si l’app relit correctement ses chiffres mais que le widget reste différent après une nouvelle exécution du widget, signale les deux valeurs. Un tiret avec « Ouvrir » signale une erreur de lecture.

Pour consigner le résultat, indique les versions d’iOS et de Scriptable, la méthode d’installation et la première étape qui diffère du tableau. Une capture recadrée du cercle suffit pour un problème de lisibilité. [Suivi du test sur iPhone](https://github.com/Samuel-Jspn/Glance/issues/3)

Les contrôles Node utilisent des doublures de Scriptable. Le rendu, l’import par partage, la persistance entre processus et le comportement de l’écran verrouillé restent à vérifier sur appareil. [Guide Apple des widgets](https://support.apple.com/fr-fr/118610) · [Aperçus et actualisation Scriptable](https://scriptable.app/docs/reference/listwidget/)
