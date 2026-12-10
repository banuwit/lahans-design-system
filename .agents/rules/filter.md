# Panduan komponen Filter

Rules ini berlaku saat memakai atau mengubah komponen di [components/filter](../../src/components/filter/) atau memasang filter di toolbar Data Grid. Ikuti juga [Panduan Data Grid](./data-grid.md) dan [Struktur folder](./structure-folder.md).

Contoh pemakaian di project ini:

- [leads-page.tsx](../../src/features/leads/components/leads-page.tsx) — `SearchFilter` + dua `SelectFilter` di toolbar halaman sendiri.
- [product-filters.tsx](../../src/features/product/components/product-filters.tsx) — `SelectFilter` untuk katalog.
- [leads-list.tsx](../../src/features/leads/components/leads-list.tsx) dan tabel di `features/dashboard/*` — filter lewat prop `toolbar` Data Grid.

## Pilih komponen yang tepat

| Kebutuhan                                                               | Komponen                             |
| ----------------------------------------------------------------------- | ------------------------------------ |
| Pencarian teks bebas, di-debounce                                       | `SearchFilter`                       |
| Satu pilihan dari daftar pendek, tanpa pencarian (boleh dikelompokkan)  | `SelectFilter` (shadcn `Select`)     |
| Satu/multi pilihan dari daftar panjang dengan pencarian                 | `ComboboxFilter` (shadcn `Combobox`) |
| Multi checkbox dengan tombol Apply/Reset (pilihan ditahan sampai Apply) | `FacetedFilter`                      |
| Rentang tanggal dengan preset                                           | `DateRangeFilter`                    |

Aturan praktis: halaman daftar memakai filter toolbar lewat `toolbar` Data Grid (mode server menyimpan filter di URL). Pakai komponen secara lepas hanya bila filter tidak terhubung ke Data Grid, misalnya kanban atau katalog.

Filter chip berbasis operator (`is not`, `between`, …) dan builder grup AND/OR **belum tersedia** di project ini: kode vendor ReUI (`components/reui/`) beserta helper `components/filter/advanced/` dan `components/filter/group/` sengaja tidak dipakai. Bila kebutuhannya muncul, diskusikan dulu dengan pengguna sebelum memasang ulang.

## Lokasi file

```text
src/components/filter/
├── types.ts                 # FilterOption, SelectOption, FilterSelectionVariant
├── search-filter.tsx        # SearchFilter
├── select-filter.tsx        # SelectFilter
├── combobox-filter.tsx      # ComboboxFilter (input/popup × single/multiple)
├── faceted-filter.tsx       # FacetedFilter
├── date-range-filter.tsx    # DateRangeFilter (rentang tanggal + preset), dipasang lewat `filterSlot` Data Grid
├── combobox-remote.tsx      # helper opsi server untuk ComboboxFilter/FormCombobox (`ComboboxRemote`)
└── trigger-styles.ts        # kelas trigger bersama (kosong/aktif, badge jumlah)

src/components/data-grid/data-grid-toolbar-filters.tsx   # merender dropdowns/comboboxes di kedua mode grid
```

Komponen di `components/filter/` tidak boleh mengimpor `@/features/*`, `@/mocks/*`, atau endpoint. Daftar opsi, palet warna, dan pembaca nilai baris milik fitur.

## Tipe opsi

`FilterOption` / `SelectOption` dari `@/components/filter/types` dipakai oleh `SearchFilter`, `SelectFilter`, `ComboboxFilter`, `FacetedFilter`, dan `toolbar` Data Grid. Field `icon` berupa komponen (`LucideIcon`), bukan elemen.

`SelectOption` memperluas `FilterOption` dengan banyak field opsional, tetapi tiap komponen hanya merender sebagian:

| Field `SelectOption`                | `SelectFilter`  | `ComboboxFilter` |
| ----------------------------------- | --------------- | ---------------- |
| `label`, `value`                    | ya              | ya               |
| `icon`                              | ya              | tidak            |
| `group`                             | ya (judul grup) | tidak            |
| `description`                       | tidak           | ya (baris kedua) |
| `keywords`                          | tidak           | ya (ikut dicari) |
| `disabled`                          | ya              | ya               |
| `color`, `emoji`, `avatar`, `badge` | tidak           | tidak            |

`ComboboxFilter` juga merender `tone` (sebagai `StatusBadge`), `avatar` (dengan `gender`), dan `chipClassName`, serta menerima `onCreate`/`createLabel` (tombol buat opsi baru), `footer`, `defaultOpen`, `autoFocus`, `defaultQuery`, dan `remote: ComboboxRemote` (pencarian ke server + muat lebih banyak saat digulir).

Jika butuh tampilan yang belum dirender, perluas komponennya di `components/filter/`, bukan membuat salinan di fitur.

## Filter toolbar Data Grid

