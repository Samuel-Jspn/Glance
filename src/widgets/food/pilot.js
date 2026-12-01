import { openPilotStore } from "./pilot-store.js";
import { foodWidget } from "./widget.js";
import { showEntryForm } from "../../views/food/entry.js";

import { newEntry } from "./intake.js";

const openStore = () => openPilotStore(FileManager.local());

if (config.runsInWidget || config.runsInAccessoryWidget) {
  let totals = null;
  try {
    totals = openStore().totals();
  } catch (error) {
    console.warn("Lecture des essais impossible. " + error.message);
  }
  Script.setWidget(foodWidget(config.widgetFamily, totals));
} else {
  let notice = "";
  while (true) {
    const prompt = new Alert();
    prompt.title = "Food Tracker - Essai";
    let store;
    try {
      store = openStore();
      const totals = store.totals();
      prompt.message = [notice, totals.total + " g · Rose " + totals.rose + " g · Bleu " + totals.bleu + " g"].filter(Boolean).join("\n");
    } catch (error) {
      prompt.message = "Lecture impossible. " + error.message;
      prompt.addCancelAction("Fermer");
      await prompt.presentAlert();
      break;
    }
    prompt.addTextField("Quantité en grammes", "");
    prompt.addAction("Ajouter en Rose");
    prompt.addAction("Ajouter en Bleu");
    prompt.addAction("Formulaire détaillé");
    prompt.addCancelAction("Fermer");
    const choice = await prompt.presentAlert();
    if (choice < 0) break;
    if (choice === 2) {
      try {
        await showEntryForm(openStore);
        break;
      } catch (error) {
        notice = "Ouverture du formulaire impossible. " + error.message;
        continue;
      }
    }
    try {
      const entry = newEntry(choice === 0 ? "rose" : "bleu", prompt.textFieldValue(0), UUID.string(), new Date());
      store.add(entry);
      notice = "Ajout enregistré.";
    } catch (error) {
      notice = error.message;
    }
  }
}
Script.complete();
