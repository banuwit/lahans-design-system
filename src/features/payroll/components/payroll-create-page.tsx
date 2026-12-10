"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, UsersRoundIcon, XIcon } from "lucide-react";

import { CrudPage } from "@/components/crud/crud-page";
import { FormCombobox } from "@/components/form/form-combobox";
import { FormDatePicker } from "@/components/form/form-date-picker";
import { FormSelect } from "@/components/form/form-select";
import { RequiredMark } from "@/components/form/required-mark";
import { StatusBadge } from "@/components/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { Employee } from "@/features/employee/types/employee";
import {
  EMPLOYEE_GRADES,
  branchLabels,
  branchOptions,
  gradeLabels,
} from "@/features/employee/utils/employee-options";
import { useToday } from "@/hooks/use-today";
import { usePayroll } from "../hooks/use-payroll";
import type { PayrollBatch } from "../types/payroll";
import { buildSlip } from "../utils/payroll-calc";
import { periodLabel } from "../utils/payroll-format";
import {
  MONTH_LABELS,
  PAYROLL_AUTO_PROCESSES,
  PAYROLL_BASE_PATH,
  PAYROLL_SCOPES,
  autoProcessLabels,
  batchPath,
  scopeLabels,
  type PayrollAutoProcess,
  type PayrollScope,
} from "../utils/payroll-options";
import { countWorkDays, defaultPeriod } from "../utils/payroll-period";

// Item aktif memakai warna secondary, sama seperti filter status di daftar.
const activeToggle =
  "aria-pressed:bg-primary/12 aria-pressed:text-secondary-foreground aria-pressed:hover:bg-primary/12 aria-pressed:hover:text-secondary-foreground dark:aria-pressed:bg-primary/20 dark:aria-pressed:hover:bg-primary/20";

type Grade = Employee["grade"];
type Branch = PayrollBatch["branch"];

const monthOptions = MONTH_LABELS.map((label, index) => ({
  value: String(index + 1).padStart(2, "0"),
  label,
}));

/** Halaman Proses Gaji baru. */
export function PayrollCreatePage() {
  const { rows, employees, ready, error, commit } = usePayroll();
  const today = useToday();

  return (
    <CrudPage
      title="New payroll run"
      currentPage="New run"
      actions={
        <Button variant="outline" nativeButton={false} render={<Link href={PAYROLL_BASE_PATH} />}>
          <ArrowLeftIcon data-icon="inline-start" />
          Back
        </Button>
      }
    >
      {!ready || !today ? (
        <Skeleton className="h-96" />
      ) : (
        <PayrollForm
          today={today}
          existing={rows.map((row) => row.id)}
          employees={employees}
          error={error}
          commit={commit}
        />
      )}
    </CrudPage>
  );
}

/** Bulan pertama mulai bulan ini yang belum diproses. */
function firstFreeMonth(today: string, existing: readonly string[]) {
  let year = Number(today.slice(0, 4));
  let month = Number(today.slice(5, 7));
  while (existing.includes(`${year}${String(month).padStart(2, "0")}`)) {
    month = month === 12 ? 1 : month + 1;
    if (month === 1) year++;
  }
  return { year, month };
}

