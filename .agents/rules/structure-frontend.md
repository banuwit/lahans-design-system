# Struktur folder dan pola coding frontend

Rules ini menjadi acuan agent saat membuat file, folder, dan kode di `src/`. Isinya menggambarkan kondisi kode yang benar-benar ada di project ini, yang diturunkan dari `apps/frontend` repo acuan `nextjs-monorepo-starter` (lihat [Perbedaan dengan repo acuan](#perbedaan-dengan-repo-acuan)). Standar nama/lokasi folder secara lengkap ada di [Struktur folder](./structure-folder.md). Ikuti juga [panduan repositori](../../AGENTS.md), [Panduan Data Grid](./data-grid.md), [Panduan komponen Filter](./filter.md), [Pola halaman CRUD](./crud-pattern.md), dan [Design system](./design.md) untuk semua keputusan tampilan.

**Lima folder standar:** setiap fitur yang merupakan halaman (daun, memiliki route sendiri) memiliki lima folder standar, meskipun masih kosong. Folder induk kelompok fitur tidak boleh memiliki folder standar sama sekali; kode yang dipakai beberapa halaman anak disalin ke setiap halaman anak. Folder global di luar `features/` dibuat hanya ketika ada file nyata.

## Peta `src/`

```text
src/
├── app/                    # App Router: route, layout, Route Handler
│   ├── (auth)/             # Halaman login tanpa shell dashboard (login/)
│   ├── (backoffice)/       # Halaman dengan shell dashboard
│   │   ├── layout.tsx      # Sidebar + header, masing-masing dalam <Suspense>
│   │   ├── loading.tsx     # Fallback Suspense konten halaman (Cache Components)
│   │   ├── (dashboard)/    # dashboard/{main,hris,sales}
│   │   ├── (human-resource)/   # employee/, attendance/, leave/, payroll/, announcements/
│   │   ├── (human-capital)/    # e-learning/, organizational-structure/, overview-company/{company-history,company-profile,vision-mission}
│   │   ├── (operational)/  # customer/, item/, sales/
│   │   ├── (account)/      # halaman menu akun di luar sidebar: my-profile/, change-password/
│   │   └── [...slug]/      # catch-all: URL/menu tanpa page.tsx → 404 di dalam shell
│   ├── (print)/            # Halaman cetak tanpa shell: sales/{invoice,return}/[id]/print, payroll/…/print
│   ├── layout.tsx          # Root HTML + font (next/font/google: Plus Jakarta Sans, Geist, Geist Mono)
│   ├── page.tsx            # Redirect root (→ /login)
│   ├── not-found.tsx       # 404 di luar shell
│   ├── globals.css         # Tailwind v4 + token tema
│   └── favicon.ico, icon.svg, apple-icon.png   # Ikon aplikasi (konvensi file Next.js)
├── features/<fitur>/       # UI dan logika khusus fitur (lima folder standar di folder halaman)
├── components/             # Komponen lintas fitur
│   ├── ui/                 # Primitive shadcn (Base UI, style base-nova)
│   ├── layout/             # Sidebar, header, nav, menu search, app switcher, layout mode
│   ├── window/             # Mode floating window (layer, taskbar, bridge)
│   ├── form/               # FormSelect, FormCombobox, FormDatePicker, RequiredMark
│   ├── crud/               # Empat pola CRUD global (CrudResource, page/dialog/sheet/inline)
│   ├── data-grid/          # DataGridClient / DataGridServer dan bagiannya
│   ├── filter/             # SearchFilter, SelectFilter, ComboboxFilter, FacetedFilter, DateRangeFilter
│   ├── chart/              # ChartCard, ChartLegendToggle
│   ├── event-calendar/     # Kalender event bersama
│   ├── gantt/              # Komponen Gantt bersama
│   ├── map/                # maplibre-theme.css untuk peta MapLibre
│   ├── app-body.tsx        # Pembungkus konten halaman
│   ├── app-logo.tsx        # Logo aplikasi (tone color/white)
│   ├── page-heading.tsx    # Breadcrumb + tombol Back + <h1> + aksi
│   ├── navigation-breadcrumb.tsx
│   ├── not-found-view.tsx  # Tampilan 404 (standalone dan di dalam shell)
│   ├── back-button.tsx     # Tombol kembali
│   ├── kpi-strip.tsx       # KpiStrip
│   ├── master-summary.tsx, master-status-toggle.tsx   # Ringkasan dan toggle status master data
│   ├── status-badge.tsx    # StatusBadge
│   └── person-avatar.tsx   # PersonAvatar
├── hooks/                  # Hook lintas fitur (use-mobile, use-today, use-highlighted-code)
├── lib/                    # Integrasi library dan helper teknis: utils.ts (cn), csv.ts, ref-options.ts, highlighter.tsx, maplibre.ts
├── mocks/                  # Data contoh frontend-only (*.mock.ts)
└── utils/                  # Fungsi murni lintas fitur: editor-link.ts, editor-shortcut.ts
```

`providers/` dan `types/` belum ada; buat saat ada file nyata (mis. provider preferences atau TanStack Query).

## Fungsi setiap direktori

| Lokasi                       | Tanggung jawab                                                                                                                        | Tidak boleh berisi                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `src/app/**/page.tsx`        | Entry point tipis: `metadata`, membaca `params`/`searchParams`, lalu merender satu komponen halaman dari `src/features/`.             | UI fitur, state, logika bisnis, query DB, data mock inline             |
| `src/app/**/layout.tsx`      | Tata letak bersama segmen (root: font/HTML; `(backoffice)`: shell dashboard).                                                         | Logika fitur                                                           |
| `src/app/api/**/route.ts`    | Route Handler REST `/api/v1` (belum ada).                                                                                             | Komponen React                                                         |
| `src/features/*/components/` | Komponen halaman (`*-page.tsx`), form, kolom/tabel fitur, widget, card, renderer, CSS/CSS Module, pemetaan ikon khusus fitur.         | Salinan Data Grid, pola CRUD, atau primitive shadcn                    |
| `src/features/*/hooks/`      | Custom hook fitur (`use-*.ts`). Saat API tersedia: hook TanStack Query yang memanggil `lib/api/endpoints/` dan mengatur invalidation. | Raw `fetch`, SQL, hook lintas fitur                                    |
| `src/features/*/schemas/`    | Schema Zod form/UI dan konfigurasi schema editor/dokumen (`*.schema.ts`).                                                             | Duplikat aturan request API                                            |
| `src/features/*/types/`      | Tipe/interface fitur; tipe hasil schema diturunkan dengan `z.infer`.                                                                  | Duplikat DTO response API                                              |
| `src/features/*/utils/`      | Fungsi murni: formatter, mapper form → payload, reducer, filter, parser, export, konstanta/opsi UI fitur.                             | Komponen React, utilitas umum lintas fitur                             |
| `src/components/ui/`         | Primitive shadcn; ditambah dengan `pnpm dlx shadcn@latest add <nama>` dari root repo (tanpa `--overwrite`).                           | Logika bisnis atau pengetahuan fitur                                   |
| `src/components/<grup>/`     | Komponen generik lintas fitur (`crud`, `data-grid`, `filter`, `form`, `chart`, `event-calendar`, `gantt`, `layout`, `map`, `window`).                             | Impor dari `@/features/*` atau `@/mocks/*`; endpoint/resource hardcode |
| `src/hooks/`                 | Hook yang dipakai lebih dari satu fitur.                                                                                              | Hook resource seperti `useUsers`                                       |
| `src/lib/`                   | Integrasi library dan konfigurasi teknis; kelak `lib/api/{client,server,errors}.ts` dan `lib/api/endpoints/<resource>.ts`.            | Komponen UI fitur                                                      |
| `src/utils/`                 | Fungsi murni yang dipakai lintas fitur.                                                                                               | Klien auth/session/network                                             |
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

- Kelima folder wajib ada di folder halaman (fitur daun), termasuk ketika belum memiliki file. Buat langsung di filesystem (`mkdir -p .../{components,hooks,schemas,types,utils}`).
- Jangan membuat `.gitkeep`, file placeholder, atau ekspor kosong untuk mempertahankan folder. Checkout Git baru tidak otomatis membentuk folder kosong; periksa kelengkapan lima folder setiap kali menyentuh fitur dan lengkapi dengan `mkdir -p` bila ada yang hilang. Belum semua fitur di project ini lengkap.
- Aturan berlaku untuk folder terakhir yang menjadi halaman: fitur tingkat atas tanpa subfitur dan setiap subfitur/varian halaman. Contoh: `employee/`, `dashboard/sales/`, `authentication/login/`, dan `overview-company/company-history/` masing-masing memiliki lima folder tersebut. Folder induk kelompok (`dashboard/`, `authentication/`, `overview-company/`) tidak boleh berisi `components/`, `hooks/`, `schemas/`, `types/`, atau `utils/`; isinya hanya folder halaman anak dan dokumen seperti `README.md`.
- Pengecualian yang sudah ada di kode: halaman yang memuat sub-resource sebagai **tab** (bukan route sendiri). Fitur halamannya tetap punya folder standar, dan tiap sub-resource menjadi subfolder dengan lima folder standar sendiri: `customer/{type,category}`, `item/{brand,category}`, `sales/{invoice,return}`.
- Folder standar tidak perlu memiliki lima subfolder standar lagi. Buat subfolder di dalamnya hanya untuk mengelompokkan file nyata.
- Jangan menaruh modul kode langsung di root fitur atau root kelompok fitur. Dokumen seperti `README.md` dan `LICENSE` boleh berada di root (contoh: `authentication/README.md`).

### Route group `(backoffice)` mengikuti sidebar

Di dalam `src/app/(backoffice)/`, setiap `page.tsx` berada di route group yang sama dengan section sidebar tempat menunya tampil di `src/components/layout/app-navigation.tsx`. Setiap section sidebar punya route group sendiri: `(dashboard)`, `(human-resource)`, `(human-capital)`, `(operational)`. Halaman dari menu akun yang tidak ada di sidebar (`/my-profile` dan `/change-password` dari `nav-user.tsx`) masuk `(account)`. Route group tidak masuk URL. Di dalam group, menu induk dengan submenu menjadi folder induk dengan anak per submenu, dan menu tanpa submenu menjadi folder sendiri sejajar menu lain: `(dashboard)/dashboard/{main,hris,sales}`, `(human-capital)/overview-company/{company-history,company-profile,vision-mission}`, `(human-resource)/employee`, `(operational)/customer`, sehingga URL-nya `/dashboard/main`, `/overview-company/company-history`, `/employee`, `/customer`. `(dashboard)/dashboard/page.tsx` me-re-export halaman `main`, sehingga `/dashboard` sama dengan `/dashboard/main`. Halaman cetak berada di `(print)` di luar shell, dengan URL di bawah halaman asalnya (`/sales/invoice/[id]/print`).

- Section baru (mis. `(playground)`, `(documentation)`) hanya dibuat atas permintaan pengguna.
- Saat menambah atau memindahkan menu antar-section, pindahkan juga foldernya ke group section tujuan. Mengubah segmen URL halaman yang sudah ada harus atas permintaan pengguna.
- Urutan menu level atas di `app-navigation.tsx` alfabetis per section (tanpa memperhatikan huruf besar-kecil). Pengecualian: di Dashboard, Main selalu pertama; di Human Resource, Employee sebelum Attendance. Menu baru disisipkan sesuai abjad; submenu mempertahankan urutan yang ada. Detail dan catatannya ada di [Struktur folder](./structure-folder.md#route-group-backoffice-mengikuti-sidebar).
- Satu URL hanya boleh dimiliki satu group.
- Jangan menambah `layout.tsx` di group ini hanya untuk pengelompokan; shell tetap di `(backoffice)/layout.tsx`.
- Hanya `src/app/` yang dikelompokkan per section; `src/features/` tidak.

### Hubungan route dan fitur

Satu route dipetakan ke satu fitur atau subfitur. Nama folder fitur mengikuti segmen route:

| Route                                              | Fitur                                              |
| -------------------------------------------------- | -------------------------------------------------- |
| `/login`                                           | `authentication/login`                             |
| `/dashboard/main`, `/dashboard/hris`, `/dashboard/sales` | `dashboard/main`, `dashboard/hris`, `dashboard/sales` |
| `/employee`, `/employee/new`, `/employee/[id]`, `/employee/[id]/edit` | `employee`                      |
| `/attendance`, `/leave`, `/payroll`                | `attendance`, `leave`, `payroll`                   |
| `/announcements`                                   | `announcement`                                     |
| `/customer`, `/item`, `/sales`                     | `customer`, `item`, `sales` (tab: `customer/type`, `item/brand`, `sales/invoice`, …) |
| `/overview-company/company-history`                | `overview-company/company-history`                 |
| `/my-profile`, `/change-password`                  | `my-profile`, `change-password`                    |

- Pengecualian `/dashboard/*`: dashboard analitik (`main`, `hris`, `sales`) berada di kelompok `features/dashboard/<nama>`, dengan file halaman `<nama>-dashboard-page.tsx` dan mock `dashboard-<nama>.mock.ts` bila punya data sendiri (saat ini hanya `dashboard-main.mock.ts`; dashboard lain menurunkan angka dari mock modulnya). Halaman aplikasi lain (`employee`, `attendance`, `customer`, dan seterusnya) berada di `/<nama>`, memakai folder fitur tingkat atas tanpa awalan `dashboard/`.
- Nama fitur tidak diberi awalan kelompok visual; gunakan nama pendek yang sama dengan segmen route, dan pakai nama itu juga untuk file halaman, mock (`<fitur>.mock.ts`), dan CSS fitur.

### Subfitur dan kode bersama

- Setiap varian halaman memiliki lima folder standar sendiri (misalnya setiap dashboard dan setiap halaman `overview-company`).
- Kode yang dipakai beberapa varian dalam satu kelompok disalin ke folder standar masing-masing halaman anak dan diimpor secara relatif; induk kelompok tidak menampung kode bersama. Contoh: `utils/format.ts` di setiap `dashboard/<nama>`, `pagination-footer.tsx` di `dashboard/{hris,sales}`, dan `rich-text.tsx` di setiap `overview-company/<nama>`. Perubahan pada satu salinan perlu diterapkan ke salinan lain bila perilakunya harus sama.
- Kode yang dipakai lintas kelompok fitur dipindahkan ke `src/components/`, `src/hooks/`, `src/types/`, atau `src/utils/`; jangan mengimpor modul internal kelompok lain hanya untuk berbagi helper.
- Varian shell/layout baru dibuat di file baru di `src/components/layout/`, bukan dengan menambah percabangan pada komponen shell yang sudah ada.

## Penamaan file dan ekspor

| Jenis                  | Pola                                          | Contoh                                                |
| ---------------------- | --------------------------------------------- | ----------------------------------------------------- |
| File/folder            | `kebab-case` (kecuali `[id]`, `(group)`)      | `employee-columns.tsx`                                |
| Komponen halaman fitur | `<nama>-page.tsx` → `export function XPage`   | `sales-dashboard-page.tsx` → `SalesDashboardPage`     |
| Komponen React         | PascalCase, named export                      | `export function EmployeeCard`                        |
| Hook                   | `use-<nama>.ts` → `useNama`                   | `use-employees.ts` → `useEmployees`                   |
| Schema Zod             | `<nama>.schema.ts`, konstanta suffix `Schema` | `employee.schema.ts` → `employeeSchema`               |
| Tipe                   | `types/<nama>.ts`, PascalCase                 | `types/employee.ts` → `Employee`                      |
| Utilitas               | `utils/<nama>.ts`                             | `utils/employee-format.ts`                            |
| CSS khusus fitur       | `components/<nama>.css` atau `*.module.css`   | `login/components/login-page.css`                     |
| Mock                   | `src/mocks/<fitur>[-<varian>].mock.ts`        | `dashboard-main.mock.ts`, `sales-invoice.mock.ts`     |

- Gunakan `.ts`/`.tsx` untuk file baru, TypeScript strict, tanpa `any` dan non-null assertion tanpa alasan. Variabel yang sengaja tidak dipakai diberi prefix `_`.
- Hanya `page.tsx`, `layout.tsx`, `loading.tsx`, dan file khusus Next.js lain yang memakai `export default`.
- Komponen di `src/components/` menerima data aplikasi (misalnya user aktif) lewat props dari `src/app/**/layout.tsx` atau fitur, bukan mengimpor `@/mocks/*`. Contoh: `(backoffice)/layout.tsx` memasok `user` ke sidebar/header dan `NotificationCenter` lewat prop `notifications`.
- Props yang hanya dipakai satu komponen boleh tetap didefinisikan di file komponen tersebut.

## Impor dan batas dependensi

- Di dalam satu fitur/subfitur, gunakan impor relatif (`./employee-columns`, `../utils/employee-format`, `../types/employee`).
- Ke luar fitur, gunakan alias `@/` (`@/components/...`, `@/mocks/...`, `@/lib/utils`). Jangan mengimpor modul internal halaman lain.
- Impor modul secara langsung; jangan membuat barrel `index.ts` hanya untuk meringkas atau mempertahankan lokasi lama.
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

**Halaman yang membaca waktu saat ini** (Cache Components) — panggil `await io()` sebelum `new Date()`; boundary Suspense disediakan `(backoffice)/loading.tsx`. Belum ada halaman yang memerlukannya: dashboard memakai tanggal acuan dari mock, dan Client Component memakai `useToday()` (`hooks/use-today.ts`).

```tsx
import { io } from "next/cache";
import { ReportPage } from "@/features/report/components/report-page"; // contoh

export default async function Page() {
  await io(); // cacheComponents: tanggal dihitung per request
  const now = new Date();
  return <ReportPage now={now.getTime()} />;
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

- Setiap `page.tsx` yang dapat dikunjungi mengekspor `metadata: Metadata` (`import type { Metadata } from "next"`) dengan `title` berformat `<Nama> | <Bagian>` serta satu kalimat `description`. `<Bagian>` yang dipakai: `Dashboard`, `Workspace` (halaman Human Resource, Operational, dan akun), `Human Capital`, dan `Overview Company`. Sub-halaman record memakai `<Nama> · <Aksi>` (`Employee · Edit | Workspace`). Halaman yang hanya `redirect` atau re-export tidak memerlukannya.
- Tambahkan `"use client"` hanya pada komponen yang memerlukan state, efek, event handler, atau API browser; jaga komponen halaman tetap Server Component bila tidak perlu.
- Client Component yang memakai `usePathname()`/`useSearchParams()` atau membaca waktu saat render harus berada di dalam `<Suspense>`.
- Jangan meneruskan callback dari Server Component ke Client Component; kirim data serializable dan definisikan kolom/handler di komponen client fitur.
- Tampilan mengikuti [Design system](./design.md): token tema dari `globals.css` (`bg-primary`, `text-primary-text`, `text-muted-foreground`, radius `rounded-*`), tipografi, jarak, komponen bersama, dan state; jangan mengunci warna/font tersendiri. Gunakan Data Grid dan CRUD global sesuai [Panduan Data Grid](./data-grid.md) dan [Pola halaman CRUD](./crud-pattern.md).
- Halaman baru di shell dashboard didaftarkan di `src/components/layout/app-navigation.tsx`; pencarian menu (`menu-search-tree.ts`) mengikuti otomatis.

## Data: mock sekarang, API kelak

- Semua halaman saat ini memakai data dari `src/mocks/`. Jangan menulis array dummy di komponen atau `page.tsx`; buat/perluas `*.mock.ts` yang bertipe (`satisfies` atau tipe dari `features/*/types`).
- Data yang bisa diubah pengguna disimpan hook fitur di localStorage lewat `useSyncExternalStore`, dengan key `lahans-<resource>-v<n>` (mis. `lahans-employees-v4`). Naikkan `<n>` saat bentuk data awal berubah. Hook tetap mendengarkan event `storage`, karena floating window berbagi data lewat event itu.
- Gambar statis fitur disimpan di `public/assets/<fitur>/` dan dirujuk dengan URL (`/assets/<fitur>/…`).
- Saat API tersedia, alur wajibnya: `page.tsx → features/<x>/components → features/<x>/hooks/use-<x>.ts → lib/api/endpoints/<x>.ts → lib/api/client.ts → /api/v1/<x>`. Komponen presentasional tetap dipakai; hanya sumber data yang berpindah ke hook.
- Transform form → payload berada di `features/*/utils/`; field UI-only (misalnya konfirmasi password) tidak dikirim ke API.

## Yang tidak dibuat

- `features/*/api/` dan `features/*/patterns/` — endpoint terpusat di `lib/api/endpoints/`, pola CRUD di `components/crud/`.
- `src/constants/`, `src/stores/`, `src/styles/`, `src/validations/`, `src/server/` — jangan dibuat sebagai direktori persiapan. Bila kebutuhan nyata muncul, jelaskan alasannya kepada pengguna.
- Folder global kosong (`src/config/`, `src/lib/api/`, `src/providers/`, `src/types/`, `tests/`) sebelum ada file nyata.
- `src/app/fonts/` — font dimuat lewat `next/font/google`.

## Perbedaan dengan repo acuan

| Repo acuan (`nextjs-monorepo-starter`)                                              | Project ini                                                                 | Pegangan agent                                                         |
| ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| Monorepo; app di `apps/frontend/src/`, perintah `pnpm --filter frontend …`          | Satu app; kode di `src/` pada root repo, perintah `pnpm <script>`           | Pakai path `src/` dan perintah tanpa `--filter`                        |
| Section `(playground)` dan `(documentation)` (`/chart/*`, `/crud/*`, `/filter/*`, `/table/*`) | Tidak ada; fitur dan mock yang hanya dipakai section itu tidak disalin      | Jangan membuat ulang tanpa permintaan pengguna                         |
| Preferences (`preferences.tsx`, `preferences-config.ts`, `preferences-provider.tsx`, varian layout multi/header) | Tidak ada. Gantinya: app switcher (warna per aplikasi), mode layout sidebar/header, mode floating window, dan tema gelap, semuanya preferensi client-only di localStorage | Jangan menyalin dari repo acuan; lihat CLAUDE.md dan [Design system](./design.md#shell-aplikasi) |
| Font lokal di `app/fonts/`                                                           | `next/font/google` (Plus Jakarta Sans, Geist, Geist Mono)                   | Ikuti project ini                                                      |
| `components/reui/` + `components/filter/{advanced,group}/`                           | Tidak ada                                                                   | Filter chip/builder belum tersedia; diskusikan sebelum memasang        |
| `cacheComponents` tidak aktif                                                       | `cacheComponents`, `partialPrefetching`, `reactCompiler` aktif              | Ikuti aturan `io()`/`<Suspense>` di [Struktur folder](./structure-folder.md#cache-components-wajib-di-project-ini) |

## Langkah saat menambah atau merapikan fitur

1. Tentukan route di `src/app/` dan nama fitur/subfitur yang sesuai; pastikan tidak ada fitur atau komponen global yang sudah memenuhi kebutuhan.
2. Buat kelima folder standar untuk fitur halaman baru dan setiap subfitur halaman. Jangan membuatnya di induk kelompok.
3. Buat `components/<nama>-page.tsx` dengan `AppBody` + `PageHeading`, lalu `page.tsx` tipis yang merendernya.
4. Tempatkan schema, tipe, hook, dan utilitas di foldernya; data contoh di `src/mocks/`.
5. Saat memindahkan file, pertahankan nama ekspor, perilaku, validasi, dan batas Server/Client Component; perbarui semua import (route, mock, fitur lain).
6. Daftarkan navigasi di `app-navigation.tsx` bila halaman tampil di menu.
7. Periksa tidak ada modul kode di root fitur, impor ke lokasi lama, barrel baru, atau `.gitkeep`.
8. Jalankan `pnpm exec tsc --noEmit`, `pnpm lint`, dan `pnpm build` (build memvalidasi aturan Cache Components), lalu laporkan hasil sebenarnya. Untuk perubahan perilaku, cek manual di dev server karena test runner belum dikonfigurasi.
