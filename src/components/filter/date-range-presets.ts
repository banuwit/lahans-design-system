import {
  endOfMonth,
  endOfYear,
  format,
  startOfMonth,
  startOfYear,
  subMonths,
  subYears,
} from "date-fns";

import type { DateRangeValue } from "./date-range-filter";

export type DateRangePresetKey =
  | "thisMonth"
  | "lastMonth"
  | "last3Months"
  | "last6Months"
  | "thisYear"
  | "lastYear";

const defaultLabels: Record<DateRangePresetKey, string> = {
  thisMonth: "This month",
  lastMonth: "Last month",
  last3Months: "Last 3 months",
  last6Months: "Last 6 months",
  thisYear: "This year",
  lastYear: "Last year",
};

const day = (date: Date) => format(date, "yyyy-MM-dd");

/**
 * Common quick ranges for `DateRangeFilter`, relative to `now`. Pass `labels` to rename, and `keys` to pick or reorder the presets.
 *
 * Reading the clock during render needs a `<Suspense>` boundary under Cache Components;
 * backoffice pages already have one (`(backoffice)/loading.tsx`).
 */
export function dateRangePresets(
  now: Date,
  {
    labels,
    keys = Object.keys(defaultLabels) as DateRangePresetKey[],
  }: {
    labels?: Partial<Record<DateRangePresetKey, string>>;
    keys?: DateRangePresetKey[];
  } = {},
): { label: string; value: DateRangeValue }[] {
  const ranges: Record<DateRangePresetKey, DateRangeValue> = {
    thisMonth: { from: day(startOfMonth(now)), to: day(endOfMonth(now)) },
    lastMonth: {
      from: day(startOfMonth(subMonths(now, 1))),
      to: day(endOfMonth(subMonths(now, 1))),
    },
    last3Months: { from: day(startOfMonth(subMonths(now, 2))), to: day(now) },
    last6Months: { from: day(startOfMonth(subMonths(now, 5))), to: day(now) },
    thisYear: { from: day(startOfYear(now)), to: day(endOfYear(now)) },
    lastYear: {
      from: day(startOfYear(subYears(now, 1))),
      to: day(endOfYear(subYears(now, 1))),
    },
  };
  return keys.map((key) => ({
    label: labels?.[key] ?? defaultLabels[key],
    value: ranges[key],
  }));
}
