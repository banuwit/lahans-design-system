"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { QuoteIcon } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { cn } from "@/lib/utils";
import type { LoginTestimonial } from "../types/testimonial";
import "./auth-testimonials.css";

const AUTOPLAY_MS = 5000;

function initials(text: string) {
  return text
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

/**
 * Carousel kutipan dengan autoplay. Progress bar indikator aktif yang menggerakkan
 * autoplay: saat animasinya selesai, slide berikutnya tampil. Animasi dijeda saat
 * kursor di atas carousel atau fokus keyboard di dalamnya, dan dimatikan untuk
 * reduced motion (lihat auth-testimonials.css).
 */
export function AuthTestimonials({
  testimonials,
}: {
  testimonials: LoginTestimonial[];
}) {
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [keyboardFocus, setKeyboardFocus] = useState(false);
  const paused = hovered || keyboardFocus;

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setSelected(api.selectedScrollSnap());
    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="What teams say"
      className="flex flex-col gap-8"
      style={{ "--auth-autoplay-ms": `${AUTOPLAY_MS}ms` } as CSSProperties}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(event) => setKeyboardFocus(event.target.matches(":focus-visible"))}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocus(false);
      }}
    >
      <Carousel setApi={setApi} opts={{ loop: true, align: "start", duration: 30 }}>
        <CarouselContent>
          {testimonials.map((item, index) => {
            const active = index === selected;
            return (
              <CarouselItem
                key={item.id}
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${testimonials.length}`}
                aria-hidden={!active}
                className={cn(
                  "transition-opacity duration-700 motion-reduce:transition-none",
                  active ? "opacity-100" : "opacity-0",
                )}
              >
                {/* key berubah tiap slide aktif agar animasi masuk diputar ulang. */}
                <figure
                  key={active ? `active-${selected}` : "idle"}
                  className={cn(
                    "flex flex-col gap-6",
                    active &&
                      "animate-in fade-in slide-in-from-bottom-3 duration-700 motion-reduce:animate-none",
                  )}
                >
                  <QuoteIcon className="size-8 text-white/30" aria-hidden="true" />
                  <blockquote className="text-xl leading-relaxed font-medium tracking-tight text-balance xl:text-2xl">
                    “{item.quote}”
                  </blockquote>
                  <figcaption className="flex items-center gap-3">
                    <Avatar className="size-10">
                      <AvatarFallback className="bg-white/10 text-sm text-white">
                        {initials(item.role)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-sm">
                      <p className="font-medium text-white">{item.role}</p>
                      <p className="text-white/60">{item.team}</p>
                    </div>
                  </figcaption>
                </figure>
              </CarouselItem>
            );
          })}
        </CarouselContent>
      </Carousel>
      <div className="flex items-center gap-2">
        {testimonials.map((item, index) => {
          const active = index === selected;
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Show quote ${index + 1}`}
              aria-current={active}
              onClick={() => api?.scrollTo(index)}
              className={cn(
                "relative h-1.5 overflow-hidden rounded-full bg-white/25 outline-none transition-[width,background-color] duration-500 focus-visible:ring-2 focus-visible:ring-white/70 motion-reduce:transition-none",
                active ? "w-10" : "w-1.5 hover:bg-white/50",
              )}
            >
              {active && (
                <span
                  key={selected}
                  aria-hidden="true"
                  className="auth-testimonial-progress absolute inset-0 rounded-full bg-white"
                  style={{ animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={() => api?.scrollNext()}
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
