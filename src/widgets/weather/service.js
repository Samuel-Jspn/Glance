import { age } from "./forecast.js";

export function validPosition(p) {
  return (
    Number.isFinite(p?.latitude) &&
    Math.abs(p.latitude) <= 90 &&
    Number.isFinite(p.longitude) &&
    Math.abs(p.longitude) <= 180
  );
}

export async function resolvePosition(getGPS, last, fallback) {
  try {
    const p = await getGPS();
    if (validPosition(p))
      return {
        latitude: p.latitude,
        longitude: p.longitude,
        name: "Position GPS",
        source: "gps",
      };
  } catch {}
  if (validPosition(last))
    return { ...last, name: "Dernière position connue", source: "last" };
  return { ...fallback, source: "fallback" };
}

export function endpoint(model, p) {
  return (
    "https://api.open-meteo.com/v1/" +
    model +
    "?latitude=" +
    p.latitude.toFixed(3) +
    "&longitude=" +
    p.longitude.toFixed(3) +
    "&current=temperature_2m,apparent_temperature,weather_code,wind_gusts_10m,relative_humidity_2m,precipitation&minutely_15=precipitation,snowfall&hourly=weather_code,visibility,temperature_2m,apparent_temperature,relative_humidity_2m,wind_gusts_10m,precipitation&daily=sunrise,sunset&timeformat=unixtime&timezone=auto&forecast_days=2"
  );
}

export async function retrieve({ now, cfg, cache, force, locate, request }) {
  const ageOf = (item) => age(item?.saved, now, cfg);
  if (
    !force &&
    ageOf(cache) !== "expired" &&
    now - cache.saved < cfg.refreshMinutes * 60
  )
    return cache;
  const position = await locate();
  for (const model of ["meteofrance", "forecast"]) {
    try {
      const data = await request(endpoint(model, position));
      if (
        !Number.isFinite(data?.current?.time) ||
        !Number.isFinite(data?.current?.temperature_2m)
      )
        continue;
      if (age(data.current.time, now, cfg) === "expired") continue;
      return { data, position, model, saved: now };
    } catch {}
  }
  return cache && ageOf(cache) !== "expired"
    ? { ...cache, offline: true }
    : { position, offline: true };
}
