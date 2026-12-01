import assert from "node:assert/strict";
import { test } from "node:test";
import {
  gramsFromInput,
  newEntry,
  totalsFor,
} from "../src/widgets/food/intake.js";

const first = "00000000-0000-4000-8000-000000000001";
const second = "00000000-0000-4000-8000-000000000002";
const evening = new Date("2026-02-08T23:30:00+01:00");
const night = new Date("2026-02-09T05:30:00+01:00");

test("les quantités entières positives sont conservées en grammes", () => {
  for (const value of ["1", "5", "10", "15", "00025"]) {
    assert.equal(gramsFromInput(value), Number(value));
  }
});

test("les décimales, zéros, signes, exposants et valeurs imprécises sont rejetés", () => {
  for (const value of [
    "",
    "0",
    "00",
    "-1",
    "+2",
    "1.0",
    "2,5",
    "1e2",
    "0x10",
    " 4 ",
    "9007199254740992",
    undefined,
    true,
    5,
  ]) {
    assert.throws(() => gramsFromInput(value), Error, String(value));
  }
});

test("une prise conserve son identité, sa catégorie et son instant", () => {
  assert.deepEqual(newEntry("bleu", "17", second, night), {
    schemaVersion: 1,
    id: second,
    category: "bleu",
    grams: 17,
    recordedAt: night.toISOString(),
  });
  assert.throws(() => newEntry("autre", "17", second, night));
});

test("le total est dérivé de toutes les prises, y compris après minuit", () => {
  const entries = [
    newEntry("rose", "25", first, evening),
    newEntry("bleu", "17", second, night),
  ];
  assert.deepEqual(totalsFor([]), { rose: 0, bleu: 0, total: 0 });
  assert.deepEqual(totalsFor(entries), { rose: 25, bleu: 17, total: 42 });
});

test("le lecteur rejette les schémas inconnus, les prises malformées et les dépassements", () => {
  const valid = newEntry("rose", "1", first, evening);
  for (const change of [
    { schemaVersion: 2 },
    { grams: 1.5 },
    { id: "../etc" },
    { recordedAt: "hier" },
    { category: "total" },
  ]) {
    assert.throws(() => totalsFor([{ ...valid, ...change }]));
  }
  assert.throws(() =>
    totalsFor([{ ...valid, grams: Number.MAX_SAFE_INTEGER }, valid])
  );
});
