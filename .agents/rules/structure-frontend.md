# Struktur folder dan pola coding frontend

Rules ini menjadi acuan agent saat membuat file, folder, dan kode di `src/`. Isinya menggambarkan kondisi kode yang benar-benar ada di project ini, yang diturunkan dari `apps/frontend` repo acuan `nextjs-monorepo-starter` (lihat [Perbedaan dengan repo acuan](#perbedaan-dengan-repo-acuan)). Standar nama/lokasi folder secara lengkap ada di [Struktur folder](./structure-folder.md). Ikuti juga [panduan repositori](../../AGENTS.md), [Panduan Data Grid](./data-grid.md), [Panduan komponen Filter](./filter.md), dan [Pola halaman CRUD](./crud-pattern.md).

**Lima folder standar:** setiap fitur yang merupakan halaman (daun, memiliki route sendiri) memiliki lima folder standar, meskipun masih kosong. Folder induk kelompok fitur tidak boleh memiliki folder standar sama sekali; kode yang dipakai beberapa halaman anak disalin ke setiap halaman anak. Folder global di luar `features/` dibuat hanya ketika ada file nyata.

## Peta `src/`

```text
src/
├── app/                    # App Router: route, layout, Route Handler
│   ├── (auth)/             # Halaman login tanpa shell dashboard (login-1 … login-5)
│   ├── (backoffice)/       # Halaman dengan shell dashboard
│   │   ├── layout.tsx      # Sidebar + header, masing-masing dalam <Suspense>
│   │   ├── loading.tsx     # Fallback Suspense konten halaman (Cache Components)
│   │   ├── (page)/          # section sidebar "Page": dashboard/, access-management/, activity/, ai-chat/, ai-usage/, calendar/, checkout/, invoice/, leads/, product/, project/, receipt/, task/, workflow/
│   │   └── (account)/       # halaman menu akun di luar sidebar: profile/, change-password/
│   ├── layout.tsx          # Root HTML + font (next/font/google: Inter, Geist, Geist Mono)
│   ├── page.tsx            # Redirect root (→ /login-1)
│   ├── globals.css         # Tailwind v4 + token tema
│   └── favicon.ico, icon.svg, apple-icon.png   # Ikon aplikasi (konvensi file Next.js)
├── features/<fitur>/       # UI dan logika khusus fitur (lima folder standar di folder halaman)
├── components/             # Komponen lintas fitur
│   ├── ui/                 # Primitive shadcn (Base UI, style base-nova)
│   ├── layout/             # Sidebar, header, nav, menu search, team switcher
│   ├── form/               # FormSelect, FormCombobox, FormDatePicker, RequiredMark
│   ├── crud/               # Empat pola CRUD global (CrudResource, page/dialog/sheet/inline)
│   ├── data-grid/          # DataGridClient / DataGridServer dan bagiannya
│   ├── filter/             # SearchFilter, SelectFilter, ComboboxFilter, FacetedFilter, DateRangeFilter
│   ├── chart/              # ChartCard, ChartLegendToggle
│   ├── gantt/              # Komponen Gantt bersama
│   ├── map/                # maplibre-theme.css untuk peta MapLibre
│   ├── app-body.tsx        # Pembungkus konten halaman
│   ├── app-logo.tsx        # Logo aplikasi
│   ├── page-heading.tsx    # Breadcrumb + <h1>
│   ├── navigation-breadcrumb.tsx
│   ├── status-badge.tsx    # StatusBadge
│   └── person-avatar.tsx   # PersonAvatar
├── hooks/                  # Hook lintas fitur (use-mobile, use-highlighted-code)
├── lib/                    # Integrasi library: utils.ts (cn), highlighter.tsx, maplibre.ts (worker URL)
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
| `src/components/<grup>/`     | Komponen generik lintas fitur (`crud`, `data-grid`, `filter`, `form`, `chart`, `gantt`, `layout`, `map`).                             | Impor dari `@/features/*` atau `@/mocks/*`; endpoint/resource hardcode |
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
- Jangan membuat `.gitkeep`, file placeholder, atau ekspor kosong untuk mempertahankan folder. Checkout Git baru tidak otomatis membentuk folder kosong; periksa kelengkapan lima folder setiap kali menyentuh fitur dan lengkapi dengan `mkdir -p` bila ada yang hilang. Fitur hasil salinan dari repo acuan belum semuanya lengkap.
- Aturan berlaku untuk folder terakhir yang menjadi halaman: fitur tingkat atas tanpa subfitur dan setiap subfitur/varian halaman. Contoh: `calendar/`, `dashboard/sales/`, `authentication/auth-1/`, dan `ai-chat/float/` masing-masing memiliki lima folder tersebut. Folder induk kelompok (`dashboard/`, `authentication/`, `ai-chat/`) tidak boleh berisi `components/`, `hooks/`, `schemas/`, `types/`, atau `utils/`; isinya hanya folder halaman anak dan dokumen seperti `README.md`.
- Folder standar tidak perlu memiliki lima subfolder standar lagi. Buat subfolder di dalamnya hanya untuk mengelompokkan file nyata.
- Jangan menaruh modul kode langsung di root fitur atau root kelompok fitur. Dokumen seperti `README.md` dan `LICENSE` boleh berada di root (contoh: `authentication/README.md`, `calendar/LICENSE`).

### Route group `(backoffice)` mengikuti sidebar

Di dalam `src/app/(backoffice)/`, setiap `page.tsx` berada di route group yang sama dengan section sidebar tempat menunya tampil di `src/components/layout/app-navigation.tsx`. Setiap section sidebar punya route group sendiri (`(dashboard)`, `(human-resource)`, `(human-capital)`, `(operational)`, `(report)`); contoh `(page)/…` di bawah berasal dari repo acuan. Halaman dari menu akun yang tidak ada di sidebar (`/profile` dan `/change-password` dari `nav-user.tsx`) masuk `(account)`. Route group tidak masuk URL. Di dalam group, menu induk dengan submenu menjadi folder induk dengan anak per submenu, dan menu tanpa submenu menjadi folder sendiri sejajar menu lain: `(page)/dashboard/{main,academy,crm,finance,healthcare,hospitality,human-resource,logistics,manufacture,productivity,sales,zoo}`, `(page)/ai-chat/{page,panel,float}`, `(page)/ai-usage`, `(page)/leads`, `(page)/product`, dan seterusnya, sehingga URL-nya `/dashboard/main`, `/ai-chat/page`, `/ai-usage`, `/leads`, `/product`. `(page)/dashboard/page.tsx` me-re-export halaman `main`, sehingga `/dashboard` sama dengan `/dashboard/main`.

- Section baru (mis. `(playground)`, `(documentation)`) hanya dibuat atas permintaan pengguna.
- Saat menambah atau memindahkan menu antar-section, pindahkan juga foldernya ke group section tujuan. Mengubah segmen URL halaman yang sudah ada harus atas permintaan pengguna.
- Urutan menu level atas di `app-navigation.tsx` alfabetis per section (tanpa memperhatikan huruf besar-kecil); satu-satunya pengecualian adalah Dashboard yang selalu pertama di Page. Menu baru disisipkan sesuai abjad. Di submenu Dashboard, Main selalu pertama dan sisanya alfabetis; submenu lain mempertahankan urutan yang ada.
- Satu URL hanya boleh dimiliki satu group.
- Jangan menambah `layout.tsx` di group ini hanya untuk pengelompokan; shell tetap di `(backoffice)/layout.tsx`.
- Hanya `src/app/` yang dikelompokkan per section; `src/features/` tidak.

### Hubungan route dan fitur

Satu route dipetakan ke satu fitur atau subfitur. Nama folder fitur mengikuti segmen route:

| Route                                  | Fitur                                                |
| -------------------------------------- | ---------------------------------------------------- |
| `/login-1` … `/login-5`                | `authentication/auth-1` … `auth-5`                   |
| `/dashboard/sales`                     | `dashboard/sales`                                    |
| `/ai-chat/float`                       | `ai-chat/float`                                      |
| `/leads`, `/workflow`, `/activity`     | `leads`, `workflow`, `activity` (fitur tingkat atas) |
| `/product`, `/product/[id]`            | `product`                                            |
| `/profile`, `/change-password`         | `profile`, `change-password`                         |

- Pengecualian `/dashboard/*`: dashboard analitik (`main`, `academy`, `crm`, `finance`, `healthcare`, `hospitality`, `human-resource`, `logistics`, `manufacture`, `productivity`, `sales`, `zoo`) berada di kelompok `features/dashboard/<nama>`, dengan mock `dashboard-<nama>.mock.ts` dan file halaman `<nama>-dashboard-page.tsx`. Halaman aplikasi lain (`calendar`, `project`, `task`, `receipt`, `workflow`, `activity`, `leads`, `ai-chat/*`, dan seterusnya) berada di `/<nama>`, memakai folder fitur tingkat atas tanpa awalan `dashboard/`.
- Nama fitur tidak diberi awalan kelompok visual; gunakan nama pendek yang sama dengan segmen route, dan pakai nama itu juga untuk file halaman, mock (`<fitur>.mock.ts`), dan CSS fitur.

### Subfitur dan kode bersama

- Setiap varian halaman memiliki lima folder standar sendiri (misalnya setiap varian login, dashboard, dan ai-chat).
- Kode yang dipakai beberapa varian dalam satu kelompok disalin ke folder standar masing-masing halaman anak dan diimpor secara relatif; induk kelompok tidak menampung kode bersama. Contoh: `ai-chat/{float,page,panel}/utils/stream-text.ts` dan helper `kpi-strip`/`format` di setiap `dashboard/<nama>`. Perubahan pada satu salinan perlu diterapkan ke salinan lain bila perilakunya harus sama.
- Kode yang dipakai lintas kelompok fitur dipindahkan ke `src/components/`, `src/hooks/`, `src/types/`, atau `src/utils/`; jangan mengimpor modul internal kelompok lain hanya untuk berbagi helper.
- Varian shell/layout baru dibuat di file baru di `src/components/layout/`, bukan dengan menambah percabangan pada komponen shell yang sudah ada.

## Penamaan file dan ekspor

| Jenis                  | Pola                                          | Contoh                                                |
| ---------------------- | --------------------------------------------- | ----------------------------------------------------- |
| File/folder            | `kebab-case` (kecuali `[id]`, `(group)`)      | `kanban-table.tsx`                                    |
| Komponen halaman fitur | `<nama>-page.tsx` → `export function XPage`   | `finance-dashboard-page.tsx` → `FinanceDashboardPage` |
| Komponen React         | PascalCase, named export                      | `export function KanbanTable`                         |
| Hook                   | `use-<nama>.ts` → `useNama`                   | `use-checkout.ts` → `useCheckout`                     |
| Schema Zod             | `<nama>.schema.ts`, konstanta suffix `Schema` | `checkout.schema.ts` → `customerSchema`               |
| Tipe                   | `types/<nama>.ts`, PascalCase                 | `types/task.ts` → `BoardState`                        |
| Utilitas               | `utils/<nama>.ts`                             | `utils/task-board.ts`                                 |
| CSS khusus fitur       | `components/<nama>.css` atau `*.module.css`   | `auth-2/components/login-page.module.css`             |
| Mock                   | `src/mocks/<fitur>[-<varian>].mock.ts`        | `dashboard-sales.mock.ts`                             |

- Gunakan `.ts`/`.tsx` untuk file baru, TypeScript strict, tanpa `any` dan non-null assertion tanpa alasan. Variabel yang sengaja tidak dipakai diberi prefix `_`.
- Hanya `page.tsx`, `layout.tsx`, `loading.tsx`, dan file khusus Next.js lain yang memakai `export default`.
- Komponen di `src/components/` menerima data aplikasi (misalnya user aktif) lewat props dari `src/app/**/layout.tsx` atau fitur, bukan mengimpor `@/mocks/*`. Contoh: `(backoffice)/layout.tsx` memasok `user` ke header.
- Props yang hanya dipakai satu komponen boleh tetap didefinisikan di file komponen tersebut.

## Impor dan batas dependensi

- Di dalam satu fitur/subfitur, gunakan impor relatif (`./kanban-table`, `../utils/task-board`, `../types/task`).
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

**Halaman yang membaca waktu saat ini** (Cache Components) — panggil `await io()` sebelum `new Date()`; boundary Suspense disediakan `(backoffice)/loading.tsx`:

```tsx
import { io } from "next/cache";
import { SalesDashboardPage } from "@/features/dashboard/sales/components/sales-dashboard-page";
import { workspaceHour, workspaceToday } from "@/features/dashboard/sales/utils/today";

export default async function Page() {
  await io(); // cacheComponents: tanggal dihitung per request
  const now = new Date();
  return (
    <SalesDashboardPage
      today={workspaceToday(now)}
      hour={workspaceHour(now)}
      now={now.getTime()}
    />
  );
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

- Setiap `page.tsx` yang dapat dikunjungi mengekspor `metadata: Metadata` (`import type { Metadata } from "next"`) dengan `title` berformat `<Nama> | <Bagian>` (`Dashboard` atau `Workspace`) serta satu kalimat `description`. Halaman yang hanya `redirect` atau re-export tidak memerlukannya.
- Tambahkan `"use client"` hanya pada komponen yang memerlukan state, efek, event handler, atau API browser; jaga komponen halaman tetap Server Component bila tidak perlu.
- Client Component yang memakai `usePathname()`/`useSearchParams()` atau membaca waktu saat render harus berada di dalam `<Suspense>`.
- Jangan meneruskan callback dari Server Component ke Client Component; kirim data serializable dan definisikan kolom/handler di komponen client fitur.
- Gunakan token tema dari `globals.css` (`bg-primary`, `text-primary-text`, `text-muted-foreground`, radius `rounded-*`) dan ukuran `rem`; jangan mengunci warna/font tersendiri. Gunakan Data Grid dan CRUD global sesuai [Panduan Data Grid](./data-grid.md).
- Halaman baru di shell dashboard didaftarkan di `src/components/layout/app-navigation.tsx`; pencarian menu (`menu-search-tree.ts`) mengikuti otomatis.

## Data: mock sekarang, API kelak

- Semua halaman saat ini memakai data dari `src/mocks/`. Jangan menulis array dummy di komponen atau `page.tsx`; buat/perluas `*.mock.ts` yang bertipe (`satisfies` atau tipe dari `features/*/types`).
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
| Preferences (`preferences.tsx`, `preferences-config.ts`, `preferences-provider.tsx`, varian layout multi/header) | Tidak ada; shell memakai gaya sidebar default, variabel `--app-*` di `globals.css` memakai nilai default | Fitur preferences akan dibuat khusus; jangan menyalin dari repo acuan  |
| Font lokal di `app/fonts/`                                                           | `next/font/google` (Inter, Geist, Geist Mono)                               | Ikuti project ini                                                      |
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
