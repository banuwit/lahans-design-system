"use client";
import { RequiredMark } from "@/components/form/required-mark";
import { useId, useState, Fragment } from "react";
import type { z } from "zod";
import { FormDatePicker } from "@/components/form/form-date-picker";
import { FormSelect } from "@/components/form/form-select";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";
import { CrudInlinePanelHeader } from "./crud-inline-panel";
import { CrudSortableOptions } from "./crud-sortable-options";

export type CrudRecord = { id: string; createdAt: string; updatedAt: string };
export type CrudField<T> = {
  name: keyof T & string;
  label: string;
  /** `multiselect` shows `options` as a reorderable checkbox list and stores the picks, in the order shown, as a comma-separated string. */
  type?:
    | "text"
    | "email"
    /** Write-only secret: never prefilled, shown masked, `new-password` to stop browser autofill. */
    | "password"
    | "number"
    | "date"
    | "textarea"
    | "select"
    | "multiselect"
    | "boolean";
  options?: {
    value: string;
    label: string;
    /** Second line under the label in the list. */
    description?: string;
    /** Colored dot before the label (a `bg-*` class). */
    dotClassName?: string;
    parent?: string;
  }[];
  /** Optional `select` only: label of the empty choice. Default: "No parent". */
  emptyLabel?: string;
  /** Select field that narrows this one: only options whose `parent` matches stay. */
  dependsOn?: keyof T & string;
  description?: string;
  placeholder?: string;
  required?: boolean;
  /** Span the full width of a multi-column form. */
  wide?: boolean;
  /** Starts a new group of fields: a heading shown above this field. */
  section?: string;
  /** Shown but not editable, e.g. a value the system works out. */
  readOnly?: boolean;
  /** Optional text must be a hex color such as `#047857` when filled in. */
  format?: "hex-color";
  /** Show the field only while another field holds this value, e.g. a route path for pages. */
  showIf?: { field: keyof T & string; value: string };
  /** `multiselect` only: let users add, rename, and remove choices beyond `options`. */
  allowCustom?: boolean;
};
export type CrudFormProps<T> = {
  layout?: "default" | "panel" | "sheet" | "dialog";
  heading?: string;
  record?: T;
  onSave: (record: T, original?: T) => boolean | Promise<boolean>;
  onCancel: () => void;
  onDirty?: () => void;
  error?: string;
};

