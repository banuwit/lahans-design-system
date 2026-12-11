# Pola halaman CRUD

Rules ini berlaku saat membuat atau mengubah halaman CRUD di frontend. Acuannya komponen global [components/crud](../../src/components/crud/). Ikuti juga [Struktur folder](./structure-folder.md) dan [Panduan Data Grid](./data-grid.md).

Tampilan (tombol, form, dialog, state, teks) mengikuti [Design system](./design.md).

Halaman yang memakai `CrudResource` di project ini:

| Resource                                                                                          | Pola     | Catatan                                                                                  |
| ------------------------------------------------------------------------------------------------- | -------- | ---------------------------------------------------------------------------------------- |
| [employee-page.tsx](../../src/features/employee/components/employee-page.tsx)                     | `page`   | **Acuan pola `page`**: ringkasan KPI, filter, tampilan galeri, import/export             |
| [customer-tab.tsx](../../src/features/customer/components/customer-tab.tsx), [item-tab.tsx](../../src/features/item/components/item-tab.tsx) | `page`   | `embedded`: daftar di dalam tab halaman induk                                            |
| [type-tab.tsx](../../src/features/customer/type/components/type-tab.tsx), `customer/category`, `item/brand`, `item/category` | `dialog` | Master data kecil, `embedded` di tab halaman induk                                       |

Wadah polanya juga dipakai lepas oleh fitur yang tidak memakai `CrudResource`:

| Fitur                                                                                                                                              | Komponen dari `components/crud/` |
| -------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| [announcement-record-page.tsx](../../src/features/announcement/components/announcement-record-page.tsx), `payroll-create-page.tsx`, `payroll-detail-page.tsx`, `org-chart.tsx` | `CrudPage`                       |
| [leave-page.tsx](../../src/features/leave/components/leave-page.tsx)                                                                             | `CrudDialog`, `CrudSheet`        |
| [position-panel.tsx](../../src/features/organizational-structure/components/position-panel.tsx), `position-form.tsx`                           | `CrudInlinePanel`                |

## Empat pilihan pola

Setiap resource memilih **satu** pola. Pola diatur lewat prop `pattern` pada `CrudResource`; jangan menyalin komponen pola ke fitur.

| Pola (`pattern`) | Form create/edit/detail                                           | Cocok untuk                                                                          |
| ---------------- | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `page`           | Halaman terpisah: `/new`, `/[id]`, `/[id]/edit`                   | Form panjang/bertahap, detail kaya, URL yang perlu dibagikan atau di-bookmark        |
| `dialog`         | Modal di atas daftar (`CrudDialog`, maks. `sm:max-w-lg`)          | Master data kecil (3–6 field), edit cepat tanpa pindah halaman                       |
| `sheet`          | Panel overlay dari kanan (`CrudSheet`, maks. `sm:max-w-xl`)       | Form sedang/lebih tinggi dari modal, daftar tidak perlu tetap terlihat               |
| `inline`         | Panel tertanam di kanan daftar (`CrudInlinePanel`), tanpa overlay | Mengedit sambil membandingkan baris di daftar; pada mobile panel menggantikan daftar |

## Komponen global

