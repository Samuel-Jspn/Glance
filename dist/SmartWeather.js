// Smart Weather | Glance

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

// config/weather.example.json
var weather_example_default = {
  fallback: { latitude: 50.723, longitude: 3.161, name: "Tourcoing" },
  refreshMinutes: 15,
  oldMinutes: 60,
  expiryMinutes: 180,
  stormMinutes: 120,
  iceMinutes: 120,
  snowMinutes: 60,
  rainMinutes: 60,
  sunMinutes: 30,
  gustKmh: 60,
  fogMetres: 200,
  frostC: 0,
  heatFeelsC: 30,
  differenceC: 3
};

// src/widgets/weather/forecast.js
var number = Number.isFinite;
var has = (codes, value) => codes.includes(value);
var storm = (v) => has([95, 96, 99], v);
var ice = (v) => has([56, 57, 66, 67], v);
var snow = (v) => has([71, 73, 75, 77, 85, 86], v);
var rain = (v) => has([51, 53, 55, 61, 63, 65, 80, 81, 82], v);
function condition(code) {
  if (storm(code)) return "Orage";
  if (ice(code)) return "Précipitations verglaçantes";
  if (snow(code)) return "Neige";
  if (rain(code)) return "Pluie";
  if (has([45, 48], code)) return "Brouillard";
  return ["Ciel dégagé", "Plutôt dégagé", "Partiellement nuageux", "Couvert"][code] || "Conditions indisponibles";
}
function rows(series) {
  return (series?.time || []).map((time, index) => {
    const row = { time };
    for (const key of Object.keys(series))
      if (key !== "time") row[key] = series[key]?.[index];
    return row;
  }).filter((row) => number(row.time));
}
function age(saved, now, settings) {
  const minutes = (now - saved) / 60;
  if (!number(minutes) || minutes < 0 || minutes >= settings.expiryMinutes)
    return "expired";
  return minutes >= settings.oldMinutes ? "old" : "fresh";
}
function forecast(data, now, cfg2 = weather_example_default) {
  const hours = rows(data.hourly);
  const quarters = rows(data.minutely_15);
  const present = data.current || {};
  const recent = now >= present.time && now - present.time < 900;
  const hour = hours.find((row) => row.time <= now && now < row.time + 3600) || {};
  const current = recent ? { ...hour, ...present } : hour;
  const future = hours.filter((row) => row.time > now);
  const wet = quarters.filter((row) => row.time > now);
  const clock = (time) => new Intl.DateTimeFormat("fr-FR", {
    timeZone: data.timezone || "UTC",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(time * 1e3));
  const result = (label, value, detail, symbol) => ({
    label,
    value,
    detail,
    symbol
  });
  const hazard = (test, minutes, label, symbol, extra = []) => {
    if (test(current.weather_code))
      return result(label, label, "En cours", symbol);
    const times = [...future.filter((r) => test(r.weather_code)), ...extra].map((r) => r.time).filter((t2) => t2 <= now + minutes * 60);
    return times.length ? result(label, clock(Math.min(...times)), "Vers", symbol) : null;
  };
  const alert = hazard(storm, cfg2.stormMinutes, "Orage", "cloud.bolt") || hazard(ice, cfg2.iceMinutes, "Verglas", "cloud.sleet") || hazard(
    snow,
    cfg2.snowMinutes,
    "Neige",
    "snowflake",
    wet.filter((r) => r.snowfall > 0)
  );
  if (alert) return alert;
  if (number(current.wind_gusts_10m) && current.wind_gusts_10m >= cfg2.gustKmh)
    return result(
      "Rafales",
      String(Math.round(current.wind_gusts_10m)),
      "km/h",
      "wind"
    );
  if (rain(current.weather_code) || current.precipitation > 0) {
    const end = wet.find((r) => r.precipitation === 0);
    return result(
      "Pluie en cours",
      end ? clock(end.time) : "Pluie",
      end ? "Fin vers" : "En cours",
      "cloud.rain"
    );
  }
  const next = wet.find(
    (r) => r.precipitation > 0 && r.time <= now + cfg2.rainMinutes * 60
  );
  if (next)
    return result("Pluie imminente", clock(next.time), "Vers", "cloud.rain");
  if (number(current.visibility) && current.visibility <= cfg2.fogMetres)
    return result(
      "Brouillard",
      String(Math.round(current.visibility)),
      "m",
      "cloud.fog"
    );
  const t = current.temperature_2m, feels = current.apparent_temperature;
  const deg = (v) => Math.round(v) + "°";
  if (number(t) && t <= cfg2.frostC)
    return result("Risque de gel", deg(t), "Gel", "snowflake");
  if (number(t) && number(feels) && (feels >= cfg2.heatFeelsC || Math.abs(t - feels) >= cfg2.differenceC))
    return result(
      feels >= cfg2.heatFeelsC ? "Forte chaleur" : "Température ressentie",
      deg(t),
      deg(feels),
      "thermometer.medium"
    );
  for (const r of rows(data.daily))
    for (const key of ["sunrise", "sunset"]) {
      if (r[key] >= now && r[key] <= now + cfg2.sunMinutes * 60)
        return result(
          key === "sunrise" ? "Lever du soleil" : "Coucher du soleil",
          clock(r[key]),
          key === "sunrise" ? "Lever" : "Coucher",
          key
        );
    }
  return number(t) ? result(condition(current.weather_code), deg(t), "", "thermometer.medium") : result("Données indisponibles", "—", "", "cloud");
}

// src/widgets/weather/service.js
function validPosition(p) {
  return Number.isFinite(p?.latitude) && Math.abs(p.latitude) <= 90 && Number.isFinite(p.longitude) && Math.abs(p.longitude) <= 180;
}
async function resolvePosition(getGPS, last, fallback) {
  try {
    const p = await getGPS();
    if (validPosition(p))
      return {
        latitude: p.latitude,
        longitude: p.longitude,
        name: "Position GPS",
        source: "gps"
      };
  } catch {
  }
  if (validPosition(last))
    return { ...last, name: "Dernière position connue", source: "last" };
  return { ...fallback, source: "fallback" };
}
function endpoint(model, p) {
  return "https://api.open-meteo.com/v1/" + model + "?latitude=" + p.latitude.toFixed(3) + "&longitude=" + p.longitude.toFixed(3) + "&current=temperature_2m,apparent_temperature,weather_code,wind_gusts_10m,relative_humidity_2m,precipitation&minutely_15=precipitation,snowfall&hourly=weather_code,visibility,temperature_2m,apparent_temperature,relative_humidity_2m,wind_gusts_10m,precipitation&daily=sunrise,sunset&timeformat=unixtime&timezone=auto&forecast_days=2";
}
async function retrieve({ now, cfg: cfg2, cache, force, locate, request }) {
  const ageOf = (item2) => age(item2?.saved, now, cfg2);
  if (!force && ageOf(cache) !== "expired" && now - cache.saved < cfg2.refreshMinutes * 60)
    return cache;
  const position = await locate();
  for (const model of ["meteofrance", "forecast"]) {
    try {
      const data = await request(endpoint(model, position));
      if (!Number.isFinite(data?.current?.time) || !Number.isFinite(data?.current?.temperature_2m))
        continue;
      if (age(data.current.time, now, cfg2) === "expired") continue;
      return { data, position, model, saved: now };
    } catch {
    }
  }
  return cache && ageOf(cache) !== "expired" ? { ...cache, offline: true } : { position, offline: true };
}

// src/widgets/weather/weather.js
var fm = FileManager.local();
var dir = fm.joinPath(fm.documentsDirectory(), "Glance-Weather");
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
var personal = read("weather.json") || {};
var cfg = { ...weather_example_default };
for (const key of Object.keys(weather_example_default))
  if (typeof weather_example_default[key] === "number" && Number.isFinite(personal[key]))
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
        timer = Timer.schedule(
          3500,
          false,
          () => reject(new Error("GPS indisponible"))
        );
      })
    ]);
  } finally {
    timer?.invalidate();
  }
}
var seconds = () => Math.floor(Date.now() / 1e3);
async function load(force = false) {
  const cache = read("forecast.json");
  const item2 = await retrieve({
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
    }
  });
  if (item2.data && !item2.offline && item2 !== cache)
    write("forecast.json", item2);
  return item2;
}
function status(item2) {
  if (!item2.data) return "Indisponible";
  if (age(item2.saved, seconds(), cfg) === "old") return "Ancien";
  return item2.offline ? "Hors ligne" : "";
}
function summary(item2) {
  return forecast(item2.data || {}, seconds(), cfg);
}
function reading(s) {
  if (s.detail === "Vers" || s.detail === "Fin vers") return s.detail + " " + s.value;
  if (s.detail.endsWith("°")) return s.value + " · ressenti " + s.detail;
  return [s.value, s.detail].filter(Boolean).join(" ");
}
function renderWidget(item2) {
  const w = accessory(), s = summary(item2), note = status(item2);
  if (config.widgetFamily === "accessoryInline")
    w.addText([s.label, reading(s), note].filter(Boolean).join(" · "));
  else if (config.widgetFamily === "accessoryCircular") {
    w.setPadding(0, 0, 0, 0);
    w.addSpacer();
    centeredRow(w, (outer) => {
      const circle = outer.addStack();
      circle.layoutVertically();
      circle.size = new Size(58, 58);
      circle.cornerRadius = 29;
      circle.borderWidth = 0.8;
      circle.borderColor = new Color("#ffffff", 0.52);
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
  w.refreshAfterDate = new Date(Date.now() + cfg.refreshMinutes * 6e4);
  return w;
}
var escape = (v) => String(v ?? "—").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
var measure = (v, u) => Number.isFinite(v) ? Math.round(v * 10) / 10 + " " + u : "—";
function page(item2) {
  const d = item2.data || {}, now = seconds(), s = summary(item2);
  const local = (t) => Number.isFinite(t) ? new Intl.DateTimeFormat("fr-FR", {
    timeZone: d.timezone || "UTC",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(t * 1e3)) : "—";
  const c = d.current || {}, h = rows(d.hourly).filter((r) => r.time > now).slice(0, 6);
  const day = rows(d.daily).filter((r) => r.time <= now).pop() || {};
  const pair = (a, b) => "<p><strong>" + escape(a) + "</strong> " + escape(b) + "</p>";
  return '<html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><style>:root{color-scheme:light dark}body{max-width:34rem;margin:auto;padding:max(7.25rem,calc(env(safe-area-inset-top) + 3.75rem)) 1.25rem 3rem;font:1rem/1.5 -apple-system,sans-serif}h1,h2{line-height:1.15}table{width:100%;text-align:left}th,td{padding:.35rem 0}a{display:inline-block;padding:.65rem 0}</style><h1>Smart Weather</h1>' + pair("Localisation", item2.position?.name) + pair(
    s.label,
    [reading(s), status(item2)].filter(Boolean).join(" · ")
  ) + pair(
    "Dernières conditions",
    condition(c.weather_code) + " · " + local(c.time)
  ) + pair("Température", measure(c.temperature_2m, "°C")) + pair("Ressenti", measure(c.apparent_temperature, "°C")) + pair("Précipitations", measure(c.precipitation, "mm")) + pair("Rafales", measure(c.wind_gusts_10m, "km/h")) + pair("Humidité", measure(c.relative_humidity_2m, "%")) + pair("Lever / coucher", local(day.sunrise) + " / " + local(day.sunset)) + "<h2>Prochaines heures</h2><table><tr><th>Heure</th><th>Temp.</th><th>Pluie</th><th>Rafales</th></tr>" + h.map(
    (r) => "<tr>" + [
      local(r.time),
      measure(r.temperature_2m, "°C"),
      measure(r.precipitation, "mm"),
      measure(r.wind_gusts_10m, "km/h")
    ].map((v) => "<td>" + escape(v) + "</td>").join("") + "</tr>"
  ).join("") + "</table>" + pair("Actualisation", local(item2.saved)) + '<a href="glance-weather://refresh">Actualiser maintenant</a><p>Prévisions Open-Meteo · ' + (item2.model === "meteofrance" ? "Météo-France" : "Meilleur modèle disponible") + "</p></html>";
}
var item = await load();
if (config.runsInWidget || config.runsInAccessoryWidget)
  Script.setWidget(renderWidget(item));
else {
  const view = new WebView();
  let pending = null;
  view.shouldAllowRequest = (req) => {
    if (!req.url.startsWith("glance-weather://refresh")) return true;
    if (!pending)
      pending = load(true).then((next) => view.loadHTML(page(next))).finally(() => {
        pending = null;
      });
    return false;
  };
  await view.loadHTML(page(item));
  await view.present(true);
  if (pending) await pending;
}
Script.complete();
