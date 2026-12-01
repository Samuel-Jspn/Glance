// Food Tracker - Essai | Glance | Données de test uniquement.

// src/widgets/food/intake.js
function gramsFromInput(value) {
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) {
    throw new Error("Saisis un nombre entier de grammes supérieur à zéro.");
  }
  const grams = Number(value);
  if (!Number.isSafeInteger(grams) || grams < 1) {
    throw new Error("La quantité doit être un entier positif représentable.");
  }
  return grams;
}
function isCategory(value) {
  return value === "rose" || value === "bleu";
}
function newEntry(category, input, id, now) {
  if (!isCategory(category)) throw new Error("Choisis Rose ou Bleu.");
  return {
    schemaVersion: 1,
    id,
    category,
    grams: gramsFromInput(input),
    recordedAt: now.toISOString()
  };
}
function validateEntry(entry) {
  if (entry?.schemaVersion !== 1 || typeof entry.id !== "string" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(entry.id) || !isCategory(entry.category) || !Number.isSafeInteger(entry.grams) || entry.grams < 1 || typeof entry.recordedAt !== "string" || !Number.isFinite(Date.parse(entry.recordedAt))) {
    throw new Error("Une prise d’essai est illisible ou de version inconnue.");
  }
}
function totalsFor(entries) {
  const totals = { rose: 0, bleu: 0, total: 0 };
  for (const entry of entries) {
    validateEntry(entry);
    totals[entry.category] += entry.grams;
    totals.total += entry.grams;
  }
  if (!Number.isSafeInteger(totals.total)) {
    throw new Error("Le total dépasse la précision disponible.");
  }
  return totals;
}

// src/widgets/food/pilot-store.js
function openPilotStore(files) {
  const folder = files.joinPath(
    files.documentsDirectory(),
    "Glance-Pilot-Food-v1"
  );
  const path = (name) => files.joinPath(folder, name);
  function entries() {
    if (!files.fileExists(folder)) return [];
    const savedNames = files.listContents(folder).filter((name) => name.endsWith(".json"));
    return savedNames.map((name) => {
      const entry = JSON.parse(files.readString(path(name)));
      validateEntry(entry);
      if (name !== entry.id + ".json")
        throw new Error("Identifiant de prise incohérent.");
      return entry;
    });
  }
  function add(entry) {
    validateEntry(entry);
    if (!files.fileExists(folder)) files.createDirectory(folder, true);
    const saved = path(entry.id + ".json");
    const current = entries();
    const previous = current.find((item) => item.id === entry.id);
    if (previous) {
      if (previous.category !== entry.category || previous.grams !== entry.grams || previous.recordedAt !== entry.recordedAt) {
        throw new Error("Cet identifiant désigne déjà une autre prise.");
      }
      return totalsFor(current);
    }
    const nextTotals = totalsFor([...current, entry]);
    const pending = path(entry.id + ".part");
    const content = JSON.stringify(entry);
    files.writeString(pending, content);
    if (files.readString(pending) !== content) {
      throw new Error("Écriture incomplète. La prise n’a pas été ajoutée.");
    }
    files.move(pending, saved);
    return nextTotals;
  }
  return { totals: () => totalsFor(entries()), add };
}

// src/core/accessory.js
function centeredRow(parent, populate) {
  const row = parent.addStack();
  row.layoutHorizontally();
  row.addSpacer();
  populate(row);
  row.addSpacer();
}
function singleLine(container, value, font) {
  const text = container.addText(value);
  text.font = font;
  text.lineLimit = 1;
  text.minimumScaleFactor = 0.65;
  return text;
}
function accessory() {
  const widget = new ListWidget();
  widget.addAccessoryWidgetBackground = false;
  widget.url = URLScheme.forRunningScript();
  return widget;
}

