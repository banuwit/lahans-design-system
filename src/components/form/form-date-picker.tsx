"use client";

import { useState } from "react";
import { format, isValid, parse } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const VALUE_FORMAT = "yyyy-MM-dd";

export interface FormDatePickerProps {
  /** Controlled value as `yyyy-MM-dd`; `""` means no date. */
  value?: string;
  /** Uncontrolled initial value as `yyyy-MM-dd`. */
  defaultValue?: string;
  /** Fires with `yyyy-MM-dd`, or `""` when the date is cleared. */
  onValueChange?: (value: string) => void;
  /** Trigger text when no date is picked. Default: "Pick a date". */
  placeholder?: string;
  /** Adds a Clear button to the popup, for optional dates. */
  clearable?: boolean;
  /** Earliest date that can be picked (`yyyy-MM-dd`); earlier days are struck through and disabled. `""` means no limit. */
  minDate?: string;
  /** Latest date that can be picked (`yyyy-MM-dd`); later days are disabled. `""` means no limit. */
  maxDate?: string;
  /** Opens the calendar on mount, e.g. when the picker is the editor of a table cell. */
  defaultOpen?: boolean;
  /** Fires when the calendar opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** First and last year offered by the year dropdown. */
  fromYear: number;
  toYear: number;
  /** Submitted with the surrounding `<form>` as `yyyy-MM-dd`. */
  name?: string;
  id?: string;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-label"?: string;
}

function toDate(value: string) {
  if (!value) return undefined;
  const date = parse(value, VALUE_FORMAT, new Date());
  return isValid(date) ? date : undefined;
}

/**
 * Form-field date picker on shadcn `Calendar` in a `Popover`. Keeps the
 * `""` = "nothing picked" convention of `FormSelect` and submits the value
 * through a hidden input, so it round-trips through `FormData`.
 */
export function FormDatePicker({
  value,
  defaultValue,
  onValueChange,
  placeholder = "Pick a date",
  clearable = false,
  minDate = "",
  maxDate = "",
  defaultOpen = false,
  onOpenChange,
  fromYear,
  toYear,
  name,
  id,
  disabled,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  "aria-label": ariaLabel,
}: FormDatePickerProps) {
  const [inner, setInner] = useState(defaultValue ?? "");
  const [open, setOpenState] = useState(defaultOpen);
  function setOpen(next: boolean) {
    setOpenState(next);
    onOpenChange?.(next);
  }
  const current = value ?? inner;
  const date = toDate(current);
  const earliest = toDate(minDate);
  const latest = toDate(maxDate);

  function commit(next: string) {
    setInner(next);
    onValueChange?.(next);
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      {name && <input type="hidden" name={name} value={current} />}
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={ariaInvalid}
            aria-describedby={ariaDescribedBy}
            aria-label={ariaLabel}
            data-empty={!date}
            className={cn(
              "w-full justify-between font-normal data-[empty=true]:text-muted-foreground",
              className,
            )}
          />
        }
      >
        {date ? format(date, "dd MMM yyyy") : placeholder}
        <CalendarIcon
          data-icon="inline-end"
          className="text-muted-foreground"
        />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto gap-0 p-0">
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date ?? earliest ?? latest}
          disabled={
            earliest || latest
              ? [
                  ...(earliest ? [{ before: earliest }] : []),
                  ...(latest ? [{ after: latest }] : []),
                ]
              : undefined
          }
          captionLayout="dropdown"
          startMonth={new Date(fromYear, 0)}
          endMonth={new Date(toYear, 11)}
          onSelect={(next) => {
            if (next) commit(format(next, VALUE_FORMAT));
          }}
        />
        {clearable && date && (
          <div className="border-t p-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="w-full"
              onClick={() => commit("")}
            >
              Clear
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
