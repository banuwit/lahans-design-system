// Geometri window, relatif terhadap area kerja (kotak tempat window boleh berada):
// seluruh area konten, dari bawah header sampai tepi layar.

export type Size = { w: number; h: number };
export type Rect = { x: number; y: number; w: number; h: number };
export type Snap = "left" | "right" | "max";
/** Tepi/sudut yang ditarik saat resize, mis. "n", "se". */
export type ResizeEdge = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

export const MIN_WINDOW: Size = { w: 360, h: 240 };
/** Jarak pointer dari tepi kiri/kanan area yang memicu tempel. */
const SNAP_EDGE = 12;
const CASCADE_STEP = 28;
const MAX_CASCADE = 6;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

/**
 * Rect window yang ditempel: setengah kiri, setengah kanan, atau seluruh area. Tanpa
 * celah: window yang ditempel menutup penuh area konten.
 */
export function snapRect(snap: Snap, area: Size): Rect {
  if (snap === "max") return { x: 0, y: 0, w: area.w, h: area.h };
  const w = area.w / 2;
  return { x: snap === "left" ? 0 : w, y: 0, w, h: area.h };
}

/** Jaga window tetap utuh di dalam area; ukuran dipangkas bila area lebih kecil. */
export function clampRect(rect: Rect, area: Size): Rect {
  const w = clamp(rect.w, Math.min(MIN_WINDOW.w, area.w), area.w);
  const h = clamp(rect.h, Math.min(MIN_WINDOW.h, area.h), area.h);
  return {
    x: clamp(rect.x, 0, area.w - w),
    y: clamp(rect.y, 0, area.h - h),
    w,
    h,
  };
}

/** Rect window baru: bertingkat supaya window sebelumnya tetap terlihat. */
export function defaultRect(index: number, area: Size): Rect {
  const offset = (index % MAX_CASCADE) * CASCADE_STEP;
  return clampRect(
    {
      x: 24 + offset,
      y: 16 + offset,
      w: Math.min(960, area.w - 48),
      h: Math.min(640, area.h - 32),
    },
    area,
  );
}

/** Zona tempel untuk posisi pointer (relatif area) saat title bar digeser. */
export function snapZone(pointer: { x: number; y: number }, area: Size): Snap | null {
  if (pointer.y <= 0) return "max";
  if (pointer.x <= SNAP_EDGE) return "left";
  if (pointer.x >= area.w - SNAP_EDGE) return "right";
  return null;
}

/** Rect setelah tepi/sudut `edge` ditarik sejauh (dx, dy) dari rect awal. */
export function resizeRect(
  start: Rect,
  edge: ResizeEdge,
  dx: number,
  dy: number,
  area: Size,
): Rect {
  let { x, y, w, h } = start;
  const right = start.x + start.w;
  const bottom = start.y + start.h;
  if (edge.includes("e")) w = clamp(start.w + dx, MIN_WINDOW.w, area.w - start.x);
  if (edge.includes("s")) h = clamp(start.h + dy, MIN_WINDOW.h, area.h - start.y);
  if (edge.includes("w")) {
    x = clamp(start.x + dx, 0, right - MIN_WINDOW.w);
    w = right - x;
  }
  if (edge.includes("n")) {
    y = clamp(start.y + dy, 0, bottom - MIN_WINDOW.h);
    h = bottom - y;
  }
  return { x, y, w, h };
}
