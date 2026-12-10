"use client";

import { useEffect, useRef } from "react";

// Latar panel login: pita garis-garis halus yang mengalir (canvas 2D).
// Terinspirasi tampilan publik ReUI auth-2; implementasi sendiri, tanpa kode ReUI.
// Palet = warna empat aplikasi Lahans (lihat AuthApps): #8E222B (marun, Lens),
// #A08005 (emas, Impact), #2D4A94 (biru, Builder), #003C1C (hijau, Connect) di atas
// latar netral #0a0a0a.

type ColorStop = [offset: number, color: string];

type Ribbon = {
  lines: number;
  alpha: number;
  /** Posisi tengah pita (fraksi tinggi) dan kemiringannya dari kiri ke kanan. */
  center: number;
  slope: number;
  /** Ayunan garis tengah. */
  sway: number;
  swayFrequency: number;
  swaySpeed: number;
  /** Lebar pita; `spreadWave` > `spread` membuat pita memuntir (garis bersilangan). */
  spread: number;
  spreadWave: number;
  spreadFrequency: number;
  spreadSpeed: number;
  phase: number;
  stops: ColorStop[];
};

const RIBBONS: Ribbon[] = [
  {
    // Pita kedua: lebih redup, di belakang pita utama. Biru → marun → emas.
    lines: 26,
    alpha: 0.6,
    center: 0.6,
    slope: 0.16,
    sway: 0.05,
    swayFrequency: 1.1,
    swaySpeed: 0.17,
    spread: 0.03,
    spreadWave: 0.11,
    spreadFrequency: 0.9,
    spreadSpeed: 0.13,
    phase: 2.4,
    stops: [
      [0, "rgb(45 74 148 / 0)"],
      [0.18, "rgb(45 74 148 / 1)"],
      [0.5, "rgb(142 34 43 / 1)"],
      [0.8, "rgb(160 128 5 / 1)"],
      [1, "rgb(160 128 5 / 0)"],
    ],
  },
  {
    // Pita utama: merah marun → emas → hijau.
    lines: 52,
    alpha: 0.95,
    center: 0.5,
    slope: -0.3,
    sway: 0.07,
    swayFrequency: 0.85,
    swaySpeed: 0.21,
    spread: 0.1,
    spreadWave: 0.24,
    spreadFrequency: 0.7,
    spreadSpeed: 0.16,
    phase: 0.6,
    stops: [
      [0, "rgb(142 34 43 / 0)"],
      [0.2, "rgb(142 34 43 / 1)"],
      [0.55, "rgb(160 128 5 / 1)"],
      [0.85, "rgb(0 60 28 / 1)"],
      [1, "rgb(0 60 28 / 0)"],
    ],
  },
];

const STEPS = 90;
const TAU = Math.PI * 2;
// Waktu yang dipakai untuk bingkai diam (reduced motion).
const STILL_TIME = 12;

function drawRibbon(
  ctx: CanvasRenderingContext2D,
  ribbon: Ribbon,
  width: number,
  height: number,
  time: number,
) {
  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  for (const [offset, color] of ribbon.stops) gradient.addColorStop(offset, color);
  ctx.strokeStyle = gradient;

  for (let i = 0; i < ribbon.lines; i++) {
    const u = i / (ribbon.lines - 1);
    // Garis tepi pita lebih redup daripada garis tengah.
    ctx.globalAlpha = ribbon.alpha * (0.3 + 0.7 * Math.sin(u * Math.PI));
    ctx.beginPath();
    for (let s = 0; s <= STEPS; s++) {
      const p = -0.1 + (s / STEPS) * 1.2;
      const center =
        ribbon.center +
        ribbon.slope * (p - 0.5) +
        ribbon.sway *
          Math.sin(p * ribbon.swayFrequency * TAU + time * ribbon.swaySpeed + ribbon.phase);
      const spread =
        ribbon.spread +
        ribbon.spreadWave *
          Math.sin(
            p * ribbon.spreadFrequency * TAU +
              time * ribbon.spreadSpeed +
              ribbon.phase * 1.7 +
              u * 0.9,
          );
      const weave = 0.02 * Math.sin(p * 2 * TAU + u * 2.4 + time * 0.35 + ribbon.phase);
      const x = p * width;
      const y = (center + (u - 0.5) * spread + weave) * height;
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function draw(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  ctx.clearRect(0, 0, width, height);
  ctx.lineWidth = 1;
  // "source-over": garis yang bertumpuk memadat ke warna palet, tidak pernah lebih terang.
  ctx.globalCompositeOperation = "source-over";
  for (const ribbon of RIBBONS) drawRibbon(ctx, ribbon, width, height, time);
}

export function AuthWaves() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const loop = (now: number) => {
      draw(ctx, width, height, now / 1000);
      frame = requestAnimationFrame(loop);
    };
    // Animasi hanya berjalan saat tab terlihat dan pengguna tidak meminta reduced motion.
    const sync = () => {
      stop();
      if (reducedMotion.matches) draw(ctx, width, height, STILL_TIME);
      else if (!document.hidden) frame = requestAnimationFrame(loop);
    };
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      sync();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    reducedMotion.addEventListener("change", sync);

    return () => {
      stop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reducedMotion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {/* Pendar warna di belakang pita. */}
      <div className="absolute inset-0 bg-[radial-gradient(45rem_30rem_at_0%_0%,rgb(0_60_28/0.85),transparent_65%),radial-gradient(50rem_36rem_at_85%_35%,rgb(142_34_43/0.5),transparent_65%),radial-gradient(40rem_30rem_at_55%_75%,rgb(160_128_5/0.16),transparent_65%)]" />
      <canvas
        ref={canvasRef}
        className="absolute inset-x-0 top-0 h-[55%] w-full animate-in fade-in duration-1000 motion-reduce:animate-none lg:h-full"
      />
    </div>
  );
}
