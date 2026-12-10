"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

import { FilterClearable } from "./filter-clear-button";
import {
  FILTER_TRIGGER_ACTIVE,
  FILTER_TRIGGER_CLEARABLE,
  FILTER_TRIGGER_EMPTY,
} from "./trigger-styles";
import type { SelectOption } from "./types";

export interface SelectFilterProps {
  /** Options sharing `group` render together under that heading. */
  options: SelectOption[];
  value: string | null;
  /** Fires immediately with the picked value, or `null` when cleared. */
  onValueChange: (value: string | null) => void;
  /** Trigger text when nothing is picked, e.g. "Role". */
  placeholder?: string;
  className?: string;
  /**
   * Classes for the popup. The list scrolls (with scroll arrows) once it
   * outgrows `max-h-72` or the space left in the viewport, whichever is less.
   */
  contentClassName?: string;
  disabled?: boolean;
}

/**
 * A plain single-pick filter on shadcn `Select`, without search, for lists
 * read rather than typed at. Once a value is picked the trigger shows just
 * that value and a clear icon replaces the chevron, which is the only way to
 * clear it (the list holds just the options, no "All" entry).
 */
export function SelectFilter({
  options,
  value,
  onValueChange,
  placeholder = "Select...",
  className,
  contentClassName,
  disabled = false,
}: SelectFilterProps) {
  const items = options.map(({ label, value }) => ({ label, value }));

  /** Options in source order, split into groups; ungrouped ones come first. */
  const groups = React.useMemo(() => {
    const ordered: { name?: string; options: SelectOption[] }[] = [];
    const byName = new Map<string | undefined, SelectOption[]>();

    options.forEach((option) => {
      let bucket = byName.get(option.group);

      if (!bucket) {
        bucket = [];
        byName.set(option.group, bucket);
        ordered.push({ name: option.group, options: bucket });
      }

      bucket.push(option);
    });

    return ordered;
  }, [options]);

  const picked = value
    ? options.find((option) => option.value === value)
    : undefined;

  const select = (
    <Select
      items={items}
      value={value ?? null}
      disabled={disabled}
      onValueChange={(next) => onValueChange(next ?? null)}
    >
      <SelectTrigger
        aria-label={placeholder}
        className={cn(
          // Same resting look as the outline button behind FacetedFilter.
          "min-w-32 border-border bg-background hover:bg-muted aria-expanded:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/50 dark:aria-expanded:bg-input/50 [&_svg]:text-muted-foreground",
          // Muted while empty, primary tint once picked, like the other filters.
          picked ? FILTER_TRIGGER_ACTIVE : FILTER_TRIGGER_EMPTY,
          picked && FILTER_TRIGGER_CLEARABLE,
          className,
        )}
      >
        {/* Only the picked value; the filter name shows while empty. */}
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        align="start"
        className={cn(
          // At least as wide as the trigger, wider when an option needs it.
          "max-h-[min(18rem,var(--available-height))] w-max min-w-(--anchor-width)",
          contentClassName,
        )}
      >
        {groups.map((group, index) => (
          <React.Fragment key={group.name ?? `__ungrouped-${index}`}>
            {/* The popup itself has no padding to pull the rule back into. */}
            {index > 0 && <SelectSeparator className="mx-0 my-0" />}
            <SelectGroup>
              {group.name && <SelectLabel>{group.name}</SelectLabel>}
              {group.options.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                >
                  {option.icon && (
                    <option.icon className="text-muted-foreground" />
                  )}
                  {option.label}
                  {option.badge && (
                    <Badge
                      variant={option.badge.variant ?? "secondary"}
                      className="ml-auto tabular-nums"
                    >
                      {option.badge.label}
                    </Badge>
                  )}
                </SelectItem>
              ))}
            </SelectGroup>
          </React.Fragment>
        ))}
      </SelectContent>
    </Select>
  );

  if (!picked) return select;

  return (
    <FilterClearable
      name={placeholder}
      onClear={() => onValueChange(null)}
      disabled={disabled}
    >
      {select}
    </FilterClearable>
  );
}
