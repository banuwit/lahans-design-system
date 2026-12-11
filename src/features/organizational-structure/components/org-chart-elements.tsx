"use client";

import { createContext, memo, use } from "react";
import {
  BaseEdge,
  Handle,
  NodeToolbar,
  Position,
  getSmoothStepPath,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import {
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UserRoundIcon,
  UsersRoundIcon,
} from "lucide-react";

import { PersonAvatar } from "@/components/person-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import {
  BUS_OFFSET,
  CARD_MAX_ROWS,
  CARD_WIDTH,
  type PlacedPosition,
} from "../utils/organizational-structure";

/** Empty seat: dashed avatar and a muted label. */
export function VacantSeat({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 text-muted-foreground", className)}>
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-muted-foreground/50">
        <UserRoundIcon aria-hidden className="size-4" />
      </span>
      <span className="text-sm italic">Vacant position</span>
    </div>
  );
}

export type PositionNode = Node<
  {
    item: PlacedPosition;
    isRoot: boolean;
    /** The dragged card is over this one: dropping makes it the manager. */
    dropTarget?: boolean;
    /** The dragged sibling would be placed on this side of the card. */
    insert?: "before" | "after";
    /** Part of the subtree being dragged. */
    moving?: boolean;
  },
  "position"
>;

/** Actions of the toolbar on the selected card; absent while not editable. */
export type PositionActions = {
  onAdd: (id: string) => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
};

export const PositionActionsContext = createContext<PositionActions | null>(
  null,
);

/**
 * One position: its title, then up to three holders with their area (or the
 * job grade). Larger groups end with a count; the sheet lists everyone.
 */
export const PositionCard = memo(function PositionCard({
  id,
  data,
  selected,
  dragging,
}: NodeProps<PositionNode>) {
  const actions = use(PositionActionsContext);
  const { position, height } = data.item;
  const holders = position.holders;
  const shown = holders.slice(0, CARD_MAX_ROWS);
  const more = holders.length - shown.length;

  return (
    <>
      {actions && (
        <NodeToolbar
          isVisible={selected && !dragging && !data.moving}
          position={Position.Top}
          offset={8}
        >
          <div
            role="toolbar"
            aria-label={`Actions for ${position.title}`}
            // The toolbar is portalled but still a React child of the node:
            // without this its clicks would also count as a click on the card.
            onClick={(event) => event.stopPropagation()}
            className="nodrag nopan flex items-center gap-0.5 rounded-lg border bg-popover p-1 text-popover-foreground shadow-md"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={() => actions.onAdd(id)}
            >
              <PlusIcon data-icon="inline-start" />
              Add report
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Edit position"
              title="Edit position"
              onClick={() => actions.onEdit(id)}
            >
              <PencilIcon />
            </Button>
            {!data.isRoot && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Delete position"
                title="Delete position"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => actions.onDelete(id)}
              >
                <Trash2Icon />
              </Button>
            )}
          </div>
        </NodeToolbar>
      )}
      <Handle type="target" position={Position.Top} isConnectable={false} />
      {position.staff && (
        <Handle
          id="side"
          type="target"
          position={Position.Left}
          isConnectable={false}
        />
      )}
      {data.insert && (
        <span
          aria-hidden
          className={cn(
            "absolute inset-y-0 w-1 rounded-full bg-primary",
            data.insert === "before" ? "-left-3.5" : "-right-3.5",
          )}
        />
      )}
      <div
        style={{ width: CARD_WIDTH, height }}
        className={cn(
          "flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs transition-shadow hover:shadow-md",
          data.isRoot && "border-primary/40",
          position.staff && "border-dashed",
          selected && "ring-2 ring-primary",
          data.moving && "cursor-grabbing opacity-90 shadow-lg",
          data.dropTarget &&
            "bg-secondary ring-2 ring-primary ring-offset-2 ring-offset-background",
        )}
      >
        <div
          className={cn(
            "flex h-10 shrink-0 items-center gap-2 border-b px-3",
            data.isRoot && "bg-secondary",
          )}
        >
          <p
            title={position.title}
            className="min-w-0 flex-1 truncate text-xs font-semibold text-primary-text"
          >
            {position.title}
          </p>
          {position.staff && (
            <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
              Staff
            </Badge>
          )}
          {holders.length > 1 && (
            <span
              title={`${holders.length} people`}
              className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground"
            >
              <UsersRoundIcon aria-hidden className="size-3.5" />
              {holders.length}
            </span>
          )}
        </div>
        <ul className="flex flex-col p-[7px]">
          {shown.length ? (
            shown.map((holder) => {
              const subtitle = holder.note ?? position.level;
              return (
                <li
                  key={holder.name}
                  className="flex h-12 items-center gap-2.5 px-1.5"
                >
                  <PersonAvatar name={holder.name} src={holder.photo} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {holder.name}
                    </p>
                    {subtitle && (
                      <p className="truncate text-xs text-muted-foreground">
                        {subtitle}
                      </p>
                    )}
                  </div>
                </li>
              );
            })
          ) : (
            <li>
              <VacantSeat className="h-12 px-1.5" />
            </li>
          )}
          {more > 0 && (
            <li className="flex h-7 items-center px-1.5 text-xs font-medium text-primary-text">
              +{more} more
            </li>
          )}
        </ul>
      </div>
      <Handle type="source" position={Position.Bottom} isConnectable={false} />
    </>
  );
});

export type ReportingEdge = Edge<{ staff?: boolean }, "reporting">;

/**
 * Manager → report line. Reports share a horizontal connector just above
 * their row; a staff line runs straight to the side of the staff card.
 */
export function ReportingLine({
  id,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  data,
}: EdgeProps<ReportingEdge>) {
  const [path] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 8,
    centerY: data?.staff ? undefined : targetY - BUS_OFFSET,
  });
  return (
    <BaseEdge
      id={id}
      path={path}
      style={{
        stroke: "color-mix(in oklab, var(--muted-foreground) 45%, transparent)",
        strokeWidth: 1.5,
        strokeDasharray: data?.staff ? "4 4" : undefined,
      }}
    />
  );
}
