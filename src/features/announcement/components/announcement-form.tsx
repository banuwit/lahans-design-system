"use client";

import { useId, useRef, useState } from "react";
import {
  CameraIcon,
  FileIcon,
  PlusIcon,
  UploadIcon,
  XIcon,
} from "lucide-react";

import { RequiredMark } from "@/components/form/required-mark";
import { FormDatePicker } from "@/components/form/form-date-picker";
import { FormSelect } from "@/components/form/form-select";
import type { CrudFormProps } from "@/components/crud/crud-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { Employee } from "@/features/employee/types/employee";
import { announcementSchema } from "../schemas/announcement.schema";
import type { Announcement, AnnouncementTarget } from "../types/announcement";
import {
  deliveryOptions,
  targetKindOptions,
  targetLabel,
  targetValueOptions,
  type AnnouncementTargetKind,
} from "../utils/announcement-options";
import { recipientIds } from "../utils/announcement-recipients";

const TITLE_MAX = 150;
const BODY_MAX = 5000;
const BANNER_MAX_BYTES = 1024 * 1024;

type Props = Pick<
  CrudFormProps<Announcement>,
  "record" | "onSave" | "onCancel" | "onDirty" | "error"
> & {
  today: string;
  employees: readonly Employee[];
};

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function FileRow({
  name,
  size,
  onRemove,
}: {
  name: string;
  size: number;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
      <FileIcon className="size-4 shrink-0 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate">{name}</span>
      <span className="text-xs text-muted-foreground tabular-nums">
        {formatSize(size)}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Remove ${name}`}
        onClick={onRemove}
      >
        <XIcon />
      </Button>
    </li>
  );
}

/**
 * Form pengumuman satu halaman: konten di kiri; banner, penerima, dan jadwal di kanan.
 * Memenuhi kontrak `CrudFormProps` (dirty, cancel, save) walau tidak memakai `CrudForm`.
 */
export function AnnouncementForm({
  record,
  today,
  employees,
  onSave,
  onCancel,
  onDirty,
  error,
}: Props) {
  const formId = useId();
  const [original] = useState(record);
  const [title, setTitle] = useState(original?.title ?? "");
  const [body, setBody] = useState(original?.body ?? "");
  const [attachments, setAttachments] = useState(original?.attachments ?? []);
  const [banner, setBanner] = useState(original?.banner ?? null);
  const [targets, setTargets] = useState<AnnouncementTarget[]>(
    original?.targets ?? [],
  );
  const [kind, setKind] = useState<AnnouncementTargetKind>("all");
  const [kindValue, setKindValue] = useState("");
  const [schedule, setSchedule] = useState<"now" | "later">(
    original && original.publishDate > today ? "later" : "now",
  );
  const [publishDate, setPublishDate] = useState(
    original?.publishDate ?? today,
  );
  const [endDate, setEndDate] = useState(original?.endDate ?? "");
  const [pinned, setPinned] = useState(original?.pinned ?? false);
  const [important, setImportant] = useState(original?.important ?? false);
  const [delivery, setDelivery] = useState(original?.delivery ?? "default");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const attachmentInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  const reach = recipientIds(targets, employees).length;

  function change<T>(setter: (value: T) => void) {
    return (value: T) => {
      setter(value);
      onDirty?.();
    };
  }

  function addTarget() {
    if (kind !== "all" && !kindValue) {
      setErrors((current) => ({ ...current, targets: "Pick a value first." }));
      return;
    }
    const next: AnnouncementTarget = {
      kind,
      value: kind === "all" ? "" : kindValue,
    };
    const exists = targets.some(
      (target) => target.kind === next.kind && target.value === next.value,
    );
    // "Semua karyawan" sudah mencakup target lain, jadi berdiri sendiri.
    const merged =
      next.kind === "all"
        ? [next]
        : [...targets.filter((target) => target.kind !== "all"), next];
    if (!exists || next.kind === "all") setTargets(merged);
    setKindValue("");
    setErrors(({ targets: _targets, ...rest }) => rest);
    onDirty?.();
  }

  async function submit(draft: boolean) {
    if (pending) return;
    const now = new Date().toISOString();
    const keepsPublishedDate = original && original.publishDate <= today;
    const result = announcementSchema.safeParse({
      id: original?.id ?? crypto.randomUUID(),
      createdAt: original?.createdAt ?? now,
      updatedAt: now,
      title,
      body,
      targets,
      publishDate:
        schedule === "later"
          ? publishDate
          : keepsPublishedDate
            ? original.publishDate
            : today,
      endDate,
      pinned,
      important,
      draft,
      delivery,
      attachments,
      banner,
      readBy: original?.readBy ?? [],
    });
    if (!result.success) {
      const next = Object.fromEntries(
        result.error.issues
          .reverse()
          .map((issue) => [String(issue.path[0]), issue.message]),
      );
      setErrors(next);
      const first = ["title", "body", "targets", "publishDate", "endDate"].find(
        (name) => next[name],
      );
      if (first) document.getElementById(`${formId}-${first}`)?.focus();
      return;
    }
    setErrors({});
    setPending(true);
    try {
      await onSave(result.data, original);
    } finally {
      setPending(false);
    }
  }

  const invalid = (name: string) => !!errors[name];
  const describedBy = (name: string) =>
    errors[name] ? `${formId}-${name}-error` : undefined;

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        void submit(false);
      }}
    >
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-6">
        <Card>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={invalid("title")}>
                <FieldLabel htmlFor={`${formId}-title`}>
                  Title <RequiredMark />
                </FieldLabel>
                <Input
                  id={`${formId}-title`}
                  value={title}
                  maxLength={TITLE_MAX}
                  disabled={pending}
                  placeholder="e.g. Jadwal libur akhir tahun"
                  aria-invalid={invalid("title")}
                  aria-describedby={describedBy("title")}
                  autoComplete="off"
                  onChange={(event) => change(setTitle)(event.target.value)}
                />
                <FieldDescription className="text-right tabular-nums">
                  {title.length}/{TITLE_MAX}
                </FieldDescription>
                {errors.title && (
                  <FieldError id={`${formId}-title-error`}>
                    {errors.title}
                  </FieldError>
                )}
              </Field>

              <Field data-invalid={invalid("body")}>
                <FieldLabel htmlFor={`${formId}-body`}>
                  Content <RequiredMark />
                  <span className="font-normal text-muted-foreground">
                    (required to publish)
                  </span>
                </FieldLabel>
                <Textarea
                  id={`${formId}-body`}
                  value={body}
                  maxLength={BODY_MAX}
                  disabled={pending}
                  className="min-h-56"
                  aria-invalid={invalid("body")}
                  aria-describedby={describedBy("body")}
                  onChange={(event) => change(setBody)(event.target.value)}
                />
                <FieldDescription className="flex justify-between gap-2">
                  <span>
                    Plain text; line breaks are kept. Bold and links aren’t
                    supported yet.
                  </span>
                  <span className="tabular-nums">
                    {body.length.toLocaleString("en-US")}/
                    {BODY_MAX.toLocaleString("en-US")}
                  </span>
                </FieldDescription>
                {errors.body && (
                  <FieldError id={`${formId}-body-error`}>
                    {errors.body}
                  </FieldError>
                )}
              </Field>

              <Field>
                <FieldLabel>Attachments</FieldLabel>
                <FieldDescription>
                  Files aren’t uploaded in this preview; only names are kept.
                </FieldDescription>
                {attachments.length > 0 && (
                  <ul className="flex flex-col gap-2">
                    {attachments.map((file, index) => (
                      <FileRow
                        key={`${file.name}-${index}`}
                        {...file}
                        onRemove={() =>
                          change(setAttachments)(
                            attachments.filter((_, i) => i !== index),
                          )
                        }
                      />
                    ))}
                  </ul>
                )}
                <input
                  ref={attachmentInput}
                  type="file"
                  multiple
                  hidden
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? []).map(
                      (file) => ({ name: file.name, size: file.size }),
                    );
                    event.target.value = "";
                    if (files.length)
                      change(setAttachments)([...attachments, ...files]);
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  disabled={pending}
                  onClick={() => attachmentInput.current?.click()}
                >
                  <UploadIcon data-icon="inline-start" />
                  Upload file
                </Button>
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>
          <Card>
            <CardContent>
              <Field data-invalid={invalid("banner")}>
                <FieldLabel>Notification banner image</FieldLabel>
                <FieldDescription>
                  Shown large in the notification, separate from attachments.
                  2:1 or 16:9, JPG/PNG, max 1 MB.
                </FieldDescription>
                {banner?.url && (
                  // eslint-disable-next-line @next/next/no-img-element -- data URL hasil unggah
                  <img
                    src={banner.url}
                    alt="Banner preview"
                    className="aspect-2/1 w-full rounded-lg border object-cover"
                  />
                )}
                {banner && (
                  <ul>
                    <FileRow {...banner} onRemove={() => change(setBanner)(null)} />
                  </ul>
                )}
                <input
                  ref={bannerInput}
                  type="file"
                  accept="image/png,image/jpeg"
                  hidden
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    event.target.value = "";
                    if (!file) return;
                    if (file.size > BANNER_MAX_BYTES) {
                      setErrors((current) => ({
                        ...current,
                        banner: "Image must be 1 MB or smaller.",
                      }));
                      return;
                    }
                    setErrors(({ banner: _banner, ...rest }) => rest);
                    // Data URL agar gambar tetap tampil selama data masih di localStorage.
                    const reader = new FileReader();
                    reader.onload = () =>
                      change(setBanner)({
                        name: file.name,
                        size: file.size,
                        url: String(reader.result),
                      });
                    reader.readAsDataURL(file);
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-fit"
                  disabled={pending}
                  onClick={() => bannerInput.current?.click()}
                >
                  <CameraIcon data-icon="inline-start" />
                  {banner ? "Replace image" : "Choose image"}
                </Button>
                {errors.banner && <FieldError>{errors.banner}</FieldError>}
              </Field>
            </CardContent>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardContent>
              <FieldGroup>
                <Field data-invalid={invalid("targets")}>
                  <FieldLabel htmlFor={`${formId}-targets`}>
                    Recipients <RequiredMark />
                  </FieldLabel>
                  <FieldDescription>
                    Recipients are the combination of all targets.
                  </FieldDescription>
                  {targets.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {targets.map((target) => (
                        <li
                          key={`${target.kind}-${target.value}`}
                          className="flex items-center gap-1 rounded-full border bg-muted/40 py-0.5 pr-1 pl-3 text-sm"
                        >
                          {targetLabel(target)}
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="size-6 rounded-full"
                            aria-label={`Remove ${targetLabel(target)}`}
                            onClick={() =>
                              change(setTargets)(
                                targets.filter((item) => item !== target),
                              )
                            }
                          >
                            <XIcon />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <FormSelect
                      id={`${formId}-targets`}
                      aria-label="Target type"
                      options={targetKindOptions}
                      value={kind}
                      disabled={pending}
                      className="w-40"
                      onValueChange={(next) => {
                        setKind((next || "all") as AnnouncementTargetKind);
                        setKindValue("");
                      }}
                    />
                    {kind !== "all" && (
                      <FormSelect
                        aria-label="Target value"
                        options={[...targetValueOptions[kind]]}
                        value={kindValue}
                        disabled={pending}
                        className="w-48"
                        placeholder="Select…"
                        onValueChange={setKindValue}
                      />
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      disabled={pending}
                      onClick={addTarget}
                    >
                      <PlusIcon data-icon="inline-start" />
                      Add target
                    </Button>
                  </div>
                  {errors.targets && (
                    <FieldError id={`${formId}-targets-error`}>
                      {errors.targets}
                    </FieldError>
                  )}
                  <Alert>
                    <AlertDescription>
                      <b className="block text-foreground">Estimated recipients</b>
                      {targets.length === 0
                        ? "Add a target to see the estimated recipients."
                        : `${reach} active employees.`}
                      <span className="mt-1.5 block text-xs">
                        The recipient list is locked when published; new
                        employees don’t receive it automatically.
                      </span>
                    </AlertDescription>
                  </Alert>
                </Field>

                <Field>
                  <FieldLabel>Publish schedule</FieldLabel>
                  <RadioGroup
                    value={schedule}
                    disabled={pending}
                    className="flex flex-row flex-wrap gap-4"
                    onValueChange={(next) =>
                      change(setSchedule)(next as "now" | "later")
                    }
                  >
                    {(
                      [
                        ["now", "Now"],
                        ["later", "Schedule"],
                      ] as const
                    ).map(([value, label]) => (
                      <label key={value} className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value={value} />
                        {label}
                      </label>
                    ))}
                  </RadioGroup>
                </Field>

                {schedule === "later" && (
                  <Field data-invalid={invalid("publishDate")}>
                    <FieldLabel htmlFor={`${formId}-publishDate`}>
                      Publish date <RequiredMark />
                    </FieldLabel>
                    <FormDatePicker
                      id={`${formId}-publishDate`}
                      value={publishDate}
                      minDate={today}
                      disabled={pending}
                      fromYear={new Date().getFullYear()}
                      toYear={new Date().getFullYear() + 5}
                      aria-invalid={invalid("publishDate")}
                      onValueChange={change(setPublishDate)}
                    />
                    {errors.publishDate && (
                      <FieldError>{errors.publishDate}</FieldError>
                    )}
                  </Field>
                )}

                <Field data-invalid={invalid("endDate")}>
                  <FieldLabel htmlFor={`${formId}-endDate`}>Ends on</FieldLabel>
                  <FormDatePicker
                    id={`${formId}-endDate`}
                    value={endDate}
                    clearable
                    disabled={pending}
                    fromYear={new Date().getFullYear() - 1}
                    toYear={new Date().getFullYear() + 5}
                    aria-invalid={invalid("endDate")}
                    onValueChange={change(setEndDate)}
                  />
                  <FieldDescription>
                    Leave empty to keep it up until you remove it.
                  </FieldDescription>
                  {errors.endDate && <FieldError>{errors.endDate}</FieldError>}
                </Field>

                <Field orientation="horizontal">
                  <Checkbox
                    id={`${formId}-pinned`}
                    checked={pinned}
                    disabled={pending}
                    onCheckedChange={(next) => change(setPinned)(next === true)}
                  />
                  <div className="flex flex-col gap-0.5">
                    <FieldLabel htmlFor={`${formId}-pinned`}>
                      Pin to top
                    </FieldLabel>
                    <FieldDescription>
                      Shown first in the employee announcement list.
                    </FieldDescription>
                  </div>
                </Field>

                <Field orientation="horizontal">
                  <Checkbox
                    id={`${formId}-important`}
                    checked={important}
                    disabled={pending}
                    onCheckedChange={(next) =>
                      change(setImportant)(next === true)
                    }
                  />
                  <div className="flex flex-col gap-0.5">
                    <FieldLabel htmlFor={`${formId}-important`}>
                      Mark as important
                    </FieldLabel>
                    <FieldDescription>
                      Gets a red label and is sent as a priority notification.
                    </FieldDescription>
                  </div>
                </Field>

                <Field>
                  <FieldLabel htmlFor={`${formId}-delivery`}>
                    When published, send to
                  </FieldLabel>
                  <FormSelect
                    id={`${formId}-delivery`}
                    options={deliveryOptions}
                    value={delivery}
                    disabled={pending}
                    onValueChange={(next) =>
                      change(setDelivery)(next as typeof delivery)
                    }
                  />
                </Field>
              </FieldGroup>
            </CardContent>
          </Card>
        </div>
      </div>

      {error && (
        <FieldError role="alert" className="text-right">
          {error}
        </FieldError>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => void submit(true)}
        >
          Save as draft
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          Save announcement
        </Button>
      </div>
    </form>
  );
}
