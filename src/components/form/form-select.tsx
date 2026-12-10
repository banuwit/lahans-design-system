"use client";

import { useState } from "react";

import { StatusBadge, type BadgeTone } from "@/components/status-badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/** Base UI treats `null` as "no value", so the clear entry needs a real value. */
const EMPTY_VALUE = "__empty__";

export interface FormSelectOption {
  value: string;
  label: string;
  /** Second line under the label in the list, e.g. an email. */
  description?: string;
  /** Shows the label as a `StatusBadge` of this tone, in the list and the trigger. */
  tone?: BadgeTone;
  /** Colored dot before the label (a `bg-*` class), in the list and the trigger. */
  dotClassName?: string;
  disabled?: boolean;
}

function OptionLabel({ option }: { option: FormSelectOption }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden
        className={cn("size-2 shrink-0 rounded-full", option.dotClassName)}
      />
      <span className="truncate">{option.label}</span>
    </span>
  );
}

export interface FormSelectProps {
  options: FormSelectOption[];
  /** Controlled value; `""` means nothing picked. */
  value?: string;
  /** Uncontrolled initial value; `""` means nothing picked. */
  defaultValue?: string;
  /** Fires with the picked value, or `""` when the clear entry is picked. */
  onValueChange?: (value: string) => void;
  /** Trigger text when nothing is picked. Default: "Select…". */
  placeholder?: string;
  /** Shows the picked option's `description` under its label in the trigger. */
  showDescription?: boolean;
  /** Adds an entry that clears the value, e.g. "No parent". */
  emptyLabel?: string;
  /** Submitted with the surrounding `<form>`; empty selection submits `""`. */
  name?: string;
  id?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-label"?: string;
}

/**
 * Form-field wrapper on shadcn `Select` that keeps the `""` = "nothing picked"
 * convention of native `<select>`, so values still round-trip through
 * `FormData` and controlled state.
 */
export function FormSelect({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select…",
  showDescription,
  emptyLabel,
  name,
  id,
  required,
  disabled,
  className,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
  "aria-label": ariaLabel,
}: FormSelectProps) {
  // Always controlled underneath: picking the clear entry must store `null`,
  // otherwise the hidden form input would submit the sentinel.
  const [inner, setInner] = useState(defaultValue ?? "");
  const current = value ?? inner;
  const picked = options.find((option) => option.value === current);
  const stacked = !!showDescription && !!picked?.description;
  const items = [
    ...(emptyLabel ? [{ value: EMPTY_VALUE, label: emptyLabel }] : []),
    ...options.map(({ value: optionValue, label }) => ({
      value: optionValue,
      label,
    })),
  ];

  return (
    <Select
      items={items}
      name={name}
      required={required}
      disabled={disabled}
      value={current === "" ? null : current}
      onValueChange={(next) => {
        const picked = !next || next === EMPTY_VALUE ? "" : next;
        setInner(picked);
        onValueChange?.(picked);
      }}
    >
      <SelectTrigger
        id={id}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        aria-label={ariaLabel}
        className={cn(
          "w-full",
          // Two lines, like an item in the list.
          stacked &&
            "py-1.5 data-[size=default]:h-auto data-[size=default]:min-h-8",
          className,
        )}
      >
        <SelectValue placeholder={placeholder}>
          {picked?.tone
            ? () => <StatusBadge tone={picked.tone}>{picked.label}</StatusBadge>
            : picked?.dotClassName
              ? () => <OptionLabel option={picked} />
              : stacked
                ? () => (
                    <span className="flex min-w-0 flex-col items-start gap-0.5 text-left">
                      <span className="max-w-full truncate">
                        {picked.label}
                      </span>
                      <span className="max-w-full truncate text-xs text-muted-foreground">
                        {picked.description}
                      </span>
                    </span>
                  )
                : undefined}
        </SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        {emptyLabel && (
          <SelectItem value={EMPTY_VALUE}>{emptyLabel}</SelectItem>
        )}
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
          >
            {option.description ? (
              <span className="flex flex-col gap-0.5">
                <span>{option.label}</span>
                <span className="text-xs text-muted-foreground">
                  {option.description}
                </span>
              </span>
            ) : option.tone ? (
              <StatusBadge tone={option.tone}>{option.label}</StatusBadge>
            ) : option.dotClassName ? (
              <OptionLabel option={option} />
            ) : (
              option.label
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
