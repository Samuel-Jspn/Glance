import { accessory, centeredRow, singleLine } from "../../core/accessory.js";
import { days, today, timeLabel, validate } from "./schedule.js";
import example from "../../../config/schedule.example.json";
import template from "../../views/agenda/detail.html";

const fm = FileManager.local(),
  dir = fm.joinPath(fm.documentsDirectory(), "Glance-Agenda");
const path = fm.joinPath(dir, "schedule.json");
const empty = JSON.stringify(
  Object.fromEntries(Object.keys(example).map((day) => [day, []])),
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
const escape = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const range = (s) => timeLabel(s.start) + " – " + timeLabel(s.end);
function widget(model) {
  const w = accessory(),
    s = model?.focus,
    state = model?.state || "Planning invalide";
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
      const line = (value, size) =>
        centeredRow(c, (r) =>
          singleLine(r, value, Font.mediumSystemFont(size))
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
  w.refreshAfterDate = model?.refresh || new Date(Date.now() + 900000);
  return w;
}
function page(raw, error = "") {
  const now = new Date();
  let model;
  try {
    model = today(JSON.parse(raw), now);
  } catch (e) {
    error ||= e.message;
  }
  const heading = now.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  let content = "<h2>" + escape(heading) + "</h2>";
  if (model)
    content +=
      "<p>" +
      escape(model.state) +
      "</p><ul>" +
      model.slots
        .map((s) => {
          const active = s === model.current;
          const label = active
            ? "En cours"
            : s === model.next
              ? "Prochain créneau"
              : s.to <= now
                ? "Terminé"
                : "À venir";
          return (
            '<li class="' +
            (active ? "active" : "") +
            '"><strong>' +
            range(s) +
            "</strong> · " +
            escape(s.post) +
            "<small>" +
            label +
            "</small></li>"
          );
        })
        .join("") +
      "</ul>";
  // Place the two sample posts around the current hour, including across midnight.
  const sample = JSON.parse(empty);
  const hourLabel = hour => String(hour % 24).padStart(2, "0") + ":00";
  example.monday.forEach((slot, index) => {
    const hour = now.getHours() + index;
    const day = days[(now.getDay() + Math.floor(hour / 24)) % 7];
    sample[day].push({...slot, start: hourLabel(hour), end: hourLabel(hour + 1)});
  });
  const values = {
    DAY: content,
    OPEN: error ? "open" : "",
    PLAN: escape(raw),
    ERROR: escape(error),
    SAMPLE: JSON.stringify(JSON.stringify(sample, null, 2)),
  };
  return template.replace(
    /{{(DAY|OPEN|PLAN|ERROR|SAMPLE)}}/g,
    (_, key) => values[key]
  );
}
if (config.runsInWidget || config.runsInAccessoryWidget) {
  let model;
  try {
    model = today(JSON.parse(read()), new Date());
  } catch {}
  Script.setWidget(widget(model));
} else {
  const view = new WebView();
  let original = read(),
    pending = null;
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