// src/widgets/food/widget.js
function portionColumn(parent, amount, label) {
  const column = parent.addStack();
  column.layoutVertically();
  column.size = new Size(21, 0);
  centeredRow(
    column,
    (row) => singleLine(row, String(amount), Font.mediumSystemFont(10))
  );
  centeredRow(column, (row) => {
    singleLine(row, label, Font.systemFont(8)).textOpacity = 0.85;
  });
}
function circular(widget, totals) {
  const stroke = new Color("#ffffff", 0.52);
  widget.setPadding(0, 0, 0, 0);
  widget.addSpacer();
  centeredRow(widget, (row) => {
    const circle = row.addStack();
    circle.layoutVertically();
    circle.size = new Size(58, 58);
    circle.cornerRadius = 29;
    circle.borderWidth = 0.8;
    circle.borderColor = stroke;
    circle.setPadding(2, 2, 2, 2);
    circle.addSpacer();
    centeredRow(circle, (line) => {
      singleLine(
        line,
        totals ? totals.total + "g" : "—",
        Font.boldSystemFont(17)
      );
    });
    if (totals) {
      centeredRow(circle, (line) => {
        const divider = line.addStack();
        divider.size = new Size(34, 1);
        divider.backgroundColor = stroke;
      });
      centeredRow(circle, (line) => {
        portionColumn(line, totals.rose, "R");
        portionColumn(line, totals.bleu, "B");
      });
    } else {
      centeredRow(
        circle,
        (line) => singleLine(line, "Ouvrir", Font.systemFont(9))
      );
    }
    circle.addSpacer();
  });
  widget.addSpacer();
}
function foodWidget(family, totals) {
  const widget = accessory();
  if (family === "accessoryCircular") {
    circular(widget, totals);
  } else if (family === "accessoryInline") {
    widget.addText(
      totals ? totals.total + " g · R " + totals.rose + " · B " + totals.bleu : "— · Saisie indisponible"
    );
  } else {
    singleLine(
      widget,
      totals ? totals.total + " g" : "—",
      Font.boldSystemFont(17)
    );
    singleLine(
      widget,
      totals ? "R " + totals.rose + " g   B " + totals.bleu + " g" : "Ouvrir la saisie",
      Font.systemFont(12)
    );
  }
  widget.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1e3);
  return widget;
}

