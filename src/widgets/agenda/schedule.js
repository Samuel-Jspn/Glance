export const days = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];
const clock = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
function minute(value) {
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

export function validate(schedule) {
  if (!schedule || typeof schedule !== "object" || Array.isArray(schedule))
    throw Error("Le planning doit être un objet JSON.");
  const intervals = [];
  for (const [day, list] of Object.entries(schedule)) {
    const index = days.indexOf(day);
    if (index < 0 || !Array.isArray(list))
      throw Error("Jour ou liste de créneaux invalide (" + day + ").");
    for (const slot of list) {
      if (
        !slot ||
        typeof slot.start !== "string" ||
        !clock.test(slot.start) ||
        typeof slot.end !== "string" ||
        !clock.test(slot.end) ||
        slot.start === slot.end ||
        typeof slot.post !== "string" ||
        !slot.post.trim() ||
        (slot.shortLabel !== undefined && typeof slot.shortLabel !== "string")
      ) {
        throw Error(
          "Vérifie les deux heures HH:MM et le poste dans " + day + "."
        );
      }
      const start = index * 1440 + minute(slot.start);
      const end =
        index * 1440 + minute(slot.end) + (slot.end < slot.start ? 1440 : 0);
      intervals.push({ start, end, post: slot.post });
    }
  }
  intervals.sort((a, b) => a.start - b.start);
  for (let i = 0; i < intervals.length; i++) {
    const next = intervals[(i + 1) % intervals.length];
    if (
      intervals[i].end >
      next.start + (i === intervals.length - 1 ? 7 * 1440 : 0)
    )
      throw Error(
        "Chevauchement entre " + intervals[i].post + " et " + next.post + "."
      );
  }
  return schedule;
}

function localTime(date, offset, minutes) {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() + offset,
    Math.floor(minutes / 60),
    minutes % 60
  );
}
export function today(schedule, now) {
  validate(schedule);
  const midnight = localTime(now, 0, 0),
    tomorrow = localTime(now, 1, 0);
  const slots = [];
  for (const offset of [-1, 0]) {
    const date = localTime(now, offset, 0);
    for (const slot of schedule[days[date.getDay()]] || []) {
      const start = localTime(now, offset, minute(slot.start));
      const end = localTime(
        now,
        offset + (slot.end < slot.start ? 1 : 0),
        minute(slot.end)
      );
      if (end > midnight) slots.push({ ...slot, from: start, to: end });
    }
  }
  slots.sort((a, b) => a.from - b.from);
  const current = slots.find((s) => s.from <= now && now < s.to);
  const next = slots.find((s) => s.from > now);
  const focus = current || next;
  const state = current
    ? "En cours"
    : next
      ? "À venir"
      : slots.length
        ? "Hors service"
        : "Jour libre";
  const boundary = current?.to || next?.from || tomorrow;
  return {
    slots,
    current,
    next,
    focus,
    state,
    refresh: new Date(Math.min(+boundary, +tomorrow)),
  };
}
export function timeLabel(time) {
  return Number(time.slice(0, 2)) + "h" + time.slice(3);
}
