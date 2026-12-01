import { openPilotStore } from "./pilot-store.js";
import { foodWidget } from "./widget.js";
import { showEntryForm } from "../../views/food/entry.js";

const openStore = () => openPilotStore(FileManager.local());

if (config.runsInWidget || config.runsInAccessoryWidget) {
  let totals = null;
  try {
    totals = openStore().totals();
  } catch (error) {
    console.warn("Lecture des essais impossible. " + error.message);
  }
  Script.setWidget(foodWidget(config.widgetFamily, totals));
} else if (config.runsInApp) {
  await showEntryForm(openStore);
}
Script.complete();
