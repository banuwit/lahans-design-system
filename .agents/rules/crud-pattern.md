# Pola halaman CRUD

Rules ini berlaku saat membuat atau mengubah halaman CRUD di frontend. Acuannya komponen global [components/crud](../../src/components/crud/). Ikuti juga [Struktur folder](./structure-folder.md) dan [Panduan Data Grid](./data-grid.md).

Di project ini belum ada halaman yang memakai `CrudResource` secara penuh. Halaman demo `/crud/*` di repo acuan `nextjs-monorepo-starter` (fitur `features/crud/*` dan hook mock `crud-model.ts`, `crud-examples*.ts`, `use-crud-examples.ts`, `use-crud-data.ts`) sengaja tidak disalin. Wadah polanya sudah dipakai lepas oleh fitur:

| Fitur                                                                                                                                       | Komponen dari `components/crud/` |
| ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| [leads-page.tsx](../../src/features/leads/components/leads-page.tsx), [project-page.tsx](../../src/features/project/components/project-page.tsx) | `CrudSheet`                      |
| [event-form-dialog.tsx](../../src/features/calendar/components/event-form-dialog.tsx)                                                          | `CrudDialog`                     |
| [agent-panel.tsx](../../src/features/ai-chat/panel/components/agent-panel.tsx)                                                                 | `CrudInlinePanel`                |
| [agent-task-page.tsx](../../src/features/ai-chat/panel/components/agent-task-page.tsx)                                                         | `CrudPage`                       |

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
| [crud-resource.tsx](../../src/components/crud/crud-resource.tsx)                                                                                                                                    | Controller: daftar, tombol Tambah, view/edit/delete, konfirmasi hapus, konfirmasi buang perubahan, notice `role="status"`, fokus kembali, render pola.                                                                                                                                                                                                                                                 |
| [crud-list.tsx](../../src/components/crud/crud-list.tsx)                                                                                                                                            | Daftar di atas `DataGridClient`, dibungkus `Card`: kolom No, header sort, search kolom pertama, pagination `simple`, kolom Aksi di kanan, terpin hanya pada pola `inline` (prop `pinActions`). Pola `page` dan `dialog` memakai dropdown ikon ellipsis-vertical (Detail, Edit, Hapus) lewat prop `actionsMenu`; `sheet` dan `inline` tetap deretan tombol ikon. Aksi baris lewat context agar kolom stabil. Dengan `basePath`, Detail/Edit menjadi link ke route. |
| [crud-form.tsx](../../src/components/crud/crud-form.tsx)                                                                                                                                            | Form generik dari `fields` + `schema` Zod: validasi `safeParse`, fokus ke field invalid, `id`/`createdAt`/`updatedAt` otomatis, status pending.                                                                                                                                                                                                                                                       |
| [crud-page.tsx](../../src/components/crud/crud-page.tsx)                                                                                                                                            | Kerangka halaman (`AppBody` + `PageHeading` + `actions`) dan slot `sidePanel` beranimasi untuk pola inline.                                                                                                                                                                                                                                                                                           |
| [crud-dialog.tsx](../../src/components/crud/crud-dialog.tsx), [crud-sheet.tsx](../../src/components/crud/crud-sheet.tsx), [crud-inline-panel.tsx](../../src/components/crud/crud-inline-panel.tsx) | Wadah form untuk masing-masing pola. Boleh dipakai terpisah oleh fitur non-CRUD (lihat tabel di atas).                                                                                                                                                                                                                                                                                                |
| [crud-sortable-options.tsx](../../src/components/crud/crud-sortable-options.tsx)                                                                                                                   | Editor field `multiselect` yang bisa diurutkan ulang.                                                                                                                                                                                                                                                                                                                                                  |

Komponen di `components/crud/` tidak boleh mengimpor `@/features/*`, `@/mocks/*`, atau endpoint tertentu. Data, kolom, form, dan aksi simpan/hapus dipasok fitur.

## Kontrak yang dipasok fitur

```tsx
<CrudResource<T extends { id; createdAt; updatedAt }>
  title="Parameter contoh"          // nama resource; dipakai di tombol, judul panel, notice
  heading="Modal"                   // opsional, <h1> halaman (default: title)
  pattern="page" | "dialog" | "sheet" | "inline"
  basePath="/parameters"            // wajib untuk pattern="page" saja
  rows={data} ready={ready} error={error} reload={reload}
  columns={columns}                 // CrudColumn<T>[]: key, label, value, render?, width?; kolom pertama = kolom search
  label={(row) => row.key}          // teks identitas baris untuk aria-label & konfirmasi
  form={(props) => <ResourceForm {...props} />}
  onSave={(record, isNew, expectedUpdatedAt) => boolean}
  onDelete={(record) => boolean}
/>
```

- `onSave`/`onDelete` mengembalikan `true` bila berhasil. Bila `false`, panel tetap terbuka dan pesan diambil dari `error`.
- `expectedUpdatedAt` dipakai untuk deteksi konflik (data berubah di tab lain).
- `form` menerima `CrudFormProps<T>` (`layout`, `heading`, `record`, `onSave`, `onCancel`, `onDirty`, `error`). Teruskan semuanya ke `CrudForm` agar perilaku dirty/discard dan layout panel tetap bekerja.
- `CrudForm` menerima `schema`, `fields` (`text`, `email`, `password`, `number`, `date`, `textarea`, `select`, `multiselect`, `boolean`), dan `defaults` tanpa `id`/`createdAt`/`updatedAt`. Opsi field: `dependsOn` (select bertingkat lewat `parent` opsi), `showIf`, `readOnly`, `wide` (lebar penuh di grid `fieldsClassName`), `format: "hex-color"`, `allowCustom` (multiselect). `select` memakai `FormSelect`, `date` memakai `FormDatePicker`, `multiselect` memakai `CrudSortableOptions` (disimpan sebagai string dipisah koma). Layout `sheet`/`dialog` (diteruskan `CrudResource`) menjaga footer tetap terlihat; `CrudDialog` menerima `wide` (`true`/`"xl"`) dan `fixedFrame`. Bila form butuh UI yang tidak tercakup `fields`, buat form fitur sendiri yang tetap memenuhi `CrudFormProps<T>`.

