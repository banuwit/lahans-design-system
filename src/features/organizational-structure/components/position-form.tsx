"use client";

import { useId, useState, type FormEvent } from "react";
import { PlusIcon, XIcon } from "lucide-react";

import { CrudInlinePanel } from "@/components/crud/crud-inline-panel";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";

import { positionDraftSchema } from "../schemas/org-position.schema";
import type { PositionDraft } from "../types/organizational-structure";

type HolderRow = { key: string; name: string; note: string; photo?: string };

export type ParentOption = { id: string; label: string };

/**
 * Create / edit form of one position, shown in the inline panel beside the
 * chart. "Reports to" moves the position without dragging, so the structure
 * stays editable by keyboard and on a phone.
 */
export function PositionFormPanel({
  title,
  initial,
  parentOptions,
  levels,
  submitLabel,
  error,
  onSubmit,
  onCancel,
}: {
  title: string;
  initial: PositionDraft;
  /** Positions that can be the manager; empty for the top position. */
  parentOptions: ParentOption[];
  /** Grades already used in this structure, offered as suggestions. */
  levels: string[];
  submitLabel: string;
  error?: string;
  onSubmit: (draft: PositionDraft) => void;
  onCancel: () => void;
}) {
  const formId = useId();
  const [draft, setDraft] = useState(initial);
  const [rows, setRows] = useState<HolderRow[]>(() =>
    initial.holders.map((holder, index) => ({
      key: `holder-${index}`,
      name: holder.name,
      note: holder.note ?? "",
      photo: holder.photo,
    })),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isTop = parentOptions.length === 0;

  /** A field's message goes away as soon as the field is edited. */
  function clearErrors(prefix: string) {
    setErrors((current) =>
      Object.fromEntries(
        Object.entries(current).filter(([key]) => !key.startsWith(prefix)),
      ),
    );
  }

  function setRow(key: string, patch: Partial<HolderRow>) {
    clearErrors("holders");
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...patch } : row)),
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const result = positionDraftSchema.safeParse({
      ...draft,
      holders: rows.map(({ name, note, photo }) => ({ name, note, photo })),
    });
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const issue of result.error.issues) {
        next[issue.path.join(".")] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    onSubmit(result.data);
  }

  return (
    <CrudInlinePanel
      title={title}
      actions={
        <>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button type="submit" form={formId}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form
        id={formId}
        noValidate
        onSubmit={submit}
        className="flex flex-col gap-4 p-4"
      >
        {error && (
          <FieldError role="alert">{error}</FieldError>
        )}
        <Field data-invalid={errors.title ? true : undefined}>
          <FieldLabel htmlFor={`${formId}-title`}>Position title *</FieldLabel>
          <Input
            id={`${formId}-title`}
            value={draft.title}
            onChange={(event) => {
              clearErrors("title");
              setDraft({ ...draft, title: event.target.value });
            }}
            placeholder="e.g. Finance Supervisor"
            maxLength={80}
            required
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? `${formId}-title-error` : undefined}
          />
          {errors.title && (
            <FieldError id={`${formId}-title-error`}>{errors.title}</FieldError>
          )}
        </Field>

        <Field data-invalid={errors.level ? true : undefined}>
          <FieldLabel htmlFor={`${formId}-level`}>Job grade</FieldLabel>
          <Input
            id={`${formId}-level`}
            value={draft.level ?? ""}
            onChange={(event) => {
              clearErrors("level");
              setDraft({ ...draft, level: event.target.value });
            }}
            placeholder="e.g. Manager, SPV"
            maxLength={40}
            list={`${formId}-levels`}
            aria-invalid={errors.level ? true : undefined}
          />
          <datalist id={`${formId}-levels`}>
            {levels.map((level) => (
              <option key={level} value={level} />
            ))}
          </datalist>
          {errors.level && <FieldError>{errors.level}</FieldError>}
        </Field>

        {!isTop && (
          <>
            <Field>
              <FieldLabel htmlFor={`${formId}-parent`}>Reports to *</FieldLabel>
              <NativeSelect
                id={`${formId}-parent`}
                value={draft.parentId ?? ""}
                onChange={(event) =>
                  setDraft({ ...draft, parentId: event.target.value })
                }
              >
                {parentOptions.map((option) => (
                  <NativeSelectOption key={option.id} value={option.id}>
                    {option.label}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>

            <Field orientation="horizontal">
              <FieldContent>
                <FieldLabel htmlFor={`${formId}-staff`}>
                  Staff position
                </FieldLabel>
                <FieldDescription>
                  Supports its manager (e.g. a secretary): drawn beside the
                  line with a dashed border.
                </FieldDescription>
              </FieldContent>
              <Switch
                id={`${formId}-staff`}
                checked={draft.staff}
                onCheckedChange={(staff) => setDraft({ ...draft, staff })}
              />
            </Field>
          </>
        )}

        <FieldSet className="gap-3">
          <FieldLegend variant="label">Held by ({rows.length})</FieldLegend>
          <FieldDescription>
            Leave empty to show the position as vacant.
          </FieldDescription>
          {rows.length > 0 && (
            <ul className="flex flex-col gap-2">
              {rows.map((row, index) => {
                const nameError = errors[`holders.${index}.name`];
                const noteError = errors[`holders.${index}.note`];
                return (
                  <li key={row.key} className="flex flex-col gap-1">
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,0.7fr)_auto] items-center gap-2">
                      <Input
                        value={row.name}
                        onChange={(event) =>
                          setRow(row.key, { name: event.target.value })
                        }
                        placeholder="Full name"
                        maxLength={80}
                        aria-label={`Person ${index + 1} name`}
                        aria-invalid={nameError ? true : undefined}
                      />
                      <Input
                        value={row.note}
                        onChange={(event) =>
                          setRow(row.key, { note: event.target.value })
                        }
                        placeholder="Area (optional)"
                        maxLength={60}
                        aria-label={`Person ${index + 1} area`}
                        aria-invalid={noteError ? true : undefined}
                      />
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Remove person ${index + 1}`}
                        title="Remove"
                        onClick={() => {
                          clearErrors("holders");
                          setRows((current) =>
                            current.filter((item) => item.key !== row.key),
                          );
                        }}
                      >
                        <XIcon />
                      </Button>
                    </div>
                    {(nameError || noteError) && (
                      <FieldError>{nameError || noteError}</FieldError>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {errors.holders && <FieldError>{errors.holders}</FieldError>}
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() =>
              setRows((current) => [
                ...current,
                { key: crypto.randomUUID(), name: "", note: "" },
              ])
            }
          >
            <PlusIcon data-icon="inline-start" />
            Add person
          </Button>
        </FieldSet>
      </form>
    </CrudInlinePanel>
  );
}
