import Image from "next/image";
import { notFound } from "next/navigation";
import {
  CircleCheckIcon,
  InfoIcon,
  ListIcon,
} from "lucide-react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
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
  plural,
} from "../utils/course-format";
import { CourseCoverIllustration } from "./course-cover-illustration";
import { RichText } from "./rich-text";

const sectionTitleClassName =
  "font-heading text-lg font-semibold tracking-tight";
const panelClassName = "min-w-0 p-4";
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
    { label: "Duration", value: formatDuration(course.durationMinutes) },
    { label: "Modules", value: plural(course.modules.length, "module") },
    { label: "Prerequisites", value: formatPrerequisites(course), wide: true },
    { label: "Assessment", value: formatAssessment(course), wide: true },
    {
      label: "Credential",
      value: `Certificate valid for ${plural(course.certificateValidityMonths, "month")}`,
      wide: true,
    },
    { label: "Enrollment status", value: status, wide: true },
    ...(course.pretestScorePct !== undefined
      ? [{ label: "Pre-test", value: `${course.pretestScorePct}% · Mastered` }]
      : []),
    ...(course.finalAssessment
      ? [
          {
            label: "Final assessment",
            value: `${course.finalAssessment.scorePct}% · Mastered`,
          },
        ]
      : []),
  ];

  return (
    <AppBody>
      <PageHeading title="E-Learning" currentPage={course.title} backHref={E_LEARNING_BASE_PATH} />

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
                {course.modules.length} modules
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
                aria-label="Course progress"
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
                {course.progressPct}% complete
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
                Credential
              </span>
              <p className="font-heading leading-snug font-semibold">
                Lahans operational certificate — valid for{" "}
                {course.certificateValidityMonths} months
              </p>
            </div>
            <dl
              className={cn(
                "grid grid-cols-3 gap-2 border-t pt-4 text-sm",
                tone.divider,
              )}
            >
              {[
                ["Duration", formatDuration(course.durationMinutes)],
                ["Passing score", `${course.passingScorePct}%`],
                [
                  "Attempts",
                  course.maxAttempts ? `Max ${course.maxAttempts}×` : "—",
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
          <h3 className={sectionTitleClassName}>Course summary</h3>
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
            <div className="overflow-x-auto px-4 pt-2 pb-px shadow-[inset_0_-1px_0_var(--color-border)]">
              <TabsList variant="line" className="h-11">
                <TabsTrigger value="about" className={tabTriggerClassName}>
                  About Course
                </TabsTrigger>
                {course.pretestScorePct !== undefined && (
                  <TabsTrigger value="pretest" className={tabTriggerClassName}>
                    Pre-Test
                  </TabsTrigger>
                )}
                <TabsTrigger value="content" className={tabTriggerClassName}>
                  Course Content
                </TabsTrigger>
                <TabsTrigger
                  value="certificate"
                  className={tabTriggerClassName}
                >
                  Certificate
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="about" className={panelClassName}>
              <div className="flex flex-col gap-4">
                <section className="flex flex-col gap-3">
                  <div className="flex flex-col gap-0.5">
                    <h3 className={sectionTitleClassName}>Learning outcomes</h3>
                    <p className="text-sm text-muted-foreground">
                      Skills to demonstrate after the course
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
                  <h3 className={sectionTitleClassName}>Description</h3>
                  <div className="flex flex-col gap-2 leading-relaxed text-muted-foreground [&_strong]:text-foreground">
                    {course.description.map((paragraph, index) => (
                      <p key={index}>
                        <RichText text={paragraph} />
                      </p>
                    ))}
                  </div>
                </section>
                <section className="flex flex-col gap-3 border-t pt-6">
                  <h3 className={sectionTitleClassName}>Target audience</h3>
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
                  <h3 className={sectionTitleClassName}>Pre-test completed</h3>
                  <p className="text-sm text-muted-foreground">
                    Score {course.pretestScorePct}% · Mastered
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
                        score {module.scorePct}% ({module.correctCount}/
                        {module.questionCount})
                        {module.attachmentCount
                          ? ` · ${plural(module.attachmentCount, "attachment")}`
                          : ""}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="secondary">Score {module.scorePct}%</Badge>
                      {module.isCompleted && (
                        <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Completed
                        </Badge>
                      )}
                      <span className="w-14 text-right text-muted-foreground">
                        {formatDuration(module.durationMinutes)}
                      </span>
                      <CircleCheckIcon
                        aria-label={
                          module.isCompleted ? "Completed" : "Not completed"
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
                Complete all modules and knowledge checks before the final assessment.
              </p>
            </TabsContent>

            <TabsContent
              value="certificate"
              className={cn(panelClassName, "flex flex-col gap-4")}
            >
              <p className="flex items-start gap-3 rounded-xl bg-secondary p-4 text-sm leading-relaxed text-secondary-foreground">
                <InfoIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
                Certificates are issued only after the enrollment is marked as
                passed. The assessor must mark the OJT as competent if the
                course has an OJT assignment.
              </p>
              <div className="flex flex-col gap-0.5">
                <h3 className={sectionTitleClassName}>Certificate</h3>
                <p className="text-sm text-muted-foreground">
                  Pass requirements and validity period of the credential for this course.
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