## Struktur file resource

Contoh untuk resource `parameter` dengan pola `page` (pola lain cukup satu route daftar):

```text
src/app/(backoffice)/(page)/parameters/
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
├── schemas/parameter-form.schema.ts
├── types/parameter.ts
└── utils/

src/mocks/parameter.mock.ts         # data awal bertipe
```

## Langkah membuat halaman CRUD baru

1. **Pilih pola** dari tabel di atas. Untuk `page`, siapkan juga route `new/`, `[id]/`, dan `[id]/edit/`.
2. **Buat fitur** `src/features/<resource>/` dengan lima folder standar.
3. **Schema dan tipe.** Schema Zod form di `features/<resource>/schemas/<resource>-form.schema.ts`, tipe di `types/` (turunkan dengan `z.infer`). Saat API ada, schema request/response mengikuti kontrak API.
4. **Sumber data (hook).** Kontrak hook: `{ data, ready, error, reload, commit }`. Selama frontend-only, buat hook mock di `features/<resource>/hooks/use-<resource>.ts` yang membaca data awal dari `src/mocks/<resource>.mock.ts` (boleh menyimpan perubahan di localStorage sebagai pratinjau; validasi ulang dengan schema saat commit). Saat API tersedia, ganti isi hook dengan TanStack Query yang memanggil `lib/api/endpoints/<resource>.ts`, tanpa mengubah komponen.
5. **Form.** `components/<resource>-form.tsx`: definisikan `fields` dan bungkus `CrudForm` dengan `schema` dan `defaults`.
6. **Daftar.** `components/<resource>-page.tsx` (`"use client"`): definisikan `columns` dan render `CrudResource` dengan pola terpilih. Kolom dengan `render` JSX tetap di `components/`; helper murni (format, mapper) di `utils/`.
7. **Pola page saja.** Buat `components/<resource>-record-page.tsx` dengan `CrudPage` untuk mode `create`/`view`/`edit`: guard `beforeunload` saat dirty, konfirmasi buang perubahan, state loading (`Skeleton`), data tidak ditemukan (`Empty`), error + tombol muat ulang, lalu `router.push` ke detail setelah simpan.
8. **Route.** `page.tsx` tipis dengan `metadata`; untuk `[id]`, `await params` lalu render dengan `key={id}`. Pembacaan `params` berada di dalam boundary `(backoffice)/loading.tsx` (Cache Components).
9. **Navigasi.** Daftarkan di `components/layout/app-navigation.tsx`; pencarian menu (`menu-search-tree.ts`) mengikuti otomatis.
10. **Verifikasi.** `pnpm exec tsc --noEmit`, `pnpm lint`, dan `pnpm build`, lalu cek manual: tambah, lihat, edit, hapus, validasi field, konfirmasi buang perubahan, konflik antar-tab, keyboard/fokus, mobile, light/dark.

## Perilaku yang tidak boleh hilang

- Validasi Zod di form dan lagi saat commit; pesan error per field dan fokus ke field invalid pertama.
- Konfirmasi sebelum hapus; konfirmasi sebelum menutup form yang dirty. Tombol "Add New" tidak bergantung pada status `ready` (tidak berkedip nonaktif saat load pertama); ia hanya dinonaktifkan saat panel terbuka pada pola `dialog`/`sheet`. Pada pola `inline` tombol tetap aktif saat panel terbuka dan mengganti isi panel dengan form tambah (dengan konfirmasi buang perubahan bila form dirty).
- Hapus tidak optimistis tanpa feedback; kegagalan ditampilkan lewat `error` dengan tombol "Coba muat ulang".
- Fokus dikembalikan ke pemicu setelah dialog/sheet/panel ditutup; aksi baris memiliki `aria-label` berisi `label(row)`.
- Pola inline: panel `md:w-[min(28rem,45cqw)]` di kanan, menggantikan daftar di mobile, dan animasi menghormati reduced motion.
- Teks UI CRUD berbahasa Indonesia, mengikuti teks bawaan komponen.

## Yang tidak boleh dilakukan

- Menyalin `CrudResource`, `CrudList`, atau wadah pola ke fitur, atau membuat `features/*/patterns/`.
- Membuat empat versi komponen per pola untuk satu resource; gunakan prop `pattern`.
- Membentuk URL endpoint otomatis dari nama resource di komponen global; adapter data diberikan fitur.
- Menganggap hook mock (localStorage) sebagai otorisasi server.
- Memakai `basePath` untuk pola selain `page`.

## Batasan saat ini

- `CrudList` memakai `DataGridClient` (mode client) karena data contoh ada di browser. Search hanya pada kolom pertama `columns` (search client bersifat per kolom), jadi taruh kolom identitas (key/nama) di urutan pertama. Facet/filter tambahan dan mode `DataGridServer` belum tersedia lewat `CrudResource`; saat API tersedia, perluas `CrudList` alih-alih membuat tabel baru di fitur.
- Belum ada permissions (`create`/`update`/`delete`) pada `CrudResource`; perlu ditambahkan bersama auth server.
