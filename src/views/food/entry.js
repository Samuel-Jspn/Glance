import html from "./form.html";
import { newEntry } from "../../widgets/food/intake.js";

export async function showEntryForm(openStore) {
  const view = new WebView();
  const store = openStore();
  let totals = store.totals();
  let ticket;
  let rendering = Promise.resolve();

  function render(message = "") {
    ticket = UUID.string();
    const page = html
      .replace("{{total}}", totals.total)
      .replace("{{rose}}", totals.rose)
      .replace("{{bleu}}", totals.bleu)
      .replace("{{ticket}}", ticket)
      .replace("{{message}}", message);
    return view.loadHTML(page);
  }

  view.shouldAllowRequest = (request) => {
    const url = request.url;
    if (!url.startsWith("glance-food:")) return true;
    const match = /^glance-food:\/\/add\/([a-z0-9-]+)\/(rose|bleu)\/([0-9]+)$/i.exec(url);
    if (!match || match[1] !== ticket) return false;
    ticket = null;
    let message;
    try {
      const entry = newEntry(match[2], match[3], match[1], new Date());
      totals = store.add(entry);
      message = "Ajout enregistré.";
    } catch {
      message = "Ajout impossible. Vérifie la quantité et le stockage.";
    }
    rendering = rendering.then(() => render(message));
    return false;
  };

  await render();
  await view.present(true);
  await rendering;
}
