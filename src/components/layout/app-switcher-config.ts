// Daftar aplikasi yang memakai design system ini. Setiap aplikasi punya preferensi
// warna sendiri (primary + sidebar), diterapkan lewat variabel --app-primary-* dan
// --app-sidebar-* (lihat globals.css). Default: aplikasi pertama (Lahans Lens);
// fallback di globals.css memakai warna yang sama.

export type AppTheme = {
  id: string;
  name: string;
  /** Primary color (tombol, fokus, aksen): warna terang aplikasi (hex). */
  primary: string;
  /** Warna teks di atas primary; default putih. */
  primaryForeground?: string;
  /** Persentase campuran putih untuk tema gelap agar tetap kontras di latar gelap. */
  darkLift: number;
  /**
   * Dua warna sidebar aplikasi.
   * Tema terang: gradasi dari `light` ke `dark`. Tema gelap: `dark` saja (solid).
   */
  sidebar: {
    light: string;
    dark: string;
  };
  /**
   * Warna teks di atas permukaan sidebar pada tema terang; default putih.
   * Tema gelap selalu putih. Nilainya token palet Tailwind, bukan hex.
   */
  sidebarForeground?: string;
};

export const APPS: AppTheme[] = [
  {
    id: "lens",
    name: "Lahans Lens",
    primary: "#E92229",
    darkLift: 10,
    sidebar: { light: "#E92229", dark: "#8E222B" },
  },
  {
    id: "impact",
    name: "Lahans Impact",
    primary: "#F8C212",
    // Putih di atas kuning hanya ~1,6:1; teks gelap ~11:1.
    primaryForeground: "#18181b",
    darkLift: 0,
    sidebar: { light: "#F8C212", dark: "#A08005" },
    sidebarForeground: "var(--color-yellow-950)",
  },
  {
    id: "builder",
    name: "Lahans Builder",
    primary: "#203468",
    darkLift: 40,
    sidebar: { light: "#203468", dark: "#021335" },
  },
  {
    id: "connect",
    name: "Lahans Connect",
    primary: "#006A3B",
    darkLift: 25,
    sidebar: { light: "#006A3B", dark: "#003C1C" },
  },
  {
    id: "gate",
    name: "Lahans Gate",
    primary: "#AD23C8",
    darkLift: 20,
    sidebar: { light: "#AD23C8", dark: "#541049" },
  },
];

export const DEFAULT_APP_ID = APPS[0].id;
export const APP_STORAGE_KEY = "lahans-active-app";

export function findApp(id: string | null | undefined) {
  return APPS.find((app) => app.id === id) ?? APPS[0];
}

/** Variabel CSS yang dibaca globals.css untuk --primary, --primary-text, dan --sidebar. */
export function appThemeVariables(app: AppTheme): Record<string, string> {
  const dark = `color-mix(in oklch, ${app.primary} ${100 - app.darkLift}%, white)`;
  return {
    "--app-primary-light": app.primary,
    "--app-primary-dark": dark,
    // Teks berwarna primary di atas latar terang memakai warna gelap aplikasi agar
    // tetap terbaca (mis. kuning Impact tidak terbaca di atas putih).
    "--app-primary-text-light": app.sidebar.dark,
    "--app-primary-text-dark": `color-mix(in oklch, ${app.primary} ${Math.max(100 - app.darkLift - 25, 20)}%, white)`,
    "--app-primary-foreground": app.primaryForeground ?? "#fff",
    "--app-sidebar-light": app.sidebar.light,
    "--app-sidebar-dark": app.sidebar.dark,
    "--app-sidebar-foreground": app.sidebarForeground ?? "#fff",
  };
}

/**
 * Skrip inline yang menerapkan warna aplikasi tersimpan sebelum halaman tampil,
 * supaya tidak ada kedipan warna default saat halaman dimuat. Juga memasang
 * <html data-app="<id>">: halaman login memilih tampilannya dari atribut itu lewat CSS
 * (AppSwitcher memperbaruinya saat aplikasi diganti). Dipanggil juga dari root layout
 * agar berlaku di halaman tanpa shell.
 */
export function appThemeScript() {
  const themes = Object.fromEntries(APPS.map((app) => [app.id, appThemeVariables(app)]));
  return `(function(){try{var t=${JSON.stringify(themes)};var id=localStorage.getItem(${JSON.stringify(APP_STORAGE_KEY)});if(!t[id])id=${JSON.stringify(DEFAULT_APP_ID)};var v=t[id];document.documentElement.dataset.app=id;var s=document.documentElement.style;for(var k in v)s.setProperty(k,v[k]);}catch(e){}})();`;
}
