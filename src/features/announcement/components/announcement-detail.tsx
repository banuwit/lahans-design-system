"use client";

import { useState } from "react";
import { DownloadIcon, FileIcon, PinIcon } from "lucide-react";

import { SearchFilter } from "@/components/filter/search-filter";
import { SelectFilter } from "@/components/filter/select-filter";
import { PersonAvatar } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { downloadCsv, toCsv } from "@/lib/csv";
import type { AnnouncementRow } from "../types/announcement";
import { formatDate } from "../utils/announcement-dates";
import {
  deliveryLabels,
  statusLabels,
  statusTones,
  targetLabel,
} from "../utils/announcement-options";

export type AnnouncementPerson = {
  name: string;
  code: string;
  branch: string;
  department: string;
};

type ReadTab = "unread" | "read";

const uniqueOptions = (values: string[]) =>
  [...new Set(values.filter(Boolean))]
    .sort()
    .map((value) => ({ value, label: value }));

function Stat({
  label,
  value,
  hint,
  className,
}: {
  label: string;
  value: number | string;
  hint?: string;
  className?: string;
}) {
  return (
    <Card className="gap-1 px-5 py-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="flex items-baseline gap-2">
        <span
          className={`text-2xl font-semibold tracking-tight tabular-nums ${className ?? ""}`}
        >
          {value}
        </span>
        {hint && <span className="text-sm text-muted-foreground">{hint}</span>}
      </p>
    </Card>
  );
}

/** State laporan pembaca (status baca, filter, cari) + ekspor CSV; dipegang induk agar tombol ekspor bisa di header tab. */
function useReadersReport(
  row: AnnouncementRow,
  people: ReadonlyMap<string, AnnouncementPerson>,
) {
  const readSet = new Set(row.readers);
  const unread = row.recipients.filter((id) => !readSet.has(id));
  const [tab, setTab] = useState<ReadTab>(unread.length ? "unread" : "read");
  const [branch, setBranch] = useState<string | null>(null);
  const [department, setDepartment] = useState<string | null>(null);
  const [query, setQuery] = useState("");

  const recipients = row.recipients.map((id) => ({
    id,
    person: people.get(id),
  }));
  const needle = query.trim().toLowerCase();
  const visible = recipients.filter(
    ({ id, person }) =>
      (tab === "read") === readSet.has(id) &&
      (!branch || person?.branch === branch) &&
      (!department || person?.department === department) &&
      (!needle ||
        person?.name.toLowerCase().includes(needle) ||
        person?.code.toLowerCase().includes(needle)),
  );

  function exportCsv() {
    downloadCsv(
      `announcement-${tab === "read" ? "read" : "unread"}.csv`,
      toCsv([
        ["Employee ID", "Name", "Branch", "Department", "Status"],
        ...visible.map(({ person }) => [
          person?.code ?? "",
          person?.name ?? "",
          person?.branch ?? "",
          person?.department ?? "",
          tab === "read" ? "Read" : "Not read",
        ]),
      ]),
    );
  }

  return {
    tab,
    setTab,
    branch,
    setBranch,
    department,
    setDepartment,
    query,
    setQuery,
    needle,
    recipients,
    unread,
    visible,
    exportCsv,
  };
}

type ReadersReportState = ReturnType<typeof useReadersReport>;

