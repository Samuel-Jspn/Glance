# Food Tracker sur iPhone

Importe [FoodTracker.scriptable](../dist/FoodTracker.scriptable?raw=true) dans Scriptable puis ouvre **Food Tracker**. Les données de **Food Tracker - Essai** restent dans le pilote. Pour passer au journal, sélectionne **Food Tracker** dans la configuration du widget existant.

La première ouverture démarre une journée. Choisis Rose ou Bleu, saisis une quantité entière positive ou utilise 1, 5, 10 ou 15 g, puis valide. Chaque prise a son heure et peut être corrigée ou supprimée.

Au réveil, ajoute les grammes consommés pendant la nuit **avant** de toucher **Nouvelle journée**. La clôture demande une confirmation. Pour une journée vide, choisis entre absence de données et zéro confirmé.

L’historique propose 7, 14, 30 jours et toute la période. Les barres comparent les parts Rose/Bleu dans le temps. Les statistiques utilisent les journées terminées renseignées. Déplie une journée pour corriger ses prises ou en ajouter une oubliée.

Le journal et sa copie de secours restent dans le dossier local Glance-Food. Chaque modification est publiée sous un identifiant unique après vérification d’une écriture temporaire. Une clôture constitue une seule opération. Le gestionnaire d’export et de restauration reste prévu dans la phase Glance Manager.
