// Food Tracker | Glance

// src/views/food/journal.html
var journal_default = '<!doctype html>\n<html lang="fr">\n  <head>\n    <meta charset="utf-8" />\n    <meta\n      name="viewport"\n      content="width=device-width, initial-scale=1, viewport-fit=cover" />\n    <meta name="color-scheme" content="light dark" />\n    <title>Food Tracker</title>\n    <style>\n      :root {\n        color-scheme: light dark;\n        --bg: #f2f2f7;\n        --card: white;\n        --ink: #17171b;\n        --muted: #585861;\n        --line: #c4c4cc;\n        --rose: #a02457;\n        --bleu: #155eb0;\n      }\n      @media (prefers-color-scheme: dark) {\n        :root {\n          --bg: #111114;\n          --card: #202024;\n          --ink: #f7f7fa;\n          --muted: #b1b1b9;\n          --line: #52525b;\n          --rose: #ff93b9;\n          --bleu: #8cbeff;\n        }\n      }\n      * {\n        box-sizing: border-box;\n      }\n      body {\n        margin: 0;\n        background: var(--bg);\n        color: var(--ink);\n        font:\n          1rem/1.45 -apple-system,\n          BlinkMacSystemFont,\n          sans-serif;\n      }\n      main {\n        max-width: 32rem;\n        margin: auto;\n        /* Full-screen Scriptable overlays its close and share controls. */\n        padding: max(7.25rem, calc(env(safe-area-inset-top, 0px) + 3.75rem))\n          max(1.1rem, env(safe-area-inset-right))\n          max(2rem, env(safe-area-inset-bottom))\n          max(1.1rem, env(safe-area-inset-left));\n      }\n      h1 {\n        font-size: 1.8rem;\n        letter-spacing: -0.035em;\n        margin: 0;\n      }\n      .note,\n      #status {\n        color: var(--muted);\n        font-size: 0.94rem;\n      }\n      .note {\n        margin: 0.15rem 0 1.4rem;\n      }\n      h2,\n      legend,\n      label[for="grams"] {\n        font-size: 1rem;\n        font-weight: 600;\n      }\n      h2 {\n        margin: 0;\n      }\n      #total {\n        font-size: 2.85rem;\n        font-weight: 700;\n        font-variant-numeric: tabular-nums;\n        line-height: 1.2;\n        margin-bottom: 1.25rem;\n        overflow-wrap: anywhere;\n      }\n      fieldset {\n        border: 0;\n        margin: 0 0 1rem;\n        padding: 0;\n        min-width: 0;\n      }\n      legend {\n        margin-bottom: 0.45rem;\n      }\n      .categories {\n        display: grid;\n        grid-template-columns: repeat(2, minmax(0, 1fr));\n        gap: 0.55rem;\n      }\n      .choice {\n        display: grid;\n        grid-template-columns: 1fr auto;\n        align-items: center;\n        padding: 0.7rem 0.8rem;\n        border: 1px solid var(--line);\n        border-radius: 0.85rem;\n        background: var(--card);\n      }\n      .choice:has(input:checked) {\n        border-color: currentColor;\n        outline: 1px solid currentColor;\n      }\n      .rose {\n        color: var(--rose);\n      }\n      .bleu {\n        color: var(--bleu);\n      }\n      .choice input {\n        accent-color: currentColor;\n        width: 1.1rem;\n        height: 1.1rem;\n      }\n      .choice output {\n        grid-column: 1/-1;\n        color: var(--ink);\n        font-size: 1.25rem;\n        font-weight: 600;\n        overflow-wrap: anywhere;\n      }\n      #grams {\n        display: block;\n        width: 100%;\n        margin: 0.4rem 0 0.6rem;\n        padding: 0.7rem 0.8rem;\n        border: 1px solid var(--line);\n        background: var(--card);\n        color: var(--ink);\n        border-radius: 0.7rem;\n        font: inherit;\n      }\n      .quick {\n        display: grid;\n        grid-template-columns: repeat(4, 1fr);\n        gap: 0.45rem;\n      }\n      button {\n        min-height: 44px;\n        border: 1px solid var(--line);\n        background: var(--card);\n        color: var(--ink);\n        border-radius: 0.7rem;\n        font: inherit;\n        font-weight: 600;\n      }\n      button:focus-visible,\n      input:focus-visible {\n        outline: 2px solid currentColor;\n        outline-offset: 2px;\n      }\n      #add {\n        margin-top: 0.9rem;\n        width: 100%;\n        color: var(--card);\n        background: var(--ink);\n        border-color: var(--ink);\n      }\n      #add:disabled {\n        opacity: 0.48;\n      }\n      #status {\n        min-height: 1.5em;\n        margin-bottom: 0;\n      }\n      section,details{margin-top:1.2rem}select,input{font:inherit;max-width:100%}#editor label{display:block;margin:.5rem 0}summary{cursor:pointer;font-weight:600;padding:.75rem 0}.bar{height:.65rem;display:flex;margin:.4rem 0}.bar i:first-child{background:var(--rose)}.bar i:last-child{background:var(--bleu)}article{border-top:1px solid var(--line);padding:.6rem 0}button{padding:.35rem .65rem}p{overflow-wrap:anywhere}\n    </style>\n  </head>\n  <body>\n    <main>\n      <h1>Food Tracker</h1>\n      <p class="note">Journée alimentaire du {{date}}</p>\n      <h2>Total de la journée</h2>\n      <div id="total">{{total}} g</div>\n      <form id="form">\n        <fieldset>\n          <legend>Catégorie</legend>\n          <div class="categories">\n            <label class="choice rose"\n              ><span>Rose</span\n              ><input\n                type="radio"\n                name="category"\n                value="rose"\n                checked /><output id="rose">{{rose}} g</output></label\n            >\n            <label class="choice bleu"\n              ><span>Bleu</span\n              ><input type="radio" name="category" value="bleu" /><output\n                id="bleu"\n                >{{bleu}} g</output\n              ></label\n            >\n          </div>\n        </fieldset>\n        <label for="grams">Quantité en grammes</label>\n        <input\n          id="grams"\n          name="grams"\n          type="text"\n          inputmode="numeric"\n          pattern="[0-9]*[1-9][0-9]*"\n          required\n          autocomplete="off" />\n        <div class="quick" aria-label="Quantités rapides">\n          <button type="button" value="1">1 g</button\n          ><button type="button" value="5">5 g</button>\n          <button type="button" value="10">10 g</button\n          ><button type="button" value="15">15 g</button>\n        </div>\n        <button id="add" type="submit">Ajouter</button>\n      </form>\n      <p id="status" role="status" aria-live="polite">{{message}}</p>\n      <h2>Prises de cette journée</h2><div id="entries"></div>\n      <button type="button" id="closeDay">Nouvelle journée</button>\n      <section id="confirmation" hidden><p id="question"></p><button id="yes"></button> <button id="zero" hidden>Confirmer 0 g</button> <button id="cancel">Annuler</button></section>\n      <section id="editor" hidden><h2>Corriger la prise</h2><label>Catégorie <select id="ec"><option value="rose">Rose</option><option value="bleu">Bleu</option></select></label> <label>Grammes <input id="eg" inputmode="numeric"></label> <label>Date et heure <input type="datetime-local" id="et" step="1"></label><button id="applyEdit">Enregistrer</button> <button id="cancelEdit">Annuler</button></section>\n      <details id="history"><summary>Historique et statistiques</summary><label>Période <select id="period"><option value="7">7 jours</option><option value="14">14 jours</option><option value="30">30 jours</option><option value="0">Tout</option></select></label><p id="stats"></p><div id="days"></div></details>\n    </main>\n<script>\nconst data={{DATA}}, ticket="{{ticket}}";\nconst el=id=>document.getElementById(id);\nconst active=data.sessions[data.sessions.length-1];\nlet busy=false, editing, pending;\nfunction send(action) {\n  if(busy)return;\n  busy=true;\n  location.href="glance-journal://write/"+ticket+"/"+encodeURIComponent(JSON.stringify(action));\n}\nfunction button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=fn;return b;}\nfunction text(parent,tag,value){const n=document.createElement(tag);n.textContent=value;parent.append(n);return n;}\nfunction confirmAction(message,label,fn,zero){\n  pending=fn;el("question").textContent=message;el("yes").textContent=label;\n  el("zero").hidden=!zero;el("confirmation").hidden=false;el("confirmation").scrollIntoView({block:"center"});\n}\nel("cancel").onclick=()=>el("confirmation").hidden=true;\nel("yes").onclick=()=>pending(false);\nel("zero").onclick=()=>pending(true);\nel("closeDay").onclick=()=>confirmAction(active.entries.length?"Clôturer cette journée et démarrer la suivante à zéro ?":"Aucune prise. Clôturer avec une journée sans données ou confirmer zéro gramme ?",\nactive.entries.length?"Clôturer":"Sans données",zero=>send({kind:"close",sessionId:active.id,zero}),!active.entries.length);\nfunction localInput(date){\n  const d=new Date(date);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19);\n}\nfunction list(parent,s){\n  if(!s.entries.length)text(parent,"p",s.zero?"0 g confirmé":"Aucune prise enregistrée.");\n  for(const entry of [...s.entries].sort((a,b)=>b.recordedAt.localeCompare(a.recordedAt))){\n    const row=text(parent,"article","");\n    text(row,"p",new Date(entry.recordedAt).toLocaleString("fr-FR")+" · "+entry.grams+" g · "+entry.category);\n    row.append(button("Corriger",()=>{\n      editing={sessionId:s.id,entryId:entry.id};el("ec").value=entry.category;el("eg").value=entry.grams;el("et").value=localInput(entry.recordedAt);\n      el("editor").hidden=false;el("editor").scrollIntoView({block:"center"});\n    }),button("Supprimer",()=>confirmAction("Supprimer cette prise de "+entry.grams+" g ?","Supprimer",()=>send({kind:"remove",sessionId:s.id,entryId:entry.id}))));\n  }\n}\nel("applyEdit").onclick=()=>{\n  const time=new Date(el("et").value);\n  if(!Number.isFinite(+time)|| !/^[0-9]+$/.test(el("eg").value)|| Number(el("eg").value)<=0){el("status").textContent="Vérifie la quantité et l’heure.";el("status").scrollIntoView();return;}\n  send({...editing,kind:editing.entryId?"edit":"add",category:el("ec").value,grams:el("eg").value,recordedAt:time.toISOString()});\n};\nel("cancelEdit").onclick=()=>el("editor").hidden=true;\nlist(el("entries"),active);\nfor(const b of document.querySelectorAll(".quick button"))b.onclick=()=>el("grams").value=b.value;\nel("form").onsubmit=e=>{e.preventDefault();if(el("form").reportValidity())send({kind:"add",sessionId:active.id,category:el("form").elements.category.value,grams:el("grams").value});};\nfunction draw(){\n const report=data.reports[el("period").value], container=el("days");\n container.replaceChildren();\n el("stats").textContent=report.mean===null?"Aucune journée terminée avec une quantité renseignée.":"Moyenne "+report.mean.toLocaleString("fr-FR",{maximumFractionDigits:1})+" g · Min "+report.min+" g · Max "+report.max+" g";\n for(const r of [...report.rows].reverse()){\n   const s=data.sessions.find(d=>d.id===r.id), details=document.createElement("details");container.append(details);\n   text(details,"summary",s.labelDate+" · "+(r.measured?r.totals.total+" g":"Sans données"));\n   const bar=text(details,"div","");bar.className="bar";details.before(bar);\n   for(const c of ["rose","bleu"]){const part=text(bar,"i","");part.style.width=(100*r.totals[c]/(report.max||1))+"%";}\n   text(details,"p","Rose "+r.totals.rose+" g · Bleu "+r.totals.bleu+" g");\n   list(details,s);\n   if(!s.entries.length)details.append(button(s.zero?"Marquer sans données":"Confirmer 0 g",()=>send({kind:"zero",sessionId:s.id,zero:!s.zero})));\n   details.append(button("Ajouter une prise oubliée",()=>{editing={sessionId:s.id};el("ec").value="rose";el("eg").value="";el("et").value=localInput(s.startedAt);el("editor").hidden=false;el("editor").scrollIntoView();}));\n }\n}\nel("period").onchange=draw;draw();\n</script></body></html>';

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

