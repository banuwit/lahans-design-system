// Mode layout app shell, pilihan pengguna (menu akun):
// - "sidebar": sidebar floating + header (default).
// - "header": tanpa sidebar; bar atas dan menubar (AppHeader, AppHeaderMenubar).
// Pilihan disimpan di localStorage dan dipasang di <html data-layout="header"> sebelum
// paint, supaya CSS (globals.css) langsung menata shell tanpa kedipan sidebar.

export type LayoutMode = "sidebar" | "header";

export const DEFAULT_LAYOUT_MODE: LayoutMode = "sidebar";
export const LAYOUT_MODE_STORAGE_KEY = "lahans-layout-mode";

/** Skrip inline: pasang mode tersimpan di <html> sebelum halaman tampil. */
export function layoutModeScript() {
  return `(function(){try{if(localStorage.getItem(${JSON.stringify(LAYOUT_MODE_STORAGE_KEY)})==="header")document.documentElement.dataset.layout="header";}catch(e){}})();`;
}
