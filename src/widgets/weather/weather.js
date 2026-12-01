import { accessory, centeredRow, singleLine } from "../../core/accessory.js";
import { age, condition, defaults, forecast, rows } from "./forecast.js";
import { resolvePosition, retrieve, validPosition } from "./service.js";

const fm = FileManager.local();
const dir = fm.joinPath(fm.documentsDirectory(), "Glance-Weather");
fm.createDirectory(dir, true);
function read(name) {
  try {
    return JSON.parse(fm.readString(fm.joinPath(dir, name)));
  } catch {
    return null;
  }
}
function write(name, value) {
  const temp = fm.joinPath(dir, UUID.string() + ".part");
  fm.writeString(temp, JSON.stringify(value));
  fm.move(temp, fm.joinPath(dir, name));
}
const personal = read("weather.json") || {};
const cfg = { ...defaults };
for (const key of Object.keys(defaults))
  if (typeof defaults[key] === "number" && Number.isFinite(personal[key]))
    cfg[key] = personal[key];
if (validPosition(personal.fallback)) cfg.fallback = personal.fallback;
if (!fm.fileExists(fm.joinPath(dir, "weather.json")))
  write("weather.json", cfg);

async function gps() {
  Location.setAccuracyToKilometer();
  let timer;
  try {
    return await Promise.race([
      Location.current(),
      new Promise((_, reject) => {
        timer = Timer.schedule(3500, false, () =>
          reject(new Error("GPS indisponible"))
        );
      }),
    ]);
  } finally {
    timer?.invalidate();
  }
}
const seconds = () => Math.floor(Date.now() / 1000);
async function load(force = false) {
  const cache = read("forecast.json");
  const item = await retrieve({
    now: seconds(),
    cfg,
    cache,
    force,
    locate: async () => {
      const p = await resolvePosition(gps, read("position.json"), cfg.fallback);
      if (p.source === "gps") write("position.json", p);
      return p;
    },
    request: async (url) => {
      const req = new Request(url);
      req.timeoutInterval = 6;
      return await req.loadJSON();
    },
  });
  if (item.data && !item.offline && item !== cache)
    write("forecast.json", item);
  return item;
}

function status(item) {
  if (!item.data) return "Indisponible";
  if (age(item.saved, seconds(), cfg) === "old") return "Ancien";
  return item.offline ? "Hors ligne" : "";
}
function summary(item) {
  return forecast(item.data || {}, seconds(), cfg);
}
function reading(s) {
  if (s.detail === "Vers" || s.detail === "Fin vers") return s.detail + " " + s.value;
  if (s.detail.endsWith("°")) return s.value + " · ressenti " + s.detail;
  return [s.value,s.detail].filter(Boolean).join(" ");
}
function renderWidget(item) {
  const w = accessory(),
    s = summary(item),
    note = status(item);
  if (config.widgetFamily === "accessoryInline")
    w.addText([s.label, reading(s), note].filter(Boolean).join(" · "));
  else if (config.widgetFamily === "accessoryCircular") {
    w.setPadding(0, 0, 0, 0);
    w.addSpacer();
    centeredRow(w, outer => {
      const circle = outer.addStack();
      circle.layoutVertically();
      circle.size = new Size(58,58);
      circle.cornerRadius = 29;
      circle.borderWidth = 0.8;
      circle.borderColor = new Color("#ffffff",0.52);
      circle.addSpacer();
    centeredRow(circle, (row) => {
      const symbol = SFSymbol.named(s.symbol);
      if (symbol) {
        const im = row.addImage(symbol.image);
        im.imageSize = new Size(13, 13);
      }
    });
    centeredRow(circle, (row) => singleLine(row, s.value, Font.boldSystemFont(18)));
    if (s.detail)
      centeredRow(circle, (row) => singleLine(row, s.detail, Font.systemFont(10)));
    if (note)
      centeredRow(circle, (row) => singleLine(row, note, Font.systemFont(8)));
      circle.addSpacer();
    });
    w.addSpacer();
  } else {
    singleLine(w, s.label, Font.systemFont(12));
    singleLine(
      w,
      reading(s),
      Font.boldSystemFont(18)
    );
    if (note) singleLine(w, note, Font.systemFont(10));
  }
  w.refreshAfterDate = new Date(Date.now() + cfg.refreshMinutes * 60000);
  return w;
}

