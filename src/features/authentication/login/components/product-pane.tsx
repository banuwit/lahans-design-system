"use client";

import type { PointerEvent, ReactNode } from "react";

const offset = (point: number, start: number, size: number) =>
  Math.max(-1, Math.min(1, (2 * (point - start)) / size - 1));

// Panel kaca berwarna aplikasi di kanan. Lapisan kacanya bergeser paling jauh 1px mengikuti
// pointer; hanya untuk pointer presisi dan bila reduced motion tidak diminta.
export function ProductPane({ children }: { children: ReactNode }) {
  const move = (event: PointerEvent<HTMLElement>) => {
    if (
      event.pointerType === "touch" ||
      !window.matchMedia(
        "(prefers-reduced-motion: no-preference) and (pointer: fine)",
      ).matches
    )
      return;
    const pane = event.currentTarget;
    const bounds = pane.getBoundingClientRect();
    pane.style.setProperty(
      "--glass-x",
      `${offset(event.clientX, bounds.left, bounds.width)}px`,
    );
    pane.style.setProperty(
      "--glass-y",
      `${offset(event.clientY, bounds.top, bounds.height)}px`,
    );
  };

  return (
    <section
      className="relative isolate hidden min-h-111 flex-col gap-7 rounded-[2.125rem] border border-(--login-rim) px-6 py-8.75 text-(--login-paper) shadow-(--login-product-shadow) min-[681px]:flex min-[941px]:p-[clamp(1.5rem,3.5vw,3rem)]"
      onPointerMove={move}
      onPointerLeave={(event) => {
        event.currentTarget.style.removeProperty("--glass-x");
        event.currentTarget.style.removeProperty("--glass-y");
      }}
    >
      {/* Kaca sesuai mockup: blur 12px plus filter refraksi SVG (login-page.css). */}
      <svg aria-hidden="true" className="absolute size-0 overflow-hidden">
        <filter
          id="login-product-optics"
          x="-5%"
          y="-5%"
          width="110%"
          height="110%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".018"
            numOctaves="1"
            seed="12"
            result="surface"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="surface"
            scale="8"
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />
          <feColorMatrix
            in="refracted"
            type="matrix"
            values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="red"
          />
          <feColorMatrix
            in="refracted"
            type="matrix"
            values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
            result="green"
          />
          <feColorMatrix
            in="refracted"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
            result="blue"
          />
          <feOffset in="red" dx="-.95" result="shifted-red" />
          <feOffset in="blue" dx=".95" result="shifted-blue" />
          <feBlend
            in="shifted-red"
            in2="green"
            mode="screen"
            result="red-green"
          />
          <feBlend in="red-green" in2="shifted-blue" mode="screen" />
        </filter>
      </svg>
      <div
        aria-hidden="true"
        className="login-product-glass pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-(image:--login-product-glass) [translate:var(--glass-x,0px)_var(--glass-y,0px)]"
      />
      {children}
    </section>
  );
}