| File                                                                                                                                                                                                | Tanggung jawab                                                                                                                                                                                                                                                                                                                                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [crud-resource.tsx](../../src/components/crud/crud-resource.tsx)                                                                                                                                    | Controller: daftar, tombol `Add <title>`, view/edit/delete, konfirmasi hapus, konfirmasi buang perubahan, notice `role="status"`, fokus kembali, render pola.                                                                                                                                                                                                                                                 |
| [crud-list.tsx](../../src/components/crud/crud-list.tsx)                                                                                                                                            | Daftar di atas `DataGridClient`, dibungkus `Card` yang mengisi sisa tinggi halaman: kolom No, header dropdown (sort, pin, move), search kolom pertama, pagination `simple` atau `advance`, kolom Actions di kanan (terpin lewat `pinActions`). Aksi baris: dropdown ikon ellipsis (View, Edit, item tambahan `rowMenuItems`, Delete) untuk pola `page`/`dialog`, deretan tombol ikon untuk `sheet`/`inline`; bisa dipaksa lewat `rowActions`. Aksi lewat context agar kolom stabil. Dengan `basePath`, View/Edit menjadi link ke route. Opsional: `filterSlot`, `moreFilters`, `galleryCard` (tab Card/Table), `toolbarActions`, `header`. |
| [crud-form.tsx](../../src/components/crud/crud-form.tsx)                                                                                                                                            | Form generik dari `fields` + `schema` Zod: validasi `safeParse`, fokus ke field invalid, `id`/`createdAt`/`updatedAt` otomatis, status pending.                                                                                                                                                                                                                                                       |
| [crud-page.tsx](../../src/components/crud/crud-page.tsx)                                                                                                                                            | Kerangka halaman (`AppBody` + `PageHeading` + `actions`) dan slot `sidePanel` beranimasi untuk pola inline.                                                                                                                                                                                                                                                                                           |
| [crud-dialog.tsx](../../src/components/crud/crud-dialog.tsx), [crud-sheet.tsx](../../src/components/crud/crud-sheet.tsx), [crud-inline-panel.tsx](../../src/components/crud/crud-inline-panel.tsx) | Wadah form untuk masing-masing pola. Boleh dipakai terpisah oleh fitur non-CRUD (lihat tabel di atas).                                                                                                                                                                                                                                                                                                |
| [crud-sortable-options.tsx](../../src/components/crud/crud-sortable-options.tsx)                                                                                                                   | Editor field `multiselect` yang bisa diurutkan ulang.                                                                                                                                                                                                                                                                                                                                                  |

Komponen di `components/crud/` tidak boleh mengimpor `@/features/*`, `@/mocks/*`, atau endpoint tertentu. Data, kolom, form, dan aksi simpan/hapus dipasok fitur.

## Kontrak yang dipasok fitur

```tsx
<CrudResource<T extends { id; createdAt; updatedAt }>
  title="Employee"                  // nama resource (tunggal); dipakai di tombol, judul panel, notice
  heading="Employees"               // opsional, <h1> halaman (default: title)
  pattern="page" | "dialog" | "sheet" | "inline"
  basePath="/employee"              // wajib untuk pattern="page" saja
  rows={rows} ready={ready} error={error} reload={reload}
  columns={columns}                 // CrudColumn<T>[]: key, label, value, render?, width?; kolom pertama = kolom search
  label={(row) => row.name}         // teks identitas baris untuk aria-label & konfirmasi
  form={(props) => <ResourceForm {...props} />}
  onSave={(record, isNew, expectedUpdatedAt) => boolean}
  onDelete={(record) => boolean}
/>
```

Prop opsional:

| Prop                                                | Fungsi                                                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `summary`                                           | Konten di antara judul halaman dan card daftar, biasanya `KpiStrip`/`MasterSummary`                          |
| `headerActions`                                     | Tombol di kiri tombol tambah (mis. dropdown Import/Export)                                                   |
| `pagination`, `defaultPageSize`, `pageSizeOptions`  | Gaya dan ukuran halaman; daftar di project ini memakai `"advance"`, 10 baris, pilihan 10/25/50/100           |
| `searchPlaceholder`                                 | Default `Search <label kolom pertama>...`                                                                    |
| `filterSlot`                                        | Filter utama di toolbar (mis. toggle status)                                                                 |
| `moreFilters`, `moreFiltersActive`                  | Baris filter tambahan yang bisa disembunyikan, dan jumlah yang aktif (badge tombol filter)                   |
| `filtersActive`                                     | `true` bila filter milik fitur aktif, agar daftar kosong ditampilkan sebagai "tidak ada hasil"               |
| `galleryCard`                                       | Card per baris; menambah tab Card/Table dengan toolbar dan pagination yang sama                              |
| `pinFirstColumn`, `pinActions`, `actionsInFirstColumn` | Pin kolom No + kolom pertama; pin kolom Actions (default `true`); tombol aksi di kolom pertama             |
| `rowActions`, `rowMenuItems`                        | `"menu"`/`"buttons"`; item tambahan di menu aksi baris                                                       |
| `embedded`                                          | Dipakai di dalam halaman lain (satu tab): tanpa judul halaman, tombol tambah pindah ke toolbar card. Tidak untuk `inline` |
| `cardHeader`                                        | Konten di tepi atas card daftar (mis. `TabsList`)                                                            |

Filter milik fitur (`filterSlot`, `moreFilters`) menyaring `rows` di komponen fitur sebelum diteruskan; lihat `employee-page.tsx` dan [Panduan komponen Filter](./filter.md).

