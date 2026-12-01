import test from "node:test";
import assert from "node:assert/strict";
import { age, defaults, forecast } from "../src/widgets/weather/forecast.js";
import { resolvePosition, retrieve } from "../src/widgets/weather/service.js";
const now = 1800000000;
const data = {
  timezone: "UTC",
  current: { time: now, temperature_2m: 12, apparent_temperature: 12 },
};
function pick(current = {}, extra = {}) {
  return forecast(
    { ...data, current: { ...data.current, ...current }, ...extra },
    now
  );
}
test("les conditions importantes prennent la priorité", () => {
  assert.equal(pick({ weather_code: 95, wind_gusts_10m: 70 }).label, "Orage");
  for (const [code, label] of [
    [66, "Verglas"],
    [71, "Neige"],
  ])
    assert.equal(
      pick({}, { hourly: { time: [now + 1200], weather_code: [code] } }).label,
      label
    );
  assert.equal(pick({ weather_code: 61, wind_gusts_10m: 60 }).label, "Rafales");
});
test("pluie en cours, fin inconnue, pluie future et passé", () => {
  assert.equal(pick({ weather_code: 61 }).detail, "En cours");
  assert.equal(
    pick(
      { weather_code: 61 },
      { minutely_15: { time: [now + 900], precipitation: [0] } }
    ).detail,
    "Fin vers"
  );
  assert.equal(
    pick({}, { minutely_15: { time: [now + 900], precipitation: [2] } }).label,
    "Pluie imminente"
  );
  assert.equal(
    pick({}, { minutely_15: { time: [now - 900], precipitation: [2] } }).value,
    "12°"
  );
});
test("températures, visibilité, soleil et valeurs manquantes", () => {
  assert.equal(pick({ apparent_temperature: 8 }).detail, "8°");
  assert.equal(pick({ apparent_temperature: 32 }).label, "Forte chaleur");
  assert.equal(pick({ temperature_2m: 0 }).label, "Risque de gel");
  assert.equal(pick({ visibility: 200 }).label, "Brouillard");
  for (const [key, label] of [
    ["sunrise", "Lever du soleil"],
    ["sunset", "Coucher du soleil"],
  ])
    assert.equal(
      pick({}, { daily: { time: [now - 1200], [key]: [now + 1200] } }).label,
      label
    );
  assert.equal(forecast({}, now).value, "—");
});
test("GPS refusé, dernier emplacement et ville de secours", async () => {
  const fail = async () => {
    throw Error();
  };
  assert.equal(
    (await resolvePosition(fail, null, defaults.fallback)).source,
    "fallback"
  );
  assert.equal(
    (await resolvePosition(fail, defaults.fallback, defaults.fallback)).source,
    "last"
  );
  assert.equal(
    (
      await resolvePosition(
        async () => defaults.fallback,
        null,
        defaults.fallback
      )
    ).source,
    "gps"
  );
});
test("cache frais, hors ligne, expiré et repli modèle", async () => {
  const cache = { data, position: defaults.fallback, saved: now };
  const options = {
    cache,
    now,
    cfg: defaults,
    locate: async () => defaults.fallback,
    request: async () => {
      throw Error();
    },
  };
  assert.equal(await retrieve(options), cache);
  assert.equal(age(now - 3600, now, defaults), "old");
  assert.ok((await retrieve({ ...options, now: now + 3600 })).offline);
  assert.equal(
    (await retrieve({ ...options, now: now + 10800 })).data,
    undefined
  );
  assert.equal(
    (
      await retrieve({
        ...options,
        force: true,
        request: async (url) => (url.includes("meteofrance") ? {} : data),
      })
    ).model,
    "forecast"
  );
});
