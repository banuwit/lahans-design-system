"use client";

import { Maximize2Icon, Minimize2Icon, MinusIcon, XIcon } from "lucide-react";
import {
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from "react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  SHELL_SHORTCUT_KEYS,
  WINDOW_MESSAGE,
  type WindowMessage,
} from "@/components/window/window-config";
import {
  clampRect,
  type Rect,
  type ResizeEdge,
  resizeRect,
  type Size,
  type Snap,
  snapRect,
  snapZone,
} from "@/components/window/window-geometry";
import {
  type AppWindowState,
  closeWindow,
  focusWindow,
  minimizeWindow,
  placeWindow,
  setWindowLocation,
  takeFocusRequest,
} from "@/components/window/window-store";
import { cn } from "@/lib/utils";

/** Pointer harus bergeser sejauh ini sebelum dianggap menggeser (klik dan klik ganda tetap aman). */
const DRAG_THRESHOLD = 4;
/** Langkah geser/ubah ukuran dengan tombol panah saat title bar terfokus. */
const KEY_STEP = 24;
const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

type Gesture = {
  kind: "move" | ResizeEdge;
  startX: number;
  startY: number;
  /** Rect window saat gesture dimulai. */
  origin: Rect;
  /** Posisi pegangan di title bar: pecahan lebar, dan jarak dari tepi atas. */
  grabX: number;
  grabY: number;
  started: boolean;
  rect?: Rect;
  zone: Snap | null;
};

const RESIZE_HANDLES: { edge: ResizeEdge; className: string }[] = [
  { edge: "n", className: "inset-x-3 -top-1 h-2 cursor-ns-resize" },
  { edge: "s", className: "inset-x-3 -bottom-1 h-2 cursor-ns-resize" },
  { edge: "w", className: "inset-y-3 -left-1 w-2 cursor-ew-resize" },
  { edge: "e", className: "inset-y-3 -right-1 w-2 cursor-ew-resize" },
  { edge: "nw", className: "-top-1 -left-1 size-4 cursor-nwse-resize" },
  { edge: "se", className: "-right-1 -bottom-1 size-4 cursor-nwse-resize" },
  { edge: "ne", className: "-top-1 -right-1 size-4 cursor-nesw-resize" },
  { edge: "sw", className: "-bottom-1 -left-1 size-4 cursor-nesw-resize" },
];

/** Ikon tempel: bingkai layar dengan separuh sisi terisi. */
function SnapGlyph({ side }: { side: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect
        x="1.75"
        y="2.75"
        width="12.5"
        height="10.5"
        rx="2"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x={side === "left" ? 3.75 : 8.25}
        y="4.75"
        width="4"
        height="6.5"
        rx="0.75"
        fill="currentColor"
      />
    </svg>
  );
}

/**
 * Satu floating window: title bar (geser, klik ganda = maximize, tombol
 * tempel/minimize/maximize/tutup),
 * pegangan resize di tepi dan sudut, dan halaman app di dalam iframe same-origin.
 */
