# Design system: panduan tampilan UI/UX

Rules ini menjadi acuan agent setiap kali membuat atau mengubah tampilan: halaman, komponen, warna, tipografi, jarak, state, dan teks UI. Isinya menggambarkan keputusan desain yang benar-benar ada di kode project ini. Bila rules ini berbeda dengan kode, percayai kode, lalu perbarui rules ini.

Baca juga rules yang lebih spesifik, karena rules ini tidak mengulang isinya:

- [Struktur folder dan pola coding frontend](./structure-frontend.md): lokasi file, penamaan, batas impor.
- [Pola halaman CRUD](./crud-pattern.md): `CrudResource`, empat pola CRUD, kontrak fitur.
- [Panduan Data Grid](./data-grid.md): kolom, mode client/server, editing, pinning.
- [Panduan komponen Filter](./filter.md): pilihan komponen filter dan toolbar.

Sumber kebenaran desain:

| Hal | File |
| --- | --- |
| Token warna, radius, bayangan, override shell | [globals.css](../../src/app/globals.css) |
| Font | [app/layout.tsx](../../src/app/layout.tsx) |
| Warna per aplikasi | [app-switcher-config.ts](../../src/components/layout/app-switcher-config.ts) |
| Primitive UI (shadcn `base-nova`, Base UI) | [components/ui/](../../src/components/ui/) |
| Komponen bersama | [components/](../../src/components/) |
| Halaman acuan | [features/employee](../../src/features/employee/components/), [features/dashboard/main](../../src/features/dashboard/main/components/), [features/customer](../../src/features/customer/components/), [features/my-profile](../../src/features/my-profile/components/) |

## Prinsip

