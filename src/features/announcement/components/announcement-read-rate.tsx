import { cn } from "@/lib/utils";

/** Bar tingkat baca + angka "dibaca/penerima" atau persentase. */
export function AnnouncementReadRate({
  read,
  total,
  display = "count",
  className,
  title,
}: {
  read: number;
  total: number;
  display?: "count" | "percent";
  className?: string;
  title?: string;
}) {
  const percent = total ? Math.round((read / total) * 100) : 0;
  return (
    <div
      className={cn("flex items-center gap-2", className)}
      title={title ?? (display === "percent" ? `${read} of ${total} read` : undefined)}
    >
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label="Read rate"
        className="h-1.5 w-full min-w-16 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-emerald-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
        {display === "percent" ? `${percent}%` : `${read}/${total}`}
      </span>
    </div>
  );
}
