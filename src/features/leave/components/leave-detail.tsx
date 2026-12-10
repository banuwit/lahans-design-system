"use client";

import { useState } from "react";
import { CheckIcon, PencilIcon, Trash2Icon, XIcon } from "lucide-react";

import { PersonAvatar } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { LeaveRow } from "../types/leave";
import { formatDateTime, formatPeriod } from "../utils/leave-dates";
import {
  statusLabels,
  statusTones,
  typeDotClasses,
  typeLabels,
} from "../utils/leave-options";

/**
 * Isi dialog detail: data pengajuan dan, selama Pending, catatan reviewer
 * dengan tombol Approve/Reject di footer.
 */
export function LeaveDetail({
  row,
  error,
  initialFocus,
  onApprove,
  onReject,
  onEdit,
  onDelete,
}: {
  row: LeaveRow;
  error: string;
  /** "reject" memfokuskan catatan, mis. saat dibuka dari aksi Reject di tabel. */
  initialFocus?: "reject";
  onApprove: (note: string) => void;
  onReject: (note: string) => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const reviewable = row.status === "pending";
  const facts = [
    {
      label: "Leave type",
      value: (
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className={cn("size-2 rounded-full", typeDotClasses[row.type])}
          />
          {typeLabels[row.type]}
        </span>
      ),
    },
    { label: "Period", value: formatPeriod(row.startDate, row.endDate) },
    {
      label: "Working days",
      value: `${row.days} ${row.days === 1 ? "day" : "days"}`,
    },
    { label: "Submitted", value: formatDateTime(row.createdAt) },
  ];

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto p-6">
        <div className="flex items-center gap-3">
          <PersonAvatar name={row.employee.name} size="lg" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{row.employee.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              <span className="tabular-nums">{row.employee.code}</span>
              {row.employee.position && ` · ${row.employee.position}`}
              {row.employee.branch && ` · ${row.employee.branch}`}
            </p>
          </div>
          <StatusBadge tone={statusTones[row.status]}>
            {statusLabels[row.status]}
          </StatusBadge>
        </div>

        <dl className="grid grid-cols-2 gap-4">
          {facts.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-1">
              <dt className="text-xs text-muted-foreground">{fact.label}</dt>
              <dd className="text-sm tabular-nums">{fact.value}</dd>
            </div>
          ))}
          <div className="col-span-2 flex flex-col gap-1">
            <dt className="text-xs text-muted-foreground">Reason</dt>
            <dd className="text-sm break-words whitespace-pre-line">
              {row.reason}
            </dd>
          </div>
        </dl>

        {row.status !== "pending" && (
          <section
            aria-label="Review"
            className={cn(
              "rounded-lg border p-4 text-sm",
              row.status === "approved"
                ? "border-emerald-200 bg-emerald-50/60 dark:border-emerald-900 dark:bg-emerald-950/40"
                : "border-rose-200 bg-rose-50/60 dark:border-rose-900 dark:bg-rose-950/40",
            )}
          >
            <p className="font-medium">
              {statusLabels[row.status]}
              {row.reviewedAt && (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  on {formatDateTime(row.reviewedAt)}
                </span>
              )}
            </p>
            {row.reviewNote && (
              <p className="mt-1 whitespace-pre-line">{row.reviewNote}</p>
            )}
          </section>
        )}

        {reviewable && (
          <Field data-invalid={!!noteError || undefined}>
            <FieldLabel htmlFor="leave-review-note">
              Note to employee
            </FieldLabel>
            <Textarea
              id="leave-review-note"
              value={note}
              autoFocus={initialFocus === "reject"}
              aria-invalid={!!noteError || undefined}
              aria-describedby="leave-review-note-help"
              onChange={(event) => {
                setNote(event.target.value);
                setNoteError("");
              }}
              placeholder="Optional when approving, required when rejecting."
            />
            <FieldDescription id="leave-review-note-help">
              {noteError || "Shown to the employee with your decision."}
            </FieldDescription>
          </Field>
        )}

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>

      {reviewable && (
        <div className="flex flex-wrap items-center gap-2 border-t p-4">
          <Button variant="ghost" onClick={onEdit}>
            <PencilIcon data-icon="inline-start" /> Edit
          </Button>
          <Button
            variant="ghost"
            className="text-destructive hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2Icon data-icon="inline-start" /> Delete
          </Button>
          <div className="ml-auto flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                if (!note.trim()) {
                  setNoteError(
                    "Add a note so the employee knows why it was rejected.",
                  );
                  document.getElementById("leave-review-note")?.focus();
                  return;
                }
                onReject(note);
              }}
            >
              <XIcon data-icon="inline-start" /> Reject
            </Button>
            <Button onClick={() => onApprove(note)}>
              <CheckIcon data-icon="inline-start" /> Approve
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
