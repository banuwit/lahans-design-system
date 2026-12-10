# Lahans Design System

Aplikasi backoffice dan kumpulan komponen UI untuk Lahans: layout aplikasi, CRUD, data grid, filter, form, chart, gantt, dan map. Dibangun dengan Next.js App Router.

## Stack

- [Next.js](https://nextjs.org) 16 (App Router, Cache Components, React Compiler)
- React 19, TypeScript
- Tailwind CSS v4 dan `tw-animate-css`
- [shadcn/ui](https://ui.shadcn.com) style `base-nova` di atas [Base UI](https://base-ui.com)
- Zod v4, TanStack Table, Recharts, Embla Carousel, MapLibre GL

## Memulai

Butuh Node.js dan [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000). Halaman `/` akan diarahkan ke `/login`.

## Skrip

| Perintah               | Fungsi                                  |
| ---------------------- | --------------------------------------- |
| `pnpm dev`             | Server pengembangan (Turbopack)         |
| `pnpm build`           | Build produksi                          |
| `pnpm start`           | Menjalankan hasil build                 |
| `pnpm lint`            | ESLint                                  |
| `npx tsc --noEmit -p .` | Pemeriksaan tipe                       |

Project ini belum punya test otomatis. Sebelum push, pastikan typecheck, lint, dan build lolos.

## Halaman

| Route                       | Keterangan                        |
| --------------------------- | --------------------------------- |
| `/login`                    | Login (data mock)                 |
| `/dashboard/main`           | Dashboard utama                   |
| `/employee`                 | Daftar karyawan, CRUD pola halaman |
| `/employee/new`, `/employee/[id]`, `/employee/[id]/edit` | Tambah, detail, ubah karyawan |
| `/change-password`          | Ganti password                    |

Belum ada backend. Semua data berasal dari `src/mocks`, dan perubahan disimpan di localStorage browser.

## Struktur folder

```
src/
├── app/            # Route: (auth) dan (backoffice) → (page), (account)
├── features/       # Kode per fitur: components, hooks, schemas, types, utils
├── components/     # Komponen bersama: ui (shadcn), layout, crud, data-grid, filter, ...
├── mocks/          # Data mock (*.mock.ts)
├── hooks/          # Hook bersama
├── lib/            # Utilitas inti (cn, highlighter, maplibre)
└── utils/          # Helper bersama
```

Arah impor: `app → features → components / lib / hooks / utils`. Komponen di `src/components` tidak boleh mengimpor dari `@/features` atau `@/mocks`.

## Panduan

Konvensi lengkap ada di `.agents/rules/`:

- `structure-folder.md`, `structure-frontend.md`: struktur folder, penamaan, pola halaman
- `crud-pattern.md`: membuat halaman CRUD
- `data-grid.md`: komponen Data Grid
- `filter.md`: komponen Filter

Untuk menambah komponen shadcn:

```bash
pnpm dlx shadcn@latest add <nama-komponen>
```