// src/widgets/food/sessions.js
var first = "first";
function dateKey(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}
function session(id, at) {
  return { id, labelDate: dateKey(new Date(at)), startedAt: at, endedAt: null, zero: false, entries: [] };
}
function replay(events, now) {
  const ordered = [...events].sort((a, b) => a.seq - b.seq || a.id.localeCompare(b.id));
  const sessions = [session(first, ordered[0]?.at || now.toISOString())];
  const byId = /* @__PURE__ */ new Map([[first, sessions[0]]]);
  for (const e of ordered) {
    if (e.version !== 1 || !Number.isSafeInteger(e.seq) || e.seq < 1 || !Number.isFinite(Date.parse(e.at))) throw Error("Événement illisible ou version inconnue.");
    const s = byId.get(e.sessionId);
    if (!s) throw Error("Journée introuvable.");
    if (e.kind === "open") continue;
    if (e.kind === "close") {
      if (s.endedAt) {
        byId.set(e.id, sessions[sessions.indexOf(s) + 1]);
        continue;
      }
      s.endedAt = e.at;
      s.zero = e.zero === true && !s.entries.length;
      const next = session(e.id, e.at);
      byId.set(e.id, next);
      sessions.push(next);
    } else if (e.kind === "add" || e.kind === "edit") {
      const index = s.entries.findIndex((entry2) => entry2.id === e.entryId);
      if (e.kind === "edit" && index < 0) continue;
      const entry = newEntry(e.category, e.grams, e.entryId, new Date(e.recordedAt));
      if (e.kind === "edit") s.entries[index] = entry;
      else if (index < 0) s.entries.push(entry);
      s.zero = false;
    } else if (e.kind === "remove") {
      s.entries = s.entries.filter((entry) => entry.id !== e.entryId);
    } else if (e.kind === "zero" && s.endedAt && !s.entries.length) {
      s.zero = e.zero === true;
    } else if (e.kind !== "zero") throw Error("Action inconnue.");
  }
  for (const s of sessions) totalsFor(s.entries);
  return { sessions, active: sessions[sessions.length - 1], seq: ordered.at(-1)?.seq || 0 };
}
function history(sessions, days, now) {
  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days || 1) + 1);
  const closed = sessions.filter((s) => s.endedAt && (!days || s.labelDate >= dateKey(cutoff)));
  const rows = closed.map((s) => ({ session: s, totals: totalsFor(s.entries), measured: s.entries.length > 0 || s.zero }));
  const values = rows.filter((r) => r.measured).map((r) => r.totals.total);
  return { rows, mean: values.length ? values.reduce((a, b) => a + b, 0) / values.length : null, min: values.length ? values.reduce((a, b) => Math.min(a, b)) : null, max: values.length ? values.reduce((a, b) => Math.max(a, b)) : null };
}