Cara utama memakai komponen dasar adalah lewat prop `toolbar` milik `DataGridServer`/`DataGridClient`. Grid yang mengurus nilai terpasang, reset ke halaman 1, dan status "sedang difilter" untuk empty state.

```tsx
const toolbar: ToolbarConfig = {
  searches: [{ key: "search", placeholder: "Search ID, name, or email..." }],
  dropdowns: [
    {
      key: "role",
      placeholder: "Role",
      allLabel: "All roles",
      options: [{ label: "Admin", value: "admin" } /* … */],
    },
  ],
  comboboxes: [
    { key: "manager", placeholder: "Search manager...", options: managers },
    {
      key: "department",
      placeholder: "Department...",
      multiple: true,
      options: departments,
    },
    {
      key: "city",
      placeholder: "City",
      trigger: "popup",
      searchPlaceholder: "Search city...",
      options: cities,
    },
  ],
  facets: [{ key: "status", title: "Status", options: statuses }],
};
```

| Kunci        | Komponen                                                 | Nilai                                         | Kapan diterapkan                              |
| ------------ | -------------------------------------------------------- | --------------------------------------------- | --------------------------------------------- |
| `searches`   | `SearchFilter` (server) / `DataGridSearchInput` (client) | `string`                                      | Debounce 300 ms (server) / per ketik (client) |
| `dropdowns`  | `SelectFilter`                                           | satu nilai                                    | Langsung                                      |
| `comboboxes` | `ComboboxFilter`                                         | satu nilai, atau banyak bila `multiple`       | Langsung                                      |
| `facets`     | `FacetedFilter`                                          | banyak nilai (`variant: "single"` untuk satu) | Saat Apply                                    |

