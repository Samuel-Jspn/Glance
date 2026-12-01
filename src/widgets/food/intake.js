export function gramsFromInput(value) {
  if (typeof value !== "string" || !/^[0-9]+$/.test(value)) {
    throw new Error("Saisis un nombre entier de grammes supérieur à zéro.");
  }
  const grams = Number(value);
  if (!Number.isSafeInteger(grams) || grams < 1) {
    throw new Error("La quantité doit être un entier positif représentable.");
  }
  return grams;
}

function isCategory(value) {
  return value === "rose" || value === "bleu";
}

export function newEntry(category, input, id, now) {
  if (!isCategory(category)) throw new Error("Choisis Rose ou Bleu.");
  return {
    schemaVersion: 1,
    id,
    category,
    grams: gramsFromInput(input),
    recordedAt: now.toISOString(),
  };
}

export function validateEntry(entry) {
  if (
    entry?.schemaVersion !== 1 ||
    typeof entry.id !== "string" ||
    !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(entry.id) ||
    !isCategory(entry.category) ||
    !Number.isSafeInteger(entry.grams) ||
    entry.grams < 1 ||
    typeof entry.recordedAt !== "string" ||
    !Number.isFinite(Date.parse(entry.recordedAt))
  ) {
    throw new Error("Une prise d’essai est illisible ou de version inconnue.");
  }
}

export function totalsFor(entries) {
  const totals = { rose: 0, bleu: 0, total: 0 };
  for (const entry of entries) {
    validateEntry(entry);
    totals[entry.category] += entry.grams;
    totals.total += entry.grams;
  }
  if (!Number.isSafeInteger(totals.total)) {
    throw new Error("Le total dépasse la précision disponible.");
  }
  return totals;
}