1. **Tenang dan padat.** Ini aplikasi backoffice: permukaan netral (zinc), teks 14px, jarak rapat tetapi konsisten. Warna dipakai untuk makna, bukan hiasan.
2. **Warna brand berasal dari aplikasi aktif.** Primary dan warna sidebar berganti mengikuti AppSwitcher (Lens, Impact, Builder, Connect, Gate). Tampilan harus benar di kelima aplikasi, di tema terang dan gelap.
3. **Pakai yang sudah ada.** Urutan pilihan: komponen bersama di `src/components/` → primitive `components/ui/` → komposisi baru di fitur. Jangan membuat varian visual baru untuk kebutuhan yang sudah punya pola.
4. **Token, bukan nilai mentah.** Warna, radius, dan bayangan diambil dari token. Hex, `oklch()`, dan ukuran `px` acak tidak ditulis di komponen.
5. **Setiap state dirancang.** Loading, kosong, hasil filter kosong, error, disabled, dan pending punya tampilan sendiri (lihat [State dan feedback](#state-dan-feedback)).
6. **Mobile ikut dirancang.** Shell, form, dan tabel berubah bentuk di bawah `md`; target sentuh dan safe area diperhitungkan.

## Warna

### Token semantik

Selalu pakai utility token (`bg-card`, `text-muted-foreground`, `border-border`, …). Nilai di bawah hanya untuk memahami hasilnya.

| Token | Terang | Gelap | Dipakai untuk |
| --- | --- | --- | --- |
| `background` / `foreground` | white / zinc-950 | zinc-950 / zinc-50 | Halaman tanpa shell, teks utama |
| body shell (`sidebar-inset`) | zinc-100 | `#0a0a0a` | Latar area konten di belakang card. Sudah dipasang shell, jangan diberi warna lagi |
| `card` / `card-foreground` | white / zinc-950 | zinc-900 / zinc-50 | Card, panel, header floating |
| `popover` / `popover-foreground` | white / zinc-950 | zinc-900 / zinc-50 | Dropdown, popover, dialog, sheet, toast |
| `primary` / `primary-foreground` | warna aplikasi / putih (Impact: zinc-900) | warna aplikasi dicerahkan | Aksi utama, fokus, penanda aktif, progress |
| `primary-text` | warna gelap aplikasi | warna aplikasi dicerahkan | Teks berwarna primary di atas permukaan netral |
| `secondary` / `secondary-foreground` | primary 5% / `primary-text` | primary 10% / `primary-text` | Tint lembut: filter aktif, tombol sekunder, badge |
| `muted` / `muted-foreground` | zinc-100 / zinc-600 | zinc-800 / zinc-400 | Permukaan redup (header tabel, track), teks sekunder |
| `accent` / `accent-foreground` | zinc-100 / zinc-900 | zinc-800 / zinc-50 | Hover/fokus item menu |
| `border`, `input` | zinc-200 | putih 10% / putih 15% | Garis, border kontrol |
| `ring` | = `primary` | = `primary` | Ring fokus |
| `destructive` | red-600 | red-400 | Hapus, error, penurunan yang buruk |
| `success` | emerald-700 | emerald-400 | Teks status baik |
| `warning` | amber-700 | amber-400 | Teks status perlu perhatian |
| `info` | blue-700 | blue-400 | Teks status informatif |

Aturan:

- Teks berwarna brand memakai `text-primary-text`, bukan `text-primary`. Primary Impact (kuning) tidak terbaca di atas putih. `text-primary` hanya untuk elemen besar atau dekoratif (mis. angka "404").
- Teks di atas `bg-primary` selalu `text-primary-foreground`, jangan `text-white`.
- Teks sekunder memakai `text-muted-foreground`. Jangan meredupkan dengan opacity (`text-foreground/50`) di permukaan netral.
- Perubahan token di `globals.css` memakai warna palet Tailwind yang ditulis `var(--color-<nama>-<step>)`, bukan hex atau `oklch()` buatan sendiri. Keluarga netral tetap **zinc**.
- Jangan mengubah warna aplikasi (`--app-primary-*`, `--app-sidebar-*`) dan daftar `APPS` tanpa permintaan pengguna.

### Warna aplikasi

Didefinisikan di `APPS` ([app-switcher-config.ts](../../src/components/layout/app-switcher-config.ts)). AppSwitcher memasang variabel `--app-primary-*` dan `--app-sidebar-*` di `<html>` (juga sebelum paint lewat `appThemeScript()`), lalu `globals.css` memetakannya ke `--primary`, `--primary-text`, dan `--sidebar`.

| Aplikasi | Primary / sidebar terang | Sidebar gelap |
| --- | --- | --- |
| Lahans Lens (default) | `#E92229` | `#8E222B` |
| Lahans Impact | `#F8C212` (teks di atasnya gelap) | `#A08005` |
| Lahans Builder | `#203468` | `#021335` |
| Lahans Connect | `#006A3B` | `#003C1C` |
| Lahans Gate | `#AD23C8` | `#541049` |

Komponen tidak pernah menulis hex di atas. Permukaan yang harus sewarna sidebar memakai utility `bg-sidebar-surface` (gradasi 160° terang → gelap di tema terang, solid di tema gelap) atau `bg-sidebar-surface-reverse` (arah terbalik, dipakai hero dashboard). Teks di atas permukaan itu memakai token `sidebar-foreground` (putih; di Impact tema terang yellow-950 karena putih tidak terbaca di atas kuning): `text-sidebar-foreground`, `text-sidebar-foreground/75` untuk teks sekunder, tile `border-sidebar-foreground/20 bg-sidebar-foreground/10`. Jangan menulis `text-white` di permukaan ini. Satu pengecualian atas permintaan pengguna: semua teks dan grafik Attendance di hero dashboard putih di Lahans Impact (`in-data-[app=impact]:text-white`).

### Warna status

Untuk label status pakai [`StatusBadge`](../../src/components/status-badge.tsx) dengan `tone` sesuai makna, bukan selera:

| Tone | Makna | Contoh |
| --- | --- | --- |
| `emerald` | Aktif, sehat, selesai, tetap | Active, Paid, Tetap |
| `rose` | Tidak aktif, ditolak, negatif | Inactive, Rejected |
| `amber` | Menunggu, peringatan | Pending, Draft yang perlu tindakan |
| `blue` | Informasi, sorotan, sedang berjalan | Kontrak, In progress |
| `violet`, `orange` | Kategori pembeda tanpa makna baik/buruk | Magang, tipe lain |
| `slate` (default) | Netral, mati, tidak diketahui | Default, Archived |

- Peta tone disimpan di `utils/<fitur>-options.ts` sebagai `Record<Status, BadgeTone>` (contoh `statusTones` di [employee-options.ts](../../src/features/employee/utils/employee-options.ts)), bukan ditulis di JSX.
- Status aktif/nonaktif memakai ikon `CircleCheckIcon` / `CircleMinusIcon` dengan `data-icon="inline-start"`, sehingga makna tidak hanya dari warna.
- Teks status di luar badge memakai token: `text-success`, `text-warning`, `text-info`, `text-destructive`.
- Bila harus memakai palet langsung (titik, bar, penanda kategori), ikuti pasangan ini: teks `text-<warna>-700 dark:text-<warna>-400`, isian solid `bg-<warna>-500`. Hanya warna yang sudah dipakai: emerald, amber, rose, blue, violet, orange, sky, slate.
- Warna perubahan angka mengikuti **makna**, bukan tanda: kenaikan retur itu buruk. Lihat `sentiment` di [`KpiStrip`](../../src/components/kpi-strip.tsx).

### Warna grafik

| Token | Warna | Pemakaian |
| --- | --- | --- |
| `chart-1` … `chart-5` | emerald 300, 500, 600, 700, 800 | Ramp satu keluarga: seri utama dan gradasi nilai |
| `chart-6` … `chart-9` | cyan, orange, fuchsia, lime (500; gelap: 600) | Kategori tambahan |
| `chart-10` | slate (500; gelap: 600) | Pembanding, periode lalu, "lainnya" |

Seri utama memakai `var(--chart-2)`, pembanding `var(--chart-10)`. Jangan mewarnai grafik dengan primary aplikasi, dan jangan memetakan ulang token `--chart-*` tanpa permintaan pengguna.

## Tipografi

| Peran | Font | Utility |
| --- | --- | --- |
| Heading dan angka besar | Plus Jakarta Sans | `font-heading` |
| Body, tabel, form | Geist | `font-sans` (default) |
| ID, kode, nomor dokumen | Geist Mono | `font-mono` |

Skala yang dipakai:

| Elemen | Kelas |
| --- | --- |
| Judul halaman (`<h1>`, dari `PageHeading`) | `font-heading text-2xl font-semibold tracking-tight` |
| Judul hero | `font-heading text-2xl sm:text-3xl font-semibold tracking-tight text-balance` |
| Judul card (`CardTitle`) | `font-heading text-base font-medium` |
| Judul bagian di dalam card/form | `font-heading text-sm font-semibold` |
| Judul dialog/sheet | `font-heading font-medium` (dari primitive) |
| Angka KPI | `font-heading text-xl sm:text-2xl font-semibold tracking-tight tabular-nums` |
| Angka ringkas di dalam card | `font-heading text-xl font-semibold tabular-nums` |
| Body, sel tabel, tombol, input | `text-sm` |
| Nama/nilai utama di sel atau card | `font-semibold` (atau `font-medium`) |
| Label detail (`<dt>`), baris kedua sel, helper, meta | `text-xs text-muted-foreground` |
| ID/kode | `font-mono text-xs text-muted-foreground` |
| Mikro (judul grup sidebar, meta tile hero) | `text-[0.6875rem]` (11px) |
| Bubble jumlah, `Kbd` | `text-[10px]` |

Aturan:

- Berat font hanya `font-normal`, `font-medium`, dan `font-semibold`. Hindari `font-bold`.
- `tracking-tight` hanya untuk `font-heading` berukuran `text-xl` ke atas.
- Semua angka yang dibandingkan atau berubah (KPI, kolom angka, nomor urut, persen, pagination) memakai `tabular-nums`.
- Jangan membuat ukuran font baru. Di bawah 12px hanya untuk dua kasus mikro di tabel atas.
- Teks panjang satu baris dipotong dengan `truncate` pada elemen ber-`min-w-0`; sel tabel menaruh nilai lengkap di `title`. Judul memakai `text-balance` (sudah otomatis untuk `h1`–`h3`).
- Hierarki halaman: satu `<h1>` (PageHeading), `<h2>` untuk judul panel/hero, `<h3>` untuk bagian di dalamnya. `CardTitle` adalah `div`, jadi tidak merusak urutan heading.

## Jarak dan layout

- **Satu ritme: 16px (`gap-4`).** Jarak antar-card, celah shell (tepi layar ke sidebar, sidebar ke header, header ke konten), padding card (`--card-spacing` = `--spacing(4)`), dan gap grid form semuanya 16px. Jangan memakai jarak lain di antara blok tingkat halaman.
- Skala di dalam komponen: `gap-0.5` (label ke nilai), `gap-1`/`gap-1.5` (ikon ke teks, kumpulan badge), `gap-2` (deretan tombol, kontrol toolbar), `gap-3` (avatar ke teks, isi card), `gap-4` (antar blok), `gap-5` (grid detail `dl`). `gap-6` ke atas hanya di dalam dialog/sheet.
- Padding sejajar isi card memakai `px-(--card-spacing)` / `p-(--card-spacing)`, bukan angka tetap, supaya ikut bila ukuran card berubah.
- Konten **fluid**: `AppBody` selebar area konten, tanpa `max-w` dan tanpa `container`. Batasi lebar hanya untuk form/detail satu kolom (`max-w-3xl` pada card).
- Card terakhir yang mengisi sisa tinggi memakai `flex-1` (daftar CRUD sudah begitu), sehingga tepi bawahnya sejajar dengan sidebar.
- Anak flex/grid yang berisi teks atau tabel diberi `min-w-0` agar bisa menyusut.

### Grid halaman

`AppBody` adalah container query bernama `main`. Grid konten memakai varian `@…/main:` supaya ikut lebar area konten, yang berubah saat sidebar diciutkan, panel samping dibuka, atau halaman tampil di floating window.

| Pola | Kelas |
| --- | --- |
| Galeri card (daftar CRUD) | `grid grid-cols-1 gap-4 @xl/main:grid-cols-2 @3xl/main:grid-cols-3 @6xl/main:grid-cols-4` |
| Baris dashboard 2:1 | `grid min-w-0 gap-4 xl:grid-cols-3` + anak utama `xl:col-span-2` |
| Baris dashboard 1:1 | `grid min-w-0 gap-4 lg:grid-cols-2` |
| Strip KPI | `grid grid-cols-2 gap-px xl:grid-cols-4` (di dalam `KpiStrip`) |
| Form dua kolom | `grid gap-4 sm:grid-cols-2` |
| Detail record (`dl`) | `grid gap-5 sm:grid-cols-2` |

### Breakpoint

- `md` (48rem) adalah batas **shell**: di bawahnya sidebar diganti bar navigasi bawah, header menempel ke tepi layar, `AppBody` memakai `px-2`.
- `sm` (40rem) untuk perubahan di dalam komponen: form dua kolom, toolbar sebaris, bilah aksi form.
- `lg`/`xl` untuk grid dashboard. Untuk grid konten baru, dahulukan `@…/main:`.
- Lebar di dalam card memakai container query card itu sendiri (`@container/card-header`, `@container/field-group`, atau nama baru seperti `@container/hero`).

## Bentuk: radius, garis, bayangan

Radius dasar `--radius: 0.875rem` (14px). Bentuk lembut ini tetap; jangan mengubah skala radius tanpa permintaan pengguna.

| Utility | Nilai | Dipakai untuk |
| --- | --- | --- |
| `rounded-sm` | 8.4px | Item menu dropdown, `Kbd` |
| `rounded-md` | 11.2px | Tombol, input, select, popover, dropdown, tooltip, skeleton, bingkai tabel |
| `rounded-lg` | 14px | Alert, kotak ikon (empty state), tile kecil, thumbnail |
| `rounded-xl` | 19.6px | Card, dialog, header floating, panel, hero, strip KPI |
| `rounded-2xl` | 25.2px | Toast, bar navigasi mobile |
| `rounded-4xl` | 36.4px | Badge (pil) |
| `rounded-full` | lingkaran | Avatar, titik status, track progress, toggle sidebar |

Garis dan bayangan:

| Lapisan | Perlakuan |
| --- | --- |
| Card terluar di area konten | Tanpa ring; bayangan `--surface-shadow` dipasang otomatis oleh `globals.css` untuk card di dalam `AppBody`. Jangan menambah `shadow-*` atau `border` sendiri |
| Card bersarang (card di dalam card) | `ring-1 ring-foreground/10` bawaan `Card` |
| Permukaan non-`Card` selevel card (hero, strip KPI, panel inline) | `rounded-xl shadow-surface` |
| Card yang bisa diklik | `transition-shadow hover:shadow-md` |
| Popover, dropdown | `shadow-md ring-1 ring-foreground/10` (bawaan) |
| Sheet, toast, bilah aksi melayang, bar navigasi mobile | `shadow-lg` |
| Dialog | `ring-1 ring-foreground/10`, overlay `bg-black/10` + blur tipis (bawaan) |
| Pemisah di dalam card | `border-t` / `border-b` (warna `border`), atau grid `gap-px bg-border` dengan sel `bg-card` untuk hairline |
| Garis bawah bar tab di tepi atas card | `shadow-[inset_0_-1px_0_var(--color-border)]`, bukan `border-b` (lihat [Tabs](#tabs)) |

## Ikon

- Sumber ikon hanya `lucide-react`, diimpor per nama dengan akhiran `Icon` (`PlusIcon`, `PencilIcon`).
- Ukuran default 16px (`size-4`), otomatis di dalam tombol, item menu, dan badge. Ikon penyerta teks kecil `size-3.5`; di dalam badge 12px. Jangan memperbesar ikon untuk penekanan.
- Ikon di dalam tombol/badge diberi `data-icon="inline-start"` atau `data-icon="inline-end"` agar padding menyesuaikan.
- Ikon dekoratif diberi `aria-hidden`. Tombol yang hanya berisi ikon wajib punya `aria-label` (dan `title` untuk hover).
- Warna ikon mengikuti teks (`currentColor`); ikon sekunder `text-muted-foreground`.
- Ikon tetap: tambah `PlusIcon`, lihat `EyeIcon`, edit `PencilIcon`, hapus `Trash2Icon`, kembali `ArrowLeftIcon`, tutup/bersihkan `XIcon`, tanggal `CalendarIcon`, lokasi `MapPinIcon`, kosong `InboxIcon`, naik/turun `ArrowUpRightIcon`/`ArrowDownRightIcon`.
- Emoji tidak dipakai sebagai ikon.

## Gerak

- Durasi: 100ms untuk overlay masuk/keluar (dropdown, dialog, tooltip), 150ms untuk warna hover, 200ms untuk sheet dan fade, 300ms untuk perubahan layout (lebar panel samping, sidebar).
- Animasi masuk memakai utility `tw-animate-css` (`animate-in fade-in-0 zoom-in-95`), sudah ada di primitive.
- Transisi menyebut propertinya (`transition-colors`, `transition-shadow`, `transition-[width]`), bukan `transition-all` untuk kode baru.
- Layout yang bergerak diberi `motion-reduce:transition-none`. Logika yang menunggu animasi memakai timer, bukan `transitionend`, agar tetap jalan saat reduced motion (lihat [crud-page.tsx](../../src/components/crud/crud-page.tsx)).
- Tombol sudah punya umpan balik tekan (`active:translate-y-px`). Jangan menambah animasi dekoratif, bounce, atau efek yang berulang.

## Lapisan (z-index)

| Nilai | Dipakai untuk |
| --- | --- |
| `z-10` | Elemen sticky/menumpuk di dalam komponen (kolom pinned, aksi di atas link card, bilah aksi form di ponsel) |
| `z-20` | Header shell sticky, header tabel sticky |
| `z-30` | Bar navigasi bawah (mobile), elemen sticky di gantt/kalender |
| `z-40` | Layer floating window |
| `z-50` | Semua overlay: dialog, sheet, popover, dropdown, tooltip, toast |

Jangan membuat nilai baru. `z-100` hanya dipakai overlay drag di gantt/kalender.

## Tema gelap

- Tema ditentukan kelas `.dark` di `<html>`, disimpan di localStorage `lahans-theme`, dipasang sebelum paint oleh skrip di root layout.
- Token sudah berganti sendiri. `dark:` hanya ditulis saat memakai palet langsung (`dark:text-amber-400`) atau `bg-muted/50` untuk hover.
- Di tema gelap border berupa putih transparan, sehingga permukaan dibedakan lewat tingkat terang (`#0a0a0a` → zinc-900 → zinc-800), bukan garis tebal.
- Gambar/ilustrasi yang punya latar sendiri harus tetap terbaca di kedua tema. Sebelum selesai, cek tampilan di tema terang dan gelap, minimal di Lens dan Impact.

## Shell aplikasi

Shell dirender `(backoffice)/layout.tsx`. Halaman tidak pernah membuat sidebar, header, atau latar sendiri.

| Mode | Isi | Catatan |
| --- | --- | --- |
| Sidebar (default) | Sidebar floating 17rem (ciut 3rem) + toggle bulat + header floating 48px | Semua celah 16px. Header menjadi semi-transparan dengan blur saat halaman di-scroll |
| Header (`<html data-layout="header">`) | Bar atas 48px sewarna sidebar + menubar 40px | Dipilih di menu akun. Style khusus mode ini: `in-data-[layout=header]:` |
| Mobile (`< md`) | Header menempel ke tepi layar + bar navigasi bawah melayang | Bar bawah: Dashboard, Search, Account, More |
| Floating window (`<html data-embed="window">`) | Tanpa shell | Halaman dimuat di iframe; lihat `components/window/` |

Variabel layout yang wajib dipakai, jangan di-hardcode:

| Variabel | Arti |
| --- | --- |
| `--app-shell-height` | Tinggi shell sticky (4rem mode sidebar, 5.5rem + 1px mode header, 0 di window). Offset `sticky top-(--app-shell-height)` dan tinggi panel penuh |
| `--mobile-nav-height` | Tinggi bar navigasi bawah, termasuk safe area. Bilah aksi melayang di ponsel berada di atasnya |
| `--window-taskbar-height` | Tinggi taskbar floating window; dikurangkan dari elemen setinggi layar |
| `--sidebar-width` | Lebar sidebar |
| `--card-spacing` | Padding card |

Sidebar (diatur `globals.css`, jangan di-override per halaman): teks menu `sidebar-foreground` 75% (tidak aktif, sama dengan label KPI hero) dan `font-medium`, penuh saat hover/aktif; menu aktif berlatar `sidebar-foreground` 20% dengan bar 3px di kiri; judul grup 11px semibold kapital 75%; hover tanpa latar. Logo memakai `AppLogo tone="white"` di permukaan berwarna dan `tone="color"` di permukaan netral.

Elemen setinggi layar memakai `100dvh` dan `env(safe-area-inset-*)`, bukan `100vh`.

## Anatomi halaman

Setiap halaman backoffice:

```tsx
<AppBody>
  <PageHeading title="Customer" currentPage="Customer">
    {/* aksi halaman: tombol utama paling kanan */}
  </PageHeading>
  {/* blok konten, masing-masing berjarak 16px */}
</AppBody>
```

- [`AppBody`](../../src/components/app-body.tsx): kolom `gap-4`, lebar penuh. Jangan menambah padding halaman sendiri.
- [`PageHeading`](../../src/components/page-heading.tsx): breadcrumb (di header pada desktop, di atas judul pada mobile dan mode header), tombol Back opsional (`backHref`), `<h1>`, dan slot aksi di kanan. Baris judul selalu setinggi tombol (`min-h-9`).
- Judul halaman = nama menu (`Employee`, `Customer`, `Overview`). Halaman record: `Add employee`, `Edit employee`, atau nama record-nya.

Pola halaman yang sudah ada:

| Pola | Susunan | Acuan |
| --- | --- | --- |
| Daftar | `PageHeading` + aksi → `KpiStrip` ringkasan → satu card `flex-1` berisi toolbar, tabel/galeri, pagination | [employee-page.tsx](../../src/features/employee/components/employee-page.tsx) |
| Daftar bertab | `PageHeading` → `Tabs variant="line"` → tiap tab berisi daftar sendiri (`CrudResource embedded`) | [customer-page.tsx](../../src/features/customer/components/customer-page.tsx) |
| Record (buat/lihat/edit) | `CrudPage` dengan `backHref` → satu card `max-w-3xl` berisi form atau `dl` detail | [employee-record-page.tsx](../../src/features/employee/components/employee-record-page.tsx) |
| Profil/detail kaya | Card identitas (avatar, nama, badge, strip fakta `gap-px`) → grid `lg:grid-cols-3` dengan card bertab `lg:col-span-2` | [my-profile-page.tsx](../../src/features/my-profile/components/my-profile-page.tsx) |
| Dashboard | Hero `bg-sidebar-surface-reverse` → baris grid 2:1 → baris grid 1:1, semua card `h-full min-w-0` | [main-dashboard-page.tsx](../../src/features/dashboard/main/components/main-dashboard-page.tsx) |
| Cetak | Route `(print)` tanpa shell, kertas `data-invoice-paper` / `data-receipt-paper` | `features/sales/**/…-print-page.tsx` |

## Komponen

Primitive ditambah lewat shadcn CLI dan tidak diubah gayanya per halaman. Komposisi memakai prop `render` (Base UI), bukan `asChild`. Kelas digabung dengan `cn` dari `@/lib/utils`.

### Button

| Varian | Dipakai untuk |
| --- | --- |
| `default` | Aksi utama. Satu per kelompok aksi (Add, Save) |
| `outline` | Aksi sekunder dan pembatalan (Cancel, Back, Reload, lihat/edit baris) |
| `secondary` | Aksi sekunder bertint primary |
| `ghost` | Kontrol chrome dan toolbar (toggle tema, tutup, trigger menu) |
| `destructive` | Hapus dan buang perubahan. Tampil merah lembut (`bg-destructive/10 text-destructive`), bukan merah pekat |
| `link` | Tautan sebaris |

- Ukuran: `default` 36px untuk aksi halaman, form, dan toolbar; `sm` 32px di tempat rapat (pagination, alert, header panel); `xs` 24px untuk kontrol mikro; `lg` 40px jarang. Tombol ikon: `icon`, `icon-sm`, `icon-xs`.
- Urutan: aksi utama paling kanan, Cancel di kirinya, kelompok rata kanan (`justify-end gap-2`).
- Label spesifik, kata kerja + objek, sentence case: `Add employee`, `Save employee`, `Edit employee`, `Discard changes`. Hindari `Submit`, `OK`, `Yes`.
- Tombol tambah: `PlusIcon` + `Add <nama>`. Di ponsel labelnya `max-sm:sr-only` sehingga tinggal ikon.
- Sedang memproses: `disabled` + `<Spinner data-icon="inline-start" />`, label tetap.
- Tombol yang menavigasi adalah link: `<Button nativeButton={false} render={<Link href="…" />}>`.
- Aksi baris tabel: menu ikon ellipsis (`View`, `Edit`, lalu `Delete` destructive di bawah pemisah) untuk daftar pola `page`/`dialog`; deretan tombol ikon `outline` (View, Edit) dan `destructive` (Delete) untuk pola `sheet`/`inline`. Trigger dan tombol punya `aria-label` yang menyebut record (`Actions for Andi Pratama`, `Edit Andi Pratama`).

### Card

- Struktur: `Card` → `CardHeader` (`CardTitle`, `CardDescription`, `CardAction`) → `CardContent` → `CardFooter`.
- Judul card sentence case (`Employee information`, `Monthly sales trend`). `CardDescription` satu kalimat, opsional.
- Kontrol milik card (tab periode, tombol kecil) masuk `CardAction` di kanan atas.
- Daftar baris di dalam card yang menempel ke tepi: `CardContent className="px-0"`, baris `px-(--card-spacing) py-3`, pemisah `border-b last:border-b-0`, hover `hover:bg-muted/50`.
- Card yang seluruhnya bisa diklik memakai satu `<Link>` dengan `after:absolute after:inset-0`, dan kontrol lain di dalamnya `relative z-10`. Fokus ditampilkan di card (`has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring`). Lihat [employee-card.tsx](../../src/features/employee/components/employee-card.tsx).
- Card berjajar dalam grid diberi `h-full` agar sama tinggi.

### KPI dan ringkasan

- Angka ringkas di atas daftar memakai [`KpiStrip`](../../src/components/kpi-strip.tsx): satu permukaan dengan sel dipisah hairline, 2 kolom lalu 4 kolom di `xl`. Jangan membuat empat card terpisah.
- Tiap sel: label (`text-sm text-muted-foreground`), nilai, lalu opsional `delta` (ikon panah + warna `sentiment`) dan `context` (`vs November`).
- Ringkasan master data memakai [`MasterSummary`](../../src/components/master-summary.tsx).
- Selama data belum siap, nilai ditampilkan `–`, bukan `0`.

### Badge dan avatar

- Status dan kategori: `StatusBadge` (lihat [Warna status](#warna-status)). `Badge` polos untuk jumlah atau label netral. Badge tidak dipakai sebagai tombol.
- Orang: [`PersonAvatar`](../../src/components/person-avatar.tsx) (`sm` 24px, default 32px, `lg` 36px), atau lingkaran inisial `font-semibold`: netral `bg-muted text-foreground` di daftar (40px di tabel, 48px di card) supaya tidak bersaing dengan tombol utama, dan `bg-primary text-primary-foreground` di kepala profil (64px).
- Sel "orang" di tabel: avatar + nama `font-semibold` + baris kedua `font-mono text-xs text-muted-foreground` berisi ID.

### Form

- Field memakai `Field` → `FieldLabel` → kontrol → `FieldDescription` → `FieldError` dari [field.tsx](../../src/components/ui/field.tsx). Label selalu terlihat di atas kontrol; placeholder bukan pengganti label.
- Field wajib ditandai `<RequiredMark />` setelah teks label; keterangannya `<RequiredHint />` atau kalimat di `CardDescription`.
- Kontrol: `Input`, `Textarea` (`rows={4}`), [`FormSelect`](../../src/components/form/form-select.tsx) untuk daftar pendek, [`FormCombobox`](../../src/components/form/form-combobox.tsx) untuk daftar panjang yang perlu dicari, [`FormDatePicker`](../../src/components/form/form-date-picker.tsx) untuk tanggal (tampil `dd MMM yyyy`), `Switch` untuk boolean. Semua setinggi 36px dan selebar kolomnya (`w-full`).
- Layout: `grid gap-4 sm:grid-cols-2`; field lebar (`wide`) `sm:col-span-full`. Kelompok field diberi judul bagian (`section`), dipisah `border-t` + `pt-6` dari kelompok sebelumnya.
- Placeholder berupa contoh nilai (`LMN-0001`, `081234567890`), select kosong `Select…`. Bantuan singkat di `FieldDescription` (`Optional.`).
- Field hanya-baca: `readOnly` + `bg-muted`.
- Validasi dengan schema Zod saat submit: pesan di bawah field (`FieldError`, `text-sm text-destructive`), kontrol `aria-invalid`, fokus pindah ke field salah pertama. Error dari server tampil di atas tombol aksi dengan `role="alert"`.
- Aksi: `Cancel` (`outline`) lalu `Save <nama>` (`default`), rata kanan. Di ponsel bilah aksi menempel di bawah layar, di atas `--mobile-nav-height`, dengan tombol sama lebar. Di dialog/sheet, footer `border-t bg-muted/30 p-4` tetap terlihat dan isi yang bergulir.
- Perubahan yang belum disimpan dijaga: konfirmasi `Discard changes?` saat Cancel/Back, dan `beforeunload` saat tab ditutup.
- Input memakai `text-base` di ponsel dan `md:text-sm` di desktop agar iOS tidak zoom. Jangan mengecilkannya.
- Form CRUD memakai [`CrudForm`](../../src/components/crud/crud-form.tsx) dengan daftar `fields`; jangan menulis ulang perilaku di atas.

### Tabel dan daftar

Tabel memakai Data Grid ([panduan](./data-grid.md)); daftar resource memakai `CrudList`/`CrudResource` ([pola CRUD](./crud-pattern.md)). Keputusan visualnya:

- Header berlatar `bg-muted`, teks `muted-foreground`; kolom yang sedang diurutkan berwarna `foreground`.
- Baris: hover `bg-muted/50`, terpilih `bg-muted`, padding sel `p-2` (rapat, bawaan); `compact={false}` menambah `py-3.5`.
- Kolom pertama `No` (`tabular-nums`), lalu kolom identitas, lalu kolom lain, dan `Actions` paling kanan selebar isinya.
- Isi sel maksimal dua baris: baris utama + baris kedua `text-xs text-muted-foreground`. Sel dipotong `max-w-72 truncate`.
- Angka rata kanan dan `tabular-nums`; tanggal format pendek; status `StatusBadge`; nilai kosong `—`.
- Toolbar: kiri pencarian (lebar `w-56`, placeholder `Search <hal>…`, debounce 300ms) dan filter; kanan pengalih tampilan dan aksi. Filter tambahan di baris kedua yang dibuka tombol ikon filter.
- Pagination di dasar card: `Showing 1 to 10 of 42 results`, pilihan jumlah baris, tombol halaman 32px. Daftar CRUD memakai 10 baris dengan pilihan 10/25/50/100.
- Tampilan galeri (tab `Card` / `Table`) memakai grid galeri di [Grid halaman](#grid-halaman), dengan toolbar dan pagination yang sama.

### Filter

- Trigger filter kosong berteks `text-muted-foreground`; begitu terisi memakai `border-primary/50 bg-secondary text-secondary-foreground`, dengan `×` untuk mengosongkan dan bubble jumlah untuk multi-pilih. Pakai konstanta di [trigger-styles.ts](../../src/components/filter/trigger-styles.ts).
- Filter status di toolbar memakai [`MasterStatusToggle`](../../src/components/master-status-toggle.tsx): `All Status` / `Active` / `Inactive`.
- Pilihan komponen filter: lihat [Panduan Filter](./filter.md).

### Tabs

| Varian | Tampilan | Dipakai untuk |
| --- | --- | --- |
| `default` | Segmen berlatar `bg-muted`, tab aktif putih | Pengalih tampilan atau mode dalam satu konteks: Grid/Table, periode grafik, Sidebar/Header |
| `line` | Teks dengan garis bawah primary pada tab aktif | Bagian halaman atau bagian isi card: Customer/Type/Category, Personal/Employment |

- Tab `line` tingkat halaman berada langsung di bawah `PageHeading`, trigger `flex-none px-3`.
- Tab `line` di tepi atas card: `Card className="gap-0 py-0"`, bar `px-4 pt-2 pb-px shadow-[inset_0_-1px_0_var(--color-border)]`, `TabsList className="h-11"`, isi `CardContent className="py-(--card-spacing)"`.
- Label tab satu atau dua kata. `TabsList` selalu punya `aria-label`.

### Overlay

| Kebutuhan | Komponen | Ukuran |
| --- | --- | --- |
| Konfirmasi tindakan merusak | `AlertDialog` | `sm:max-w-lg` |
| Form pendek atau detail ringkas | `Dialog` / `CrudDialog` | `sm:max-w-lg`; `wide` `sm:max-w-2xl`; `wide="xl"` `sm:max-w-4xl`; tinggi maks `90dvh` |
| Form panjang tanpa meninggalkan daftar | `Sheet` / `CrudSheet` | Kanan, `sm:max-w-xl` |
| Buat/edit sambil melihat daftar | Panel inline (`CrudInlinePanel`) | `min(28rem, 45cqw)`, sticky di bawah shell |
| Pilihan/aksi kontekstual | `DropdownMenu`, `Popover` | Selebar isi, `min-w-56` untuk menu akun/app |
| Keterangan singkat kontrol ikon | `Tooltip` (bisa memuat `Kbd`) | — |

- Dialog konfirmasi: judul berupa pertanyaan (`Delete employee?`, `Discard changes?`), deskripsi menyebut objek dan akibatnya, tombol `Cancel`/`Keep editing` lalu tombol `destructive` berlabel tindakannya (`Delete`, `Discard changes`).
- Setiap dialog/sheet punya judul dan deskripsi. Header tetap terlihat; hanya isi yang bergulir.
- Fokus kembali ke pemicu saat overlay ditutup (`finalFocus`).
- Aksi merusak di dalam menu memakai `variant="destructive"` dan diletakkan terakhir, setelah `DropdownMenuSeparator`.

### State dan feedback

| State | Tampilan |
| --- | --- |
| Memuat halaman/blok | `Skeleton` berbentuk konten yang akan muncul (mis. `h-72 max-w-3xl`); tabel memakai `DataGridLoading`. Bukan spinner satu layar |
| Memproses aksi | `Spinner` di dalam tombol + tombol `disabled` |
| Belum ada data | `Empty` dengan ikon (`EmptyMedia variant="icon"`), judul `No employee yet`, deskripsi `Add your first record.`, dan aksi bila ada |
| Hasil filter/pencarian kosong | Judul `No employee found`, deskripsi `Try another keyword or change the filters.` |
| Record tidak ditemukan | `Empty` + tombol `Back to list` |
| Error memuat data | `Alert variant="destructive"` di atas konten + tombol `Reload` (`outline`) |
| Error validasi | `FieldError` di bawah field |
| Berhasil | Pesan singkat `role="status"` berwarna `text-primary-text` (`Employee deleted.`), atau langsung berpindah ke halaman hasil |
| 404 | [`NotFoundView`](../../src/components/not-found-view.tsx) |

Setiap daftar membedakan "belum ada data" dan "tidak ada hasil". Pesan error menyebut apa yang terjadi dan apa yang bisa dilakukan, tanpa menyalahkan pengguna.

### Grafik

- Bungkus dengan [`ChartCard`](../../src/components/chart/chart-card.tsx) (judul, nilai utama + `TrendBadge`, aksi, footer) atau `Card` biasa dengan struktur yang sama. Pengalih periode memakai `ChartPeriodTabs`.
- Render dengan `ChartContainer` + `ChartConfig` ([chart.tsx](../../src/components/ui/chart.tsx)); warna seri dari `var(--chart-N)` lewat `var(--color-<key>)`.
- Gaya sumbu: `CartesianGrid vertical={false} strokeDasharray="3 3"`, sumbu tanpa `tickLine` dan `axisLine`, `tickMargin={8}`. Batang `radius={[4, 4, 0, 0]}` dan `maxBarSize={36}`; garis `strokeWidth={2}`.
- Tooltip `ChartTooltipContent` dengan nilai terformat dan `tabular-nums`. Legenda `ChartLegendContent`, atau [`ChartLegendToggle`](../../src/components/chart/chart-legend-toggle.tsx) bila seri bisa disembunyikan.
- Angka penting juga tampil sebagai teks (ringkasan `dl` di atas grafik); grafik diberi `role="img"` dan `aria-label` yang menjelaskan isinya.
- Nilai proyeksi/belum final digambar pudar dan bergaris putus, bukan sebagai penurunan.
- Peringkat sederhana memakai bar proporsional (`h-1.5 rounded-full bg-muted`, isi `bg-primary`, sisanya `bg-primary/45`), bukan grafik penuh.

## Teks UI dan format data

- **Bahasa UI: Inggris.** Komentar kode boleh Indonesia.
- **Kapitalisasi:** nama menu, judul halaman, dan label tab memakai Title Case (`My Profile`, `Change Password`, `Organizational Structure`). Judul card, tombol, label field, placeholder, dan pesan memakai sentence case (`Employee information`, `Add employee`, `Full name`).
- Singkat dan spesifik. Tombol menyebut tindakannya; pesan kosong dan error satu atau dua kalimat. Tanpa tanda seru.
- Format (formatter disimpan di `utils/` fitur, dibuat sekali di tingkat modul):

| Data | Format | Contoh |
| --- | --- | --- |
| Rupiah penuh | `Rp ` + `Intl.NumberFormat("id-ID")` | `Rp 296.800` |
| Rupiah ringkas (KPI, sumbu) | notasi `compact` `id-ID`, 1 desimal | `Rp 908,8 jt`, `Rp 2,8 M` |
| Persen | `Intl.NumberFormat("en-US", { style: "percent" })`, bertanda untuk selisih | `+12%` |
| Tanggal panjang | `Intl.DateTimeFormat("en-GB")` | `11 March 2019` |
| Tanggal pendek (tabel, picker) | date-fns `dd MMM yyyy` | `11 Mar 2019` |
| Durasi | singkatan Inggris | `5 mo`, `8 yrs` |
| Nilai kosong | em dash | `—` |
| Nilai belum dimuat | en dash | `–` |

- Tanggal ISO tanpa jam diperlakukan sebagai tanggal kalender (UTC), supaya tidak bergeser sehari.
- Server Component yang membaca waktu saat ini wajib `await io()` di dalam `<Suspense>` (aturan Cache Components).

## Aksesibilitas

- Kontras teks minimal AA (4.5:1). Token `muted-foreground` dan token status sudah dipilih untuk itu; jangan memakai step palet yang lebih terang untuk teks.
- Fokus selalu terlihat: `focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50` pada kontrol (bawaan), `focus-visible:ring-2 focus-visible:ring-ring` pada link/baris buatan sendiri. Jangan menghapus outline tanpa pengganti.
- Semua bisa dipakai dengan keyboard. Elemen yang diklik adalah `<button>` atau `<a>`, bukan `<div onClick>`. Shortcut yang ada: `⌘/Ctrl+B` sidebar, `⌘/Ctrl+K` pencarian menu.
- Makna tidak hanya lewat warna: status punya label teks (dan ikon), delta punya panah dan teks `sr-only`.
- Kontrol ikon punya `aria-label`; wilayah punya nama (`<section aria-label="Employee list">`, `aria-labelledby` untuk hero); pesan dinamis memakai `role="status"` atau `role="alert"`.
- Field terhubung ke label (`htmlFor`), bantuan, dan error (`aria-describedby`, `aria-invalid`).
- Target sentuh: tombol sudah memperluas area tekan pada pointer kasar; kontrol di panel mobile minimal 44px (`min-h-11`).
- Gambar bermakna punya `alt`; dekoratif `alt=""` atau `aria-hidden`.
- Hormati `prefers-reduced-motion` (lihat [Gerak](#gerak)).

## Cetak

- Halaman cetak berada di route group `(print)`, tanpa shell.
- Bungkus kertas dengan `data-invoice-paper` (lebar A4) atau `data-receipt-paper` (struk). `globals.css` menyembunyikan semua elemen lain saat dicetak dan memaksa warna terang.
- Kontrol layar di halaman itu diberi `print:hidden`.

## Yang tidak boleh dilakukan

- Menulis hex, `oklch()`, atau warna aplikasi langsung di komponen; memakai `text-white` di atas `bg-primary`; memakai `text-primary` untuk teks biasa.
- Menambah `shadow-*`, `border`, atau latar pada card terluar di `AppBody`; memberi latar pada halaman.
- Membuat tombol, input, badge, tabel, atau dialog sendiri padahal primitive/komponen bersamanya ada.
- Menambah jarak tingkat halaman selain 16px, `max-w` pada `AppBody`, atau padding halaman sendiri.
- Membuat ukuran font, radius, z-index, atau breakpoint baru.
- Meng-hardcode tinggi header (`top-16`, `calc(100vh - 64px)`); pakai variabel shell.
- Mengganti token `--chart-*`, keluarga netral zinc, skala radius, atau menghapus ilustrasi/visual brand yang sudah ada (mis. seni latar hero dashboard) tanpa permintaan pengguna.
- Menampilkan `0` atau layar kosong saat data belum dimuat; menyamakan state kosong dengan hasil filter kosong.
- Memakai emoji sebagai ikon, gradien dekoratif di luar `bg-sidebar-surface*`, atau animasi berulang.
- Menulis teks UI dalam bahasa Indonesia atau label generik (`Submit`, `OK`).

## Checklist sebelum selesai

1. Halaman memakai `AppBody` + `PageHeading`, dan terdaftar di navigasi bila tampil di menu.
2. Semua warna dari token; tampilan benar di tema terang dan gelap, serta di aplikasi berwarna terang (Impact) dan gelap (Builder).
3. Jarak antar-blok 16px; grid konten memakai `@…/main:`; tidak ada scroll horizontal di 375px.
4. Layout benar di mode sidebar, mode header, sidebar diciutkan, dan mobile (bar bawah tidak menutupi aksi).
5. State memuat, kosong, hasil kosong, error, dan pending ada.
6. Bisa dipakai dengan keyboard; fokus terlihat; kontrol ikon punya label.
7. Angka memakai `tabular-nums`; tanggal dan Rupiah memakai format di atas; teks UI berbahasa Inggris.
8. `npx tsc --noEmit -p .`, `pnpm lint`, dan `pnpm build` lolos; perubahan visual dicek di dev server.
