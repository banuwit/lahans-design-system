// Daftar aplikasi yang memakai design system ini. Setiap aplikasi punya preferensi
// warna sendiri (primary + sidebar), diterapkan lewat variabel --app-primary-* dan
// --app-sidebar-* (lihat globals.css). Default: aplikasi pertama (Lahans Lens);
// fallback di globals.css memakai warna yang sama.

export type AppTheme = {
  id: string;
  name: string;
  /** Primary color di tema terang (hex). */
  primary: string;
  /** Persentase campuran putih untuk tema gelap agar tetap kontras di latar gelap. */
  darkLift: number;
  /**
   * Dua warna sidebar aplikasi (teks sidebar selalu putih).
   * Tema terang: gradasi dari `light` ke `dark`. Tema gelap: `dark` saja (solid).
   */
  sidebar: {
    light: string;
    dark: string;
  };
};

export const APPS: AppTheme[] = [
  {
    id: "lens",
    name: "Lahans Lens",
    primary: "#8E222B",
    darkLift: 30,
    sidebar: { light: "#E92229", dark: "#8E222B" },
  },
  {
    id: "impact",
    name: "Lahans Impact",
    primary: "#A08005",
    darkLift: 15,
    sidebar: { light: "#F8C212", dark: "#A08005" },
  },
  {
    id: "builder",
    name: "Lahans Builder",
    primary: "#021335",
    darkLift: 55,
    sidebar: { light: "#203468", dark: "#021335" },
  },
  {
    id: "connect",
    name: "Lahans Connect",
    primary: "#003C1C",
    darkLift: 45,
    sidebar: { light: "#006A3B", dark: "#003C1C" },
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
    "--app-primary-text-light": app.primary,
    "--app-primary-text-dark": `color-mix(in oklch, ${app.primary} ${Math.max(100 - app.darkLift - 25, 20)}%, white)`,
    "--app-primary-foreground": "#fff",
    "--app-sidebar-light": app.sidebar.light,
    "--app-sidebar-dark": app.sidebar.dark,
  };
}

/**
 * Skrip inline yang menerapkan warna aplikasi tersimpan sebelum halaman tampil,
 * supaya tidak ada kedipan warna default saat halaman dimuat.
 */
export function appThemeScript() {
  const themes = Object.fromEntries(APPS.map((app) => [app.id, appThemeVariables(app)]));
  return `(function(){try{var t=${JSON.stringify(themes)};var id=localStorage.getItem(${JSON.stringify(APP_STORAGE_KEY)});var v=t[id]||t[${JSON.stringify(DEFAULT_APP_ID)}];var s=document.documentElement.style;for(var k in v)s.setProperty(k,v[k]);}catch(e){}})();`;
}