// src/widgets/food/journal-store.js
function journalStore(fm) {
  const dir = fm.joinPath(fm.documentsDirectory(), "Glance-Food");
  const backups = fm.joinPath(dir, "backups");
  const path = (folder, name) => fm.joinPath(folder, name);
  function readAt(folder, name) {
    const event = JSON.parse(fm.readString(path(folder, name)));
    if (!event || event.id + ".json" !== name || event.version !== 1) throw Error("Prise illisible.");
    return event;
  }
  function events() {
    if (!fm.fileExists(dir)) return [];
    return fm.listContents(dir).filter((n) => n.endsWith(".json")).map((name) => {
      try {
        return readAt(dir, name);
      } catch {
        return readAt(backups, name);
      }
    });
  }
  function publish(folder, name, data) {
    const stage = path(folder, name + ".part");
    fm.writeString(stage, data);
    if (fm.readString(stage) !== data) throw Error("Écriture incomplète.");
    fm.move(stage, path(folder, name));
  }
  function apply(action, now, id) {
    const previous = events();
    const before = replay(previous, now);
    if (previous.some((e) => e.id === id)) return before;
    const day = before.sessions.find((s) => s.id === action.sessionId);
    if (!day || action.kind === "close" && day.endedAt) throw Error("Cette journée a déjà changé. Rouvre la saisie.");
    const event = { ...action, id, version: 1, at: now.toISOString(), seq: before.seq + 1 };
    const after = replay([...previous, event], now);
    fm.createDirectory(backups, true);
    const name = id + ".json", data = JSON.stringify(event);
    publish(backups, name, data);
    publish(dir, name, data);
    return after;
  }
  return { load: (now) => replay(events(), now), apply };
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

// src/widgets/food/tracker.js
var store = journalStore(FileManager.local());
if (config.runsInWidget || config.runsInAccessoryWidget) {
  let totals = null;
  try {
    totals = totalsFor(store.load(/* @__PURE__ */ new Date()).active.entries);
  } catch (error) {
    console.warn(error.message);
  }
  Script.setWidget(foodWidget(config.widgetFamily, totals));
} else {
  let render = function(state, message = "") {
    const current = state.active, totals = totalsFor(current.entries);
    const reports = {};
    for (const period of [7, 14, 30, 0]) {
      const report = history(state.sessions, period, /* @__PURE__ */ new Date());
      reports[period] = { ...report, rows: report.rows.map((r) => ({ id: r.session.id, totals: r.totals, measured: r.measured })) };
    }
    ticket = UUID.string();
    const values = { ...totals, date: current.labelDate, message: message.replaceAll("&", "&amp;").replaceAll("<", "&lt;"), ticket, DATA: JSON.stringify({ sessions: state.sessions, reports }).replaceAll("<", "\\u003c") };
    return view.loadHTML(journal_default.replace(/{{(date|total|rose|bleu|message|ticket|DATA)}}/g, (_, k) => values[k]));
  };
  const view = new WebView();
  let ticket, pending;
  async function main() {
    let state = store.load(/* @__PURE__ */ new Date());
    if (!state.seq) state = store.apply({ kind: "open", sessionId: state.active.id }, /* @__PURE__ */ new Date(), UUID.string());
    view.shouldAllowRequest = (req) => {
      if (!req.url.startsWith("glance-journal://write/")) return true;
      const match = /^glance-journal:\/\/write\/([^/]+)\/(.+)$/.exec(req.url);
      if (!match || ticket !== match[1] || pending) return false;
      ticket = null;
      pending = (async () => {
        let message;
        try {
          const a = JSON.parse(decodeURIComponent(match[2])), now = /* @__PURE__ */ new Date();
          if (a.kind === "add") {
            a.entryId = match[1];
            a.recordedAt ||= now.toISOString();
          }
          state = store.apply(a, now, match[1]);
          message = a.kind === "close" ? "Nouvelle journée ouverte." : "Modification enregistrée.";
        } catch (error) {
          message = error.message;
          state = store.load(/* @__PURE__ */ new Date());
        }
        await render(state, message);
      })().finally(() => {
        pending = null;
      });
      return false;
    };
    await render(state);
    await view.present(true);
    if (pending) await pending;
  }
  try {
    await main();
  } catch (error) {
    const alert = new Alert();
    alert.title = "Journal indisponible";
    alert.message = error.message;
    alert.addAction("Fermer");
    await alert.presentAlert();
  }
}
Script.complete();
