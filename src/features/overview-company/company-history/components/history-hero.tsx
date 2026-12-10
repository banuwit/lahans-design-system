import Image from "next/image";

import type { CompanyHistory } from "../types/company-history";

/**
 * Opening panel on the sidebar surface (follows the AppSwitcher color): the
 * product photo leads on the right, the story and key facts sit on the left.
 */
export function HistoryHero({
  eyebrow,
  headline,
  summary,
  facts,
  image,
}: Pick<
  CompanyHistory,
  "eyebrow" | "headline" | "summary" | "facts" | "image"
>) {
  return (
    <section
      aria-labelledby="history-hero-title"
      className="relative isolate overflow-hidden rounded-2xl text-white shadow-surface"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-sidebar-surface-reverse"
      />
      <div className="grid @4xl/main:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="flex min-w-0 flex-col justify-between gap-8 p-6 sm:p-8">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-white/75">{eyebrow}</p>
            <h2
              id="history-hero-title"
              className="max-w-[18ch] font-heading text-3xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-4xl"
            >
              {headline}
            </h2>
            <p className="max-w-[52ch] leading-relaxed text-white/85">
              {summary}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-white/20 pt-5 sm:grid-cols-4">
            {facts.map((fact) => (
              <div key={fact.label} className="flex flex-col-reverse gap-1">
                <dt className="text-xs text-white/70">{fact.label}</dt>
                <dd className="font-heading text-2xl leading-none font-semibold tracking-tight tabular-nums">
                  {fact.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <figure className="relative aspect-video @4xl/main:aspect-auto @4xl/main:min-h-80">
          <Image
            src={image.src}
            alt={image.alt}
            fill
            preload
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-t from-black/55 to-transparent to-45%"
          />
          <figcaption className="absolute bottom-4 left-4 text-sm font-medium text-white">
            {image.caption}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
