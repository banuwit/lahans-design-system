"use client";

import { useState } from "react";
import { format, isValid, parse } from "date-fns";
import { CalendarIcon, XIcon } from "lucide-react";
import type { DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

import {
  FILTER_CLEAR_ICON,
  FILTER_TRIGGER_ACTIVE,
  FILTER_TRIGGER_EMPTY,
} from "./trigger-styles";

const VALUE_FORMAT = "yyyy-MM-dd";

/** Both ends as `yyyy-MM-dd`, inclusive; `null` means no filter. */
export type DateRangeValue = { from: string; to: string } | null;

function toDate(value: string) {
  const date = parse(value, VALUE_FORMAT, new Date());
  return isValid(date) ? date : undefined;
}

/**
 * Date range filter for list toolbars: a button that shows the picked range and opens a
 * calendar, with the quick ranges (`presets`, e.g. from `dateRangePresets`) listed on its
 * left. Pick the first and last day; a single click picks one day. The ×
 * clears the filter. Like `SelectFilter`, the label sits in the button when nothing is picked.
 */
export function DateRangeFilter({
  value,
  onValueChange,
  placeholder = "Date",
  className,
  disabled,
  clearable = true,
  presets,
  emptyLabel,
  numberOfMonths = 1,
}: {
  value: DateRangeValue;
  onValueChange: (value: DateRangeValue) => void;
  /** Button text when no range is picked, e.g. "Date". */
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /** Shows the × on the button. Set `false` when a range must always stay picked. */
  clearable?: boolean;
  /** Quick ranges listed left of the calendar; a `null` value is "no range". */
  presets?: { label: string; value: DateRangeValue }[];
  /** Label shown in the button while no range is picked, e.g. "All dates". */
  emptyLabel?: string;
  /** Months shown side by side in the popup. Default: 1. */
  numberOfMonths?: number;
}) {
  const [open, setOpen] = useState(false);
  const from = value ? toDate(value.from) : undefined;
  const to = value ? toDate(value.to) : undefined;
  const selected: DateRange | undefined = from ? { from, to } : undefined;

  const label = from
    ? !to || value?.from === value?.to
      ? format(from, "dd MMM yyyy")
      : from.getFullYear() === to.getFullYear()
        ? `${format(from, "dd MMM")} – ${format(to, "dd MMM yyyy")}`
        : `${format(from, "dd MMM yyyy")} – ${format(to, "dd MMM yyyy")}`
    : (emptyLabel ?? null);

  return (
    <div className={cn("relative inline-flex", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              disabled={disabled}
              aria-label={label ? `${placeholder}: ${label}` : placeholder}
              data-empty={!label}
              className={cn(
                "justify-start font-normal",
                label ? FILTER_TRIGGER_ACTIVE : FILTER_TRIGGER_EMPTY,
                value && clearable && "pr-8",
              )}
            />
          }
        >
          <CalendarIcon data-icon="inline-start" />
          {label ? `${placeholder}: ${label}` : placeholder}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className="w-auto max-w-[calc(100vw-1rem)] flex-col gap-0 p-0 sm:flex-row"
        >
          {presets && presets.length > 0 && (
            <div
              role="group"
              aria-label="Quick ranges"
              className="flex gap-0.5 overflow-x-auto border-b p-2 sm:w-44 sm:flex-col sm:overflow-x-visible sm:overflow-y-auto sm:border-r sm:border-b-0"
            >
              {presets.map((preset) => {
                const active =
                  value?.from === preset.value?.from &&
                  value?.to === preset.value?.to;
                return (
                  <Button
                    key={preset.label}
                    type="button"
                    variant="ghost"
                    aria-pressed={active}
                    className={cn(
                      "shrink-0 justify-start font-normal sm:w-full",
                      active && "bg-muted font-medium",
                    )}
                    onClick={() => {
                      onValueChange(preset.value);
                      setOpen(false);
                    }}
                  >
                    {preset.label}
                  </Button>
                );
              })}
            </div>
          )}
          <Calendar
            mode="range"
            numberOfMonths={numberOfMonths}
            // Month/year dropdowns to jump far back (e.g. join dates years ago).
            captionLayout="dropdown"
            selected={selected}
            defaultMonth={from}
            onSelect={(range) => {
              if (!range?.from) {
                // Clicking the first day again unselects it: only clearable filters accept that.
                if (clearable) onValueChange(null);
                return;
              }
              onValueChange({
                from: format(range.from, VALUE_FORMAT),
                to: format(range.to ?? range.from, VALUE_FORMAT),
              });
            }}
          />
        </PopoverContent>
      </Popover>
      {value && clearable && (
        // Sibling of the trigger, not inside it: a button inside a button is invalid.
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={`Clear ${placeholder}`}
          disabled={disabled}
          className={cn("absolute inset-y-0 right-1 my-auto", FILTER_CLEAR_ICON)}
          onClick={() => onValueChange(null)}
        >
          <XIcon />
        </Button>
      )}
    </div>
  );
}