function PayrollForm({
  today,
  existing,
  employees,
  error,
  commit,
}: {
  today: string;
  existing: readonly string[];
  employees: readonly Employee[];
  error: string;
  commit: ReturnType<typeof usePayroll>["commit"];
}) {
  const router = useRouter();
  const formId = useId();
  const initial = firstFreeMonth(today, existing);
  const initialPeriod = defaultPeriod(initial.year, initial.month);
  const thisYear = Number(today.slice(0, 4));

  const [year, setYear] = useState(String(initial.year));
  const [month, setMonth] = useState(String(initial.month).padStart(2, "0"));
  const [title, setTitle] = useState(`Payroll for ${periodLabel(`${year}${month}`)}`);
  const [titleTouched, setTitleTouched] = useState(false);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [scope, setScope] = useState<PayrollScope>("all");
  const [selected, setSelected] = useState<string[]>([]);
  const [branch, setBranch] = useState<Branch>("");
  const [processDate, setProcessDate] = useState(today);
  const [periodStart, setPeriodStart] = useState(initialPeriod.start);
  const [periodEnd, setPeriodEnd] = useState(initialPeriod.end);
  const [workDays, setWorkDays] = useState(String(countWorkDays(initialPeriod.start, initialPeriod.end)));
  const [autoProcess, setAutoProcess] = useState<PayrollAutoProcess[]>(["attendance"]);
  const [submitted, setSubmitted] = useState(false);

  const active = useMemo(
    () => employees.filter((employee) => employee.status === "active"),
    [employees],
  );
  const matching = active.filter(
    (employee) =>
      (grades.length === 0 || grades.includes(employee.grade)) &&
      (scope === "all" ||
        (scope === "selected" && selected.includes(employee.id)) ||
        (scope === "branch" && !!branch && employee.branch === branch)),
  );

  const id = `${year}${month}`;
  const days = Number(workDays);
  const errors = {
    title: title.trim() ? "" : "Enter a title.",
    period: existing.includes(id) ? `A payroll run for ${periodLabel(id)} already exists.` : "",
    selected: scope === "selected" && selected.length === 0 ? "Select at least one employee." : "",
    branch: scope === "branch" && !branch ? "Select a branch." : "",
    processDate: processDate ? "" : "Enter a process date.",
    periodRange:
      !periodStart || !periodEnd
        ? "Enter a work period."
        : periodStart > periodEnd
          ? "The end date must be on or after the start date."
          : "",
    workDays: Number.isInteger(days) && days >= 1 && days <= 31 ? "" : "Enter 1–31 days.",
    matching: matching.length === 0 ? "No active employees match this selection." : "",
  };
  const show = (key: keyof typeof errors) => (submitted ? errors[key] : "");
  const hasErrors = Object.values(errors).some(Boolean);

  function changePeriodMonth(nextYear: string, nextMonth: string) {
    setYear(nextYear);
    setMonth(nextMonth);
    const period = defaultPeriod(Number(nextYear), Number(nextMonth));
    setPeriodStart(period.start);
    setPeriodEnd(period.end);
    setWorkDays(String(countWorkDays(period.start, period.end)));
    if (!titleTouched) setTitle(`Payroll for ${periodLabel(`${nextYear}${nextMonth}`)}`);
  }

  function changeRange(start: string, end: string) {
    setPeriodStart(start);
    setPeriodEnd(end);
    if (start && end && start <= end) setWorkDays(String(countWorkDays(start, end)));
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitted(true);
    if (hasErrors) return;
    const now = new Date().toISOString();
    const ok = commit({
      type: "create",
      record: {
        id,
        title: title.trim(),
        processDate,
        periodStart,
        periodEnd,
        workDays: days,
        scope,
        grades,
        branch: scope === "branch" ? branch : "",
        autoProcess,
        active: false,
        slips: matching.map((employee) => buildSlip(employee, days)),
        createdAt: now,
        updatedAt: now,
      },
    });
    if (ok) router.push(batchPath(id));
  }

  const employeeOptions = active
    .filter((employee) => !selected.includes(employee.id))
    .map((employee) => ({ value: employee.id, label: employee.name, description: employee.employeeId }));
  const yearOptions = [thisYear - 1, thisYear, thisYear + 1].map((value) => ({
    value: String(value),
    label: String(value),
  }));

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={!!show("title")}>
                <FieldLabel htmlFor={`${formId}-title`}>
                  Title <RequiredMark />
                </FieldLabel>
                <Input
                  id={`${formId}-title`}
                  value={title}
                  maxLength={150}
                  aria-invalid={!!show("title")}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    setTitleTouched(true);
                  }}
                />
                {show("title") && <FieldError>{show("title")}</FieldError>}
              </Field>

              <Field>
                <FieldLabel>Employee grade</FieldLabel>
                <ToggleGroup
                  aria-label="Employee grade"
                  multiple
                  variant="outline"
                  size="sm"
                  className="flex-wrap"
                  value={grades.length ? grades : ["all"]}
                  onValueChange={(values) => {
                    // "Semua" baru dipilih → kosongkan; golongan dipilih → buang "Semua".
                    const picked = values.at(-1) === "all" ? [] : values.filter((value) => value !== "all");
                    setGrades(picked as Grade[]);
                  }}
                >
                  <ToggleGroupItem value="all" className={activeToggle}>All grades</ToggleGroupItem>
                  {EMPLOYEE_GRADES.map((grade) => (
                    <ToggleGroupItem key={grade} value={grade} className={activeToggle}>
                      {gradeLabels[grade]}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </Field>

              <Field>
                <FieldLabel>Processing type</FieldLabel>
                <RadioGroup
                  value={scope}
                  className="flex flex-row flex-wrap gap-4"
                  onValueChange={(next) => setScope(next as PayrollScope)}
                >
                  {PAYROLL_SCOPES.map((value) => (
                    <label key={value} className="flex items-center gap-2 text-sm">
                      <RadioGroupItem value={value} />
                      {scopeLabels[value]}
                    </label>
                  ))}
                </RadioGroup>
              </Field>

              {scope === "selected" && (
                <Field data-invalid={!!show("selected")}>
                  <FieldLabel htmlFor={`${formId}-employees`}>
                    Employee name <RequiredMark />
                  </FieldLabel>
                  {selected.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {selected.map((employeeId) => {
                        const employee = active.find((item) => item.id === employeeId);
                        return (
                          <li
                            key={employeeId}
                            className="flex items-center gap-1 rounded-full border bg-muted/40 py-0.5 pr-1 pl-3 text-sm"
                          >
                            {employee?.name ?? employeeId}
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              className="size-6 rounded-full"
                              aria-label={`Remove ${employee?.name ?? employeeId}`}
                              onClick={() => setSelected(selected.filter((item) => item !== employeeId))}
                            >
                              <XIcon />
                            </Button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  <FormCombobox
                    id={`${formId}-employees`}
                    options={employeeOptions}
                    value=""
                    placeholder="Add employee…"
                    searchPlaceholder="Search by name or employee ID…"
                    emptyMessage="No employees found."
                    aria-invalid={!!show("selected")}
                    onValueChange={(value) => {
                      if (value) setSelected([...selected, value]);
                    }}
                  />
                  {show("selected") && <FieldError>{show("selected")}</FieldError>}
                </Field>
              )}

              {scope === "branch" && (
                <Field data-invalid={!!show("branch")}>
                  <FieldLabel htmlFor={`${formId}-branch`}>
                    Branch <RequiredMark />
                  </FieldLabel>
                  <FormSelect
                    id={`${formId}-branch`}
                    options={branchOptions}
                    value={branch}
                    placeholder="Select a branch…"
                    aria-invalid={!!show("branch")}
                    onValueChange={(value) => setBranch(value as Branch)}
                  />
                  {show("branch") && <FieldError>{show("branch")}</FieldError>}
                </Field>
              )}

              <Field data-invalid={!!show("processDate")}>
                <FieldLabel htmlFor={`${formId}-processDate`}>
                  Process date <RequiredMark />
                </FieldLabel>
                <FormDatePicker
                  id={`${formId}-processDate`}
                  value={processDate}
                  fromYear={thisYear - 1}
                  toYear={thisYear + 1}
                  placeholder="Select a date"
                  aria-invalid={!!show("processDate")}
                  onValueChange={setProcessDate}
                />
                {show("processDate") && <FieldError>{show("processDate")}</FieldError>}
              </Field>
            </FieldGroup>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <FieldGroup>
              <Field data-invalid={!!show("period")}>
                <FieldLabel htmlFor={`${formId}-month`}>
                  Month / year <RequiredMark />
                </FieldLabel>
                <div className="flex gap-2">
                  <FormSelect
                    id={`${formId}-month`}
                    aria-label="Month"
                    className="flex-1"
                    options={monthOptions}
                    value={month}
                    onValueChange={(value) => value && changePeriodMonth(year, value)}
                  />
                  <FormSelect
                    aria-label="Year"
                    className="w-28"
                    options={yearOptions}
                    value={year}
                    onValueChange={(value) => value && changePeriodMonth(value, month)}
                  />
                </div>
                {errors.period && (
                  <FieldError>
                    {errors.period}{" "}
                    <Link href={batchPath(id)} className="underline underline-offset-2">
                      Open payroll run
                    </Link>
                  </FieldError>
                )}
              </Field>

              <Field data-invalid={!!show("periodRange")}>
                <FieldLabel htmlFor={`${formId}-periodStart`}>
                  Work period <RequiredMark />
                </FieldLabel>
                <div className="flex flex-wrap items-center gap-2">
                  <FormDatePicker
                    id={`${formId}-periodStart`}
                    aria-label="Period start date"
                    className="min-w-40 flex-1"
                    value={periodStart}
                    fromYear={thisYear - 1}
                    toYear={thisYear + 1}
                    onValueChange={(value) => changeRange(value, periodEnd)}
                  />
                  <span className="text-sm text-muted-foreground">to</span>
                  <FormDatePicker
                    aria-label="Period end date"
                    className="min-w-40 flex-1"
                    value={periodEnd}
                    minDate={periodStart}
                    fromYear={thisYear - 1}
                    toYear={thisYear + 1}
                    onValueChange={(value) => changeRange(periodStart, value)}
                  />
                </div>
                <FieldDescription>
                  Defaults to the 22nd through the 21st, from payroll and tax setup.
                </FieldDescription>
                {show("periodRange") && <FieldError>{show("periodRange")}</FieldError>}
              </Field>

              <Field data-invalid={!!show("workDays")}>
                <FieldLabel htmlFor={`${formId}-workDays`}>
                  Number of work days <RequiredMark />
                </FieldLabel>
                <div className="flex items-center gap-2">
                  <Input
                    id={`${formId}-workDays`}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={31}
                    className="w-28 tabular-nums"
                    value={workDays}
                    aria-invalid={!!show("workDays")}
                    onChange={(event) => setWorkDays(event.target.value)}
                  />
                  <span className="text-sm text-muted-foreground">Days</span>
                </div>
                <FieldDescription>
                  Calculated automatically (Monday–Saturday) from the work period; used for per-day absence deductions.
                </FieldDescription>
                {show("workDays") && <FieldError>{show("workDays")}</FieldError>}
              </Field>

              <Alert>
                <UsersRoundIcon />
                <AlertTitle>
                  {matching.length} {matching.length === 1 ? "employee" : "employees"} will be processed
                </AlertTitle>
                <AlertDescription>
                  {grades.length ? grades.map((grade) => gradeLabels[grade]).join(", ") : "All grades"}
                  {" · "}
                  {scope === "branch" && branch ? branchLabels[branch] : scopeLabels[scope]}
                  {show("matching") && (
                    <span className="mt-1 block text-destructive">{show("matching")}</span>
                  )}
                </AlertDescription>
              </Alert>
            </FieldGroup>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          <Field>
            <FieldLabel className="flex items-center gap-2">
              Auto-process
              <StatusBadge tone="emerald">{autoProcess.length} selected</StatusBadge>
            </FieldLabel>
            <div className="flex flex-wrap gap-2">
              {PAYROLL_AUTO_PROCESSES.map((value) => (
                <label
                  key={value}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm has-data-checked:border-primary/40 has-data-checked:bg-primary/5"
                >
                  <Checkbox
                    checked={autoProcess.includes(value)}
                    onCheckedChange={(checked) =>
                      setAutoProcess(
                        checked
                          ? [...autoProcess, value]
                          : autoProcess.filter((item) => item !== value),
                      )
                    }
                  />
                  {autoProcessLabels[value]}
                </label>
              ))}
            </div>
            <FieldDescription>
              Unchecked items are not included. For example, without &quot;Attendance from check-ins&quot; every employee is treated as fully present.
            </FieldDescription>
          </Field>
        </CardContent>
      </Card>

      {error && (
        <FieldError role="alert" className="text-right">
          {error}
        </FieldError>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <p className="mr-auto text-sm text-muted-foreground">
          The payroll run is created as <b className="text-foreground">Inactive</b>.
        </p>
        <Button variant="outline" nativeButton={false} render={<Link href={PAYROLL_BASE_PATH} />}>
          Cancel
        </Button>
        <Button type="submit">
          Save
        </Button>
      </div>
    </form>
  );
}
