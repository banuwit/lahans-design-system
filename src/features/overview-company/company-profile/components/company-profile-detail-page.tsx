import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { companyProfiles } from "@/mocks/company-profile.mock";

import type { CompanyAccent, CompanyProfile } from "../types/company-profile";
import { COMPANY_PROFILE_BASE_PATH } from "../utils/company-profile-path";
import { RichText } from "./rich-text";

const sectionClassName = "px-5 sm:px-8 sm:py-8";
const sectionTitleClassName =
  "font-heading text-xl font-semibold tracking-tight";
const sectionLabelClassName = "text-sm font-medium text-primary-text";

/**
 * Soft card per company tone: wash, left rule, and emphasis color. Full class
 * names so Tailwind can see them.
 */
const philosophyTone: Record<CompanyAccent, string> = {
  sky: "border-l-cyan-400 from-sky-50 to-cyan-50 dark:from-sky-950/40 dark:to-cyan-950/30 [&_em]:text-sky-700 dark:[&_em]:text-sky-300",
  red: "border-l-red-500 from-red-50 to-rose-100/60 dark:from-red-950/40 dark:to-rose-950/30 [&_em]:text-red-700 dark:[&_em]:text-red-300",
  green:
    "border-l-green-500 from-green-50 to-emerald-50 dark:from-green-950/40 dark:to-emerald-950/30 [&_em]:text-red-600 dark:[&_em]:text-red-400",
  stone:
    "border-l-stone-500 from-stone-50 to-stone-100 dark:from-stone-900/60 dark:to-stone-900/30 [&_em]:text-stone-800 dark:[&_em]:text-stone-200",
};

/**
 * Profile of one group company. The company's own logo leads on a neutral
 * surface (not the app color), followed by the philosophy behind the logo
 * and, when the company publishes them, its vision and mission pillars.
 */
