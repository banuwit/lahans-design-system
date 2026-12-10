"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, PencilIcon } from "lucide-react";
import { CrudPage } from "@/components/crud/crud-page";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { useEmployees } from "../hooks/use-employees";
import type { Employee } from "../types/employee";
import { formatEmployeeDate } from "../utils/employee-format";
import { EMPLOYEE_BASE_PATH } from "../utils/employee-options";
import { employeeColumns } from "./employee-columns";
import { EmployeeForm } from "./employee-form";

function EmployeeDetail({ record }: { record: Employee }) {
  const extra = [
    { label: "No. ponsel", value: record.phone || "—" },
    { label: "Tanggal bergabung", value: formatEmployeeDate(record.joinDate) },
    { label: "Dibuat", value: formatEmployeeDate(record.createdAt) },
    { label: "Diperbarui", value: formatEmployeeDate(record.updatedAt) },
  ];
  return (
    <div className="flex flex-col gap-6">
      <dl className="grid gap-5 sm:grid-cols-2">
        {employeeColumns.map((column) => (
          <div key={column.key}>
            <dt className="mb-1 text-xs text-muted-foreground">{column.label}</dt>
            <dd className="break-words text-sm">
              {column.render ? column.render(record) : String(column.value(record))}
            </dd>
          </div>
        ))}
        {extra.map((item) => (
          <div key={item.label}>
            <dt className="mb-1 text-xs text-muted-foreground">{item.label}</dt>
            <dd className="text-sm">{item.value}</dd>
          </div>
        ))}
      </dl>
      <Button
        className="w-fit"
        nativeButton={false}
        render={<Link href={`${EMPLOYEE_BASE_PATH}/${record.id}/edit`} />}
      >
        <PencilIcon data-icon="inline-start" />
        Edit employee
      </Button>
    </div>
  );
}

export function EmployeeRecordPage({
  mode,
  id,
}: {
  mode: "create" | "view" | "edit";
  id?: string;
}) {
  const { data, ready, error, reload, commit } = useEmployees();
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const record = data.find((item) => item.id === id);
  const title =
    mode === "create"
      ? "Tambah employee"
      : mode === "edit"
        ? "Edit employee"
        : "Detail employee";
  const back = mode === "edit" ? `${EMPLOYEE_BASE_PATH}/${id}` : EMPLOYEE_BASE_PATH;

  useEffect(() => {
    if (!dirty) return;
    const prevent = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", prevent);
    return () => window.removeEventListener("beforeunload", prevent);
  }, [dirty]);

  function cancel() {
    if (dirty) setDiscard(true);
    else router.push(back);
  }

  return (
    <CrudPage
      title={title}
      actions={
        <Button variant="outline" onClick={cancel}>
          <ArrowLeftIcon data-icon="inline-start" />
          Kembali
        </Button>
      }
    >
      {error && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-col items-start gap-2">
            {error}
            <Button variant="outline" onClick={reload}>
              Coba muat ulang
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {!ready && !dirty ? (
        <Skeleton className="h-72 max-w-3xl" />
      ) : mode !== "create" && !record && !dirty ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Employee tidak ditemukan</EmptyTitle>
            <EmptyDescription>
              Data mungkin sudah dihapus dari browser ini.
            </EmptyDescription>
          </EmptyHeader>
          <Button nativeButton={false} render={<Link href={EMPLOYEE_BASE_PATH} />}>
            Kembali ke daftar
          </Button>
        </Empty>
      ) : (
        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle>
              {mode === "view" ? record?.name : "Informasi employee"}
            </CardTitle>
            <CardDescription>
              {mode === "view"
                ? `${record?.employeeId} · ${record?.position}`
                : "Lengkapi data karyawan. Tanda * wajib diisi."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {mode === "view" && record ? (
              <EmployeeDetail record={record} />
            ) : (
              <EmployeeForm
                key={id ?? "new"}
                record={mode === "edit" ? record : undefined}
                error={error}
                onDirty={() => setDirty(true)}
                onCancel={cancel}
                onSave={(next, original) => {
                  if (
                    !commit({
                      type: "save",
                      record: next,
                      isNew: mode === "create",
                      expectedUpdatedAt: original?.updatedAt,
                    })
                  )
                    return false;
                  setDirty(false);
                  router.push(`${EMPLOYEE_BASE_PATH}/${next.id}`);
                  return true;
                }}
              />
            )}
          </CardContent>
        </Card>
      )}
      <AlertDialog open={discard} onOpenChange={setDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Buang perubahan?</AlertDialogTitle>
            <AlertDialogDescription>
              Perubahan yang belum disimpan akan hilang.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Lanjut mengedit</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                setDirty(false);
                setDiscard(false);
                router.push(back);
              }}
            >
              Buang perubahan
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CrudPage>
  );
}
