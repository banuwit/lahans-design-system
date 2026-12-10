const full = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** `yyyy-MM-dd` → "4 Dec 2026"; kosong → "–". */
export function formatDate(date: string) {
  return date ? full.format(new Date(`${date}T00:00:00`)) : "–";
}
