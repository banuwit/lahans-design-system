import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  companyValues,
  visionMissionCompanies,
} from "@/mocks/vision-mission.mock";

import { VISION_MISSION_BASE_PATH } from "../utils/vision-mission-path";
import { CharacterDialog } from "./character-dialog";
import { RichText } from "./rich-text";

const sectionClassName = "gap-6 px-5 sm:px-8 sm:py-8";
const sectionTitleClassName =
  "font-heading text-xl font-semibold tracking-tight";

/**
 * --value-text keeps the identity color readable on both themes;
 * --value-surface is a faint wash of it over the card color.
 */
function valueColorStyle(color: string) {
  return {
    "--value-color": color,
    "--value-text": `color-mix(in oklch, ${color}, var(--foreground) 35%)`,
    "--value-surface": `color-mix(in oklch, ${color} 9%, var(--card))`,
  } as CSSProperties;
}

/**
 * Thin ring in the value color on top of the surface shadow. Set inline because
 * globals.css swaps the ring of top-level app-body cards for --surface-shadow.
 */
const valueCardRing =
  "0 0 0 1px color-mix(in oklch, var(--value-color) 18%, transparent), var(--surface-shadow)";

/**
 * Values page of one group company (Overview Company → VMV). The acronym is
 * the layout: the wordmark opens the page, then one card per value, followed
 * by the gesture line-up and the characters that personify each value.
 */
export function VisionMissionDetailPage({ slug }: { slug: string }) {
  const company = visionMissionCompanies.find((item) => item.slug === slug);
  if (!company) notFound();

  const { kicker, wordmark, introLabel, intro, values, characters } =
    companyValues;

  return (
    <AppBody>
      <PageHeading title={company.name} currentPage={company.name}>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={VISION_MISSION_BASE_PATH} />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back
        </Button>
      </PageHeading>

      <section
        aria-labelledby="values-wordmark"
        className="relative isolate overflow-hidden rounded-2xl text-white shadow-surface"
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-sidebar-surface-reverse"
        />
        <div className="grid gap-8 p-6 sm:p-8 @4xl/main:grid-cols-[auto_minmax(0,1fr)] @4xl/main:items-end @4xl/main:gap-14">
          <div className="flex flex-col gap-3">
            <p className="text-sm font-medium text-white/75">{kicker}</p>
            {/* The one load animation of the page: the acronym rises letter by letter. */}
            <h2
              id="values-wordmark"
              aria-label={wordmark}
              className="flex font-heading text-7xl leading-[0.8] font-semibold tracking-tight sm:text-8xl @4xl/main:text-9xl"
            >
              {values.map((value, index) => (
                <span
                  key={value.title}
                  aria-hidden
                  style={{ animationDelay: `${index * 80}ms` }}
                  className="animate-in duration-500 fill-mode-backwards fade-in slide-in-from-bottom-6 motion-reduce:animate-none"
                >
                  {value.letter}
                </span>
              ))}
            </h2>
          </div>
          <div className="flex max-w-[60ch] flex-col gap-1.5 border-l-2 border-white/40 pl-5">
            <p className="text-sm font-semibold">{introLabel}</p>
            <p className="leading-relaxed text-white/90">
              <RichText text={intro} />
            </p>
          </div>
        </div>
      </section>

      <ul
        aria-label={`Nilai ${wordmark}`}
        className="grid gap-4 @xl/main:grid-cols-2 @3xl/main:grid-cols-3 @5xl/main:grid-cols-5"
      >
        {values.map((value) => (
          <li key={value.title}>
            <Card
              style={{
                ...valueColorStyle(value.color),
                boxShadow: valueCardRing,
              }}
              className="relative h-full gap-3 overflow-hidden bg-(--value-surface) p-5"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -top-2 right-3 font-heading text-8xl leading-none font-semibold text-(--value-color) opacity-20"
              >
                {value.letter}
              </span>
              {/* The icon art has transparent padding around its circle; the
                  slight zoom lets the white border sit on the circle's edge. */}
              <span className="relative size-14 shrink-0 overflow-hidden rounded-full border-4 border-white bg-white shadow-lg">
                <Image
                  src={value.icon}
                  alt=""
                  fill
                  sizes="56px"
                  className="scale-[1.18] object-cover"
                />
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="font-heading text-xl font-semibold tracking-tight">
                  {value.title}
                </h3>
                <p className="text-sm font-medium text-(--value-text) italic">
                  {value.quote}
                </p>
              </div>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {value.description}
              </p>
            </Card>
          </li>
        ))}
      </ul>

      <Card className={sectionClassName}>
        <h2 className={sectionTitleClassName}>Gesture Gallery</h2>
        {/* One line-up on a shared floor: each floor segment takes its value color. */}
        <ul className="grid grid-cols-2 gap-x-4 gap-y-8 @2xl/main:grid-cols-3 @5xl/main:grid-cols-5 @5xl/main:gap-x-0">
          {values.map((value) => (
            <li
              key={value.title}
              style={valueColorStyle(value.color)}
              className="flex flex-col items-center gap-2.5"
            >
              <div className="flex h-48 w-full items-end justify-center border-b-4 border-(--value-color) px-2">
                <Image
                  src={value.gesture}
                  alt={`Gestur ${value.title}`}
                  width={304}
                  height={304}
                  className="h-full w-auto object-contain object-bottom"
                />
              </div>
              <p className="font-heading font-semibold">{value.title}</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card className={sectionClassName}>
        <h2 className={sectionTitleClassName}>Meet The Character</h2>
        <ul className="grid grid-cols-2 gap-3 @2xl/main:grid-cols-3 @5xl/main:grid-cols-5">
          {characters.map((character) => (
            <li key={character.id}>
              <CharacterDialog character={character} />
            </li>
          ))}
        </ul>
      </Card>
    </AppBody>
  );
}
