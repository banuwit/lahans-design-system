import { cn } from "@/lib/utils";

import type { AttendanceToday } from "../types/dashboard";
import { formatPercent } from "../utils/format";

const SIZE = 200;
const CENTER = SIZE / 2;
const RADIUS = 78;
const SWEEP = 270;
const START = 135;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const ARC = (CIRCUMFERENCE * SWEEP) / 360;
const GAP = 3;

const segments = [
  { key: "present", label: "Present", stroke: "stroke-sidebar-foreground", swatch: "bg-sidebar-foreground" },
  { key: "late", label: "Late", stroke: "stroke-sidebar-foreground/55", swatch: "bg-sidebar-foreground/55" },
  { key: "onLeave", label: "On leave", stroke: "stroke-sidebar-foreground/25", swatch: "bg-sidebar-foreground/25" },
  // Amber tidak terlihat di atas kuning Impact (tema terang); di sana Absent memakai rose.
  { key: "absent", label: "Absent", stroke: "stroke-amber-300 not-dark:in-data-[app=impact]:stroke-rose-700", swatch: "bg-amber-300 not-dark:in-data-[app=impact]:bg-rose-700" },
] as const;

function point(angle: number, radius: number) {
  const rad = (angle * Math.PI) / 180;
  return [CENTER + radius * Math.cos(rad), CENTER + radius * Math.sin(rad)] as const;
}

/**
 * Today's attendance as an instrument dial: a 270° track split by status, with
 * a tick scale outside it. The legend repeats every number as text.
 */
export function AttendanceDial({
  attendance,
  className,
}: {
  attendance: AttendanceToday;
  className?: string;
}) {
  const total = segments.reduce((sum, segment) => sum + attendance[segment.key], 0) || 1;
  const onSite = attendance.present + attendance.late;
  const lengths = segments.map((segment) => (attendance[segment.key] / total) * ARC);
  const arcs = segments.map((segment, index) => ({
    ...segment,
    length: Math.max(lengths[index]! - GAP, 0),
    offset: lengths.slice(0, index).reduce((sum, length) => sum + length, 0),
  }));
  const ticks = Array.from({ length: 46 }, (_, index) => {
    const angle = START + (index / 45) * SWEEP;
    const major = index % 5 === 0;
    const [x1, y1] = point(angle, RADIUS + 12);
    const [x2, y2] = point(angle, RADIUS + (major ? 20 : 16));
    return { x1, y1, x2, y2, major, index };
  });

  return (
    <div className={cn("flex items-center gap-5", className)}>
      <div className="relative size-32 shrink-0">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" className="size-full overflow-visible">
          <g className="stroke-sidebar-foreground/30" strokeWidth={1}>
            {ticks.map((tick) => (
              <line
                key={tick.index}
                x1={tick.x1}
                y1={tick.y1}
                x2={tick.x2}
                y2={tick.y2}
                strokeOpacity={tick.major ? 1 : 0.5}
              />
            ))}
          </g>
          <circle
            cx={CENTER}
            cy={CENTER}
            r={RADIUS}
            fill="none"
            className="stroke-sidebar-foreground/10"
            strokeWidth={12}
            strokeDasharray={`${ARC} ${CIRCUMFERENCE}`}
            transform={`rotate(${START} ${CENTER} ${CENTER})`}
          />
          <g className="origin-center motion-safe:animate-in motion-safe:fade-in motion-safe:spin-in-[-90deg] motion-safe:duration-1000 motion-safe:ease-out">
            {arcs.map((arc) => (
              <circle
                key={arc.key}
                cx={CENTER}
                cy={CENTER}
                r={RADIUS}
                fill="none"
                className={arc.stroke}
                strokeWidth={12}
                strokeLinecap="butt"
                strokeDasharray={`${arc.length} ${CIRCUMFERENCE}`}
                strokeDashoffset={-arc.offset}
                transform={`rotate(${START} ${CENTER} ${CENTER})`}
              />
            ))}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-heading text-2xl leading-none font-semibold tracking-tight tabular-nums">
            {formatPercent(onSite / total)}
          </span>
          <span className="mt-1 text-[0.6875rem] text-sidebar-foreground/75">
            {onSite} of {total} on site
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-5 gap-y-2">
        {segments.map((segment) => (
          <div key={segment.key} className="flex items-center gap-2">
            <span aria-hidden className={cn("h-3 w-1 rounded-full", segment.swatch)} />
            <dt className="flex-1 text-xs text-sidebar-foreground/80">{segment.label}</dt>
            <dd className="font-heading text-sm font-semibold tabular-nums">
              {attendance[segment.key]}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
