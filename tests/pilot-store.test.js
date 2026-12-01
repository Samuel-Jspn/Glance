import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { newEntry } from "../src/widgets/food/intake.js";
import { openPilotStore } from "../src/widgets/food/pilot-store.js";
import { localFiles } from "./helpers/local-files.js";

const fakePortion = (category = "rose", grams = "25") =>
  newEntry(category, grams, randomUUID(), new Date("2026-02-09T06:00:00Z"));

test("consulter un widget vide ne crée aucun fichier", (t) => {
  const files = localFiles(t);
  assert.equal(openPilotStore(files).totals().total, 0);
  assert.deepEqual(files.listContents(files.documentsDirectory()), []);
});

test("deux ouvertures de la saisie ajoutent des fichiers distincts et les retrouvent après relance", (t) => {
  const files = localFiles(t);
  const first = openPilotStore(files);
  const second = openPilotStore(files);
  first.add(fakePortion());
  second.add(fakePortion("bleu", "17"));
  assert.deepEqual(openPilotStore(files).totals(), {
    rose: 25,
    bleu: 17,
    total: 42,
  });
});

test("une prise rejouée est idempotente et un identifiant en conflit préserve la prise confirmée", (t) => {
  const store = openPilotStore(localFiles(t));
  const entry = fakePortion();
  store.add(entry);
  assert.equal(store.add(entry).total, 25);
  assert.throws(() => store.add({ ...entry, grams: 2 }));
  assert.deepEqual(store.totals(), { rose: 25, bleu: 0, total: 25 });
});

test("une écriture tronquée ou interrompue avant le déplacement reste invisible", (t) => {
  const files = localFiles(t);
  const store = openPilotStore(files);
  store.add(fakePortion());
  const next = fakePortion("bleu", "17");
  assert.throws(() =>
    openPilotStore({
      ...files,
      writeString: (path) => files.writeString(path, "{"),
    }).add(next)
  );
  assert.equal(store.totals().total, 25);
  assert.throws(() =>
    openPilotStore({
      ...files,
      move() {
        throw new Error("interruption simulée");
      },
    }).add(next)
  );
  assert.equal(openPilotStore(files).totals().total, 25);
  assert.equal(store.add(next).total, 42);
});

test("une archive finale illisible bloque les ajouts sans écraser les données", (t) => {
  const files = localFiles(t);
  const store = openPilotStore(files);
  const entry = fakePortion();
  store.add(entry);
  const folder = files.joinPath(
    files.documentsDirectory(),
    "Glance-Pilot-Food-v1"
  );
  const path = files.joinPath(folder, entry.id + ".json");
  for (const damaged of [
    "{",
    JSON.stringify({ ...entry, id: randomUUID() }),
    JSON.stringify({ ...entry, schemaVersion: 2 }),
  ]) {
    files.writeString(path, damaged);
    assert.throws(() => store.totals());
    assert.throws(() => store.add(fakePortion()));
    assert.deepEqual(files.listContents(folder), [entry.id + ".json"]);
    assert.equal(files.readString(path), damaged);
  }
});

test("un ajout qui dépasserait la précision du total est refusé avant publication", (t) => {
  const store = openPilotStore(localFiles(t));
  store.add(fakePortion("rose", String(Number.MAX_SAFE_INTEGER)));
  assert.throws(() => store.add(fakePortion("bleu", "1")));
  assert.equal(store.totals().bleu, 0);
});