- `onSave`/`onDelete` mengembalikan `true` bila berhasil. Bila `false`, panel tetap terbuka dan pesan diambil dari `error`.
- `expectedUpdatedAt` dipakai untuk deteksi konflik (data berubah di tab lain).
- `form` menerima `CrudFormProps<T>` (`layout`, `heading`, `record`, `onSave`, `onCancel`, `onDirty`, `error`). Teruskan semuanya ke `CrudForm` agar perilaku dirty/discard dan layout panel tetap bekerja.
- `CrudForm` menerima `schema`, `fields` (`text`, `email`, `password`, `number`, `date`, `textarea`, `select`, `multiselect`, `boolean`), dan `defaults` tanpa `id`/`createdAt`/`updatedAt`. Opsi field: `required`, `placeholder`, `description`, `section` (judul kelompok field di atas field itu), `emptyLabel` (label pilihan kosong select opsional), `dependsOn` (select bertingkat lewat `parent` opsi), `showIf`, `readOnly`, `wide` (lebar penuh di grid `fieldsClassName`), `format: "hex-color"`, `allowCustom` (multiselect). `select` memakai `FormSelect`, `date` memakai `FormDatePicker`, `multiselect` memakai `CrudSortableOptions` (disimpan sebagai string dipisah koma). Layout `sheet`/`dialog` (diteruskan `CrudResource`) menjaga footer tetap terlihat; `CrudDialog` menerima `wide` (`true`/`"xl"`) dan `fixedFrame`. `CrudForm` juga menerima `fieldsClassName` (mis. `grid gap-4 sm:grid-cols-2`) dan `submitLabel` (`Save employee`). Bila form butuh UI yang tidak tercakup `fields`, buat form fitur sendiri yang tetap memenuhi `CrudFormProps<T>`.

## Struktur file resource

Contoh untuk resource `parameter` dengan pola `page` (pola lain cukup satu route daftar):

```text
src/app/(backoffice)/(<section>)/parameters/   # group section sidebar, mis. (operational)
├── page.tsx                        # <ParameterPage />  (daftar)
├── new/page.tsx                    # <ParameterRecordPage mode="create" />
└── [id]/
    ├── page.tsx                    # <ParameterRecordPage mode="view" id={id} />
    └── edit/page.tsx               # <ParameterRecordPage mode="edit" id={id} />

src/features/parameter/             # lima folder standar
├── components/
│   ├── parameter-page.tsx          # "use client": columns + CrudResource
│   ├── parameter-record-page.tsx   # hanya pola page: CrudPage untuk create/view/edit
│   └── parameter-form.tsx          # fields + schema → CrudForm
├── hooks/                          # use-parameters.ts (mock sekarang, TanStack Query kelak)
├── schemas/parameter.schema.ts
├── types/parameter.ts
└── utils/

src/mocks/parameter.mock.ts         # data awal bertipe
```

Master data yang tampil sebagai tab di halaman resource induk (bukan route sendiri) menjadi subfolder fitur induknya dengan lima folder standar sendiri, mis. `features/customer/{type,category}` dan `features/item/{brand,category}`. Halaman induk merender `Tabs variant="line"` dan tiap tab merender `CrudResource embedded` (lihat [customer-page.tsx](../../src/features/customer/components/customer-page.tsx)).

## Langkah membuat halaman CRUD baru

