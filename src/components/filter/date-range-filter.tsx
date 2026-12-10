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
 * two-month calendar. Pick the first and last day; a single click picks one day. The ×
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
}: {
  value: DateRangeValue;
  onValueChange: (value: DateRangeValue) => void;
  /** Button text when no range is picked, e.g. "Date". */
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  /** Shows the × and the Clear button. Set `false` when a range must always stay picked. */
  clearable?: boolean;
  /** Quick ranges shown above the calendar; a `null` value is "no range". */
  presets?: { label: string; value: DateRangeValue }[];
  /** Label shown in the button while no range is picked, e.g. "All dates". */
  emptyLabel?: string;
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
        <PopoverContent align="start" className="w-auto gap-0 p-0">
          {presets && (
            <div
              role="group"
              aria-label="Quick ranges"
              className="flex flex-wrap gap-1.5 border-b p-2"
            >
              {presets.map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onValueChange(preset.value);
                    setOpen(false);
                  }}
                >
                  {preset.label}
                </Button>
              ))}
            </div>
          )}
          <Calendar
            mode="range"
            numberOfMonths={2}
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
          {clearable && (
            <div className="flex items-center justify-end border-t p-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={!value}
                onClick={() => {
                  onValueChange(null);
                  setOpen(false);
                }}
              >
                Clear
              </Button>
            </div>
          )}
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
          className="absolute inset-y-0 right-1 my-auto text-muted-foreground transition-none hover:bg-destructive/10 hover:text-destructive active:translate-y-0"
          onClick={() => onValueChange(null)}
        >
          <XIcon />
        </Button>
      )}
    </div>
  );
}
