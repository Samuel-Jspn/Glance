import { totalsFor, validateEntry } from "./intake.js";

// Each confirmed portion gets its own file. Two app launches never rewrite a shared list.
export function openPilotStore(files) {
  const folder = files.joinPath(
    files.documentsDirectory(),
    "Glance-Pilot-Food-v1"
  );
  const path = (name) => files.joinPath(folder, name);

  function entries() {
    if (!files.fileExists(folder)) return [];
    const savedNames = files
      .listContents(folder)
      .filter((name) => name.endsWith(".json"));
    return savedNames.map((name) => {
      const entry = JSON.parse(files.readString(path(name)));
      validateEntry(entry);
      if (name !== entry.id + ".json")
        throw new Error("Identifiant de prise incohérent.");
      return entry;
    });
  }

  function add(entry) {
    validateEntry(entry);
    if (!files.fileExists(folder)) files.createDirectory(folder, true);
    const saved = path(entry.id + ".json");
    const current = entries();
    const previous = current.find((item) => item.id === entry.id);
    if (previous) {
      if (
        previous.category !== entry.category ||
        previous.grams !== entry.grams ||
        previous.recordedAt !== entry.recordedAt
      ) {
        throw new Error("Cet identifiant désigne déjà une autre prise.");
      }
      return totalsFor(current);
    }
    const nextTotals = totalsFor([...current, entry]);
    // A widget can only see the final JSON. An interrupted write leaves a non-data file.
    const pending = path(entry.id + ".part");
    const content = JSON.stringify(entry);
    files.writeString(pending, content);
    if (files.readString(pending) !== content) {
      throw new Error("Écriture incomplète. La prise n’a pas été ajoutée.");
    }
    files.move(pending, saved);
    return nextTotals;
  }

  return { totals: () => totalsFor(entries()), add };
}
