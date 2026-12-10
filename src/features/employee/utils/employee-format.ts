const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/** Format tanggal ISO (`yyyy-MM-dd` atau datetime) untuk tampilan, mis. "11 Maret 2019". */
export function formatEmployeeDate(value: string) {
  const date = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
}
