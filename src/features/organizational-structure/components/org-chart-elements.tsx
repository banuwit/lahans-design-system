"use client";

import { memo } from "react";
import {
  BaseEdge,
  Handle,
  Position,
  getSmoothStepPath,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { UserRoundIcon, UsersRoundIcon } from "lucide-react";

import { PersonAvatar } from "@/components/person-avatar";
import { Badge } from "@/components/ui/badge";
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
  { item: PlacedPosition; isRoot: boolean },
  "position"
>;

/**
 * One position: its title, then up to three holders with their area (or the
 * job grade). Larger groups end with a count; the sheet lists everyone.
 */
export const PositionCard = memo(function PositionCard({
  data,
  selected,
}: NodeProps<PositionNode>) {
  const { position, height } = data.item;
  const holders = position.holders;
  const shown = holders.slice(0, CARD_MAX_ROWS);
  const more = holders.length - shown.length;

  return (
    <>
      <Handle type="target" position={Position.Top} isConnectable={false} />
      {position.staff && (
        <Handle
          id="side"
          type="target"
          position={Position.Left}
          isConnectable={false}
        />
      )}
      <div
        style={{ width: CARD_WIDTH, height }}
        className={cn(
          "flex cursor-pointer flex-col overflow-hidden rounded-xl border bg-card text-card-foreground shadow-xs transition-shadow hover:shadow-md",
          data.isRoot && "border-primary/40",
          position.staff && "border-dashed",
          selected && "ring-2 ring-primary",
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
