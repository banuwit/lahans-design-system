/** `yyyy-MM-dd` → Date lokal tengah malam. */
export function parseDay(date: string) {
  return new Date(`${date}T00:00:00`);
}

/** Hari kerja (Senin–Jumat) dari `start` sampai `end`, inklusif. */
export function workingDays(start: string, end: string) {
  if (!start || !end || end < start) return 0;
  let count = 0;
  for (
    let day = parseDay(start);
    day <= parseDay(end);
    day.setDate(day.getDate() + 1)
  ) {
    const weekday = day.getDay();
    if (weekday !== 0 && weekday !== 6) count++;
  }
  return count;
}

/** Dua rentang inklusif saling beririsan. */
export function rangesOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
) {
  return aStart <= bEnd && bStart <= aEnd;
}

const dayMonth = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
});
const full = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const dateTime = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** "12 Dec 2026" atau "12 – 16 Dec 2026" / "29 Dec 2026 – 2 Jan 2027". */
export function formatPeriod(start: string, end: string) {
  if (start === end) return full.format(parseDay(start));
  const sameYear = start.slice(0, 4) === end.slice(0, 4);
  return `${sameYear ? dayMonth.format(parseDay(start)) : full.format(parseDay(start))} – ${full.format(parseDay(end))}`;
}

export function formatDate(date: string) {
  return full.format(parseDay(date));
}

export function formatDateTime(iso: string) {
  return dateTime.format(new Date(iso));
}
