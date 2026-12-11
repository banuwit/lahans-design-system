# Standar struktur folder frontend

Dokumen ini adalah standar struktur folder aplikasi Next.js di `src/` untuk project **lahans-design-system**. Project ini adalah satu aplikasi Next.js di root repo (bukan monorepo); strukturnya diturunkan dari `apps/frontend` di repo acuan `nextjs-monorepo-starter`, dengan penyesuaian yang dicatat di bagian [Perbedaan dengan repo acuan](#perbedaan-dengan-repo-acuan). Ikuti juga [panduan repositori](../../AGENTS.md), [Panduan Data Grid](./data-grid.md), [Panduan komponen Filter](./filter.md), [Pola halaman CRUD](./crud-pattern.md), dan [Design system](./design.md) untuk tampilan.

- **Wajib**: folder/file harus ada.
- **Saat dibutuhkan**: dibuat hanya ketika fiturnya dikerjakan, tetapi nama dan lokasinya harus mengikuti standar ini.

## Struktur standar

```text
src/
├── app/                        # Wajib. App Router: route, layout, Route Handler
│   ├── layout.tsx              # Wajib. Root HTML + font (next/font/google: Plus Jakarta Sans, Geist, Geist Mono)
│   ├── page.tsx                # Wajib. Redirect root (→ /login)
│   ├── globals.css             # Wajib. Tailwind v4 + token tema
│   ├── favicon.ico, icon.svg, apple-icon.png   # Wajib. Ikon aplikasi (konvensi file Next.js)
│   ├── not-found.tsx           # Wajib. 404 di luar shell (NotFoundView standalone)
│   ├── (auth)/                 # Wajib. Halaman tanpa shell dashboard (login)
│   ├── (print)/                # Saat dibutuhkan. Halaman cetak tanpa shell (…/[id]/print)
│   ├── (backoffice)/           # Wajib. Halaman dengan shell dashboard
│   │   ├── layout.tsx          # Wajib. Sidebar + header, masing-masing dalam <Suspense>
│   │   ├── loading.tsx         # Wajib. Fallback Suspense untuk konten halaman (Cache Components)
│   │   ├── (<section>)/        # Satu route group per section sidebar: (dashboard), (human-resource), (human-capital), (operational)
│   │   ├── [...slug]/          # Wajib. Catch-all: URL/menu tanpa page.tsx → 404 di dalam shell
│   │   └── (account)/          # Wajib. Halaman menu akun di luar sidebar (my-profile, change-password)
│   └── api/v1/<resource>/route.ts   # Saat dibutuhkan. Route Handler REST
│
├── features/                   # Wajib. UI dan logika khusus fitur
│   └── <fitur>/                # Satu folder per halaman (lihat "Struktur wajib fitur")
│       ├── components/
│       ├── hooks/
│       ├── schemas/
│       ├── types/
│       └── utils/
│
├── components/                 # Wajib. Komponen lintas fitur
│   ├── ui/                     # Wajib. Primitive shadcn (Base UI, style base-nova)
│   ├── layout/                 # Wajib. Sidebar, header, nav, menu search, app switcher, layout mode
│   ├── app-body.tsx            # Wajib. Pembungkus konten halaman
│   ├── app-logo.tsx            # Wajib. Logo aplikasi
│   ├── page-heading.tsx        # Wajib. Breadcrumb + <h1>
│   ├── navigation-breadcrumb.tsx   # Wajib
│   ├── not-found-view.tsx      # Wajib. Tampilan 404 (standalone dan di dalam shell)
│   ├── back-button.tsx         # Saat dibutuhkan. Tombol kembali ke halaman sebelumnya
│   ├── status-badge.tsx        # Saat dibutuhkan. StatusBadge (tone emerald/blue/amber/orange/violet/rose/slate)
│   ├── person-avatar.tsx       # Saat dibutuhkan. PersonAvatar (inisial + tint gender)
│   ├── kpi-strip.tsx           # Saat dibutuhkan. KpiStrip (angka ringkas di atas daftar)
│   ├── master-summary.tsx      # Saat dibutuhkan. Ringkasan master data di atas KpiStrip
│   ├── master-status-toggle.tsx    # Saat dibutuhkan. Toggle All Status / Active / Inactive
│   ├── form/                   # Saat dibutuhkan. FormSelect, FormCombobox, FormDatePicker, RequiredMark
│   ├── crud/                   # Saat dibutuhkan. Empat pola CRUD global
│   ├── data-grid/              # Saat dibutuhkan. DataGridClient / DataGridServer
│   ├── filter/                 # Saat dibutuhkan. Filter toolbar (search, select, combobox, faceted, date-range)
│   ├── chart/                  # Saat dibutuhkan. ChartCard, ChartLegendToggle
│   ├── event-calendar/         # Saat dibutuhkan. Kalender event (bulan, minggu, agenda, resource)
│   ├── gantt/                  # Saat dibutuhkan
│   ├── map/                    # Saat dibutuhkan. Tema MapLibre
│   └── window/                 # Saat dibutuhkan. Mode floating window (layer, taskbar, bridge)
│
├── hooks/                      # Wajib. Hook lintas fitur (use-mobile, use-today, …)
├── lib/                        # Wajib. Integrasi library dan helper teknis: utils.ts (cn), csv.ts, ref-options.ts, highlighter.tsx, maplibre.ts
│   └── api/                    # Saat dibutuhkan. client.ts, server.ts, errors.ts, endpoints/<resource>.ts
├── providers/                  # Saat dibutuhkan. Provider React global (mis. preferences, query)
├── mocks/                      # Saat dibutuhkan. Data contoh frontend-only (<fitur>.mock.ts)
├── types/                      # Saat dibutuhkan. Tipe UI lintas fitur
└── utils/                      # Wajib. Fungsi murni lintas fitur
```

## Fungsi setiap direktori

| Lokasi                       | Tanggung jawab                                                                                                                        | Tidak boleh berisi                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/app/**/page.tsx`        | Entry point tipis: `metadata`, membaca `params`/`searchParams`, lalu merender satu komponen halaman dari `src/features/`.             | UI fitur, state, logika bisnis, query DB, data mock inline             |
| `src/app/**/layout.tsx`      | Tata letak bersama segmen (root: font/HTML; `(backoffice)`: shell dashboard).                                                         | Logika fitur                                                           |
| `src/app/api/**/route.ts`    | Route Handler REST `/api/v1`.                                                                                                         | Komponen React                                                         |
| `src/features/*/components/` | Komponen halaman (`*-page.tsx`), form, kolom/tabel fitur, widget, card, renderer, CSS/CSS Module, pemetaan ikon khusus fitur.         | Salinan Data Grid, pola CRUD, atau primitive shadcn                    |
| `src/features/*/hooks/`      | Custom hook fitur (`use-*.ts`). Saat API tersedia: hook TanStack Query yang memanggil `lib/api/endpoints/` dan mengatur invalidation. | Raw `fetch`, SQL, hook lintas fitur                                    |
| `src/features/*/schemas/`    | Schema Zod form/UI dan konfigurasi schema editor/dokumen (`*.schema.ts`).                                                             | Duplikat aturan request API                                            |
| `src/features/*/types/`      | Tipe/interface fitur; tipe hasil schema diturunkan dengan `z.infer`.                                                                  | Duplikat DTO response API                                              |
| `src/features/*/utils/`      | Fungsi murni: formatter, mapper form → payload, reducer, filter, parser, export, konstanta/opsi UI fitur.                             | Komponen React, utilitas umum lintas fitur                             |
| `src/components/ui/`         | Primitive shadcn; ditambah dengan `pnpm dlx shadcn@latest add <nama>` dari root repo.                                                 | Logika bisnis atau pengetahuan fitur                                   |
| `src/components/<grup>/`     | Komponen generik lintas fitur (`crud`, `data-grid`, `filter`, `form`, `chart`, `event-calendar`, `gantt`, `layout`, `map`, `window`).                                     | Impor dari `@/features/*` atau `@/mocks/*`; endpoint/resource hardcode |
| `src/hooks/`                 | Hook yang dipakai lebih dari satu fitur.                                                                                              | Hook resource seperti `useUsers`                                       |
| `src/lib/`                   | Integrasi library dan konfigurasi teknis; `lib/api/{client,server,errors}.ts` dan `lib/api/endpoints/<resource>.ts` saat API ada.     | Komponen UI fitur                                                      |
| `src/providers/`             | Provider React global.                                                                                                                | Persistensi domain                                                     |
| `src/types/`, `src/utils/`   | Tipe UI dan fungsi murni yang dipakai lintas fitur.                                                                                   | Klien auth/session/network                                             |
| `src/mocks/`                 | Data contoh bertipe untuk halaman frontend-only (`<nama>.mock.ts`).                                                                   | Pengganti diam-diam API untuk resource yang wajib memakai DB           |

## Struktur wajib fitur

```text
src/features/<fitur>/
├── components/
├── hooks/
├── schemas/
├── types/
└── utils/
```

- Kelima folder wajib ada di setiap folder halaman (fitur daun yang memiliki route sendiri), termasuk ketika belum memiliki file. Buat langsung di filesystem (`mkdir -p .../{components,hooks,schemas,types,utils}`).
- Jangan membuat `.gitkeep`, file placeholder, atau ekspor kosong untuk mempertahankan folder. Checkout Git baru tidak otomatis membentuk folder kosong; periksa kelengkapan lima folder setiap kali menyentuh fitur dan lengkapi dengan `mkdir -p` bila ada yang hilang.
- Aturan berlaku untuk folder terakhir yang menjadi halaman: fitur tingkat atas tanpa subfitur dan setiap subfitur/varian halaman (mis. `employee/`, `dashboard/sales/`, `authentication/login/`, `overview-company/company-history/`). Folder induk kelompok (`dashboard/`, `authentication/`, `overview-company/`) tidak boleh berisi folder standar; isinya hanya folder halaman anak dan dokumen seperti `README.md`.
- Pengecualian yang sudah ada di kode: halaman yang memuat sub-resource sebagai **tab** (bukan route sendiri). Fitur halamannya tetap punya folder standar, dan tiap sub-resource menjadi subfolder dengan lima folder standar sendiri: `customer/{type,category}`, `item/{brand,category}`, `sales/{invoice,return}`.
- Folder standar tidak perlu memiliki lima subfolder standar lagi. Buat subfolder di dalamnya hanya untuk mengelompokkan file nyata.
- Jangan menaruh modul kode langsung di root fitur atau root kelompok fitur. Dokumen seperti `README.md` dan `LICENSE` boleh berada di root.

## Aturan struktur

### Route group `(backoffice)` mengikuti sidebar

- Setiap `page.tsx` di `(backoffice)` berada di route group yang sama dengan section sidebar tempat menunya tampil di `components/layout/app-navigation.tsx`. Section saat ini: Dashboard `(dashboard)`, Human Resource `(human-resource)`, Human Capital `(human-capital)`, Operational `(operational)`; group dibuat saat halaman pertama section itu dibuat. Halaman dari menu akun yang tidak ada di sidebar (`nav-user.tsx`) masuk `(account)`. Route group tidak masuk URL.
- Section baru (mis. `(playground)`, `(documentation)`) hanya dibuat atas permintaan pengguna, sebagai route group sejajar group section lain dan section baru di `app-navigation.tsx`.
- Di dalam group, menu induk dengan submenu menjadi folder induk dengan anak per submenu (`(dashboard)/dashboard/{main,hris,sales}`, `(human-capital)/overview-company/{company-history,company-profile,vision-mission}`); menu tanpa submenu menjadi folder sendiri sejajar menu lain (`(human-resource)/employee`, `(operational)/customer`). URL-nya `/dashboard/main`, `/overview-company/company-history`, `/employee`, `/customer`. `(dashboard)/dashboard/page.tsx` me-re-export halaman `main`, sehingga `/dashboard` sama dengan `/dashboard/main`.
- Halaman cetak dokumen berada di `(print)` (di luar shell) dengan URL di bawah halaman asalnya: `/sales/invoice/[id]/print`, `/payroll/[id]/slip/[employeeId]/print`.
- Mengubah segmen URL halaman yang sudah ada harus atas permintaan pengguna.
- Satu URL hanya boleh dimiliki satu group.
- Menu boleh didaftarkan di `app-navigation.tsx` sebelum halamannya ada; URL-nya ditangkap `(backoffice)/[...slug]` dan menampilkan 404 di dalam shell sampai `page.tsx` dibuat di group section-nya.
- Jangan menambah `layout.tsx` di group ini hanya untuk pengelompokan; shell tetap di `(backoffice)/layout.tsx`.
- Urutan menu level atas di `app-navigation.tsx` alfabetis per section (tanpa memperhatikan huruf besar-kecil); urutan section mengikuti `app-navigation.tsx`. Di section Dashboard (dan submenu Dashboard bila ada), Main selalu pertama dan sisanya alfabetis. Di section Human Resource, Employee berada sebelum Attendance (pengecualian); submenu lain mempertahankan urutan yang ada. Menu baru disisipkan sesuai abjad. Catatan: saat ini Announcements berada di urutan terakhir Human Resource, tidak sesuai abjad; jangan memindahkannya tanpa permintaan pengguna.
- Hanya `src/app/` yang dikelompokkan per section; `src/features/` tidak.

### Hubungan route dan fitur

- Satu route dipetakan ke satu fitur atau subfitur. Nama folder fitur sama dengan segmen route (`/employee` → `features/employee`, `/overview-company/company-history` → `features/overview-company/company-history`, `/login` → `features/authentication/login`). Pengecualian nama: route `/announcements` memakai fitur `announcement`.
- Dashboard analitik (`/dashboard/<nama>`) berada di kelompok `features/dashboard/<nama>` dengan mock `dashboard-<nama>.mock.ts` dan file halaman `<nama>-dashboard-page.tsx`. Halaman aplikasi lain (`/employee`, `/attendance`, `/customer`, `/my-profile`, …) memakai folder fitur tingkat atas tanpa awalan `dashboard/`.
- Nama fitur tidak diberi awalan kelompok visual; gunakan nama pendek yang sama dengan segmen route, dan pakai nama itu juga untuk judul menu, file halaman, mock (`<fitur>.mock.ts`), dan CSS fitur. Saat sebuah halaman diganti nama, ganti serentak menu, route, folder fitur, nama file, identifier, dan mock-nya.

### Subfitur dan kode bersama

- Setiap varian halaman memiliki lima folder standar sendiri (setiap dashboard, setiap halaman `overview-company`).
- Kode yang dipakai beberapa varian dalam satu kelompok **disalin** ke folder standar masing-masing halaman anak dan diimpor secara relatif; induk kelompok tidak menampung kode bersama (contoh: `utils/format.ts` di setiap `dashboard/<nama>`, `rich-text.tsx` di setiap `overview-company/<nama>`). Perubahan pada satu salinan perlu diterapkan ke salinan lain bila perilakunya harus sama.
- Kode yang dipakai lintas kelompok fitur dipindahkan ke `src/components/`, `src/hooks/`, `src/types/`, atau `src/utils/`; jangan mengimpor modul internal kelompok lain hanya untuk berbagi helper.
- Sumber data mock yang sama boleh dipakai beberapa subfitur.
- Varian shell/layout baru dibuat di file baru di `src/components/layout/`, bukan dengan menambah percabangan pada komponen shell yang sudah ada.
- Link menu di shell (sidebar, menubar) memakai `NavigationLink` (`components/layout/navigation-link.tsx`), bukan `next/link` langsung, supaya mode floating window bisa membuka halamannya di window.

### Yang tidak dibuat

- `features/*/api/` dan `features/*/patterns/` — endpoint terpusat di `lib/api/endpoints/`, pola CRUD di `components/crud/`.
- `src/constants/`, `src/stores/`, `src/styles/`, `src/validations/`, `src/server/` — tidak dibuat sebagai direktori persiapan. Bila kebutuhan nyata muncul, jelaskan alasannya kepada pengguna.
- Folder global kosong bertanda _Saat dibutuhkan_ (`src/lib/api/`, `src/app/api/`, `src/providers/`, `src/types/`, `tests/`) sebelum ada file nyata.
- Barrel `index.ts` untuk meringkas atau mempertahankan lokasi lama.
- `src/app/fonts/` — font dimuat lewat `next/font/google` di `app/layout.tsx`.

## Penamaan file dan ekspor

| Jenis                  | Pola                                          | Contoh                                              |
| ---------------------- | --------------------------------------------- | --------------------------------------------------- |
| File/folder            | `kebab-case` (kecuali `[id]`, `(group)`)      | `employee-columns.tsx`                              |
| Komponen halaman fitur | `<nama>-page.tsx` → `export function XPage`   | `sales-dashboard-page.tsx` → `SalesDashboardPage`   |
| Komponen React         | PascalCase, named export                      | `export function EmployeeCard`                      |
| Hook                   | `use-<nama>.ts` → `useNama`                   | `use-employees.ts` → `useEmployees`                 |
| Schema Zod             | `<nama>.schema.ts`, konstanta suffix `Schema` | `employee.schema.ts` → `employeeSchema`             |
| Tipe                   | `types/<nama>.ts`, PascalCase                 | `types/employee.ts` → `Employee`                    |
| Utilitas               | `utils/<nama>.ts`                             | `utils/employee-format.ts`                          |
| CSS khusus fitur       | `components/<nama>.css` atau `*.module.css`   | `login/components/login-page.css`                   |
| Mock                   | `src/mocks/<fitur>[-<varian>].mock.ts`        | `dashboard-main.mock.ts`, `sales-invoice.mock.ts`   |

- Gunakan `.ts`/`.tsx` untuk file baru, TypeScript strict, tanpa `any` dan non-null assertion tanpa alasan.
- Variabel yang sengaja tidak dipakai diberi prefix `_` (diizinkan oleh konfigurasi ESLint).
- Hanya `page.tsx`, `layout.tsx`, `loading.tsx`, dan file khusus Next.js lain yang memakai `export default`.
- Komponen di `src/components/` menerima data aplikasi (misalnya user aktif) lewat props dari `src/app/**/layout.tsx` atau fitur, bukan mengimpor `@/mocks/*`.
- Props yang hanya dipakai satu komponen boleh tetap didefinisikan di file komponen tersebut.

## Impor dan batas dependensi

- Di dalam satu fitur/subfitur, gunakan impor relatif (`./employee-columns`, `../utils/employee-format`, `../types/employee`).
- Ke luar fitur, gunakan alias `@/` (`@/components/...`, `@/mocks/...`, `@/lib/utils`). Jangan mengimpor modul internal halaman lain.
- Dependensi tipe memakai `import type`; jaga agar dependensi runtime tidak melingkar.
- Arah yang diizinkan:

```text
app/**/page.tsx → features/* → components/*, hooks/, lib/, mocks/ (selama belum ada API)
features/*      → lib/api/endpoints/* → lib/api/client.ts → /api/v1   (saat API ada)
mocks/*         → features/*/types (hanya import type)
components/*    → components/ui, lib/, hooks/   (tidak ke features/ atau mocks/)
```

- `components/crud/` dan `components/data-grid/` tidak boleh mengenal resource tertentu; adapter data, kolom, dan form dipasok oleh fitur.

## Pola kode halaman

**Route entry (`src/app/(backoffice)/.../page.tsx`)** — Server Component tipis:

```tsx
import type { Metadata } from "next";
import { EmployeeRecordPage } from "@/features/employee/components/employee-record-page";

export const metadata: Metadata = {
  title: "Employee · View | Workspace",
  description: "View employee details.",
};

export default async function Page({ params }: PageProps<"/employee/[id]">) {
  const { id } = await params; // params/searchParams adalah Promise
  return <EmployeeRecordPage key={id} mode="view" id={id} />;
}
```

**Komponen halaman fitur (`components/<nama>-page.tsx`)** — membungkus konten dengan `AppBody` dan `PageHeading`:

```tsx
import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { ActionQueue } from "./action-queue";
import { DashboardHero } from "./dashboard-hero";

export function MainDashboardPage() {
  return (
    <AppBody>
      <PageHeading title="Overview" currentPage="Main" />
      <DashboardHero /* … */ />
      <ActionQueue /* … */ />
    </AppBody>
  );
}
```

- Setiap `page.tsx` yang dapat dikunjungi mengekspor `metadata: Metadata` dengan `title` berformat `<Nama> | <Bagian>` serta satu kalimat `description`. `<Bagian>` yang dipakai: `Dashboard` (halaman dashboard), `Workspace` (halaman Human Resource, Operational, dan akun), `Human Capital`, dan `Overview Company`. Sub-halaman record memakai `<Nama> · <Aksi>` (`Employee · Edit | Workspace`). Halaman yang hanya `redirect` atau re-export tidak memerlukannya.
- Tambahkan `"use client"` hanya pada komponen yang memerlukan state, efek, event handler, atau API browser; jaga komponen halaman tetap Server Component bila tidak perlu.
- Jangan meneruskan callback dari Server Component ke Client Component; kirim data serializable dan definisikan kolom/handler di komponen client fitur.
- Tampilan mengikuti [Design system](./design.md): token tema (`globals.css`), tipografi, jarak, komponen bersama, dan state. Gunakan Data Grid dan CRUD global sesuai [Panduan Data Grid](./data-grid.md) dan [Pola halaman CRUD](./crud-pattern.md).
- Halaman baru di shell dashboard didaftarkan di `components/layout/app-navigation.tsx`; pencarian menu (`menu-search-tree.ts`) mengikuti otomatis.

### Cache Components (wajib di project ini)

`next.config.ts` mengaktifkan `cacheComponents`, `partialPrefetching`, dan `reactCompiler`. Konsekuensinya:

- Server Component yang membaca waktu/acak (`new Date()`, `Date.now()`, `Math.random()`), termasuk lewat default parameter helper, wajib memanggil `await io()` (dari `next/cache`) sebelum pembacaan tersebut, di dalam boundary `<Suspense>`. Boundary untuk halaman backoffice disediakan oleh `(backoffice)/loading.tsx`.
- Client Component yang memakai `usePathname()`, `useSearchParams()`, atau membaca waktu saat render harus berada di dalam `<Suspense>`. Shell backoffice sudah membungkus sidebar dan header. Untuk "hari ini" di Client Component pakai `useToday()` (`hooks/use-today.ts`), yang bernilai `""` saat prerender.
- Rujuk dokumentasi Next.js terpasang di `node_modules/next/dist/docs/` (lihat [AGENTS.md](../../AGENTS.md)) sebelum menulis kode yang menyentuh caching/rendering.

## Data: mock sekarang, API kelak

- Selama belum ada API, semua halaman memakai data dari `src/mocks/`. Jangan menulis array dummy di komponen atau `page.tsx`; buat/perluas `*.mock.ts` yang bertipe (`satisfies` atau tipe dari `features/*/types`).
- Data yang bisa diubah pengguna disimpan hook fitur di localStorage lewat `useSyncExternalStore`, dengan key `lahans-<resource>-v<n>` (mis. `lahans-employees-v4`). Naikkan `<n>` saat bentuk data awal berubah agar data lama dibuang. Hook tetap mendengarkan event `storage`, karena floating window berbagi data lewat event itu.
- Gambar statis fitur disimpan di `public/assets/<fitur>/` dan dirujuk dengan URL (`/assets/<fitur>/…`).
- Saat API tersedia, alur wajibnya: `page.tsx → features/<x>/components → features/<x>/hooks/use-<x>.ts → lib/api/endpoints/<x>.ts → lib/api/client.ts → /api/v1/<x>`. Komponen presentasional tetap dipakai; hanya sumber data yang berpindah ke hook.
- Transform form → payload berada di `features/*/utils/`; field UI-only (misalnya konfirmasi password) tidak dikirim ke API.

## Langkah saat menambah atau merapikan fitur

1. Tentukan route di `src/app/` (group sesuai section sidebar) dan nama fitur/subfitur yang sesuai; pastikan tidak ada fitur atau komponen global yang sudah memenuhi kebutuhan.
2. Buat kelima folder standar untuk fitur halaman baru dan setiap subfitur halaman. Jangan membuatnya di induk kelompok.
3. Buat `components/<nama>-page.tsx` dengan `AppBody` + `PageHeading`, lalu `page.tsx` tipis yang merendernya.
4. Tempatkan schema, tipe, hook, dan utilitas di foldernya; data contoh di `src/mocks/`.
5. Saat memindahkan atau mengganti nama file, pertahankan nama ekspor, perilaku, validasi, dan batas Server/Client Component; perbarui semua import.
6. Daftarkan navigasi di `app-navigation.tsx` bila halaman tampil di menu, sesuai urutan alfabetis section-nya.
7. Periksa tidak ada modul kode di root fitur, impor ke lokasi lama, barrel baru, atau `.gitkeep`.
8. Jalankan `pnpm exec tsc --noEmit`, `pnpm lint`, dan `pnpm build` (build memvalidasi aturan Cache Components), lalu laporkan hasil sebenarnya. Untuk perubahan perilaku, cek manual di dev server karena test runner belum dikonfigurasi.

## Checklist kesesuaian

- [ ] Semua folder/file bertanda _Wajib_ ada dengan nama yang sama.
- [ ] Setiap `page.tsx` di `(backoffice)` berada di group yang sesuai section sidebar-nya; tidak ada `layout.tsx` tambahan di group.
- [ ] Setiap folder halaman fitur memiliki lima folder standar; induk kelompok tidak memilikinya; tidak ada `.gitkeep`.
- [ ] Tidak ada folder di luar standar (`constants/`, `stores/`, `styles/`, `validations/`, `server/`, `features/*/api/`, `features/*/patterns/`).
- [ ] Tidak ada impor `components/* → features/*` atau `components/* → mocks/*`, dan tidak ada barrel `index.ts` baru.
- [ ] Nama menu, segmen route, folder fitur, file, dan mock memakai nama yang sama.
- [ ] Menu di `app-navigation.tsx` urut alfabetis per section (pengecualian: Dashboard/Main pertama, Employee sebelum Attendance).
- [ ] `tsc`, `pnpm lint`, dan `pnpm build` lolos.

## Status project saat ini

- Isi `(backoffice)`:
  - `(dashboard)/`: `dashboard/{main,hris,sales}` (`dashboard/page.tsx` me-re-export `main`).
  - `(human-resource)/`: `employee/`, `attendance/`, `leave/`, `payroll/` (+ `new`, `[id]`, `[id]/slip/[employeeId]`), `announcements/`. `employee` dan `announcements` punya `new`, `[id]`, `[id]/edit`.
  - `(human-capital)/`: `e-learning/` (+ `[slug]`), `organizational-structure/` (+ `[slug]`), `overview-company/{company-history,company-profile,vision-mission}`.
  - `(operational)/`: `customer/`, `item/` (masing-masing + `new`, `[id]`, `[id]/edit`), `sales/`.
  - `(account)/`: `my-profile/`, `change-password/`.
  - `[...slug]/`: catch-all 404 di dalam shell.
- `(auth)/`: `login` → `features/authentication/login`.
- `(print)/`: `sales/invoice/[id]/print`, `sales/return/[id]/print`, `payroll/[id]/slip/[employeeId]/print`.
- Fitur tanpa route sendiri: `notification` (pusat notifikasi di header, dipasok lewat prop dari `(backoffice)/layout.tsx`).
- Folder global selain yang Wajib: `components/{form,crud,data-grid,filter,chart,event-calendar,gantt,map,window}`, `components/{status-badge,person-avatar,kpi-strip,master-summary,master-status-toggle,back-button}.tsx`, `hooks/{use-today,use-highlighted-code}.ts`, `lib/{csv.ts,ref-options.ts,highlighter.tsx,maplibre.ts}`, `utils/{editor-link,editor-shortcut}.ts`, `mocks/`.
- Belum ada: `app/api/`, `lib/api/`, `providers/`, `types/`, `tests/`.
- Belum semua folder fitur memiliki lima folder standar (Git tidak menyimpan folder kosong); lengkapi dengan `mkdir -p` saat menyentuh fitur tersebut.

## Perbedaan dengan repo acuan

Dicatat agar tidak "diperbaiki" kembali mengikuti `nextjs-monorepo-starter`:

- **Bukan monorepo**: kode berada di `src/` pada root repo (bukan `apps/frontend/src/`); perintah memakai `pnpm <script>` tanpa `--filter`.
- **Tanpa `(playground)` dan `(documentation)`**: route, fitur, dan mock yang hanya dipakai kedua section itu tidak disalin (termasuk fitur `crud/*`, `table/*`, `filter/*`, `chart/*`, dan `user.mock.ts`). Contoh di [crud-pattern.md](./crud-pattern.md), [data-grid.md](./data-grid.md), dan [filter.md](./filter.md) yang menunjuk ke fitur tersebut adalah rujukan repo acuan.
- **Tanpa Preferences**: tidak ada `components/layout/preferences.tsx`, `lib/preferences-config.ts`, `providers/preferences-provider.tsx`, maupun varian `app-multi-sidebar*`. Sebagai gantinya ada empat preferensi client-only di localStorage (lihat CLAUDE.md dan [Design system](./design.md#shell-aplikasi)): aplikasi aktif (`app-switcher.tsx`, memasang `--app-primary-*` dan `--app-sidebar-*`), mode layout sidebar/header (`layout-mode.ts`, dipilih di menu akun), mode floating window (`components/window/`, tombol di header), dan tema gelap (`lahans-theme`, tombol di header). Variabel `--app-*` lain di `globals.css` (`--app-font`, `--app-header-*`, `--app-body-*`) tetap berupa fallback.
- **Tanpa `app/fonts/`**: font dimuat dengan `next/font/google`.
- **Tanpa `components/reui/`**: kode vendor ReUI tidak dipakai, sehingga `components/filter/advanced/` dan `components/filter/group/` juga tidak ada. Bagian [filter.md](./filter.md) tentang filter lanjutan/grup belum berlaku.
- **Cache Components aktif** (tidak di repo acuan): lihat bagian [Cache Components](#cache-components-wajib-di-project-ini).