export function CompanyProfileDetailPage({ slug }: { slug: string }) {
  const profiles: readonly CompanyProfile[] = companyProfiles;
  const profile = profiles.find((company) => company.slug === slug);
  if (!profile) notFound();

  const { philosophy, vision, mission } = profile;
  const others = profiles.filter((company) => company.slug !== slug);
  // Two attributes use wide banner images; four use compact ones.
  const isWide = philosophy.attributes.length <= 2;

  return (
    <AppBody>
      <PageHeading title="Company Profile" currentPage={profile.name}>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={COMPANY_PROFILE_BASE_PATH} />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back
        </Button>
      </PageHeading>

      <Card className="grid gap-0 py-0 @4xl/main:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div className="relative aspect-[1972/804] bg-white @4xl/main:aspect-auto @4xl/main:min-h-72">
          <Image
            src={profile.cover.src}
            alt={profile.cover.alt}
            fill
            preload
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-contain"
          />
        </div>
        <div className="flex flex-col justify-center gap-3 border-t p-6 sm:p-8 @4xl/main:border-t-0 @4xl/main:border-l">
          <h2 className="font-heading text-3xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-4xl">
            {profile.legalName}
          </h2>
          <p className="text-sm font-medium">{profile.role}</p>
          <p className="max-w-[52ch] leading-relaxed text-muted-foreground">
            <RichText text={profile.tagline} />
          </p>
        </div>
      </Card>

      <Card className={cn("gap-8", sectionClassName)}>
        <div className="flex flex-col gap-4">
          <h2 className={sectionTitleClassName}>Filosofi Logo</h2>
          <Card
            className={cn(
              "gap-3 rounded-xl border-l-4 bg-linear-to-br px-6 py-5 leading-relaxed text-muted-foreground [&_em]:font-semibold [&_em]:not-italic [&_strong]:text-foreground",
              philosophyTone[profile.accent],
            )}
          >
            {philosophy.paragraphs.map((paragraph) => (
              <p key={paragraph}>
                <RichText text={paragraph} />
              </p>
            ))}
          </Card>
        </div>
        <ul
          className={cn(
            "grid gap-x-5 gap-y-8",
            isWide
              ? "@3xl/main:grid-cols-2"
              : "@xl/main:grid-cols-2 @5xl/main:grid-cols-4",
          )}
        >
          {philosophy.attributes.map((attribute) => (
            <li key={attribute.title} className="flex flex-col gap-3">
              <div
                className={cn(
                  "relative overflow-hidden rounded-lg bg-white ring-1 ring-foreground/10",
                  isWide ? "aspect-[1998/561]" : "aspect-[1362/780]",
                )}
              >
                <Image
                  src={attribute.image.src}
                  alt={attribute.image.alt}
                  fill
                  sizes={
                    isWide
                      ? "(min-width: 1024px) 40vw, 100vw"
                      : "(min-width: 1280px) 20vw, (min-width: 640px) 40vw, 100vw"
                  }
                  className="object-cover"
                />
              </div>
              <div className="flex max-w-[65ch] flex-col gap-1">
                <h3 className="font-heading text-base font-semibold">
                  {attribute.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {attribute.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {vision && (
        <Card
          className={cn(
            "gap-6 @4xl/main:grid @4xl/main:grid-cols-2 @4xl/main:items-center @4xl/main:gap-12",
            sectionClassName,
          )}
        >
          <div className="flex flex-col gap-3">
            <h2 className={sectionLabelClassName}>Visi</h2>
            <p className="font-heading text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
              {vision.statement}
            </p>
            <p lang="en" className="text-muted-foreground italic">
              {vision.quote}
            </p>
          </div>
          <p className="max-w-[65ch] leading-relaxed text-muted-foreground [&_strong]:text-foreground">
            <RichText text={vision.body} />
          </p>
        </Card>
      )}

      {mission && (
        <Card className={cn("gap-8", sectionClassName)}>
          <div className="flex flex-col gap-2">
            <p className={sectionLabelClassName}>Misi</p>
            <h2 className="max-w-[28ch] font-heading text-2xl leading-tight font-semibold tracking-tight text-balance sm:text-3xl">
              {mission.title}
            </h2>
            <p className="text-muted-foreground">{mission.subtitle}</p>
          </div>
          <ul className="grid @4xl/main:grid-cols-3">
            {mission.pillars.map((pillar) => (
              <li
                key={pillar.title}
                className="flex flex-col gap-2 not-first:mt-6 not-first:border-t not-first:pt-6 @4xl/main:not-first:mt-0 @4xl/main:not-first:border-t-0 @4xl/main:not-first:border-l @4xl/main:not-first:pt-0 @4xl/main:not-first:pl-6 @4xl/main:not-last:pr-6"
              >
                <h3 className="font-heading text-xl font-semibold tracking-tight">
                  {pillar.title}
                </h3>
                <p
                  lang="en"
                  className="text-sm font-medium text-primary-text italic"
                >
                  {pillar.tagline}
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {pillar.description}
                </p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <nav
        aria-labelledby="other-companies"
        className="flex flex-col gap-3 pt-2"
      >
        <h2
          id="other-companies"
          className="font-heading text-lg font-semibold tracking-tight"
        >
          Profil perusahaan lain
        </h2>
        <ul className="grid gap-3 @3xl/main:grid-cols-3">
          {others.map((company) => (
            <li key={company.slug}>
              <Link
                href={`${COMPANY_PROFILE_BASE_PATH}/${company.slug}`}
                className="group/other flex h-full items-center gap-3 rounded-xl bg-card p-3 shadow-xs ring-1 ring-foreground/10 outline-none transition-shadow hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-white p-2.5 ring-1 ring-foreground/10">
                  <Image
                    src={company.logo}
                    alt=""
                    width={80}
                    height={80}
                    className="size-full object-contain"
                  />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">
                    {company.legalName}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {company.role}
                  </span>
                </span>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-[color,background-color,transform] group-hover/other:translate-x-0.5 group-hover/other:bg-secondary group-hover/other:text-secondary-foreground group-focus-visible/other:bg-secondary group-focus-visible/other:text-secondary-foreground motion-reduce:transition-none">
                  <ArrowRightIcon aria-hidden className="size-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </AppBody>
  );
}
