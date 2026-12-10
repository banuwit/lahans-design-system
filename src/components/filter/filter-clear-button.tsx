"use client";

import { XIcon } from "lucide-react";
import type * as React from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { FILTER_CLEAR_ICON } from "./trigger-styles";

/**
 * Wraps a single-pick filter trigger and lays a clear (×) icon over its chevron once a
 * value is picked, so one click removes the filter. The icon is a sibling of the trigger
 * because a button inside a button is invalid. Give the trigger `FILTER_TRIGGER_CLEARABLE`
 * so its own chevron hides and its text leaves room for the icon.
 */
export function FilterClearable({
  name,
  onClear,
  disabled,
  className,
  children,
}: {
  /** Filter name, read as "Clear <name>". */
  name: string;
  onClear: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("relative inline-flex", className)}>
      {children}
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={`Clear ${name}`}
        disabled={disabled}
        className={cn("absolute inset-y-0 right-1 my-auto", FILTER_CLEAR_ICON)}
        onClick={onClear}
      >
        <XIcon />
      </Button>
    </div>
  );
}