export function CrudForm<T extends CrudRecord>({
  record,
  defaults,
  fields,
  schema,
  onSave,
  onCancel,
  onDirty,
  error,
  layout = "default",
  heading,
  fieldsClassName,
  submitLabel = "Save",
}: CrudFormProps<T> & {
  defaults: Omit<T, keyof CrudRecord>;
  fields: CrudField<T>[];
  schema: z.ZodType<T>;
  /** Layout for the field list, e.g. a two-column grid on full pages. */
  fieldsClassName?: string;
  /** Text of the submit button, e.g. "Save employee". */
  submitLabel?: string;
}) {
  const formId = useId();
  const [original] = useState(record);
  // Live values of selects that other fields depend on.
  const [picked, setPicked] = useState<Record<string, string>>({});
  const initialValue = (name: keyof T & string) =>
    String(original?.[name] ?? defaults[name as keyof typeof defaults] ?? "");
  const currentValue = (name: keyof T & string) =>
    picked[name] ?? initialValue(name);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const actions = (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={onCancel}
      >
        Cancel
      </Button>
      <Button type="submit" disabled={pending}>
        {pending && <Spinner data-icon="inline-start" />}
        {submitLabel}
      </Button>
    </>
  );
  return (
    <form
      noValidate
      className={cn(
        "flex flex-col",
        layout === "panel"
          ? "h-full min-h-0"
          : layout === "sheet" || layout === "dialog"
            ? "min-h-0 flex-1"
            : "gap-6 max-sm:pb-16",
      )}
      onChange={onDirty}
      onSubmit={async (event) => {
        event.preventDefault();
        if (pending) return;
        const form = event.currentTarget;
        const formData = new FormData(form);
        const values = Object.fromEntries(
          fields.map((field) => [
            field.name,
            field.type === "boolean"
              ? formData.get(field.name) === "on"
              : field.type === "multiselect"
                ? formData.getAll(field.name).join(",")
                : field.type === "number"
                  ? formData.get(field.name) === ""
                    ? NaN
                    : Number(formData.get(field.name))
                  : String(formData.get(field.name) ?? ""),
          ]),
        );
        const now = new Date().toISOString();
        const result = schema.safeParse({
          ...defaults,
          ...original,
          ...values,
          id: original?.id ?? crypto.randomUUID(),
          createdAt: original?.createdAt ?? now,
          updatedAt: now,
        });
        if (!result.success) {
          const next = Object.fromEntries(
            result.error.issues.map((issue) => [
              String(issue.path[0]),
              issue.message,
            ]),
          );
          setErrors(next);
          const invalid = fields.find((field) => next[field.name]);
          if (invalid)
            document.getElementById(`${formId}-${invalid.name}`)?.focus();
          return;
        }
        setErrors({});
        setSubmitError("");
        setPending(true);
        try {
          await onSave(result.data, original);
        } catch (error) {
          // API errors carry a stable message and, for validation/conflicts, messages per field.
          const details = (error as { details?: Record<string, string[]> | null }).details;
          if (details) {
            const next = Object.fromEntries(
              Object.entries(details)
                .filter(([name]) => fields.some((field) => field.name === name))
                .map(([name, messages]) => [name, messages[0] ?? "Invalid value."]),
            );
            setErrors(next);
            const invalid = fields.find((field) => next[field.name]);
            if (invalid) document.getElementById(`${formId}-${invalid.name}`)?.focus();
          }
          setSubmitError(
            error instanceof Error && error.message ? error.message : "Could not save changes. Try again.",
          );
        } finally {
          setPending(false);
        }
      }}
    >
      {layout === "panel" && (
        <CrudInlinePanelHeader title={heading ?? "Form"} actions={actions} />
      )}
      <FieldGroup
        className={cn(
          fieldsClassName,
          (layout === "sheet" || layout === "dialog") &&
            "min-h-0 flex-1 overflow-y-auto overscroll-contain p-6",
          layout === "panel" &&
            "relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))] scroll-py-4 md:p-6 [&>[data-slot=field]]:shrink-0 [&_[data-slot=input]]:min-h-11 [&_[data-slot=input]]:text-base [&_select]:min-h-11 [&_select]:text-base [&_textarea]:text-base [&_label]:min-h-6 [&_[role=switch]]:after:-inset-y-3.5 md:[&_[data-slot=input]]:min-h-8 md:[&_[data-slot=input]]:text-sm md:[&_select]:min-h-8 md:[&_select]:text-sm md:[&_textarea]:text-sm",
        )}
      >
        {fields.map((field) => {
          if (
            field.showIf &&
            currentValue(field.showIf.field) !== field.showIf.value
          )
            return null;
          const id = `${formId}-${field.name}`;
          const value =
            original?.[field.name] ??
            defaults[field.name as keyof typeof defaults];
          const props = {
            id,
            name: field.name,
            disabled: pending,
            "aria-invalid": !!errors[field.name],
            "aria-describedby": errors[field.name]
              ? `${id}-error`
              : field.description
                ? `${id}-help`
                : undefined,
            required: field.required,
          };
          return (
            <Fragment key={field.name}>
              {field.section && (
                <h3 className="font-heading text-sm font-semibold not-first:border-t not-first:pt-6 sm:col-span-full">
                  {field.section}
                </h3>
              )}
            <Field
              data-invalid={!!errors[field.name]}
              orientation={
                layout === "panel" && field.type === "boolean"
                  ? "horizontal"
                  : "vertical"
              }
              className={cn(
                layout === "panel" &&
                  field.type === "boolean" &&
                  "relative min-h-11",
                field.wide && "sm:col-span-full",
              )}
            >
              <FieldLabel
                id={`${id}-label`}
                htmlFor={field.type === "multiselect" ? undefined : id}
              >
                {field.label}
                {field.required && <RequiredMark />}
              </FieldLabel>
              {field.type === "select" ? (
                <FormSelect
                  {...props}
                  // Remount when the parent changes so a stale pick is dropped.
                  key={field.dependsOn ? currentValue(field.dependsOn) : "self"}
                  options={
                    field.dependsOn
                      ? (field.options ?? []).filter(
                          (option) =>
                            option.parent === currentValue(field.dependsOn!),
                        )
                      : (field.options ?? [])
                  }
                  defaultValue={
                    field.dependsOn &&
                    currentValue(field.dependsOn) !==
                      initialValue(field.dependsOn)
                      ? ""
                      : String(value ?? "")
                  }
                  disabled={
                    pending ||
                    (!!field.dependsOn && !currentValue(field.dependsOn))
                  }
                  placeholder={
                    field.required ? "Select…" : (field.emptyLabel ?? "No parent")
                  }
                  emptyLabel={
                    field.required ? undefined : (field.emptyLabel ?? "No parent")
                  }
                  onValueChange={(next) => {
                    setPicked((current) => ({
                      ...current,
                      [field.name]: next,
                    }));
                    onDirty?.();
                  }}
                />
              ) : field.type === "multiselect" ? (
                <CrudSortableOptions
                  id={id}
                  labelledBy={`${id}-label`}
                  name={field.name}
                  options={field.options ?? []}
                  allowCustom={field.allowCustom}
                  selected={String(value ?? "")
                    .split(",")
                    .filter(Boolean)}
                  disabled={pending}
                  onChange={onDirty}
                />
              ) : field.type === "boolean" ? (
                <Switch
                  {...props}
                  defaultChecked={Boolean(value)}
                  onCheckedChange={onDirty}
                />
              ) : field.type === "date" ? (
                <FormDatePicker
                  id={props.id}
                  name={props.name}
                  disabled={props.disabled}
                  aria-invalid={props["aria-invalid"]}
                  aria-describedby={props["aria-describedby"]}
                  defaultValue={String(value ?? "")}
                  clearable={!field.required}
                  fromYear={1900}
                  toYear={new Date().getFullYear() + 10}
                  onValueChange={() => onDirty?.()}
                />
              ) : field.type === "textarea" ? (
                <Textarea
                  {...props}
                  defaultValue={String(value ?? "")}
                  placeholder={field.placeholder}
                  rows={4}
                />
              ) : (
                <Input
                  {...props}
                  type={field.type ?? "text"}
                  readOnly={field.readOnly}
                  className={field.readOnly ? "bg-muted" : undefined}
                  defaultValue={field.type === "password" ? "" : String(value ?? "")}
                  placeholder={field.placeholder}
                  autoComplete={
                    field.type === "email"
                      ? "email"
                      : field.type === "password"
                        ? "new-password"
                        : "off"
                  }
                />
              )}
              {field.description && (
                <FieldDescription id={`${id}-help`}>
                  {field.description}
                </FieldDescription>
              )}
              {errors[field.name] && (
                <FieldError id={`${id}-error`}>{errors[field.name]}</FieldError>
              )}
            </Field>
            </Fragment>
          );
        })}
      </FieldGroup>
      {(layout !== "panel" || error || submitError) && (
        <div
          data-slot="crud-form-actions"
          className={cn(
            "flex shrink-0 flex-wrap justify-end gap-2",
            // Ponsel: bilah aksi menempel di bawah layar (Card ber-overflow-hidden, jadi fixed bukan sticky).
            layout === "default" &&
              "max-sm:fixed max-sm:inset-x-2 max-sm:bottom-[calc(var(--mobile-nav-height,env(safe-area-inset-bottom,0px))+0.5rem)] max-sm:z-10 max-sm:rounded-xl max-sm:border max-sm:bg-card max-sm:p-2 max-sm:shadow-lg max-sm:[&>button]:flex-1",
            (layout === "sheet" || layout === "dialog") &&
              "border-t bg-muted/30 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6",
            layout === "panel" &&
              "border-t bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] md:p-6",
          )}
        >
          {(error || submitError) && (
            <FieldError className="w-full" role="alert">
              {error || submitError}
            </FieldError>
          )}
          {layout !== "panel" && actions}
        </div>
      )}
    </form>
  );
}
