"use client";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { CrudSheet } from "./crud-sheet";

export function CrudDialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  finalFocus,
  wide,
  fixedFrame,
}: ComponentProps<typeof CrudSheet> & {
  /** Wider modal for long field groups; `"xl"` is wider still, for tables. */
  wide?: boolean | "xl";
  /**
   * The children own the layout: a `flex min-h-0 flex-1 flex-col` root with a scrolling
   * body and a footer that stays put (see `ProjectForm`, `CrudForm layout="dialog"`); the
   * dialog adds no padding around them. Without it the whole content scrolls as one body.
   * Either way the header stays in view.
   */
  fixedFrame?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        finalFocus={finalFocus}
        className={cn(
          "flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg",
          wide === "xl" ? "sm:max-w-4xl" : wide && "sm:max-w-2xl",
        )}
      >
        <DialogHeader className="shrink-0 p-6 pr-12 pb-4">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {fixedFrame ? (
          children
        ) : (
          <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">
            {children}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
