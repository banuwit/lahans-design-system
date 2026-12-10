"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeftIcon,
  PencilIcon,
  PinIcon,
  PinOffIcon,
  Trash2Icon,
} from "lucide-react";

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
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import {
  branchLabels,
  departmentInfo,
} from "@/features/employee/utils/employee-options";
import { useAnnouncements } from "../hooks/use-announcements";
import { ANNOUNCEMENT_BASE_PATH } from "../utils/announcement-options";
import {
  AnnouncementDetail,
  type AnnouncementPerson,
} from "./announcement-detail";
import { AnnouncementForm } from "./announcement-form";

const titles = {
  create: "New announcement",
  edit: "Edit announcement",
  view: "Announcement",
} as const;

/** Halaman buat / detail / ubah pengumuman (pola `page`). */
export function AnnouncementRecordPage({
  mode,
  id,
}: {
  mode: "create" | "view" | "edit";
  id?: string;
}) {
  const { rows, employees, today, ready, error, clearError, reload, commit } =
    useAnnouncements();
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const record = rows.find((row) => row.id === id);
  const back = mode === "edit" ? `${ANNOUNCEMENT_BASE_PATH}/${id}` : ANNOUNCEMENT_BASE_PATH;

  const people = useMemo(
    () =>
      new Map<string, AnnouncementPerson>(
        employees.map((employee) => [
          employee.id,
          {
            name: employee.name,
            code: employee.employeeId,
            branch: employee.branch ? branchLabels[employee.branch] : "",
            department: departmentInfo[employee.department]?.label ?? "",
          },
        ]),
      ),
    [employees],
  );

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

  const missing = mode !== "create" && !record && !dirty;

  return (
    <CrudPage
      title={titles[mode]}
      actions={
        <>
          <Button variant="outline" onClick={cancel}>
            <ArrowLeftIcon data-icon="inline-start" />
            Back
          </Button>
          {mode === "view" && record && (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  clearError();
                  commit({ type: "pin", id: record.id, pinned: !record.pinned });
                }}
              >
                {record.pinned ? (
                  <PinOffIcon data-icon="inline-start" />
                ) : (
                  <PinIcon data-icon="inline-start" />
                )}
                {record.pinned ? "Unpin" : "Pin to top"}
              </Button>
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
                onClick={() => {
                  clearError();
                  setConfirmDelete(true);
                }}
              >
                <Trash2Icon data-icon="inline-start" />
                Delete
              </Button>
              <Button
                nativeButton={false}
                render={
                  <Link href={`${ANNOUNCEMENT_BASE_PATH}/${record.id}/edit`} />
                }
              >
                <PencilIcon data-icon="inline-start" />
                Edit
              </Button>
            </>
          )}
        </>
      }
    >
      {error && !confirmDelete && mode !== "view" && (
        <Alert variant="destructive">
          <AlertDescription className="flex flex-col items-start gap-2">
            {error}
            <Button variant="outline" onClick={reload}>
              Reload
            </Button>
          </AlertDescription>
        </Alert>
      )}
      {!ready && !dirty ? (
        <Skeleton className="h-72 max-w-3xl" />
      ) : missing ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Announcement not found</EmptyTitle>
            <EmptyDescription>
              It may have been deleted from this browser.
            </EmptyDescription>
          </EmptyHeader>
          <Button
            nativeButton={false}
            render={<Link href={ANNOUNCEMENT_BASE_PATH} />}
          >
            Back to list
          </Button>
        </Empty>
      ) : mode === "view" && record ? (
        <AnnouncementDetail
          row={record}
          people={people}
          error={confirmDelete ? "" : error}
        />
      ) : (
        <AnnouncementForm
          key={id ?? "new"}
          today={today}
          employees={employees}
          record={mode === "edit" ? record : undefined}
          error={error}
          onDirty={() => setDirty(true)}
          onCancel={cancel}
          onSave={(next, original) => {
            const ok = commit({
              type: "save",
              record: next,
              isNew: mode === "create",
              expectedUpdatedAt: original?.updatedAt,
            });
            if (!ok) return false;
            setDirty(false);
            router.push(`${ANNOUNCEMENT_BASE_PATH}/${next.id}`);
            return true;
          }}
        />
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete announcement?</AlertDialogTitle>
            <AlertDialogDescription>
              {record
                ? `“${record.title}” will be removed for all employees, along with its read history.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                if (record && commit({ type: "delete", id: record.id }))
                  router.push(ANNOUNCEMENT_BASE_PATH);
              }}
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={discard} onOpenChange={setDiscard}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard changes?</AlertDialogTitle>
            <AlertDialogDescription>
              Unsaved changes will be lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep editing</AlertDialogCancel>
            <Button
              variant="destructive"
              onClick={() => {
                setDirty(false);
                setDiscard(false);
                router.push(back);
              }}
            >
              Discard changes
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CrudPage>
  );
}