- **Mode server:** setiap `key` menjadi parameter URL. Banyak nilai ditulis sebagai parameter berulang (`?department=Engineering&department=Design`); satu nilai sebagai satu parameter. Halaman membaca `searchParams`, memvalidasi dengan Zod (whitelist nilai), lalu memfilter di API/mock. Ingat aturan Cache Components: pembacaan `searchParams` harus berada di dalam `<Suspense>` (lihat [Struktur folder](./structure-folder.md#cache-components-wajib-di-project-ini)).
- **Mode client:** `key` harus sama dengan id kolom (`accessorKey`/`id`). Grid memasang filter `multiValue` untuk kunci `facets`, `dropdowns`, dan `comboboxes`.
- Urutan render di toolbar: `searches`, `facets`, lalu `dropdowns` dan `comboboxes`.

## Komponen dasar (dipakai lepas dari grid)

Semua komponen dasar adalah Client Component dan bisa dipakai di form, kartu, atau toolbar fitur sendiri.

### `SearchFilter`

| Prop            | Tipe                      | Bawaan        | Keterangan                                                                              |
| --------------- | ------------------------- | ------------- | --------------------------------------------------------------------------------------- |
| `onValueChange` | `(value: string) => void` | —             | Dipanggil setelah berhenti mengetik `debounceMs`, dan langsung saat tombol hapus diklik |
| `defaultValue`  | `string`                  | `""`          | Uncontrolled; untuk mereset dari luar, ganti `key`                                      |
| `debounceMs`    | `number`                  | `300`         |                                                                                         |
| `placeholder`   | `string`                  | `"Search..."` | Juga dipakai sebagai `aria-label`                                                       |
| `className`     | `string`                  | lebar `w-56`  |                                                                                         |

```tsx
<SearchFilter
  key={`search:${filters.search ?? ""}`}
  defaultValue={filters.search ?? ""}
  onValueChange={(value) => visit({ search: value, page: 1 })}
/>
```

### `SelectFilter`

Satu pilihan tanpa pencarian, di atas shadcn `Select`. Entri pertama ("All") menghapus filter.

| Prop                    | Tipe                              | Bawaan        | Keterangan                                                      |
| ----------------------- | --------------------------------- | ------------- | --------------------------------------------------------------- |
| `options`               | `SelectOption[]`                  | —             | Opsi dengan `group` sama tampil di bawah judul grup             |
| `value`                 | `string \| null`                  | —             | Controlled                                                      |
| `onValueChange`         | `(value: string \| null) => void` | —             | `null` saat memilih "All"                                       |
| `placeholder`           | `string`                          | `"Select..."` | Teks trigger saat kosong dan `aria-label`                       |
| `allLabel`              | `string`                          | `"All"`       |                                                                 |
| `contentClassName`      | `string`                          | —             | Popup di-scroll setelah melewati `18rem` atau sisa tinggi layar |
| `className`, `disabled` |                                   |               |                                                                 |

Contoh dari `leads-page.tsx`:

```tsx
<SelectFilter
  options={ownerOptions}
  value={owner}
  onValueChange={setOwner}
  placeholder="Penanggung jawab"
  allLabel="Semua penanggung jawab"
/>
```

### `ComboboxFilter`

Pilihan dengan pencarian (label, value, `description`, `keywords`), di atas shadcn `Combobox`. Pilihan langsung diterapkan.

| Prop                    | Tipe                             | Bawaan                | Keterangan                                  |
| ----------------------- | -------------------------------- | --------------------- | ------------------------------------------- |
| `options`               | `SelectOption[]`                 | —                     |                                             |
| `multiple`              | `true \| false`                  | `false`               | Menentukan tipe `value`/`onValueChange`     |
| `value`                 | `string \| null` atau `string[]` | —                     | Controlled                                  |
| `onValueChange`         | sesuai `multiple`                | —                     |                                             |
| `trigger`               | `"input" \| "popup"`             | `"input"`             | Lihat tabel di bawah                        |
| `placeholder`           | `string`                         | `"Search..."`         | Teks input (input) atau teks tombol (popup) |
| `searchPlaceholder`     | `string`                         | `"Search..."`         | Hanya untuk `trigger="popup"`               |
| `emptyMessage`          | `string`                         | `"No results found."` |                                             |
| `className`, `disabled` |                                  |                       |                                             |

| `trigger` \ `multiple` | `false`                                                        | `true`                                                       |
| ---------------------- | -------------------------------------------------------------- | ------------------------------------------------------------ |
| `"input"`              | Kotak pencarian = trigger, tombol hapus                        | Chips yang bisa dihapus di dalam kotak pencarian             |
| `"popup"`              | Tombol berisi label terpilih; pencarian di popup, tombol Clear | Tombol berisi badge jumlah; pencarian di popup, tombol Clear |

### `FacetedFilter`

Popover multi/single pilihan dengan pencarian lokal, tombol Apply dan Reset. Dua mode kontrol:

- **Controlled:** `value` + `onValueChange` (ditulis saat Apply).
- **Apply mode:** `appliedValues` + `onApply` + `onClear`, untuk efek samping saat Apply (navigasi, request, reset halaman). Dipakai toolbar Data Grid.

Prop lain: `title`, `options: FilterOption[]`, `variant` (`"multi"` bawaan, `"single"` memakai indikator radio), `showHeader` (tombol All/Clear), `align`, `disabled`, `className`, `id`. Untuk opsi dari server tersedia `onOpenChange` (lazy load), `isLoading`, `isError`, `onLoadMore`/`hasMore`/`isFetchingMore` (infinite scroll), serta `searchValue`/`onSearchChange` (pencarian diserahkan ke pemanggil).

### `DateRangeFilter`

Rentang tanggal dengan preset. Di Data Grid dipasang lewat prop `filterSlot` (setelah filter toolbar); nilai dan penerapannya ke data milik fitur.

## Menambah komponen shadcn

- Primitive di `src/components/ui/` sudah dikustomisasi (style `base-nova`) dan sebagian memakai token tema, misalnya `button.tsx` memakai `--app-primary-hover` dan `text-primary-text`. Saat menjalankan `pnpm dlx shadcn@latest add <nama>`, jangan biarkan CLI menimpa file `ui/` yang sudah ada: pasang tanpa `--overwrite` dan periksa diff `ui/` setelahnya.
- Jangan memasang Data Grid atau Filters dari registry ReUI; gunakan `DataGridClient`/`DataGridServer` dan komponen di `components/filter/`.

## Yang tidak boleh dilakukan

- Menyalin komponen filter ke `features/*`; perluas komponen global.
- Membuat filter toolbar baru di fitur di luar `toolbar` Data Grid bila konfigurasi yang ada sudah cukup.
- Mengimpor `@/features/*` atau `@/mocks/*` dari `components/filter/`.
- Menyusun kelas warna Tailwind secara dinamis (`bg-${hue}-500`); tulis kelas utuh.
- Menyimpan query filter di localStorage sebagai sumber data, atau menganggap filter client sebagai otorisasi.

## Verifikasi

Setelah perubahan, jalankan `pnpm exec tsc --noEmit`, `pnpm lint`, dan `pnpm build`, lalu periksa manual di halaman yang memakai komponen tersebut (mis. `/leads`, `/product`, tabel di `/dashboard/*`): pilih/hapus nilai, keyboard (Enter, Escape, panah), popover dan chips, URL ikut berubah pada mode server, jumlah hasil, light/dark, dan lebar mobile. Test runner belum dikonfigurasi.

## Batasan saat ini

- Belum ada filter chip berbasis operator maupun builder grup AND/OR (lihat [Pilih komponen yang tepat](#pilih-komponen-yang-tepat)).
- `SelectFilter` dan `ComboboxFilter` belum merender `color`, `emoji`, `avatar`, atau `badge` dari `SelectOption`.
