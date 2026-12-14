import { cn } from "@/lib/utils";

type Circle = {
  cx: number;
  cy: number;
  r: number;
  /** Fill opacity; 0 draws an outline only. */
  fill?: number;
  stroke?: number;
  dashed?: boolean;
};

// Komposisi di kanvas 1200×320: lingkaran besar di kanan dan kiri bawah,
// lingkaran kecil tersebar. Isi dan garis tipis agar tidak bersaing dengan teks.
const circles: readonly Circle[] = [
  { cx: 1080, cy: 40, r: 230, fill: 0.07 },
  { cx: 900, cy: 300, r: 160, fill: 0.05 },
  { cx: 1160, cy: 300, r: 120, stroke: 0.14 },
  { cx: 1080, cy: 40, r: 300, stroke: 0.1, dashed: true },
  { cx: 640, cy: -40, r: 140, stroke: 0.1 },
  { cx: 60, cy: 330, r: 190, fill: 0.05 },
  { cx: 60, cy: 330, r: 250, stroke: 0.08 },
  { cx: 420, cy: 300, r: 70, stroke: 0.1, dashed: true },
  { cx: 760, cy: 120, r: 46, fill: 0.06 },
  { cx: 540, cy: 60, r: 18, fill: 0.08 },
  { cx: 300, cy: 30, r: 10, fill: 0.1 },
];

/**
 * Full-bleed abstract background for the dashboard hero: overlapping circles,
 * some filled at low opacity, some outlined or dashed. White at low opacity,
 * so it follows the active app color and stays behind the text.
 */
export function DashboardHeroArt({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 320"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={cn("pointer-events-none absolute inset-0 -z-10 size-full text-sidebar-foreground", className)}
    >
      {circles.map((circle) => (
        <circle
          key={`${circle.cx}-${circle.cy}-${circle.r}`}
          cx={circle.cx}
          cy={circle.cy}
          r={circle.r}
          fill={circle.fill ? "currentColor" : "none"}
          fillOpacity={circle.fill}
          stroke={circle.stroke ? "currentColor" : undefined}
          strokeOpacity={circle.stroke}
          strokeWidth={1}
          strokeDasharray={circle.dashed ? "3 7" : undefined}
        />
      ))}
    </svg>
  );
}
