"use client";

import {
  ChevronRightIcon,
  MapPinIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react";

import { CrudInlinePanel } from "@/components/crud/crud-inline-panel";
import { PersonAvatar } from "@/components/person-avatar";
import { Button } from "@/components/ui/button";

import type { FlatPosition } from "../utils/organizational-structure";
import { holderSummary } from "../utils/organizational-structure";
import { VacantSeat } from "./org-chart-elements";

const sectionTitleClassName =
  "mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase";

function PositionLink({
  item,
  onSelect,
}: {
  item: FlatPosition;
  onSelect: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      className="flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left transition-colors outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
    >
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">
          {item.position.title}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {holderSummary(item.position)}
        </span>
      </span>
      <ChevronRightIcon aria-hidden className="size-4 text-muted-foreground" />
    </button>
  );
}

/**
 * Detail of the selected position beside the chart (the CRUD inline panel
 * pattern): holders, manager, and direct reports, with the actions to edit
 * it, add a position below it, or delete it.
 */
export function PositionPanel({
  item,
  manager,
  reports,
  editable,
  onSelect,
  onEdit,
  onAdd,
  onDelete,
  onClose,
}: {
  item: FlatPosition;
  manager?: FlatPosition;
  reports: FlatPosition[];
  /** False until the saved structure is loaded. */
  editable: boolean;
  onSelect: (id: string) => void;
  onEdit: () => void;
  onAdd: (staff: boolean) => void;
  /** Omitted for the top position, which cannot be deleted. */
  onDelete?: () => void;
  onClose: () => void;
}) {
  const { position } = item;
  return (
    <CrudInlinePanel
      title={position.title}
      actions={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button disabled={!editable} onClick={onEdit}>
            <PencilIcon data-icon="inline-start" />
            Edit
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!editable}
            onClick={() => onAdd(false)}
          >
            <PlusIcon data-icon="inline-start" />
            Add report
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={!editable}
            onClick={() => onAdd(true)}
          >
            <PlusIcon data-icon="inline-start" />
            Add staff
          </Button>
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              disabled={!editable}
              className="ml-auto text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={onDelete}
            >
              <Trash2Icon data-icon="inline-start" />
              Delete
            </Button>
          )}
        </div>
        {position.staff && (
          <p className="text-sm text-muted-foreground">Staff position</p>
        )}
        <section>
          <h3 className={sectionTitleClassName}>
            Held by ({position.holders.length})
          </h3>
          {position.holders.length ? (
            <ul className="flex flex-col gap-1">
              {position.holders.map((holder) => (
                <li
                  key={holder.name}
                  className="flex items-center gap-3 rounded-lg px-1 py-1.5"
                >
                  <PersonAvatar name={holder.name} src={holder.photo} size="lg" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{holder.name}</p>
                    {position.level && (
                      <p className="truncate text-xs text-muted-foreground">
                        {position.level}
                      </p>
                    )}
                    {holder.note && (
                      <p className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPinIcon aria-hidden className="size-3" />
                        {holder.note}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <VacantSeat className="rounded-lg border border-dashed p-3" />
          )}
        </section>
        {manager && (
          <section>
            <h3 className={sectionTitleClassName}>Reports to</h3>
            <PositionLink item={manager} onSelect={onSelect} />
          </section>
        )}
        {reports.length > 0 && (
          <section>
            <h3 className={sectionTitleClassName}>
              Direct reports ({reports.length})
            </h3>
            <ul className="flex flex-col gap-2">
              {reports.map((report) => (
                <li key={report.id}>
                  <PositionLink item={report} onSelect={onSelect} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </CrudInlinePanel>
  );
}