// src/views/food/form.html
var form_default = '<!doctype html>\n<html lang="fr">\n  <head>\n    <meta charset="utf-8" />\n    <meta\n      name="viewport"\n      content="width=device-width, initial-scale=1, viewport-fit=cover" />\n    <meta name="color-scheme" content="light dark" />\n    <title>Food Tracker · Essai</title>\n    <style>\n      :root {\n        color-scheme: light dark;\n        --bg: #f2f2f7;\n        --card: white;\n        --ink: #17171b;\n        --muted: #585861;\n        --line: #c4c4cc;\n        --rose: #a02457;\n        --bleu: #155eb0;\n      }\n      @media (prefers-color-scheme: dark) {\n        :root {\n          --bg: #111114;\n          --card: #202024;\n          --ink: #f7f7fa;\n          --muted: #b1b1b9;\n          --line: #52525b;\n          --rose: #ff93b9;\n          --bleu: #8cbeff;\n        }\n      }\n      * {\n        box-sizing: border-box;\n      }\n      body {\n        margin: 0;\n        background: var(--bg);\n        color: var(--ink);\n        font:\n          1rem/1.45 -apple-system,\n          BlinkMacSystemFont,\n          sans-serif;\n      }\n      main {\n        max-width: 32rem;\n        margin: auto;\n        padding: 1.2rem max(1.1rem, env(safe-area-inset-right))\n          max(2rem, env(safe-area-inset-bottom))\n          max(1.1rem, env(safe-area-inset-left));\n      }\n      h1 {\n        font-size: 1.8rem;\n        letter-spacing: -0.035em;\n        margin: 0;\n      }\n      .note,\n      #status {\n        color: var(--muted);\n        font-size: 0.94rem;\n      }\n      .note {\n        margin: 0.15rem 0 1.4rem;\n      }\n      h2,\n      legend,\n      label[for="grams"] {\n        font-size: 1rem;\n        font-weight: 600;\n      }\n      h2 {\n        margin: 0;\n      }\n      #total {\n        font-size: 2.85rem;\n        font-weight: 700;\n        font-variant-numeric: tabular-nums;\n        line-height: 1.2;\n        margin-bottom: 1.25rem;\n        overflow-wrap: anywhere;\n      }\n      fieldset {\n        border: 0;\n        margin: 0 0 1rem;\n        padding: 0;\n        min-width: 0;\n      }\n      legend {\n        margin-bottom: 0.45rem;\n      }\n      .categories {\n        display: grid;\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n        gap: 0.55rem;\n      }\n      .choice {\n        display: grid;\n        grid-template-columns: 1fr auto;\n        align-items: center;\n        padding: 0.7rem 0.8rem;\n        border: 1px solid var(--line);\n        border-radius: 0.85rem;\n        background: var(--card);\n      }\n      .choice:has(input:checked) {\n        border-color: currentColor;\n        outline: 1px solid currentColor;\n      }\n      .rose {\n        color: var(--rose);\n      }\n      .bleu {\n        color: var(--bleu);\n      }\n      .choice input {\n        accent-color: currentColor;\n        width: 1.1rem;\n        height: 1.1rem;\n      }\n      .choice output {\n        grid-column: 1/-1;\n        color: var(--ink);\n        font-size: 1.25rem;\n        font-weight: 600;\n        overflow-wrap: anywhere;\n      }\n      #grams {\n        display: block;\n        width: 100%;\n        margin: 0.4rem 0 0.6rem;\n        padding: 0.7rem 0.8rem;\n        border: 1px solid var(--line);\n        background: var(--card);\n        color: var(--ink);\n        border-radius: 0.7rem;\n        font: inherit;\n      }\n      .quick {\n        display: grid;\n        grid-template-columns: repeat(4, 1fr);\n        gap: 0.45rem;\n      }\n      button {\n        min-height: 44px;\n        border: 1px solid var(--line);\n        background: var(--card);\n        color: var(--ink);\n        border-radius: 0.7rem;\n        font: inherit;\n        font-weight: 600;\n      }\n      button:focus-visible,\n      input:focus-visible {\n        outline: 2px solid currentColor;\n        outline-offset: 2px;\n      }\n      #add {\n        margin-top: 0.9rem;\n        width: 100%;\n        color: var(--card);\n        background: var(--ink);\n        border-color: var(--ink);\n      }\n      #add:disabled {\n        opacity: 0.48;\n      }\n      #status {\n        min-height: 1.5em;\n        margin-bottom: 0;\n      }\n    </style>\n  </head>\n  <body>\n    <main>\n      <h1>Food Tracker</h1>\n      <p class="note">Essai local · Utilise des quantités fictives.</p>\n      <h2>Total des essais</h2>\n      <div id="total">—</div>\n      <form id="form">\n        <fieldset>\n          <legend>Catégorie</legend>\n          <div class="categories">\n            <label class="choice rose"\n              ><span>Rose</span\n              ><input\n                type="radio"\n                name="category"\n                value="rose"\n                checked /><output id="rose">—</output></label\n            >\n            <label class="choice bleu"\n              ><span>Bleu</span\n              ><input type="radio" name="category" value="bleu" /><output\n                id="bleu"\n                >—</output\n              ></label\n            >\n          </div>\n        </fieldset>\n        <label for="grams">Quantité en grammes</label>\n        <input\n          id="grams"\n          name="grams"\n          type="text"\n          inputmode="numeric"\n          pattern="[0-9]*[1-9][0-9]*"\n          required\n          autocomplete="off" />\n        <div class="quick" aria-label="Quantités rapides">\n          <button type="button" value="1">1 g</button\n          ><button type="button" value="5">5 g</button>\n          <button type="button" value="10">10 g</button\n          ><button type="button" value="15">15 g</button>\n        </div>\n        <button id="add" type="submit" disabled>Ajouter</button>\n      </form>\n      <p id="status" role="status" aria-live="polite"></p>\n    </main>\n    <script>\n      const form = document.getElementById("form");\n      const add = document.getElementById("add");\n      const grams = document.getElementById("grams");\n      document.querySelectorAll(".quick button").forEach((button) => {\n        button.onclick = () => {\n          grams.value = button.value;\n        };\n      });\n\n      window.showState = function ({ totals, message, saved }) {\n        for (const key of ["total", "rose", "bleu"]) {\n          document.getElementById(key).textContent = totals\n            ? totals[key] + " g"\n            : "—";\n        }\n        document.getElementById("status").textContent = message;\n        if (saved) grams.value = "";\n      };\n\n      window.waitForAdd = function (reply) {\n        add.disabled = false;\n        form.onsubmit = (event) => {\n          event.preventDefault();\n          if (add.disabled || !form.reportValidity()) return;\n          add.disabled = true;\n          reply({ category: form.elements.category.value, grams: grams.value });\n        };\n      };\n    </script>\n  </body>\n</html>\n';

// src/views/food/entry.js
async function showEntryForm(openStore2) {
  const view = new WebView();
  await view.loadHTML(form_default);
  function show(totals2, message = "", saved = false) {
    const state = JSON.stringify({ totals: totals2, message, saved });
    return view.evaluateJavaScript("window.showState(" + state + "); true");
  }
  let store;
  let totals;
  try {
    store = openStore2();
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
      view.evaluateJavaScript("window.waitForAdd(completion)", true)
    ]);
    if (input === null) return;
    let message;
    let saved = false;
    try {
      const entry = newEntry(
        input.category,
        input.grams,
        UUID.string(),
        /* @__PURE__ */ new Date()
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

// src/widgets/food/pilot.js
var openStore = () => openPilotStore(FileManager.local());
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
      await showEntryForm(openStore);
      break;
    }
    try {
      const entry = newEntry(choice === 0 ? "rose" : "bleu", prompt.textFieldValue(0), UUID.string(), /* @__PURE__ */ new Date());
      store.add(entry);
      notice = "Ajout enregistré.";
    } catch (error) {
      notice = error.message;
    }
  }
}
Script.complete();
