# Smart Agenda sur iPhone

Importe [SmartAgenda.scriptable](../dist/SmartAgenda.scriptable?raw=true) dans Scriptable puis ouvre **Smart Agenda**. Au premier lancement, le planning est vide. **Modifier le planning** ouvre un éditeur JSON local. Le bouton d’exemple remplit le brouillon avec un poste fictif pour l’heure en cours et un autre pour l’heure suivante. **Rétablir mon brouillon** annule le préremplissage. Touche **Enregistrer** pour appliquer tes changements. Une erreur de format ou un chevauchement laisse le planning enregistré intact.

Chaque jour utilise une clé anglaise, de monday à sunday. Renseigne start et end en HH:MM, post pour le nom complet et shortLabel pour une abréviation facultative. Une fin antérieure au début prolonge le poste jusqu’au lendemain. Les créneaux consécutifs peuvent partager la même heure de transition.

Dans la personnalisation de l’écran verrouillé, ajoute un widget Scriptable et sélectionne **Smart Agenda**. Le cercle affiche début, fin et poste court. Le rectangle et le format textuel utilisent le nom complet. Le toucher ouvre la journée avec les créneaux terminés, actuel et suivant.

Pour tester immédiatement, charge et enregistre l’exemple. Contrôle le résultat dans l’app puis sur le verrouillage après actualisation. iOS choisit quand appliquer la demande de rafraîchissement. Les modifications restent dans Glance-Agenda/schedule.json sous FileManager.local() et survivent au remplacement du script.
