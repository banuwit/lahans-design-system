import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftIcon,
  CircleCheckIcon,
  InfoIcon,
  ListIcon,
} from "lucide-react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { courseCategories, courses } from "@/mocks/e-learning.mock";

import type { Course } from "../types/e-learning";
import {
  COURSE_LEVEL_LABEL,
  COURSE_ROLE_LABEL,
  COURSE_STATUS_LABEL,
  E_LEARNING_BASE_PATH,
  certificateRequirements,
  formatAssessment,
  formatDuration,
  formatPrerequisites,
} from "../utils/course-format";
import { CourseCoverIllustration } from "./course-cover-illustration";
import { RichText } from "./rich-text";

const sectionTitleClassName =
  "font-heading text-lg font-semibold tracking-tight";
const panelClassName = "min-w-0 p-4 sm:p-6";
const tabTriggerClassName = "data-active:font-semibold";

/** Hero colors: light text on a darkened cover, or dark text on the light app surface. */
const heroTone = {
  cover: {
    root: "text-white",
    muted: "text-white/75",
    body: "text-white/85",
    pill: "bg-white/15",
    track: "bg-white/20",
    bar: "bg-white",
    panel: "bg-white/10 ring-white/15",
    avatar: "bg-white text-foreground",
    divider: "border-white/15",
  },
  plain: {
    root: "bg-secondary text-foreground",
    muted: "text-muted-foreground",
    body: "text-muted-foreground",
    pill: "bg-card text-secondary-foreground",
    track: "bg-primary/15",
    bar: "bg-primary",
    panel: "bg-card ring-primary/10",
    avatar: "bg-primary text-primary-foreground",
    divider: "border-border",
  },
};

