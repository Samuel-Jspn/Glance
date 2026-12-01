# Tester Smart Weather

Importe [SmartWeather.scriptable](../dist/SmartWeather.scriptable?raw=true) dans Scriptable puis lance **Smart Weather** une première fois. Autorise la localisation si tu souhaites utiliser ta position. La page affiche la provenance géographique, le dernier bulletin et les six heures suivantes. **Actualiser maintenant** demande une nouvelle prévision.

Sur l’écran verrouillé, ajoute un autre widget Scriptable et sélectionne **Smart Weather**. Le cercle, le rectangle et le texte utilisent la même prévision. Touche le widget pour consulter le détail.

Les coordonnées arrondies sont transmises à Open-Meteo pour la prévision. Le script garde localement la dernière position, le bulletin et les seuils dans le dossier Glance-Weather. Pour personnaliser les valeurs avant installation, adapte config/weather.example.json puis reconstruis le script. Une configuration locale existante est prioritaire.

Le bulletin est réutilisé pendant 15 minutes. Après un échec réseau, le dernier bulletin peut être affiché avec son emplacement d’origine. Il est marqué ancien après une heure et écarté après trois heures. iOS décide du moment du rafraîchissement. Les heures de pluie ou d’orage sont des estimations issues des modèles. [Open-Meteo](https://open-meteo.com/en/docs/meteofrance-api)

À vérifier sur iPhone : autorisation GPS, chiffres et pictogramme dans le cercle, toucher, bouton d’actualisation, puis réouverture en mode avion après un premier chargement.
