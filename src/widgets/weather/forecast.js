import defaults from "../../../config/weather.example.json" with { type: "json" };
export { defaults };
const number = Number.isFinite;
const has = (codes, value) => codes.includes(value);
const storm = (v) => has([95, 96, 99], v);
const ice = (v) => has([56, 57, 66, 67], v);
const snow = (v) => has([71, 73, 75, 77, 85, 86], v);
const rain = (v) => has([51, 53, 55, 61, 63, 65, 80, 81, 82], v);

export function condition(code) {
  if (storm(code)) return "Orage";
  if (ice(code)) return "Précipitations verglaçantes";
  if (snow(code)) return "Neige";
  if (rain(code)) return "Pluie";
  if (has([45, 48], code)) return "Brouillard";
  return (
    ["Ciel dégagé", "Plutôt dégagé", "Partiellement nuageux", "Couvert"][
      code
    ] || "Conditions indisponibles"
  );
}

export function rows(series) {
  return (series?.time || [])
    .map((time, index) => {
      const row = { time };
      for (const key of Object.keys(series))
        if (key !== "time") row[key] = series[key]?.[index];
      return row;
    })
    .filter((row) => number(row.time));
}

export function age(saved, now, settings) {
  const minutes = (now - saved) / 60;
  if (!number(minutes) || minutes < 0 || minutes >= settings.expiryMinutes)
    return "expired";
  return minutes >= settings.oldMinutes ? "old" : "fresh";
}

export function forecast(data, now, cfg = defaults) {
  const hours = rows(data.hourly);
  const quarters = rows(data.minutely_15);
  const present = data.current || {};
  const recent = now >= present.time && now - present.time < 900;
  const hour =
    hours.find((row) => row.time <= now && now < row.time + 3600) || {};
  const current = recent ? { ...hour, ...present } : hour;
  const future = hours.filter((row) => row.time > now);
  const wet = quarters.filter((row) => row.time > now);
  const clock = (time) =>
    new Intl.DateTimeFormat("fr-FR", {
      timeZone: data.timezone || "UTC",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(time * 1000));
  const result = (label, value, detail, symbol) => ({
    label,
    value,
    detail,
    symbol,
  });
  const hazard = (test, minutes, label, symbol, extra = []) => {
    if (test(current.weather_code))
      return result(label, label, "En cours", symbol);
    const times = [...future.filter((r) => test(r.weather_code)), ...extra]
      .map((r) => r.time)
      .filter((t) => t <= now + minutes * 60);
    return times.length
      ? result(label, clock(Math.min(...times)), "Vers", symbol)
      : null;
  };
  const alert =
    hazard(storm, cfg.stormMinutes, "Orage", "cloud.bolt") ||
    hazard(ice, cfg.iceMinutes, "Verglas", "cloud.sleet") ||
    hazard(
      snow,
      cfg.snowMinutes,
      "Neige",
      "snowflake",
      wet.filter((r) => r.snowfall > 0)
    );
  if (alert) return alert;
  if (number(current.wind_gusts_10m) && current.wind_gusts_10m >= cfg.gustKmh)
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
    (r) => r.precipitation > 0 && r.time <= now + cfg.rainMinutes * 60
  );
  if (next)
    return result("Pluie imminente", clock(next.time), "Vers", "cloud.rain");
  if (number(current.visibility) && current.visibility <= cfg.fogMetres)
    return result(
      "Brouillard",
      String(Math.round(current.visibility)),
      "m",
      "cloud.fog"
    );
  const t = current.temperature_2m,
    feels = current.apparent_temperature;
  const deg = (v) => Math.round(v) + "°";
  if (number(t) && t <= cfg.frostC)
    return result("Risque de gel", deg(t), "Gel", "snowflake");
  if (
    number(t) &&
    number(feels) &&
    (feels >= cfg.heatFeelsC || Math.abs(t - feels) >= cfg.differenceC)
  )
    return result(
      feels >= cfg.heatFeelsC ? "Forte chaleur" : "Température ressentie",
      deg(t),
      deg(feels),
      "thermometer.medium"
    );
  for (const r of rows(data.daily))
    for (const key of ["sunrise", "sunset"]) {
      if (r[key] >= now && r[key] <= now + cfg.sunMinutes * 60)
        return result(
          key === "sunrise" ? "Lever du soleil" : "Coucher du soleil",
          clock(r[key]),
          key === "sunrise" ? "Lever" : "Coucher",
          key
        );
    }
  return number(t)
    ? result(condition(current.weather_code), deg(t), "", "thermometer.medium")
    : result("Données indisponibles", "—", "", "cloud");
}