/** Course page: overview, pre-test result, modules, and certificate terms. */
export function CourseDetailPage({ slug }: { slug: string }) {
  const list: readonly Course[] = courses;
  const course = list.find((item) => item.slug === slug);
  if (!course) notFound();

  const category =
    courseCategories.find((item) => item.code === course.categoryCode)?.label ??
    course.categoryCode;
  const status = COURSE_STATUS_LABEL[course.status];
  const tone = course.cover ? heroTone.cover : heroTone.plain;

  const summary = [
    { label: "Durasi", value: formatDuration(course.durationMinutes) },
    { label: "Jumlah Modul", value: `${course.modules.length} modul` },
    { label: "Prasyarat", value: formatPrerequisites(course), wide: true },
    { label: "Asesmen", value: formatAssessment(course), wide: true },
    {
      label: "Kredensial",
      value: `Sertifikat berlaku ${course.certificateValidityMonths} bulan`,
      wide: true,
    },
    { label: "Status Pendaftaran", value: status, wide: true },
    ...(course.pretestScorePct !== undefined
      ? [{ label: "Tes awal", value: `${course.pretestScorePct}% · Menguasai` }]
      : []),
    ...(course.finalAssessment
      ? [
          {
            label: "Asesmen akhir",
            value: `${course.finalAssessment.scorePct}% · Menguasai`,
          },
        ]
      : []),
  ];

  return (
    <AppBody>
      <PageHeading title="E-Learning" currentPage={course.title}>
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href={E_LEARNING_BASE_PATH} />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Kembali
        </Button>
      </PageHeading>

      <section
        aria-labelledby="course-title"
        className={cn(
          "relative isolate overflow-hidden rounded-2xl shadow-surface",
          tone.root,
        )}
      >
        {/* Same cover as the catalog card, darkened so the text reads. */}
        {course.cover && (
          <div aria-hidden className="absolute inset-0 -z-10">
            <Image
              src={course.cover}
              alt=""
              fill
              preload
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/65" />
          </div>
        )}
        <div
          className={cn(
            "grid gap-6 p-6 sm:p-8 @4xl/main:grid-cols-[minmax(0,1fr)_18rem] @4xl/main:items-center",
            !course.cover && "@6xl/main:grid-cols-[minmax(0,1fr)_16rem_18rem]",
          )}
        >
          <div className="flex flex-col gap-4">
            <p className={cn("text-sm font-medium", tone.muted)}>
              {course.code} · {COURSE_LEVEL_LABEL[course.level]} · {category}
            </p>
            <h2
              id="course-title"
              className="font-heading text-3xl leading-tight font-semibold tracking-tight text-balance"
            >
              {course.title}
            </h2>
            <p className={cn("max-w-[60ch] leading-relaxed", tone.body)}>
              {course.shortDescription}
            </p>
            <ul className="flex flex-wrap gap-2 text-sm">
              <li
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1",
                  tone.pill,
                )}
              >
                <ListIcon aria-hidden className="size-4" />
                {course.modules.length} modul
              </li>
              <li
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1",
                  tone.pill,
                )}
              >
                <CircleCheckIcon aria-hidden className="size-4" />
                {status}
              </li>
            </ul>
            <div className="flex max-w-md flex-col gap-1.5">
              <div
                role="progressbar"
                aria-label="Progres kursus"
                aria-valuenow={course.progressPct}
                aria-valuemin={0}
                aria-valuemax={100}
                className={cn("h-1.5 overflow-hidden rounded-full", tone.track)}
              >
                <div
                  className={cn(
                    "h-full rounded-full",
                    // A finished course reads as done (green), whatever the theme.
                    course.progressPct >= 100 ? "bg-emerald-500" : tone.bar,
                  )}
                  style={{ width: `${course.progressPct}%` }}
                />
              </div>
              <span className={cn("text-xs", tone.muted)}>
                {course.progressPct}% selesai
              </span>
            </div>
          </div>

          {!course.cover && (
            <CourseCoverIllustration className="hidden h-auto @6xl/main:block" />
          )}

          <div
            className={cn(
              "flex flex-col gap-4 rounded-xl p-5 ring-1",
              tone.panel,
            )}
          >
            <span
              className={cn(
                "flex size-9 items-center justify-center rounded-full font-heading font-semibold",
                tone.avatar,
              )}
            >
              {course.code.charAt(0)}
            </span>
            <div className="flex flex-col gap-1">
              <span className={cn("text-xs font-medium", tone.muted)}>
                Kredensial
              </span>
              <p className="font-heading leading-snug font-semibold">
                Sertifikat operasional Lahans — berlaku{" "}
                {course.certificateValidityMonths} bulan
              </p>
            </div>
            <dl
              className={cn(
                "grid grid-cols-3 gap-2 border-t pt-4 text-sm",
                tone.divider,
              )}
            >
              {[
                ["Durasi", formatDuration(course.durationMinutes)],
                ["Nilai lulus", `${course.passingScorePct}%`],
                [
                  "Upaya",
                  course.maxAttempts ? `Maks. ${course.maxAttempts}×` : "—",
                ],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col gap-0.5">
                  <dt className={cn("text-xs", tone.muted)}>{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="grid gap-4 @4xl/main:grid-cols-[20rem_minmax(0,1fr)] @4xl/main:items-start">
        <Card size="sm" className="gap-3 px-4">
          <h3 className={sectionTitleClassName}>Ringkasan Kursus</h3>
          <dl className="grid grid-cols-2 gap-2">
            {summary.map((item) => (
              <div
                key={item.label}
                className={cn(
                  "flex flex-col gap-0.5 rounded-lg border px-3 py-2.5",
                  item.wide && "col-span-2",
                )}
              >
                <dt className="text-xs text-muted-foreground">{item.label}</dt>
                <dd className="text-sm font-semibold">{item.value}</dd>
              </div>
            ))}
          </dl>
        </Card>
        <Card className="min-w-0 gap-0 py-0">
          <Tabs defaultValue="about" className="min-w-0 gap-0">
            <div className="overflow-x-auto border-b px-4 pt-2 sm:px-6">
              <TabsList variant="line" className="h-11">
                <TabsTrigger value="about" className={tabTriggerClassName}>
                  Tentang Kursus
                </TabsTrigger>
                {course.pretestScorePct !== undefined && (
                  <TabsTrigger value="pretest" className={tabTriggerClassName}>
                    Tes Awal
                  </TabsTrigger>
                )}
                <TabsTrigger value="content" className={tabTriggerClassName}>
                  Materi Kursus
                </TabsTrigger>
                <TabsTrigger
                  value="certificate"
                  className={tabTriggerClassName}
                >
                  Sertifikat
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="about" className={panelClassName}>
              <div className="flex flex-col gap-6">
                <section className="flex flex-col gap-3">
                  <div className="flex flex-col gap-0.5">
                    <h3 className={sectionTitleClassName}>Hasil Belajar</h3>
                    <p className="text-sm text-muted-foreground">
                      Kemampuan yang harus terbukti setelah kursus
                    </p>
                  </div>
                  <ul className="flex flex-col gap-2.5">
                    {course.learningOutcomes.map((outcome, index) => (
                      <li
                        key={index}
                        className="flex items-start gap-2.5 leading-relaxed"
                      >
                        <CircleCheckIcon
                          aria-hidden
                          className="mt-1 size-4 shrink-0 text-emerald-600"
                        />
                        {outcome}
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="flex flex-col gap-3 border-t pt-6">
                  <h3 className={sectionTitleClassName}>Deskripsi</h3>
                  <div className="flex flex-col gap-2 leading-relaxed text-muted-foreground [&_strong]:text-foreground">
                    {course.description.map((paragraph, index) => (
                      <p key={index}>
                        <RichText text={paragraph} />
                      </p>
                    ))}
                  </div>
                </section>
                <section className="flex flex-col gap-3 border-t pt-6">
                  <h3 className={sectionTitleClassName}>Target Peserta</h3>
                  <ul className="flex flex-wrap gap-2">
                    {course.roles.map((role) => (
                      <li key={role}>
                        <Badge variant="secondary">
                          {COURSE_ROLE_LABEL[role]}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </TabsContent>

            {course.pretestScorePct !== undefined && (
              <TabsContent
                value="pretest"
                className={cn(panelClassName, "flex items-center gap-4")}
              >
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-heading text-lg font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {course.pretestScorePct}%
                </span>
                <div className="flex flex-col gap-0.5">
                  <h3 className={sectionTitleClassName}>Tes awal selesai</h3>
                  <p className="text-sm text-muted-foreground">
                    Skor {course.pretestScorePct}% · Menguasai
                  </p>
                </div>
              </TabsContent>
            )}

            <TabsContent
              value="content"
              className={cn(panelClassName, "flex flex-col gap-4")}
            >
              <ol className="divide-y rounded-xl border">
                {course.modules.map((module, index) => (
                  <li
                    key={module.title}
                    className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4"
                  >
                    <span className="w-6 font-heading text-sm font-semibold text-muted-foreground tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="font-medium">{module.title}</span>
                      <span className="text-xs text-muted-foreground">
                        skor {module.scorePct}% ({module.correctCount}/
                        {module.questionCount})
                        {module.attachmentCount
                          ? ` · ${module.attachmentCount} lampiran`
                          : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="secondary">Skor {module.scorePct}%</Badge>
                      {module.isCompleted && (
                        <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Selesai
                        </Badge>
                      )}
                      <span className="w-14 text-right text-muted-foreground">
                        {formatDuration(module.durationMinutes)}
                      </span>
                      <CircleCheckIcon
                        aria-label={
                          module.isCompleted ? "Selesai" : "Belum selesai"
                        }
                        className={
                          module.isCompleted
                            ? "size-5 text-emerald-600"
                            : "size-5 text-muted-foreground/40"
                        }
                      />
                    </div>
                  </li>
                ))}
              </ol>
              <p className="flex items-center gap-2 rounded-xl bg-secondary px-4 py-3 text-sm text-secondary-foreground">
                <InfoIcon aria-hidden className="size-4 shrink-0" />
                Selesaikan semua modul dan uji pemahaman sebelum asesmen akhir.
              </p>
            </TabsContent>

            <TabsContent
              value="certificate"
              className={cn(panelClassName, "flex flex-col gap-4")}
            >
              <p className="flex items-start gap-3 rounded-xl bg-secondary p-4 text-sm leading-relaxed text-secondary-foreground">
                <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                Sertifikat terbit hanya setelah pendaftaran dinyatakan lulus.
                Asesor harus menandai OJT kompeten jika kursus punya tugas OJT.
              </p>
              <div className="flex flex-col gap-0.5">
                <h3 className={sectionTitleClassName}>Sertifikat</h3>
                <p className="text-sm text-muted-foreground">
                  Syarat kelulusan dan masa berlaku kredensial kursus ini.
                </p>
              </div>
              <ol className="flex flex-col gap-2">
                {certificateRequirements(course).map((requirement, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 rounded-lg border px-4 py-3 leading-relaxed"
                  >
                    <span className="font-heading text-sm font-semibold text-primary-text tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {requirement}
                  </li>
                ))}
              </ol>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </AppBody>
  );
}
