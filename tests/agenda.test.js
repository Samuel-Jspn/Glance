import test from "node:test";
import assert from "node:assert/strict";
import { today, timeLabel, validate } from "../src/widgets/agenda/schedule.js";

const slot = (start, end, post = "Permanence") => ({ start, end, post });
const monday = {
  monday: [
    slot("10:30", "11:10", "Accueil"),
    slot("08:05", "09:10"),
    slot("09:10", "10:15", "Cour"),
  ],
};
const at = (day, h, m) => new Date(2026, 1, day, h, m);
test("avant le service et pendant une pause, annonce le prochain créneau complet", () => {
  for (const [h, m, start] of [
    [7, 59, "08:05"],
    [10, 20, "10:30"],
  ]) {
    const r = today(monday, at(9, h, m));
    assert.equal(r.state, "À venir");
    assert.equal(r.focus.start, start);
    assert.equal(+r.refresh, +r.focus.from);
  }
  assert.equal(timeLabel("08:05"), "8h05");
});
test("pendant un créneau et exactement à la relève", () => {
  const r = today(monday, at(9, 8, 5));
  assert.equal(r.current.post, "Permanence");
  assert.equal(r.next.post, "Cour");
  assert.equal(+r.refresh, +at(9, 9, 10));
  assert.equal(today(monday, at(9, 9, 10)).current.post, "Cour");
});
test("fin de journée et jour non renseigné", () => {
  assert.equal(today(monday, at(9, 11, 10)).state, "Hors service");
  const r = today(monday, at(10, 8, 0));
  assert.equal(r.state, "Jour libre");
  assert.equal(+r.refresh, +at(11, 0, 0));
});
test("la garde de la veille figure dans la journée après minuit", () => {
  const cfg = {
    sunday: [slot("17:00", "08:30", "Internat")],
    monday: [slot("08:30", "09:10")],
  };
  const r = today(cfg, at(9, 5, 0));
  assert.equal(r.current.start, "17:00");
  assert.equal(r.next.start, "08:30");
  assert.equal(+r.refresh, +at(9, 8, 30));
  assert.equal(today(cfg, at(9, 8, 30)).current.post, "Permanence");
  assert.equal(+today(cfg, at(8, 23, 0)).refresh, +at(9, 0, 0));
});
test("refuse horaires invalides, activité vide, jour inconnu et chevauchements interjours", () => {
  for (const cfg of [
    null,
    [],
    { lundi: [] },
    { monday: {} },
    { monday: [slot("8:05", "09:10")] },
    { monday: [slot("24:00", "03:00")] },
    { monday: [slot("08:00", "08:00")] },
    { monday: [slot("08:00", "09:00", " ")] },
    { monday: [slot("08:00", "10:00"), slot("09:00", "11:00")] },
    { saturday: [slot("22:00", "08:00")], sunday: [slot("07:00", "09:00")] },
  ])
    assert.throws(() => validate(cfg));
});
