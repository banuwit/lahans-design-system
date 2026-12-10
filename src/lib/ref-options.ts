/** Opsi select dari daftar master (`{ id, code, name }`), urut nama; nilainya id. */
export const toRefOptions = (rows: readonly { id: string; code: string; name: string }[]) =>
  rows
    .map((row) => ({ value: row.id, label: row.name, description: row.code, keywords: [row.code] }))
    .sort((a, b) => a.label.localeCompare(b.label));