/** Laporan pembaca: filter, status baca, dan tabel. */
function ReadersReport({
  row,
  report,
}: {
  row: AnnouncementRow;
  report: ReadersReportState;
}) {
  const {
    tab,
    setTab,
    branch,
    setBranch,
    department,
    setDepartment,
    query,
    setQuery,
    needle,
    recipients,
    unread,
    visible,
  } = report;

  return (
    <Card className="min-w-0">
      <CardContent className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <SearchFilter
            defaultValue={query}
            onValueChange={setQuery}
            placeholder="Search name or employee ID…"
            className="w-full sm:w-auto sm:max-w-64 sm:min-w-44 sm:flex-1"
          />
          <SelectFilter
            options={uniqueOptions(recipients.map((r) => r.person?.branch ?? ""))}
            value={branch}
            onValueChange={setBranch}
            placeholder="Branch"
            className="w-full sm:w-44"
          />
          <SelectFilter
            options={uniqueOptions(
              recipients.map((r) => r.person?.department ?? ""),
            )}
            value={department}
            onValueChange={setDepartment}
            placeholder="Department"
            className="w-full sm:w-48"
          />
          <ToggleGroup
            aria-label="Read status"
            variant="outline"
            spacing={0}
            value={[tab]}
            onValueChange={(values) => {
              // Klik ulang item aktif mengosongkan pilihan; abaikan agar selalu ada satu.
              if (values[0]) setTab(values[0] as ReadTab);
            }}
          >
            {(
              [
                ["unread", "Not read", unread.length],
                ["read", "Read", row.readers.length],
              ] as const
            ).map(([value, label, count]) => (
              <ToggleGroupItem
                key={value}
                value={value}
                className="gap-1.5 aria-pressed:bg-primary/12 aria-pressed:text-secondary-foreground aria-pressed:hover:bg-primary/12 aria-pressed:hover:text-secondary-foreground dark:aria-pressed:bg-primary/20 dark:aria-pressed:hover:bg-primary/20"
              >
                {label}
                <span className="text-xs text-muted-foreground tabular-nums">
                  {count}
                </span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>

        {visible.length === 0 ? (
          <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
            {branch || department || needle
              ? "No employees match these filters."
              : tab === "unread"
                ? "Everyone has read it."
                : "No one has read it yet."}
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map(({ id, person }) => (
                  <TableRow key={id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <PersonAvatar name={person?.name ?? "?"} />
                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {person?.name ?? "Unknown employee"}
                          </p>
                          <p className="text-xs text-muted-foreground tabular-nums">
                            {person?.code ?? "–"}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{person?.branch || "–"}</TableCell>
                    <TableCell>{person?.department || "–"}</TableCell>
                    <TableCell>
                      {tab === "read" ? (
                        <StatusBadge tone="emerald">Read</StatusBadge>
                      ) : (
                        <StatusBadge tone="amber">Not read</StatusBadge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/** Halaman detail: isi pengumuman, info terbit, ringkasan dan laporan pembaca. */
export function AnnouncementDetail({
  row,
  people,
  error,
}: {
  row: AnnouncementRow;
  people: ReadonlyMap<string, AnnouncementPerson>;
  error: string;
}) {
  const report = useReadersReport(row, people);
  const [view, setView] = useState("information");
  const sent = row.status === "active" || row.status === "expired";
  const total = row.recipients.length;
  const read = row.readers.length;
  const facts = [
    {
      label: "Send to",
      value:
        row.targets.length === 0
          ? "No target yet"
          : row.targets.map(targetLabel).join(", "),
    },
    { label: "Recipients", value: `${total} active employees` },
    { label: "Publish date", value: formatDate(row.publishDate) },
    {
      label: "End date",
      value: row.endDate ? formatDate(row.endDate) : "No end date",
    },
    { label: "Delivery", value: deliveryLabels[row.delivery] },
    { label: "Last updated", value: formatDate(row.updatedAt.slice(0, 10)) },
  ];
  const files = [
    ...(row.banner ? [{ ...row.banner, label: "Banner" }] : []),
    ...row.attachments.map((file) => ({ ...file, label: "" })),
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <Tabs value={view} onValueChange={setView} className="min-w-0 gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 shadow-[inset_0_-1px_0_var(--color-zinc-300)] dark:shadow-[inset_0_-1px_0_var(--color-border)]">
          <TabsList variant="line">
            <TabsTrigger value="information">Information</TabsTrigger>
            <TabsTrigger value="read-report">Read report</TabsTrigger>
          </TabsList>
          {view === "read-report" && sent && (
            <Button
              variant="outline"
              disabled={report.visible.length === 0}
              onClick={report.exportCsv}
            >
              <DownloadIcon data-icon="inline-start" />
              Export CSV
            </Button>
          )}
        </div>

        <TabsContent value="information" className="flex min-w-0 flex-col gap-4">
        <Card className="min-w-0">
          <CardHeader className="gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge tone={statusTones[row.status]}>
                {statusLabels[row.status]}
              </StatusBadge>
              {row.important && <StatusBadge tone="rose">Important</StatusBadge>}
              {row.pinned && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <PinIcon className="size-3.5 fill-current text-primary" />
                  Pinned
                </span>
              )}
            </div>
            <CardTitle className="text-xl leading-snug">{row.title}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            {row.banner?.url && (
              // eslint-disable-next-line @next/next/no-img-element -- bisa data URL hasil unggah
              <img
                src={row.banner.url}
                alt=""
                className="aspect-2/1 w-full max-w-3xl rounded-lg border object-cover"
              />
            )}
            <p className="text-sm leading-relaxed break-words whitespace-pre-line">
              {row.body || (
                <span className="text-muted-foreground">No content yet.</span>
              )}
            </p>
            {files.length > 0 && (
              <div className="flex flex-col gap-2 border-t pt-4">
                <p className="text-xs font-medium text-muted-foreground">
                  Attachments
                </p>
                <ul className="flex flex-wrap gap-2">
                  {files.map((file, index) => (
                    <li
                      key={`${file.name}-${index}`}
                      className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm"
                    >
                      <FileIcon className="size-4 text-muted-foreground" />
                      {file.label && (
                        <span className="text-xs text-muted-foreground">
                          {file.label}
                        </span>
                      )}
                      {file.name}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col gap-1">
                  <dt className="text-xs text-muted-foreground">
                    {fact.label}
                  </dt>
                  <dd className="text-sm break-words tabular-nums">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
        </TabsContent>

        <TabsContent value="read-report" className="min-w-0">
      {sent ? (
        <section className="flex min-w-0 flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Recipients" value={total} />
            <Stat
              label="Read"
              value={read}
              hint={total ? `${Math.round((read / total) * 100)}%` : undefined}
              className="text-emerald-700 dark:text-emerald-400"
            />
            <Stat
              label="Not read"
              value={total - read}
              className={
                total - read ? "text-amber-600 dark:text-amber-400" : undefined
              }
            />
          </div>
          <ReadersReport row={row} report={report} />
        </section>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Read report</CardTitle>
            <CardDescription>
              {row.status === "draft"
                ? "This is a draft and isn’t sent. Edit it and publish to send it."
                : `Sends on ${formatDate(row.publishDate)}. Read tracking starts then.`}
            </CardDescription>
          </CardHeader>
        </Card>
      )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
