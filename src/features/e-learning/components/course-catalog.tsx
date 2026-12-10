"use client";

import { useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon, SearchXIcon } from "lucide-react";

import { SearchFilter } from "@/components/filter/search-filter";
import { SelectFilter } from "@/components/filter/select-filter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import type { Course, CourseCategory } from "../types/e-learning";
import { COURSE_LEVEL_LABEL, COURSE_ROLE_LABEL } from "../utils/course-format";
import { CourseCard } from "./course-card";

const PAGE_SIZE = 9;
/** Toggle value of the "all categories" item. */
const ALL = "all";

/** Pill-shaped category item; separated items need their own selected tint. */
const activeToggle =
  "snap-start rounded-full px-4 aria-pressed:bg-primary/12 aria-pressed:text-secondary-foreground aria-pressed:hover:bg-primary/12 aria-pressed:hover:text-secondary-foreground dark:aria-pressed:bg-primary/20 dark:aria-pressed:hover:bg-primary/20";

/** Baris toggle yang digeser horizontal seperti app mobile: tanpa scrollbar, berhenti di tiap item. */
const swipeRow =
  "-mx-1 max-w-full snap-x snap-proximity overflow-x-auto overscroll-x-contain px-1 py-1 [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const roleOptions = Object.entries(COURSE_ROLE_LABEL).map(([value, label]) => ({
  value,
  label,
}));
const levelOptions = Object.entries(COURSE_LEVEL_LABEL).map(
  ([value, label]) => ({
    value,
    label,
  }),
);

function matchesSearch(course: Course, categoryLabel: string, query: string) {
  if (!query) return true;
  const haystack = [
    course.code,
    course.title,
    course.shortDescription,
    categoryLabel,
    ...course.learningOutcomes,
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query.toLowerCase());
}

/** Search, role, level and category filters over the course list, filtered in the browser. */
export function CourseCatalog({
  courses,
  categories,
}: {
  courses: readonly Course[];
  categories: readonly CourseCategory[];
}) {
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [level, setLevel] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const categoryLabel = (code: string) =>
    categories.find((item) => item.code === code)?.label ?? code;

  const filtered = courses.filter(
    (course) =>
      matchesSearch(course, categoryLabel(course.categoryCode), search) &&
      // Courses for all employees apply to every role.
      (!role ||
        course.roles.some(
          (item) => item === role || item === "all_employees",
        )) &&
      (!level || course.level === level) &&
      (!category || course.categoryCode === category),
  );

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const readyCount = filtered.filter(
    (course) => course.status !== "locked",
  ).length;

  function update(apply: () => void) {
    apply();
    setPage(1);
  }

  const categoryOptions = [
    { value: ALL, label: "Semua kategori" },
    ...categories.map((item) => ({ value: item.code, label: item.label })),
  ];

  return (
    <section aria-label="Katalog kursus" className="flex flex-col gap-4">
      {/* Search fills what the filters leave; it takes its own row when they need it all. */}
      <Card size="sm" className="flex-row flex-wrap items-center gap-2 px-4">
        <SearchFilter
          onValueChange={(value) => update(() => setSearch(value.trim()))}
          placeholder="Cari kode, judul, atau topik kursus"
          className="w-full min-w-64 flex-1"
        />
        <div className="flex max-w-full flex-wrap items-center gap-2">
          <SelectFilter
            options={roleOptions}
            value={role}
            onValueChange={(value) => update(() => setRole(value))}
            placeholder="Semua peran"
          />
          <SelectFilter
            options={levelOptions}
            value={level}
            onValueChange={(value) => update(() => setLevel(value))}
            placeholder="Semua tingkat"
          />
        </div>
        {/* Category filter on its own row; swipes sideways on narrow screens. */}
        <div className={`${swipeRow} w-full`}>
          <ToggleGroup
            aria-label="Kategori"
            variant="outline"
            value={[category ?? ALL]}
            onValueChange={(values) => {
              // Clicking the active item empties the pick; keep one selected.
              const next = values[0];
              if (next === undefined) return;
              update(() => setCategory(next === ALL ? null : next));
            }}
          >
            {categoryOptions.map((option) => (
              <ToggleGroupItem
                key={option.value}
                value={option.value}
                className={activeToggle}
              >
                {option.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <p aria-live="polite" className="font-medium">
          {filtered.length} dari {courses.length} kursus
        </p>
        <p className="flex items-center gap-3 text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span aria-hidden className="size-2 rounded-full bg-emerald-500" />
            {readyCount} siap dimulai
          </span>
          <span className="flex items-center gap-1.5">
            <span
              aria-hidden
              className="size-2 rounded-full bg-muted-foreground/50"
            />
            {filtered.length - readyCount} terkunci
          </span>
        </p>
      </div>

      {visible.length ? (
        <ul className="grid gap-4 @2xl/main:grid-cols-2 @6xl/main:grid-cols-3">
          {visible.map((course) => (
            <li key={course.slug}>
              <CourseCard
                course={course}
                categoryLabel={categoryLabel(course.categoryCode)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <Card>
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchXIcon />
              </EmptyMedia>
              <EmptyTitle>Kursus tidak ditemukan</EmptyTitle>
              <EmptyDescription>
                Coba kata kunci, peran, tingkat, atau kategori lain.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </Card>
      )}

      <nav
        aria-label="Halaman katalog"
        className="flex items-center justify-between gap-2 text-sm text-muted-foreground"
      >
        <span>
          Halaman {currentPage} dari {pageCount}
        </span>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setPage(currentPage - 1)}
          >
            <ChevronLeftIcon data-icon="inline-start" />
            Sebelumnya
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= pageCount}
            onClick={() => setPage(currentPage + 1)}
          >
            Berikutnya
            <ChevronRightIcon data-icon="inline-end" />
          </Button>
        </div>
      </nav>
    </section>
  );
}
