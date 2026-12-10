const iso = (date: Date) => date.toISOString().slice(0, 10);

/** Periode kerja default: tanggal 22 bulan lalu s/d 21 bulan ini (Setup Gaji & Pajak). */
export function defaultPeriod(year: number, month: number) {
  return {
    start: iso(new Date(Date.UTC(year, month - 2, 22))),
    end: iso(new Date(Date.UTC(year, month - 1, 21))),
  };
}

/** Jumlah hari Senin–Sabtu di antara dua tanggal (inklusif). */
export function countWorkDays(start: string, end: string) {
  let days = 0;
  const cursor = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (cursor <= last) {
    if (cursor.getUTCDay() !== 0) days++;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return days;
}
