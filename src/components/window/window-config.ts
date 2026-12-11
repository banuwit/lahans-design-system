// Mode floating window: halaman dibuka di window mengambang di atas area konten
// (lihat WindowLayer). Isi tiap window adalah <iframe data-app-window> same-origin ke
// route yang sama; di dalam iframe shell disembunyikan (<html data-embed="window">).

export const WINDOW_STORAGE_KEY = "lahans-windows-v1";

/** Tiap window memuat satu instance app, jadi jumlahnya dibatasi. */
export const MAX_WINDOWS = 6;

/** Tipe pesan postMessage dari halaman di dalam window ke halaman induk. */
export const WINDOW_MESSAGE = "lahans-window";

export type WindowMessage =
  | { type: typeof WINDOW_MESSAGE; kind: "focus" }
  | { type: typeof WINDOW_MESSAGE; kind: "location"; url: string; title: string }
  | {
      type: typeof WINDOW_MESSAGE;
      kind: "shortcut";
      key: string;
      metaKey: boolean;
      ctrlKey: boolean;
    };

/** Shortcut app shell (⌘/Ctrl + tombol ini) yang diteruskan dari dalam window ke induk. */
export const SHELL_SHORTCUT_KEYS = ["k", "b"];

/**
 * Skrip inline: halaman yang dimuat di dalam window menandai dirinya sebelum paint.
 * Mode layout dipaksa "header" supaya aturan konten tanpa sidebar ikut berlaku
 * (padding kiri, breadcrumb di page heading); shell-nya sendiri tidak dirender.
 */
export function embedScript() {
  return `(function(){try{var f=window.frameElement;if(f&&f.hasAttribute("data-app-window")){var d=document.documentElement.dataset;d.embed="window";d.layout="header";}}catch(e){}})();`;
}
