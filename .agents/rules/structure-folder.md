# Standar struktur folder frontend

Dokumen ini adalah standar struktur folder aplikasi Next.js di `src/` untuk project **lahans-design-system**. Project ini adalah satu aplikasi Next.js di root repo (bukan monorepo); strukturnya diturunkan dari `apps/frontend` di repo acuan `nextjs-monorepo-starter`, dengan penyesuaian yang dicatat di bagian [Perbedaan dengan repo acuan](#perbedaan-dengan-repo-acuan). Ikuti juga [panduan repositori](../../AGENTS.md), [Panduan Data Grid](./data-grid.md), [Panduan komponen Filter](./filter.md), dan [Pola halaman CRUD](./crud-pattern.md).

- **Wajib**: folder/file harus ada.
- **Saat dibutuhkan**: dibuat hanya ketika fiturnya dikerjakan, tetapi nama dan lokasinya harus mengikuti standar ini.

## Struktur standar

```text
src/
├── app/                        # Wajib. App Router: route, layout, Route Handler
│   ├── layout.tsx              # Wajib. Root HTML + font (next/font/google: Inter, Geist, Geist Mono)
│   ├── page.tsx                # Wajib. Redirect root (→ /login-1)
│   ├── globals.css             # Wajib. Tailwind v4 + token tema
│   ├── favicon.ico, icon.svg, apple-icon.png   # Wajib. Ikon aplikasi (konvensi file Next.js)
│   ├── (auth)/                 # Wajib. Halaman tanpa shell dashboard (login)
│   ├── (backoffice)/           # Wajib. Halaman dengan shell dashboard
│   │   ├── layout.tsx          # Wajib. Sidebar + header, masing-masing dalam <Suspense>
│   │   ├── loading.tsx         # Wajib. Fallback Suspense untuk konten halaman (Cache Components)
│   │   ├── (<section>)/        # Satu route group per section sidebar: (dashboard), (human-resource), (operational), …
│   │   ├── [...slug]/          # Wajib. Catch-all: URL/menu tanpa page.tsx → 404 di dalam shell
│   │   └── (account)/          # Wajib. Halaman menu akun di luar sidebar (profile, change-password)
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
│   ├── layout/                 # Wajib. Sidebar, header, nav, menu search, team switcher
│   ├── app-body.tsx            # Wajib. Pembungkus konten halaman
│   ├── app-logo.tsx            # Wajib. Logo aplikasi
│   ├── page-heading.tsx        # Wajib. Breadcrumb + <h1>
│   ├── navigation-breadcrumb.tsx   # Wajib
│   ├── status-badge.tsx        # Saat dibutuhkan. StatusBadge (tone emerald/blue/amber/orange/violet/rose/slate)
│   ├── person-avatar.tsx       # Saat dibutuhkan. PersonAvatar (inisial + tint gender)
│   ├── form/                   # Saat dibutuhkan. FormSelect, FormCombobox, FormDatePicker, RequiredMark
│   ├── crud/                   # Saat dibutuhkan. Empat pola CRUD global
│   ├── data-grid/              # Saat dibutuhkan. DataGridClient / DataGridServer
│   ├── filter/                 # Saat dibutuhkan. Filter toolbar (search, select, combobox, faceted, date-range)
│   ├── chart/                  # Saat dibutuhkan. ChartCard, ChartLegendToggle
│   ├── gantt/                  # Saat dibutuhkan
│   └── map/                    # Saat dibutuhkan. Tema MapLibre
│
├── hooks/                      # Wajib. Hook lintas fitur (use-mobile, …)
├── lib/                        # Wajib. Integrasi library: utils.ts (cn), highlighter.tsx, maplibre.ts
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
| `src/components/<grup>/`     | Komponen generik lintas fitur (`crud`, `data-grid`, `filter`, `chart`, `gantt`, `layout`, `map`).                                     | Impor dari `@/features/*` atau `@/mocks/*`; endpoint/resource hardcode |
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
- Aturan berlaku untuk folder terakhir yang menjadi halaman: fitur tingkat atas tanpa subfitur dan setiap subfitur/varian halaman (mis. `calendar/`, `dashboard/sales/`, `authentication/auth-1/`, `ai-chat/float/`). Folder induk kelompok (`dashboard/`, `authentication/`, `ai-chat/`, …) tidak boleh berisi folder standar; isinya hanya folder halaman anak dan dokumen seperti `README.md`.
- Folder standar tidak perlu memiliki lima subfolder standar lagi. Buat subfolder di dalamnya hanya untuk mengelompokkan file nyata.
- Jangan menaruh modul kode langsung di root fitur atau root kelompok fitur. Dokumen seperti `README.md` dan `LICENSE` boleh berada di root.

## Aturan struktur

### Route group `(backoffice)` mengikuti sidebar

- Setiap `page.tsx` di `(backoffice)` berada di route group yang sama dengan section sidebar tempat menunya tampil di `components/layout/app-navigation.tsx`. Section saat ini: Dashboard `(dashboard)`, Human Resource `(human-resource)`, Human Capital `(human-capital)`, Operational `(operational)`; group dibuat saat halaman pertama section itu dibuat. Halaman dari menu akun yang tidak ada di sidebar (`nav-user.tsx`) masuk `(account)`. Route group tidak masuk URL.
- Section baru (mis. `(playground)`, `(documentation)`) hanya dibuat atas permintaan pengguna, sebagai route group sejajar group section lain dan section baru di `app-navigation.tsx`.
- Di dalam group, menu induk dengan submenu menjadi folder induk dengan anak per submenu (`(page)/dashboard/{main,sales,…}`, `(page)/ai-chat/{page,panel,float}`); menu tanpa submenu menjadi folder sendiri sejajar menu lain (`(page)/ai-usage`, `(page)/calendar`). URL-nya `/dashboard/main`, `/ai-chat/page`, `/ai-usage`, `/calendar`.
- Mengubah segmen URL halaman yang sudah ada harus atas permintaan pengguna.
- Satu URL hanya boleh dimiliki satu group.
- Menu boleh didaftarkan di `app-navigation.tsx` sebelum halamannya ada; URL-nya ditangkap `(backoffice)/[...slug]` dan menampilkan 404 di dalam shell sampai `page.tsx` dibuat di group section-nya.
- Jangan menambah `layout.tsx` di group ini hanya untuk pengelompokan; shell tetap di `(backoffice)/layout.tsx`.
- Urutan menu level atas di `app-navigation.tsx` alfabetis per section (tanpa memperhatikan huruf besar-kecil); urutan section mengikuti `app-navigation.tsx`. Di section Dashboard (dan submenu Dashboard bila ada), Main selalu pertama dan sisanya alfabetis. Di section Human Resource, Employee berada sebelum Attendance (pengecualian); submenu lain mempertahankan urutan yang ada. Menu baru disisipkan sesuai abjad.
- Hanya `src/app/` yang dikelompokkan per section; `src/features/` tidak.

### Hubungan route dan fitur

- Satu route dipetakan ke satu fitur atau subfitur. Nama folder fitur sama dengan segmen route (`/calendar` → `features/calendar`, `/ai-chat/float` → `features/ai-chat/float`, `/login-1` → `features/authentication/auth-1`).
- Dashboard analitik (`/dashboard/<nama>`) berada di kelompok `features/dashboard/<nama>` dengan mock `dashboard-<nama>.mock.ts` dan file halaman `<nama>-dashboard-page.tsx`. Halaman aplikasi lain (`/calendar`, `/project`, `/task`, `/profile`, …) memakai folder fitur tingkat atas tanpa awalan `dashboard/`.
- Nama fitur tidak diberi awalan kelompok visual; gunakan nama pendek yang sama dengan segmen route, dan pakai nama itu juga untuk judul menu, file halaman, mock (`<fitur>.mock.ts`), dan CSS fitur. Saat sebuah halaman diganti nama, ganti serentak menu, route, folder fitur, nama file, identifier, dan mock-nya.

### Subfitur dan kode bersama

- Setiap varian halaman memiliki lima folder standar sendiri (setiap varian login, dashboard, ai-chat).
- Kode yang dipakai beberapa varian dalam satu kelompok **disalin** ke folder standar masing-masing halaman anak dan diimpor secara relatif; induk kelompok tidak menampung kode bersama. Perubahan pada satu salinan perlu diterapkan ke salinan lain bila perilakunya harus sama.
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
| File/folder            | `kebab-case` (kecuali `[id]`, `(group)`)      | `kanban-table.tsx`                                  |
| Komponen halaman fitur | `<nama>-page.tsx` → `export function XPage`   | `finance-dashboard-page.tsx` → `FinanceDashboardPage` |
| Komponen React         | PascalCase, named export                      | `export function KanbanTable`                       |
| Hook                   | `use-<nama>.ts` → `useNama`                   | `use-checkout.ts` → `useCheckout`                   |
| Schema Zod             | `<nama>.schema.ts`, konstanta suffix `Schema` | `checkout.schema.ts` → `customerSchema`             |
| Tipe                   | `types/<nama>.ts`, PascalCase                 | `types/task.ts` → `BoardState`                      |
| Utilitas               | `utils/<nama>.ts`                             | `utils/task-board.ts`                               |
| CSS khusus fitur       | `components/<nama>.css` atau `*.module.css`   | `auth-2/components/login-page.module.css`           |
| Mock                   | `src/mocks/<fitur>[-<varian>].mock.ts`        | `dashboard-sales.mock.ts`                           |

- Gunakan `.ts`/`.tsx` untuk file baru, TypeScript strict, tanpa `any` dan non-null assertion tanpa alasan.
- Variabel yang sengaja tidak dipakai diberi prefix `_` (diizinkan oleh konfigurasi ESLint).
- Hanya `page.tsx`, `layout.tsx`, `loading.tsx`, dan file khusus Next.js lain yang memakai `export default`.
- Komponen di `src/components/` menerima data aplikasi (misalnya user aktif) lewat props dari `src/app/**/layout.tsx` atau fitur, bukan mengimpor `@/mocks/*`.
- Props yang hanya dipakai satu komponen boleh tetap didefinisikan di file komponen tersebut.

## Impor dan batas dependensi

- Di dalam satu fitur/subfitur, gunakan impor relatif (`./kanban-table`, `../utils/task-board`, `../types/task`).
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
import { notFound } from "next/navigation";
import { ProductDetailPage } from "@/features/product/components/product-detail-page";
import { products } from "@/mocks/product.mock";

export const metadata: Metadata = {
  title: "Product | Dashboard",
  description: "View the details of a product.",
};

export default async function Page({ params }: PageProps<"/product/[id]">) {
  const { id } = await params; // params/searchParams adalah Promise
  const product = products.find((item) => item.id === id);
  if (!product) notFound();
  return <ProductDetailPage key={id} product={product} />;
}
```

**Komponen halaman fitur (`components/<nama>-page.tsx`)** — membungkus konten dengan `AppBody` dan `PageHeading`:

```tsx
import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { invoice } from "@/mocks/invoice.mock";
import { InvoiceActions } from "./invoice-actions";
import { InvoiceDetails } from "./invoice-details";

export function InvoicePage() {
  return (
    <AppBody>
      <PageHeading title="Invoice" currentPage="Invoice">
        <InvoiceActions id={invoice.id} /* … */ />
      </PageHeading>
      <InvoiceDetails /* … */ />
    </AppBody>
  );
}
```

- Setiap `page.tsx` yang dapat dikunjungi mengekspor `metadata: Metadata` dengan `title` berformat `<Nama> | <Bagian>` (`Dashboard` atau `Workspace`) serta satu kalimat `description`. Halaman yang hanya `redirect` atau re-export tidak memerlukannya.
- Tambahkan `"use client"` hanya pada komponen yang memerlukan state, efek, event handler, atau API browser; jaga komponen halaman tetap Server Component bila tidak perlu.
- Jangan meneruskan callback dari Server Component ke Client Component; kirim data serializable dan definisikan kolom/handler di komponen client fitur.
- Gunakan token tema (`globals.css`), radius, dan ukuran `rem`; gunakan Data Grid dan CRUD global sesuai [Panduan Data Grid](./data-grid.md).
- Halaman baru di shell dashboard didaftarkan di `components/layout/app-navigation.tsx`; pencarian menu (`menu-search-tree.ts`) mengikuti otomatis.

### Cache Components (wajib di project ini)

`next.config.ts` mengaktifkan `cacheComponents`, `partialPrefetching`, dan `reactCompiler`. Konsekuensinya:

- Server Component yang membaca waktu/acak (`new Date()`, `Date.now()`, `Math.random()`), termasuk lewat default parameter helper seperti `workspaceToday(now = new Date())`, wajib memanggil `await io()` (dari `next/cache`) sebelum pembacaan tersebut, di dalam boundary `<Suspense>`. Boundary untuk halaman backoffice disediakan oleh `(backoffice)/loading.tsx`.
- Client Component yang memakai `usePathname()`, `useSearchParams()`, atau membaca waktu saat render harus berada di dalam `<Suspense>`. Shell backoffice sudah membungkus sidebar dan header.
- Rujuk dokumentasi Next.js terpasang di `node_modules/next/dist/docs/` (lihat [AGENTS.md](../../AGENTS.md)) sebelum menulis kode yang menyentuh caching/rendering.

## Data: mock sekarang, API kelak

- Selama belum ada API, semua halaman memakai data dari `src/mocks/`. Jangan menulis array dummy di komponen atau `page.tsx`; buat/perluas `*.mock.ts` yang bertipe (`satisfies` atau tipe dari `features/*/types`).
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
  - `(page)/`: `dashboard/{main,academy,crm,finance,healthcare,hospitality,human-resource,logistics,manufacture,productivity,sales,zoo}` (`dashboard/page.tsx` me-re-export `main`), `access-management/`, `activity/`, `ai-chat/{page,panel,float}`, `ai-usage/`, `calendar/`, `checkout/`, `invoice/`, `leads/`, `product/` (+ `[id]`), `project/`, `receipt/`, `task/`, `workflow/`.
  - `(account)/`: `profile/`, `change-password/`.
- `(auth)/`: `login-1` … `login-5` → `features/authentication/auth-1` … `auth-5`.
- Folder global selain yang Wajib: `components/{form,crud,data-grid,filter,chart,gantt,map}`, `components/{status-badge,person-avatar}.tsx`, `lib/{highlighter.tsx,maplibre.ts}`, `utils/{editor-link,editor-shortcut}.ts`, `mocks/`.
- Belum ada: `app/api/`, `lib/api/`, `providers/`, `types/`, `tests/`.
- Folder fitur hasil salinan dari repo acuan belum semuanya memiliki lima folder standar (Git tidak menyimpan folder kosong); lengkapi dengan `mkdir -p` saat menyentuh fitur tersebut.

## Perbedaan dengan repo acuan

Dicatat agar tidak "diperbaiki" kembali mengikuti `nextjs-monorepo-starter`:

- **Bukan monorepo**: kode berada di `src/` pada root repo (bukan `apps/frontend/src/`); perintah memakai `pnpm <script>` tanpa `--filter`.
- **Tanpa `(playground)` dan `(documentation)`**: route, fitur, dan mock yang hanya dipakai kedua section itu tidak disalin (termasuk fitur `crud/*`, `table/*`, `filter/*`, `chart/*`, dan `user.mock.ts`). Contoh di [crud-pattern.md](./crud-pattern.md), [data-grid.md](./data-grid.md), dan [filter.md](./filter.md) yang menunjuk ke fitur tersebut adalah rujukan repo acuan.
- **Tanpa Preferences**: tidak ada `components/layout/preferences.tsx`, `lib/preferences-config.ts`, `providers/preferences-provider.tsx`, maupun varian `app-multi-sidebar*`. Shell memakai gaya sidebar default; mode layout header (`app-header`, `app-header-menubar`) dipilih lewat menu akun (`layout-mode.ts`), dan mode floating window (`components/window/`) lewat tombol di header. Keduanya preferensi client-only di localStorage; lihat CLAUDE.md. Variabel CSS `--app-*` di `globals.css` dipertahankan (dengan fallback) sebagai titik kait fitur preferences yang akan dibuat khusus. Toggle dark mode di header belum dipersist.
- **Tanpa `app/fonts/`**: font dimuat dengan `next/font/google`.
- **Tanpa `components/reui/`**: kode vendor ReUI tidak dipakai, sehingga `components/filter/advanced/` dan `components/filter/group/` juga tidak ada. Bagian [filter.md](./filter.md) tentang filter lanjutan/grup belum berlaku.
- **Cache Components aktif** (tidak di repo acuan): lihat bagian [Cache Components](#cache-components-wajib-di-project-ini).
