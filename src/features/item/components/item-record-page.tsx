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
import { useItems } from "../hooks/use-items";
import type { Item } from "../types/item";
import { formatItemDate, formatNumber } from "../utils/item-format";
import { ITEM_BASE_PATH } from "../utils/item-options";
import { useItemRefs, type ItemRefs } from "../hooks/use-item-refs";
import { createItemColumns } from "./item-columns";
import { ItemForm } from "./item-form";

function ItemDetail({ record, refs }: { record: Item; refs: ItemRefs }) {
  const extra = [
    { label: "Minimum stock", value: formatNumber(record.minStock) },
    { label: "Created", value: formatItemDate(record.createdAt) },
    { label: "Updated", value: formatItemDate(record.updatedAt) },
  ];
  return (
    <div className="flex flex-col gap-6">
      <dl className="grid gap-5 sm:grid-cols-2">
        {createItemColumns(refs).map((column) => (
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
        render={<Link href={`${ITEM_BASE_PATH}/${record.id}/edit`} />}
      >
        <PencilIcon data-icon="inline-start" />
        Edit item
      </Button>
    </div>
  );
}

export function ItemRecordPage({
  mode,
  id,
}: {
  mode: "create" | "view" | "edit";
  id?: string;
}) {
  const { data, ready, error, reload, commit } = useItems();
  const refs = useItemRefs();
  const router = useRouter();
  const [dirty, setDirty] = useState(false);
  const [discard, setDiscard] = useState(false);
  const record = data.find((item) => item.id === id);
  const title =
    mode === "create"
      ? "Add item"
      : mode === "edit"
        ? "Edit item"
        : "Item details";
  const back = mode === "edit" ? `${ITEM_BASE_PATH}/${id}` : ITEM_BASE_PATH;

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
          Back
        </Button>
      }
    >
      {error && (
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
      ) : mode !== "create" && !record && !dirty ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Item not found</EmptyTitle>
            <EmptyDescription>
              It may have been deleted from this browser.
            </EmptyDescription>
          </EmptyHeader>
          <Button nativeButton={false} render={<Link href={ITEM_BASE_PATH} />}>
            Back to list
          </Button>
        </Empty>
      ) : (
        <Card className="w-full max-w-3xl">
          <CardHeader>
            <CardTitle>
              {mode === "view" ? record?.name : "Item information"}
            </CardTitle>
            <CardDescription>
              {mode === "view"
                ? `${record?.code} · ${record ? refs.categoryName(record.category) : ""}`
                : "Fill in the item details. Fields marked * are required."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {mode === "view" && record ? (
              <ItemDetail record={record} refs={refs} />
            ) : (
              <ItemForm
                key={id ?? "new"}
                brandOptions={refs.brandOptions}
                categoryOptions={refs.categoryOptions}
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
                  router.push(`${ITEM_BASE_PATH}/${next.id}`);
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
