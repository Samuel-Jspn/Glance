// Smart Agenda | Glance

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
  const widget2 = new ListWidget();
  widget2.addAccessoryWidgetBackground = false;
  widget2.url = URLScheme.forRunningScript();
  return widget2;
}

// src/widgets/agenda/schedule.js
var days = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday"
];
var clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
function minute(value) {
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}
function validate(schedule) {
  if (!schedule || typeof schedule !== "object" || Array.isArray(schedule))
    throw Error("Le planning doit être un objet JSON.");
  const intervals = [];
  for (const [day, list] of Object.entries(schedule)) {
    const index = days.indexOf(day);
    if (index < 0 || !Array.isArray(list))
      throw Error("Jour ou liste de créneaux invalide (" + day + ").");
    for (const slot of list) {
      if (!slot || typeof slot.start !== "string" || !clock.test(slot.start) || typeof slot.end !== "string" || !clock.test(slot.end) || slot.start === slot.end || typeof slot.post !== "string" || !slot.post.trim() || slot.shortLabel !== void 0 && typeof slot.shortLabel !== "string") {
        throw Error(
          "Vérifie les deux heures HH:MM et le poste dans " + day + "."
        );
      }
      const start = index * 1440 + minute(slot.start);
      const end = index * 1440 + minute(slot.end) + (slot.end < slot.start ? 1440 : 0);
      intervals.push({ start, end, post: slot.post });
    }
  }
  intervals.sort((a, b) => a.start - b.start);
  for (let i = 0; i < intervals.length; i++) {
    const next = intervals[(i + 1) % intervals.length];
    if (intervals[i].end > next.start + (i === intervals.length - 1 ? 7 * 1440 : 0))
      throw Error(
        "Chevauchement entre " + intervals[i].post + " et " + next.post + "."
      );
  }
  return schedule;
}
function localTime(date, offset, minutes) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + offset,
    Math.floor(minutes / 60),
    minutes % 60
  );
}
function today(schedule, now) {
  validate(schedule);
  const midnight = localTime(now, 0, 0), tomorrow = localTime(now, 1, 0);
  const slots = [];
  for (const offset of [-1, 0]) {
    const date = localTime(now, offset, 0);
    for (const slot of schedule[days[date.getDay()]] || []) {
      const start = localTime(now, offset, minute(slot.start));
      const end = localTime(
        now,
        offset + (slot.end < slot.start ? 1 : 0),
        minute(slot.end)
      );
      if (end > midnight) slots.push({ ...slot, from: start, to: end });
    }
  }
  slots.sort((a, b) => a.from - b.from);
  const current = slots.find((s) => s.from <= now && now < s.to);
  const next = slots.find((s) => s.from > now);
  const focus = current || next;
  const state = current ? "En cours" : next ? "À venir" : slots.length ? "Hors service" : "Jour libre";
  const boundary = current?.to || next?.from || tomorrow;
  return {
    slots,
    current,
    next,
    focus,
    state,
    refresh: new Date(Math.min(+boundary, +tomorrow))
  };
}
function timeLabel(time) {
  return Number(time.slice(0, 2)) + "h" + time.slice(3);
}

// config/schedule.example.json
var schedule_example_default = {
  monday: [
    { start: "08:05", end: "09:10", post: "Vie scolaire", shortLabel: "VS" },
    { start: "09:10", end: "10:15", post: "Permanence", shortLabel: "PERM." }
  ],
  tuesday: [],
  wednesday: [],
  thursday: [],
  friday: [],
  saturday: [],
  sunday: []
};

// src/views/agenda/detail.html
var detail_default = '<!doctype html>\n<html lang="fr">\n  <head>\n    <meta charset="utf-8" />\n    <meta\n      name="viewport"\n      content="width=device-width, initial-scale=1, viewport-fit=cover" />\n    <meta name="color-scheme" content="light dark" />\n    <title>Smart Agenda</title>\n    <style>\n      body {\n        max-width: 36rem;\n        margin: auto;\n        padding: max(7.25rem, calc(env(safe-area-inset-top) + 3.75rem)) 1.15rem\n          3rem;\n        font:\n          1rem/1.5 -apple-system,\n          sans-serif;\n      }\n      h1 {\n        margin: 0;\n      }\n      li {\n        padding: 0.75rem 0.4rem;\n        border-bottom: 1px solid GrayText;\n        list-style: none;\n      }\n      ul {\n        padding: 0;\n      }\n      .active {\n        border-left: 3px solid currentColor;\n        padding-left: 0.8rem;\n      }\n      small {\n        display: block;\n      }\n      details {\n        margin-top: 1.75rem;\n      }\n      textarea {\n        box-sizing: border-box;\n        width: 100%;\n        min-height: 17rem;\n        font: 1rem/1.4 monospace;\n      }\n      button,\n      summary {\n        font: inherit;\n        padding: 0.6rem;\n      }\n      button {\n        margin: 0.4rem 0;\n      }\n      #error {\n        color: light-dark(#a32323, #ffabab);\n      }\n    </style>\n  </head>\n  <body>\n    <main>\n      <h1>Smart Agenda</h1>\n      {{DAY}}\n      <details {{OPEN}}>\n        <summary>Modifier le planning</summary>\n        <p>\n          Utilise les noms de jours en anglais et les heures au format 24 h. Un\n          créneau dont la fin précède le début se termine le lendemain.\n        </p>\n        <textarea id="plan" aria-label="Planning hebdomadaire">\n{{PLAN}}</textarea\n        >\n        <p id="error" role="alert">{{ERROR}}</p>\n        <button id="sample">Préremplir un exemple fictif</button>\n        <button id="undo" hidden>Rétablir mon brouillon</button>\n        <p id="feedback" role="status"></p>\n        <button id="save">Enregistrer</button>\n      </details>\n    </main>\n    <script>\n      const plan = document.getElementById("plan");\n      const undo = document.getElementById("undo");\n      const feedback = document.getElementById("feedback");\n      let previous = null;\n      document.getElementById("sample").onclick = () => {\n        if (previous === null) previous = plan.value;\n        plan.value = {{SAMPLE}};\n        undo.hidden = false;\n        feedback.textContent = "Exemple chargé pour maintenant. Touche Enregistrer pour l’appliquer.";\n      };\n      undo.onclick = () => {\n        plan.value = previous;\n        previous = null;\n        undo.hidden = true;\n        feedback.textContent = "Brouillon rétabli.";\n      };\n      document.getElementById("save").onclick=()=>{location.href="glance-agenda://save";};\n    </script>\n  </body>\n</html>\n';