1. **Pilih pola** dari tabel di atas. Untuk `page`, siapkan juga route `new/`, `[id]/`, dan `[id]/edit/`.
2. **Buat fitur** `src/features/<resource>/` dengan lima folder standar.
3. **Schema dan tipe.** Schema Zod form di `features/<resource>/schemas/<resource>.schema.ts`, tipe di `types/` (turunkan dengan `z.infer`). Saat API ada, schema request/response mengikuti kontrak API.
4. **Sumber data (hook).** Kontrak hook: `{ data, ready, error, reload, commit }`. Selama frontend-only, buat hook mock di `features/<resource>/hooks/use-<resource>.ts` yang membaca data awal dari `src/mocks/<resource>.mock.ts` dan menyimpan perubahan di localStorage lewat `useSyncExternalStore` dengan key `lahans-<resource>-v<n>` (naikkan `<n>` bila bentuk data berubah; validasi ulang dengan schema saat commit; tetap dengarkan event `storage` karena floating window berbagi data lewat event itu). Acuan: `features/employee/hooks/use-employees.ts`. Saat API tersedia, ganti isi hook dengan TanStack Query yang memanggil `lib/api/endpoints/<resource>.ts`, tanpa mengubah komponen.
5. **Form.** `components/<resource>-form.tsx`: definisikan `fields` dan bungkus `CrudForm` dengan `schema`, `defaults`, `fieldsClassName`, dan `submitLabel`.
6. **Daftar.** `components/<resource>-page.tsx` (`"use client"`): definisikan `columns` dan render `CrudResource` dengan pola terpilih. Kolom dengan `render` JSX tetap di `components/`; helper murni (format, mapper) di `utils/`.
7. **Pola page saja.** Buat `components/<resource>-record-page.tsx` dengan `CrudPage` untuk mode `create`/`view`/`edit`: guard `beforeunload` saat dirty, konfirmasi buang perubahan, state loading (`Skeleton`), data tidak ditemukan (`Empty`), error + tombol muat ulang, lalu `router.push` ke detail setelah simpan.
8. **Route.** `page.tsx` tipis dengan `metadata`; untuk `[id]`, `await params` lalu render dengan `key={id}`. Pembacaan `params` berada di dalam boundary `(backoffice)/loading.tsx` (Cache Components).
9. **Navigasi.** Daftarkan di `components/layout/app-navigation.tsx`; pencarian menu (`menu-search-tree.ts`) mengikuti otomatis.
10. **Verifikasi.** `pnpm exec tsc --noEmit`, `pnpm lint`, dan `pnpm build`, lalu cek manual: tambah, lihat, edit, hapus, validasi field, konfirmasi buang perubahan, konflik antar-tab, keyboard/fokus, mobile, light/dark.

## Perilaku yang tidak boleh hilang

- Validasi Zod di form dan lagi saat commit; pesan error per field dan fokus ke field invalid pertama.
- Konfirmasi sebelum hapus; konfirmasi sebelum menutup form yang dirty. Tombol tambah (`Add <title>`, di ponsel hanya ikon) tidak bergantung pada status `ready` (tidak berkedip nonaktif saat load pertama); ia hanya dinonaktifkan saat panel terbuka pada pola `dialog`/`sheet`. Pada pola `inline` tombol tetap aktif saat panel terbuka dan mengganti isi panel dengan form tambah (dengan konfirmasi buang perubahan bila form dirty).
- Hapus tidak optimistis tanpa feedback; kegagalan ditampilkan lewat `error` (`Alert` destructive) dengan tombol "Reload".
- Fokus dikembalikan ke pemicu setelah dialog/sheet/panel ditutup; aksi baris memiliki `aria-label` berisi `label(row)`.
- Pola inline: panel `md:w-[min(28rem,45cqw)]` di kanan, menggantikan daftar di mobile, dan animasi menghormati reduced motion.
- Teks UI CRUD berbahasa Inggris, mengikuti teks bawaan komponen (`Add employee`, `Delete employee?`, `Discard changes?`, `Employee deleted.`). `title` ditulis tunggal dengan huruf awal kapital karena komponen menurunkannya ke huruf kecil di kalimat.

## Yang tidak boleh dilakukan

- Menyalin `CrudResource`, `CrudList`, atau wadah pola ke fitur, atau membuat `features/*/patterns/`.
- Membuat empat versi komponen per pola untuk satu resource; gunakan prop `pattern`.
- Membentuk URL endpoint otomatis dari nama resource di komponen global; adapter data diberikan fitur.
- Menganggap hook mock (localStorage) sebagai otorisasi server.
- Memakai `basePath` untuk pola selain `page`.

## Batasan saat ini

- `CrudList` memakai `DataGridClient` (mode client) karena data contoh ada di browser. Search hanya pada kolom pertama `columns` (search client bersifat per kolom), jadi taruh kolom identitas (key/nama) di urutan pertama. Filter tambahan dipasang lewat `filterSlot`/`moreFilters` dan disaring di fitur; konfigurasi `toolbar` Data Grid (facets/dropdowns) dan mode `DataGridServer` belum tersedia lewat `CrudResource`. Saat API tersedia, perluas `CrudList` alih-alih membuat tabel baru di fitur.
- Belum ada permissions (`create`/`update`/`delete`) pada `CrudResource`; perlu ditambahkan bersama auth server.