export function AppWindow({
  win,
  area,
  areaRef,
  zIndex,
  focused,
  icon,
  onGesture,
}: {
  win: AppWindowState;
  /** Ukuran area kerja; semua rect relatif terhadapnya. */
  area: Size;
  areaRef: RefObject<HTMLDivElement | null>;
  zIndex: number;
  focused: boolean;
  icon?: ReactNode;
  /** Gesture geser/resize sedang berlangsung, dengan zona tempel yang akan dipakai. */
  onGesture: (gesture: { snap: Snap | null } | null) => void;
}) {
  // src dikunci saat mount: win.url ikut berubah saat pengguna bernavigasi di dalam
  // window, dan mengganti src akan memuat ulang halamannya.
  const [src] = useState(win.url);
  const [loaded, setLoaded] = useState(false);
  // Window yang di-minimize saat halaman dimuat baru memuat isinya ketika pertama
  // kali ditampilkan; sesudah itu iframe tetap terpasang.
  const [activated, setActivated] = useState(!win.minimized);
  if (!win.minimized && !activated) setActivated(true);
  const [live, setLive] = useState<Rect | null>(null);
  const gesture = useRef<Gesture | null>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const titleBar = useRef<HTMLElement>(null);

  const shown =
    live ?? (win.snap ? snapRect(win.snap, area) : clampRect(win.rect, area));

  useEffect(() => {
    const onMessage = (event: MessageEvent<WindowMessage>) => {
      if (
        event.origin !== window.location.origin ||
        event.source !== frame.current?.contentWindow ||
        event.data?.type !== WINDOW_MESSAGE
      ) {
        return;
      }
      const message = event.data;
      if (message.kind === "focus") focusWindow(win.id);
      else if (message.kind === "location") {
        setWindowLocation(win.id, message.url, message.title);
      } else if (SHELL_SHORTCUT_KEYS.includes(message.key)) {
        // Jalankan shortcut seolah ditekan di halaman induk.
        document.dispatchEvent(
          new KeyboardEvent("keydown", {
            key: message.key,
            metaKey: message.metaKey,
            ctrlKey: message.ctrlKey,
            bubbles: true,
            cancelable: true,
          }),
        );
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [win.id]);

  // Dibuka lewat menu, atau ditampilkan lewat taskbar: fokus keyboard pindah ke title
  // bar window itu (bukan saat halaman dimuat ulang atau window diklik).
  useEffect(() => {
    if (takeFocusRequest(win.id)) titleBar.current?.focus({ preventScroll: true });
  }, [win.id, win.z, win.minimized]);

  function begin(event: ReactPointerEvent<HTMLElement>, kind: Gesture["kind"]) {
    if (event.button !== 0) return;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Pointer sudah tidak aktif: gesture tetap jalan selama pointer di atas pegangan.
    }
    const bounds = areaRef.current?.getBoundingClientRect();
    gesture.current = {
      kind,
      startX: event.clientX,
      startY: event.clientY,
      origin: shown,
      grabX: bounds ? (event.clientX - bounds.left - shown.x) / shown.w : 0.5,
      grabY: bounds ? event.clientY - bounds.top - shown.y : 20,
      started: false,
      zone: null,
    };
  }

  function move(event: ReactPointerEvent<HTMLElement>) {
    const current = gesture.current;
    const bounds = areaRef.current?.getBoundingClientRect();
    if (!current || !bounds) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.started) {
      if (Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      current.started = true;
    }
    if (current.kind === "move") {
      const pointer = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      // Window yang ditempel kembali ke ukuran mengambangnya begitu digeser.
      const size = clampRect(win.rect, area);
      current.rect = clampRect(
        { ...size, x: pointer.x - current.grabX * size.w, y: pointer.y - current.grabY },
        area,
      );
      current.zone = snapZone(pointer, area);
    } else {
      current.rect = resizeRect(current.origin, current.kind, dx, dy, area);
    }
    setLive(current.rect);
    onGesture({ snap: current.zone });
  }

  function end(commit: boolean) {
    const current = gesture.current;
    gesture.current = null;
    if (!current?.started) return;
    if (commit && current.rect) {
      placeWindow(win.id, { rect: current.rect, snap: current.zone });
    }
    setLive(null);
    onGesture(null);
  }

  const toggleSnap = (snap: Snap) =>
    placeWindow(win.id, { snap: win.snap === snap ? null : snap });

  /** Title bar terfokus: panah menggeser, Shift + panah mengubah ukuran. */
  function onTitleKeyDown(event: KeyboardEvent<HTMLElement>) {
    const arrow = ARROWS[event.key];
    if (!arrow || event.target !== event.currentTarget) return;
    event.preventDefault();
    const base = clampRect(win.rect, area);
    const dx = arrow[0] * KEY_STEP;
    const dy = arrow[1] * KEY_STEP;
    placeWindow(win.id, {
      snap: null,
      rect: event.shiftKey
        ? resizeRect(base, dx ? "e" : "s", dx, dy, area)
        : clampRect({ ...base, x: base.x + dx, y: base.y + dy }, area),
    });
  }

  return (
    <section
      data-slot="app-window"
      data-focused={focused || undefined}
      data-snapped={(!live && win.snap) || undefined}
      aria-label={win.title}
      onPointerDownCapture={() => focusWindow(win.id)}
      style={{ left: shown.x, top: shown.y, width: shown.w, height: shown.h, zIndex }}
      className={cn(
        "group/window pointer-events-auto absolute flex flex-col rounded-xl border bg-card text-card-foreground shadow-md",
        "data-focused:shadow-xl data-focused:ring-1 data-focused:ring-foreground/10",
        // Tempel/lepas beranimasi; selama digeser posisi mengikuti pointer langsung.
        // Saat area kerja berubah ukuran (sidebar diciutkan) window langsung mengikuti.
        !live &&
          "transition-[left,top,width,height] duration-150 ease-out group-data-resizing/windows:transition-none motion-reduce:transition-none",
        // Di-minimize: hanya disembunyikan, supaya halaman di dalamnya tidak dimuat ulang.
        win.minimized && "hidden",
      )}
    >
      <header
        ref={titleBar}
        tabIndex={0}
        role="group"
        aria-label={`${win.title} window. Arrow keys move it, Shift plus arrow keys resize it.`}
        onKeyDown={onTitleKeyDown}
        onPointerDown={(event) => {
          if (!(event.target as HTMLElement).closest("button")) begin(event, "move");
        }}
        onPointerMove={move}
        onPointerUp={() => end(true)}
        onPointerCancel={() => end(false)}
        onDoubleClick={(event) => {
          if (!(event.target as HTMLElement).closest("button")) toggleSnap("max");
        }}
        className="flex h-10 shrink-0 touch-none items-center gap-2 rounded-t-xl border-b pr-1 pl-3 outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset"
      >
        <span
          aria-hidden="true"
          className="flex shrink-0 text-muted-foreground [&_svg]:size-4"
        >
          {icon}
        </span>
        <h2
          className={cn(
            "min-w-0 flex-1 truncate text-sm font-medium",
            !focused && "text-muted-foreground",
          )}
        >
          {win.title}
        </h2>
        <div className="flex shrink-0 items-center [&_svg]:size-4">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Snap left"
            title="Snap to the left half"
            aria-pressed={win.snap === "left"}
            className="aria-pressed:bg-muted"
            onClick={() => toggleSnap("left")}
          >
            <SnapGlyph side="left" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Snap right"
            title="Snap to the right half"
            aria-pressed={win.snap === "right"}
            className="aria-pressed:bg-muted"
            onClick={() => toggleSnap("right")}
          >
            <SnapGlyph side="right" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Minimize ${win.title}`}
            title="Minimize"
            onClick={() => minimizeWindow(win.id)}
          >
            <MinusIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={win.snap === "max" ? "Restore" : "Maximize"}
            title={win.snap === "max" ? "Restore" : "Maximize"}
            onClick={() => toggleSnap("max")}
          >
            {win.snap === "max" ? <Minimize2Icon /> : <Maximize2Icon />}
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`Close ${win.title}`}
            title="Close"
            onClick={() => closeWindow(win.id)}
          >
            <XIcon />
          </Button>
        </div>
      </header>

      <div className="relative min-h-0 flex-1 overflow-hidden rounded-b-xl bg-background">
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
            <Spinner className="size-5" />
          </div>
        )}
        {activated && (
          <iframe
            ref={frame}
            data-app-window
            src={src}
            title={win.title}
            onLoad={() => setLoaded(true)}
            // Selama geser/resize, pointer tidak boleh ditangkap halaman di dalam window.
            className="absolute inset-0 size-full border-0 group-data-gesture/windows:pointer-events-none"
          />
        )}
      </div>

      {!win.snap &&
        RESIZE_HANDLES.map(({ edge, className }) => (
          <div
            key={edge}
            aria-hidden="true"
            onPointerDown={(event) => begin(event, edge)}
            onPointerMove={move}
            onPointerUp={() => end(true)}
            onPointerCancel={() => end(false)}
            className={cn("absolute touch-none", className)}
          />
        ))}
    </section>
  );
}