// src/widgets/agenda/agenda.js
var fm = FileManager.local();
var dir = fm.joinPath(fm.documentsDirectory(), "Glance-Agenda");
var path = fm.joinPath(dir, "schedule.json");
var empty = JSON.stringify(
  Object.fromEntries(Object.keys(schedule_example_default).map((day) => [day, []])),
  null,
  2
);
function read() {
  return fm.fileExists(path) ? fm.readString(path) : empty;
}
function persist(text) {
  fm.createDirectory(dir, true);
  const tmp = fm.joinPath(dir, UUID.string() + ".part");
  fm.writeString(tmp, text);
  if (fm.readString(tmp) !== text) throw Error("Écriture incomplète.");
  fm.move(tmp, path);
}
var escape = (s) => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
var range = (s) => timeLabel(s.start) + " – " + timeLabel(s.end);
function widget(model) {
  const w = accessory(), s = model?.focus, state = model?.state || "Planning invalide";
  if (config.widgetFamily === "accessoryCircular") {
    w.setPadding(0, 0, 0, 0);
    w.addSpacer();
    centeredRow(w, (row) => {
      const c = row.addStack();
      c.layoutVertically();
      c.size = new Size(58, 58);
      c.cornerRadius = 29;
      c.borderWidth = 0.8;
      c.borderColor = new Color("#ffffff", 0.52);
      c.addSpacer();
      const line = (value, size) => centeredRow(
        c,
        (r) => singleLine(r, value, Font.mediumSystemFont(size))
      );
      if (s) {
        line(timeLabel(s.start), 13);
        line("– " + timeLabel(s.end), 12);
        line(s.shortLabel?.trim() || s.post, 9);
      } else {
        line(model ? "Agenda" : "Vérifier", 12);
        line(model?.state || "planning", 9);
      }
      c.addSpacer();
    });
    w.addSpacer();
  } else if (config.widgetFamily === "accessoryInline") {
    w.addText(s ? range(s) + " · " + s.post : state);
  } else {
    singleLine(w, s ? range(s) : state, Font.boldSystemFont(16));
    if (s) singleLine(w, s.post, Font.systemFont(13));
  }
  w.refreshAfterDate = model?.refresh || new Date(Date.now() + 9e5);
  return w;
}
function page(raw, error = "") {
  const now = /* @__PURE__ */ new Date();
  let model;
  try {
    model = today(JSON.parse(raw), now);
  } catch (e) {
    error ||= e.message;
  }
  const heading = now.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
  let content = "<h2>" + escape(heading) + "</h2>";
  if (model)
    content += "<p>" + escape(model.state) + "</p><ul>" + model.slots.map((s) => {
      const active = s === model.current;
      const label = active ? "En cours" : s === model.next ? "Prochain créneau" : s.to <= now ? "Terminé" : "À venir";
      return '<li class="' + (active ? "active" : "") + '"><strong>' + range(s) + "</strong> · " + escape(s.post) + "<small>" + label + "</small></li>";
    }).join("") + "</ul>";
  const sample = JSON.parse(empty);
  const hourLabel = (hour) => String(hour % 24).padStart(2, "0") + ":00";
  schedule_example_default.monday.forEach((slot, index) => {
    const hour = now.getHours() + index;
    const day = days[(now.getDay() + Math.floor(hour / 24)) % 7];
    sample[day].push({ ...slot, start: hourLabel(hour), end: hourLabel(hour + 1) });
  });
  const values = {
    DAY: content,
    OPEN: error ? "open" : "",
    PLAN: escape(raw),
    ERROR: escape(error),
    SAMPLE: JSON.stringify(JSON.stringify(sample, null, 2))
  };
  return detail_default.replace(
    /{{(DAY|OPEN|PLAN|ERROR|SAMPLE)}}/g,
    (_, key) => values[key]
  );
}
if (config.runsInWidget || config.runsInAccessoryWidget) {
  let model;
  try {
    model = today(JSON.parse(read()), /* @__PURE__ */ new Date());
  } catch {
  }
  Script.setWidget(widget(model));
} else {
  const view = new WebView();
  let original = read(), pending = null;
  view.shouldAllowRequest = (req) => {
    if (!req.url.startsWith("glance-agenda://save")) return true;
    if (!pending)
      pending = (async () => {
        const raw = await view.evaluateJavaScript(
          'document.getElementById("plan").value'
        );
        try {
          validate(JSON.parse(raw));
          if (read() !== original)
            throw Error(
              "Le planning a changé depuis l’ouverture. Rouvre le script avant de modifier."
            );
          persist(raw);
          original = raw;
          await view.loadHTML(page(raw));
        } catch (e) {
          await view.loadHTML(page(raw, e.message));
        }
      })().finally(() => {
        pending = null;
      });
    return false;
  };
  await view.loadHTML(page(original));
  await view.present(true);
  if (pending) await pending;
}
Script.complete();