const escape = (v) =>
  String(v ?? "—")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const measure = (v, u) =>
  Number.isFinite(v) ? Math.round(v * 10) / 10 + " " + u : "—";
function page(item) {
  const d = item.data || {},
    now = seconds(),
    s = summary(item);
  const local = (t) =>
    Number.isFinite(t)
      ? new Intl.DateTimeFormat("fr-FR", {
          timeZone: d.timezone || "UTC",
          hour: "2-digit",
          minute: "2-digit",
        }).format(new Date(t * 1000))
      : "—";
  const c = d.current || {},
    h = rows(d.hourly)
      .filter((r) => r.time > now)
      .slice(0, 6);
  const day =
    rows(d.daily)
      .filter((r) => r.time <= now)
      .pop() || {};
  const pair = (a, b) =>
    "<p><strong>" + escape(a) + "</strong> " + escape(b) + "</p>";
  return (
    '<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light dark}body{max-width:34rem;margin:auto;padding:max(7.25rem,calc(env(safe-area-inset-top) + 3.75rem)) 1.25rem 3rem;font:1rem/1.5 -apple-system,sans-serif}h1,h2{line-height:1.15}table{width:100%;text-align:left}th,td{padding:.35rem 0}a{display:inline-block;padding:.65rem 0}</style><h1>Smart Weather</h1>' +
    pair("Localisation", item.position?.name) +
    pair(
      s.label,
      [reading(s), status(item)].filter(Boolean).join(" · ")
    ) +
    pair(
      "Dernières conditions",
      condition(c.weather_code) + " · " + local(c.time)
    ) +
    pair("Température", measure(c.temperature_2m, "°C")) +
    pair("Ressenti", measure(c.apparent_temperature, "°C")) +
    pair("Précipitations", measure(c.precipitation, "mm")) +
    pair("Rafales", measure(c.wind_gusts_10m, "km/h")) +
    pair("Humidité", measure(c.relative_humidity_2m, "%")) +
    pair("Lever / coucher", local(day.sunrise) + " / " + local(day.sunset)) +
    "<h2>Prochaines heures</h2><table><tr><th>Heure</th><th>Temp.</th><th>Pluie</th><th>Rafales</th></tr>" +
    h
      .map(
        (r) =>
          "<tr>" +
          [
            local(r.time),
            measure(r.temperature_2m, "°C"),
            measure(r.precipitation, "mm"),
            measure(r.wind_gusts_10m, "km/h"),
          ]
            .map((v) => "<td>" + escape(v) + "</td>")
            .join("") +
          "</tr>"
      )
      .join("") +
    "</table>" +
    pair("Actualisation", local(item.saved)) +
    '<a href="glance-weather://refresh">Actualiser maintenant</a><p>Prévisions Open-Meteo · ' +
    (item.model === "meteofrance"
      ? "Météo-France"
      : "Meilleur modèle disponible") +
    "</p></html>"
  );
}
const item = await load();
if (config.runsInWidget || config.runsInAccessoryWidget)
  Script.setWidget(renderWidget(item));
else {
  const view = new WebView();
  let pending = null;
  view.shouldAllowRequest = (req) => {
    if (!req.url.startsWith("glance-weather://refresh")) return true;
    if (!pending)
      pending = load(true)
        .then((next) => view.loadHTML(page(next)))
        .finally(() => {
          pending = null;
        });
    return false;
  };
  await view.loadHTML(page(item));
  await view.present(true);
  if (pending) await pending;
}
Script.complete();
