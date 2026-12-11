# Panduan Data Grid

Panduan ini berlaku saat memakai atau mengubah komponen global di [data-grid](../../src/components/data-grid/) dan kontrol filternya di [filter](../../src/components/filter/) (detail opsi filter ada di [Panduan komponen Filter](./filter.md)). Ikuti juga [Struktur folder](./structure-folder.md) dan, untuk keputusan visual tabel (warna header, kepadatan, isi sel, toolbar, pagination), [Design system](./design.md#tabel-dan-daftar). Jangan menyalin implementasi grid ke setiap fitur.

Contoh pemakaian di project ini:

- [crud-list.tsx](../../src/components/crud/crud-list.tsx) — daftar semua resource `CrudResource` (Employee, Customer, Item, dan master datanya): `DataGridClient` dengan kolom No, header dropdown, pinning, `fillHeight`, dan `renderBody` untuk tampilan galeri.
- [sales-invoice-list.tsx](../../src/features/sales/invoice/components/sales-invoice-list.tsx) dan [sales-return-list.tsx](../../src/features/sales/return/components/sales-return-list.tsx) — `DataGridClient` langsung: `toolbar` (`searches` + `facets`), `filterSlot` berisi `DateRangeFilter`, `columnState` terkendali, `pagination="advance"`.
- [payroll-page.tsx](../../src/features/payroll/components/payroll-page.tsx), [attendance-page.tsx](../../src/features/attendance/components/attendance-page.tsx), [leave-page.tsx](../../src/features/leave/components/leave-page.tsx), [announcement-page.tsx](../../src/features/announcement/components/announcement-page.tsx) — grid di dalam card dengan toolbar milik fitur.

Fitur lanjutan (DnD baris/kolom, inline editing, edit per sel, grouping, detail baris, virtual scroll, mode server) tersedia di komponen, tetapi **belum ada contoh fitur** di project ini. Contoh lengkapnya ada di halaman `/table/*` repo acuan `nextjs-monorepo-starter`, yang sengaja tidak disalin.

## Pilih mode yang tepat

| Mode   | Komponen                                                              | Sumber data dan operasi                                                                                               |
| ------ | --------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Client | [DataGridClient](../../src/components/data-grid/data-grid-client.tsx) | Seluruh baris sudah tersedia di browser (data lokal/mock). Sort, filter, dan pagination berjalan pada data tersebut.  |
| Server | [DataGridServer](../../src/components/data-grid/data-grid-server.tsx) | Halaman daftar REST. API melakukan search, sort, filter, dan pagination; grid hanya menampilkan halaman yang dikirim. |

Kedua komponen adalah Client Component. Untuk halaman App Router, ambil dan validasi data di Server Component/fitur, lalu teruskan data serializable ke komponen fitur `"use client"` yang mendefinisikan kolom dan merender grid. Jangan mengirim callback dari Server Component langsung sebagai prop Client Component. Letakkan UI halaman khusus fitur di `src/features/<fitur>/`; grid tetap global.

## Definisi kolom dan mode client

Definisikan kolom dengan TanStack Table v9 dan `DataGridFeatures`, lalu beri `getRowId` stabil. `accessorKey`/`id` harus sama dengan `toolbar.*.key` bila kontrol itu memfilter kolom. Untuk label biasa gunakan [DataGridHeader](../../src/components/data-grid/data-grid-header.tsx); untuk judul yang dapat diurutkan gunakan [DataGridHeaderSort](../../src/components/data-grid/data-grid-header-sort.tsx); untuk menu sort, visibility, pin, dan move gunakan [DataGridHeaderDropdown](../../src/components/data-grid/data-grid-header-dropdown.tsx).

```tsx
"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataGridClient } from "@/components/data-grid/data-grid-client";
import type { DataGridFeatures } from "@/components/data-grid/data-grid-features";
import { DataGridHeader } from "@/components/data-grid/data-grid-header";
import { DataGridHeaderSort } from "@/components/data-grid/data-grid-header-sort";

type Item = { id: string; name: string; status: string };

const columns: ColumnDef<DataGridFeatures, Item>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => <DataGridHeaderSort column={column} title="Name" />,
  },
  { accessorKey: "status", header: () => <DataGridHeader title="Status" /> },
];

export function ItemsGrid({ items }: { items: Item[] }) {
  return (
    <DataGridClient
      columns={columns}
      data={items}
      getRowId={(row) => row.id}
      toolbar={{
        searches: [{ key: "name", placeholder: "Search name..." }],
        facets: [
          {
            key: "status",
            title: "Status",
            options: [{ label: "Active", value: "active" }],
          },
        ],
      }}
    />
  );
}
```

Konfigurasi yang dipakai daftar di project ini (diringkas dari `sales-invoice-list.tsx`):

```tsx
<DataGridClient
  fillHeight // grid mengisi tinggi card, pagination menempel ke dasar
  columns={columns}
  data={rows}
  getRowId={(row) => row.id}
  defaultSorting={[{ id: "totalAmount", desc: true }]}
  toolbar={{
    searches: [{ key: "number", placeholder: "Search invoice number..." }],
    facets: [
      { key: "status", title: "Status", options: statusOptions, variant: "single" },
      { key: "branch", title: "Branch", options: branchOptions },
    ],
  }}
  filterSlot={
    <DateRangeFilter
      value={dateRange}
      onValueChange={setDateRange}
      placeholder="Trans date"
      presets={dateRangePresets(new Date())}
    />
  }
  pagination="advance"
  defaultPageSize={10}
  pageSizeOptions={[10, 25, 50, 100]}
  showVisibilityToggle={false}
  emptyTitle="No sales invoice yet"
  emptyFilteredTitle="No sales invoice found"
/>
```

Daftar halaman memakai `pagination="advance"` dengan 10 baris dan pilihan 10/25/50/100; teks empty state berbahasa Inggris dan membedakan "belum ada data" dari "tidak ada hasil" (lihat [Design system](./design.md#state-dan-feedback)).

Mode client mendukung `pagination="advance" | "simple" | "none"` (bawaan `advance`), `defaultSorting`, `defaultColumnOrder`, `loading`, teks empty state, dan `actions`. `loading={true}` menampilkan skeleton serta menyembunyikan pagination selama pemuatan. `toolbar` opsional; visibility toggle tetap tersedia tanpa toolbar selama `showVisibilityToggle` tidak `false`. `facets` memakai pilihan multi/single dengan tombol Apply. Pada mode client, grid mengaitkan facet dan filter toolbar lain ke filter `multiValue` untuk kolom yang id-nya cocok. Search client bersifat **per kolom**, bukan global lintas kolom.

`toolbar.more` menampung `dropdowns`/`comboboxes` tambahan di baris sendiri di bawah toolbar, dibuka/ditutup tombol ikon filter di kiri pencarian (badge jumlah filter aktif, terbuka otomatis bila ada yang aktif). `moreFilterSlot` menaruh kontrol filter milik fitur di baris yang sama, dengan `moreFilterSlotActive` sebagai jumlah filter aktifnya. `filterSlot` menaruh kontrol filter lain (mis. `DateRangeFilter`) setelah filter toolbar; `scrollHeight` mengatur tinggi area scroll `stickyHeader`; `rowGrouping.renderFooter` menambah baris penutup per grup (mis. tombol tambah baris).

Prop tampilan:

| Prop           | Bawaan  | Keterangan                                                                                   |
| -------------- | ------- | -------------------------------------------------------------------------------------------- |
| `compact`      | `true`  | Jarak baris rapat (`p-2`). `false` menambah `py-3.5`                                         |
| `striped`      | `false` | Baris selang-seling berlatar `bg-muted/30`                                                   |
| `columnLines`  | `false` | Garis pemisah antar-kolom                                                                    |
| `bordered`     | `true`  | Bingkai tabel ber-radius. Matikan bila grid menempel di dalam card yang sudah berbingkai     |
| `stickyHeader` | —       | Header tetap terlihat di viewport scroll (bawaan `true` untuk virtual scroll)                |
| `fillHeight`   | `false` | Grid meregang mengisi tinggi induk (flex column) dan pagination menempel ke dasar            |
| `renderBody`   | —       | Mengganti tabel dengan layout lain (mis. galeri card) untuk baris halaman saat ini; toolbar, filter, search, dan pagination tetap dipakai |

`toolbar` juga menerima `dropdowns` (`SelectFilter`) dan `comboboxes` (`ComboboxFilter`, opsi `multiple` dan `trigger: "popup"`); keduanya memakai bentuk nilai yang sama dengan facet. Opsi tiap komponen filter dijelaskan di [Panduan komponen Filter](./filter.md).

Jika pemuatan data client gagal, teruskan pesan aman untuk pengguna melalui `error` bersama callback `onRetry`; `data` tetap boleh berupa array kosong. Saat `error` ada, grid menampilkan pesan dan tombol “Try again” sebagai pengganti baris serta menyembunyikan pagination. Callback dimiliki fitur, misalnya memanggil ulang fungsi pemuatan data:

```tsx
<DataGridClient
  columns={columns}
  data={[]}
  error="Data could not be loaded."
  onRetry={reloadItems}
/>
```

Gunakan pasangan `error`/`onRetry` hanya pada cabang gagal; pada cabang berhasil, jangan kirim keduanya. Jangan tampilkan detail exception, token, atau respons mentah API sebagai pesan error.

## Drag & drop baris

Gunakan `DataGridClient` dengan `onRowReorder(activeId, overId)` dan `getRowId` yang stabil. Callback dimiliki fitur dan harus memperbarui array `data`; gunakan [reorderDataGridItems](../../src/components/data-grid/data-grid-reordering.ts) untuk memindahkan record tanpa mengubah array asal. Sorting dinonaktifkan selama mode ini dan `defaultSorting` tidak boleh diberikan.

Tambahkan [DataGridRowDragHandle](../../src/components/data-grid/data-grid-row-dnd.tsx) pada cell kolom khusus dengan label aksesibel, misalnya `Reorder ${row.original.name}`. Grid menyediakan konteks sortable dan mendukung pointer serta keyboard: Space untuk mengambil/melepas, panah atas/bawah untuk memindahkan, Escape untuk membatalkan. Gunakan header label biasa dan `pagination="none"` bila seluruh data perlu diurutkan; dengan pagination/filter, target drop hanya baris yang sedang terlihat. Persistensi urutan milik fitur. `DataGridServer` belum mendukung DnD.

## Drag & drop kolom

Gunakan `DataGridClient` dengan `columnDrag={{ order, onOrderChange }}`. Fitur menyimpan urutan ID seluruh leaf column (termasuk kolom tersembunyi) dan dapat mengembalikannya dengan tombol reset. Gunakan [DataGridHeaderDnd](../../src/components/data-grid/data-grid-header-dnd.tsx) sebagai header berikon grip. Grid menyediakan konteks drag melalui [DataGridSortableColumnHead](../../src/components/data-grid/data-grid-column-dnd.tsx); header sort/dropdown tidak digabungkan dengan handle ini. Space mengambil/melepas kolom, panah kiri/kanan menggeser, dan Escape membatalkan. Header dan seluruh cell berbagi transform serta transisi 220 ms melalui CSS variables di tabel. Preferensi reduced motion menonaktifkan transisi. Setelah drop, urutan kolom diperbarui; urutan record tidak berubah.

DnD kolom mendukung header satu tingkat dan kolom yang tidak dipin; grouped header dan pinned column tetap statis. `DataGridServer` belum mendukung DnD kolom.

## Inline editing

Grid tidak perlu disalin atau diubah untuk inline editing. Render [DataGridEditableCell](../../src/components/data-grid/data-grid-editable-cell.tsx) di definisi `cell` dan gunakan header label biasa. Editor menerima `value`, `onChange`, `label`, `type` (text/email/date), pilihan `options`, pesan `error`, dan penanda `dirty`. Klik/Enter membuka editor, Enter atau blur menyelesaikan edit sel, dan Escape mengembalikan nilai saat editor dibuka. Perubahan diteruskan ke draft fitur pada setiap input; ini belum berarti data disimpan.

Fitur memiliki draft, snapshot terakhir yang disimpan, schema validasi, serta aksi Save/Discard. Definisi kolom dan fungsi render cell harus stabil agar input tidak remount saat mengetik; gunakan context untuk state editor yang berubah. Gunakan key revisi pada editor untuk menutup sesi edit setelah Save/Discard.

## Edit per baris

[DataGridEditableActions](../../src/components/data-grid/data-grid-editable-actions.tsx) hanya merender tombol Edit, Duplicate, Delete, Save, dan Cancel untuk kolom Actions (biasanya terpin di kanan); state, validasi, konfirmasi hapus, dan penguncian baris lain saat satu baris aktif tetap di fitur.

## Edit per sel (spreadsheet)

[DataGridSheetEditing dan DataGridCellEditor](../../src/components/data-grid/data-grid-sheet-editing.tsx) menyediakan pemilihan rentang, keyboard, editor bertipe, clipboard TSV, dan drag-fill (helper rentang di [data-grid-sheet-range.ts](../../src/components/data-grid/data-grid-sheet-range.ts)). `tableProps`, `getHeaderProps`, dan `getCellProps` pada `DataGridClient` menambahkan atribut/handler tanpa menggandakan rendering tabel; class dan style pinning tetap dipertahankan. State kolom dapat dikontrol melalui `columnState`, dan `renderToolbar` memberi akses table instance (mis. untuk menempatkan visibility toggle). Riwayat undo/redo, validasi transaksi, dan persistensi milik fitur.

## Grouping dan detail baris

- `rowGrouping` (`getKey`, `renderHeader`, `isCollapsed`, `renderFooter`) menampilkan baris grup dalam satu tabel; helper [groupDataGridRows](../../src/components/data-grid/data-grid-grouping.ts) mengelompokkan view baris tanpa mengubah data. Gunakan `pagination="none"` agar grup lengkap.
- `renderRowDetails` merender detail di bawah baris dengan colspan mengikuti kolom terlihat; pagination tetap menghitung baris induk.
- `getRowProps` memberi atribut per baris (mis. role treegrid dan navigasi keyboard untuk hierarki yang diratakan oleh fitur).
- `defaultPageSize` dan `pageSizeOptions` mengatur pagination.

## Virtual scroll dan load more

`virtualScroll` pada `DataGridClient` mengaktifkan [DataGridVirtualRows](../../src/components/data-grid/data-grid-virtual-rows.tsx) berbasis TanStack Virtual. Cell/header tetap dirender oleh grid utama. `renderContainer` pada `Table` memasang [DataGridScrollArea](../../src/components/data-grid/data-grid-scroll-area.tsx) berbasis Base UI dengan ref viewport yang sama untuk virtualisasi dan load more. Header dan body tetap dalam satu viewport agar lebar kolom sejajar; body hanya memasang baris viewport plus overscan. Mode ini untuk baris datar dengan `pagination="none"`, tanpa grouping, detail expand, atau DnD; kombinasi tersebut menggunakan renderer biasa.

`onLoadMore` dipanggil saat viewport mendekati bawah; fitur memiliki state batch dan guard agar request tidak ganda, serta sebaiknya menyediakan tombol Load more sebagai alternatif keyboard.

## Mode server dan kontrak REST

Teruskan `data` dan `meta` dari envelope daftar REST. `filters` berisi query aktif yang telah divalidasi di halaman/fitur. Komponen ini mengubah URL melalui Next Router; halaman bertanggung jawab membaca `searchParams`, memanggil API dengan query tersebut, dan mengirim hasil baru. Jangan memfilter hanya baris pada halaman saat ini.

```tsx
<DataGridServer
  columns={columns}
  data={result.data}
  meta={result.meta}
  filters={filters}
  getRowId={(row) => row.id}
  toolbar={{
    searches: [{ key: "search", placeholder: "Search..." }],
    dropdowns: [
      {
        key: "status",
        placeholder: "Status",
        options: [{ label: "Active", value: "active" }],
      },
    ],
  }}
  defaults={{ pageSize: 20 }}
/>
```

Contoh query: `?page=2&pageSize=50&search=andi&sortBy=name&sortOrder=asc&status=active`. Facet multi-select menjadi parameter berulang, misalnya `status=active&status=pending`; schema API fitur harus menyepakati dan memvalidasi bentuk ini. Grid menghilangkan parameter yang sama dengan `defaults` dan `page=1`. `url` boleh diisi pathname internal lain; bila tidak, pathname saat ini dipakai. Navigasi filter/search/sort mengatur ulang halaman ke 1; input search di-debounce 300 ms. Perubahan URL masuk ke history sehingga Back/Forward mengembalikan filter yang dibaca ulang oleh halaman. Whitelist `sortBy` dan filter domain, batas `pageSize`, serta validasi Zod tetap tanggung jawab API—bukan komponen grid.

Untuk mode server, `pagination="none"` hanya menyembunyikan kontrol; gunakan jika endpoint memang mengirim semua baris yang ingin ditampilkan. Saat navigasi filter/sort/pagination sedang berlangsung, baris diganti skeleton dan pagination disembunyikan. Loading saat kunjungan awal sebelum grid terpasang tetap tanggung jawab halaman (`loading.tsx`/Suspense). Karena Cache Components aktif, pembacaan `searchParams` di halaman harus berada di dalam `<Suspense>`; `(backoffice)/loading.tsx` sudah menyediakan boundary untuk halaman backoffice. `meta.totalPages` dan `meta.page` harus konsisten dengan hasil API. `defaults.pageSize` sebaiknya sama dengan default API (20). Pilihan ukuran bawaan di [constants.ts](../../src/components/data-grid/constants.ts) adalah 20, 50, dan 100.

Jika permintaan server gagal, halaman/fitur mengirim `error` tanpa `data` dan `meta`; grid menampilkan tombol “Try again” yang memanggil `router.refresh()` dan menyembunyikan pagination. Contoh cabang setelah fetch tervalidasi:

```tsx
return result.ok ? (
  <DataGridServer
    columns={columns}
    data={result.data}
    meta={result.meta}
    filters={filters}
  />
) : (
  <DataGridServer
    columns={columns}
    error="Data could not be loaded."
    filters={filters}
  />
);
```

Komponen server ini tetap Client Component: bila `columns` berisi fungsi render, letakkan percabangan tersebut di komponen fitur client dan teruskan hasil serializable dari halaman Server Component. Error tidak boleh disamakan dengan empty state.

## Pin, tampilan, dan aksi

Pin statis tanpa kontrol unpin (mis. kolom aksi di kanan):

```tsx
<DataGridClient
  columns={columns}
  data={items}
  defaultColumnPinning={{ start: [], end: ["actions"] }}
/>
```

Gunakan `enableColumnPinning` hanya bila pengguna boleh mengubah pin dari menu [DataGridHeaderDropdown](../../src/components/data-grid/data-grid-header-dropdown.tsx). Dengan mode dinamis, menu pin/unpin dan ikon unpin pada header yang terpin memang muncul. `enableColumnOrdering` mengaktifkan move. `defaultColumnPinning` dan `defaultColumnOrder` hanya nilai awal, bukan state terkendali. Id pin harus sama dengan id kolom. Pinned column diukur dari lebar header yang dirender; pastikan header tetap ditampilkan. Posisi start/end memakai CSS logical inset untuk RTL.

`showVisibilityToggle` mengontrol tombol “View” di toolbar; `showHeaderVisibilityToggle` mengontrol submenu di header. `actions` menaruh tombol tambahan di sisi kanan toolbar. Komponen [FacetedFilter](../../src/components/filter/faceted-filter.tsx) boleh dipakai terpisah dari grid, tetapi folder `filter` bukan salinan komponen grid.

## Batasan saat ini dan verifikasi

- Search global bawaan lintas beberapa kolom belum tersedia di mode client; fitur dapat menyediakan filter sendiri, atau gunakan mode server dengan key `search` untuk pencarian global melalui API.
- Data Grid tidak menyediakan row selection, checkbox, atau bulk actions. `actions` adalah tombol aksi biasa di toolbar, bukan aksi berbasis baris terpilih.
- Grid mengikuti token tema dan pembungkus halaman [AppBody](../../src/components/app-body.tsx); jangan mengunci warna/font tersendiri. Periksa light/dark serta scroll horizontal dan pinned column pada lebar kecil.
- Setelah perubahan, jalankan `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, dan pemeriksaan manual di dev server (mis. `/employee`, `/customer`, `/sales`, `/payroll`). Test runner belum dikonfigurasi.
