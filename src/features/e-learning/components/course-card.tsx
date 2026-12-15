import Image from "next/image";
import Link from "next/link";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CircleCheckIcon,
  ClockIcon,
  LockIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import type { Course } from "../types/e-learning";
import { CourseCoverIllustration } from "./course-cover-illustration";
import {
  COURSE_CTA_LABEL,
  COURSE_LEVEL_LABEL,
  COURSE_STATUS_LABEL,
  E_LEARNING_BASE_PATH,
  formatDuration,
  formatPrerequisites,
  formatProgress,
  plural,
} from "../utils/course-format";

/**
 * Catalog card. The whole card is one link to the course; the call to action
 * at the bottom is styled like a button but is part of that link.
 */
export function CourseCard({
  course,
  categoryLabel,
}: {
  course: Course;
  categoryLabel: string;
}) {
  const isPassed = course.status === "passed";
  const isLocked = course.status === "locked";

  return (
    <Link
      href={`${E_LEARNING_BASE_PATH}/${course.slug}`}
      className="group/course block h-full rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <Card className="h-full gap-0 py-0 transition-shadow group-hover/course:shadow-md">
        <div className="relative aspect-video overflow-hidden bg-secondary">
          {course.cover ? (
            <Image
              src={course.cover}
              alt=""
              fill
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 40vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover/course:scale-105 motion-reduce:transition-none"
            />
          ) : (
            <CourseCoverIllustration className="absolute inset-0 transition-transform duration-300 group-hover/course:scale-105 motion-reduce:transition-none" />
          )}
          <span className="absolute top-3 left-3 rounded-lg bg-white px-2.5 py-1 font-heading text-lg leading-tight font-semibold text-foreground shadow-sm">
            {course.code}
          </span>
          {isPassed && (
            <Image
              src="/assets/e-learning/badge-complete-course.png"
              alt="Passed"
              width={64}
              height={64}
              className="absolute top-2 right-2 size-16 drop-shadow-md"
            />
          )}
          <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {categoryLabel} · {COURSE_LEVEL_LABEL[course.level]}
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <div className="flex flex-col gap-1.5">
            <h3 className="font-heading text-base leading-snug font-semibold">
              {course.title}
            </h3>
            <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
              {course.shortDescription}
            </p>
          </div>

          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ClockIcon aria-hidden className="size-3.5" />
              {formatDuration(course.durationMinutes)}
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpenIcon aria-hidden className="size-3.5" />
              {plural(course.modules.length, "module")}
            </span>
          </p>

          <div className="mt-auto flex flex-col gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs">
              <Badge
                variant="secondary"
                className={
                  course.prerequisites.length
                    ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                    : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                }
              >
                {course.prerequisites.length ? (
                  <LockIcon data-icon="inline-start" />
                ) : (
                  <CircleCheckIcon data-icon="inline-start" />
                )}
                {formatPrerequisites(course)}
              </Badge>
              <span className="ml-auto whitespace-nowrap text-muted-foreground">
                {formatProgress(course)}
              </span>
              <Badge
                variant="secondary"
                className={cn(isPassed && "bg-emerald-600 text-white")}
              >
                {COURSE_STATUS_LABEL[course.status]}
              </Badge>
            </div>
            <span
              className={cn(
                "flex h-9 items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors",
                isLocked
                  ? "bg-muted text-muted-foreground"
                  : isPassed
                    ? "bg-emerald-600 text-white group-hover/course:bg-emerald-700"
                    : "bg-primary text-primary-foreground group-hover/course:bg-primary/90",
              )}
            >
              {COURSE_CTA_LABEL[course.status]}
              <ArrowRightIcon
                aria-hidden
                className="size-4 transition-transform group-hover/course:translate-x-0.5 motion-reduce:transition-none"
              />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
