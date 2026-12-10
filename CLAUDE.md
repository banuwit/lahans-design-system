# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

Package manager is **pnpm**.

```bash
pnpm dev                  # dev server (Turbopack) at http://localhost:3000
pnpm build                # production build — also catches Cache Components prerender errors
pnpm lint                 # eslint (flat config, eslint.config.mjs)
npx tsc --noEmit -p .     # typecheck
```

There is no test runner. Verify changes with typecheck + lint + build. If `tsc` complains about routes that no longer exist, delete the stale `.next/` and rebuild.

## Project rules

Detailed conventions live in `.agents/rules/` (written in Indonesian). Read the relevant file before working in that area:

- `structure-folder.md` / `structure-frontend.md` — folder layout, feature structure, naming, import boundaries, page patterns
- `crud-pattern.md` — building CRUD pages with `components/crud`
- `data-grid.md` — `components/data-grid` (client/server modes, editing, DnD, virtualization)
- `filter.md` — `components/filter` and data-grid toolbar filters

Some examples in these files reference features that were removed. Trust the actual code where they disagree.

## Stack specifics

- **Next.js 16.5.1** with `cacheComponents`, `partialPrefetching`, and `reactCompiler` enabled (`next.config.ts`). Under Cache Components:
  - Server Components that read the current time or other request-time values must `await io()` (from `next/cache`) and render inside a `<Suspense>` boundary.
  - Client components using `usePathname`/`useSearchParams` also need a Suspense boundary. The backoffice layout already wraps the sidebar and header, and `(backoffice)/loading.tsx` covers pages.
- **Tailwind v4** via `@tailwindcss/turbopack`, with `tw-animate-css` for animations. Theme tokens and global overrides are in `src/app/globals.css`, which has no Tailwind config file.
- **shadcn, style `base-nova`**: components are built on **Base UI** (`@base-ui/react`), not Radix, so composition uses the `render` prop rather than `asChild`. Add components with the shadcn CLI. `components.json` also registers the `@reui` registry.
- **Zod v4** (`z.email()`, `z.iso.date()`, `z.iso.datetime()`).
- ESLint ignores unused vars prefixed with `_`.

## Architecture

- **Routes (`src/app`)** use route groups:
  - `(auth)` — login, standalone layout.
  - `(backoffice)` — app shell layout: sidebar, header, team switcher. It contains one route group per sidebar section (`(dashboard)`, `(human-resource)`, `(operational)`, …), `(account)` for user-menu pages (change-password), and a `[...slug]` catch-all that renders the 404 inside the shell for any URL without a page — so a menu can be registered before its page exists.
  - `/` redirects to `/login`.
- **Route files stay thin.** A `page.tsx` only reads params and renders a page component from `src/features/<feature>/components`.
- **Features (`src/features/<feature>`)** each have `components/`, `hooks/`, `schemas/`, `types/`, `utils/`. Sub-features nest the same way, e.g. `authentication/login`, `dashboard/main`.
- **Dependency direction:** `app → features → components/lib/hooks/utils`. Shared code in `src/components` must not import from `@/features` or `@/mocks`.
- **Data is mocked for now.**
  - Seed data lives in `src/mocks/<name>.mock.ts`, typed with `satisfies`.
  - Feature hooks persist it in localStorage via `useSyncExternalStore`. For example, `features/employee/hooks/use-employees.ts` uses the key `lahans-employees-v1`.
  - These hooks are the seam where a real API will replace the mocks.
- **CRUD:** `components/crud` (`CrudResource`, `CrudPage`, `CrudForm`, and others) provides the list/create/view/edit shell, with pattern variants: page, dialog, sheet, inline. A feature supplies its schema, columns, form, and change validation. `features/employee` is the reference implementation of the `page` pattern.
- **Navigation:**
  - Sidebar items are defined in `components/layout/app-navigation.tsx`.
  - Active-state and breadcrumb aliases (e.g. `/dashboard` → `/dashboard/main`) are in `navigation-active.ts` and `navigation-breadcrumb.tsx`.
  - When you add a backoffice page, register it there.
- **Branding:** `components/app-logo.tsx` renders `public/assets/logo-lahans-color.png`.
