import html from "./form.html";
import { newEntry } from "../../widgets/food/intake.js";

export async function showEntryForm(openStore) {
  const view = new WebView();
  await view.loadHTML(html);
  function show(totals, message = "", saved = false) {
    const state = JSON.stringify({ totals, message, saved });
    return view.evaluateJavaScript("window.showState(" + state + "); true");
  }

  let store;
  let totals;
  try {
    store = openStore();
    totals = store.totals();
  } catch {
    await show(null, "Lecture impossible. Rouvre le script pour réessayer.");
    await view.present();
    return;
  }

  await show(totals);
  const dismissed = view.present().then(() => null);
  while (true) {
    const input = await Promise.race([
      dismissed,
      view.evaluateJavaScript("window.waitForAdd(completion)", true),
    ]);
    if (input === null) return;
    let message;
    let saved = false;
    try {
      const entry = newEntry(
        input.category,
        input.grams,
        UUID.string(),
        new Date()
      );
      totals = store.add(entry);
      message = "Ajout enregistré · " + entry.grams + " g · " + entry.category;
      saved = true;
    } catch (error) {
      message = "Ajout impossible. " + error.message;
    }
    await show(totals, message, saved);
  }
}
