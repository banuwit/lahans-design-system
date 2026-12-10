"use client";

import type { CheckedInRecord } from "../types/attendance";

/** Kelompok pin yang bertumpuk: tiga foto pertama + jumlah; klik untuk zoom ke kelompok. */
export function AttendanceClusterPin({
  members,
  onZoom,
}: {
  members: readonly CheckedInRecord[];
  onZoom: () => void;
}) {
  const preview = members.slice(0, 3);
  const late = members.filter((member) => member.status === "late").length;
  const branches = new Set(members.map((member) => member.employee.branch));
  const place = branches.size === 1 ? [...branches][0] : `${branches.size} branches`;
  return (
    <button
      type="button"
      onClick={onZoom}
      aria-label={`${members.length} check-ins at ${place}${late ? `, ${late} late` : ""}. Zoom in`}
      title={`${members.length} check-ins · ${place}`}
      className="group flex cursor-pointer flex-col items-center outline-none"
    >
      <span className="relative flex items-center gap-1.5 rounded-full bg-card py-1 pr-3 pl-1 shadow-md ring-1 ring-foreground/10 transition-shadow group-hover:shadow-lg group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring">
        <span className="flex">
          {preview.map((member, index) => (
            // Foto dari URL eksternal API absensi; next/image butuh remotePatterns per host.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={member.id}
              src={member.checkIn.photoUrl}
              alt=""
              loading="lazy"
              draggable={false}
              className="size-8 rounded-full bg-muted object-cover ring-2 ring-card not-first:-ml-3"
              style={{ zIndex: preview.length - index }}
            />
          ))}
        </span>
        <span className="text-sm font-semibold tabular-nums">{members.length}</span>
        {late > 0 && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-amber-500 px-1 text-[0.625rem] font-semibold text-white tabular-nums ring-2 ring-card"
          >
            {late}
          </span>
        )}
      </span>
      <span aria-hidden className="-mt-1 size-2.5 rotate-45 bg-card shadow-sm" />
    </button>
  );
}
