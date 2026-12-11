"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import type {
  ColumnOrderState,
  ColumnPinningState,
  ColumnVisibilityState,
} from "@tanstack/react-table";
import { MapIcon, TableIcon } from "lucide-react";

import { AppBody } from "@/components/app-body";
import { DataGridClient } from "@/components/data-grid/data-grid-client";
import { FormDatePicker } from "@/components/form/form-date-picker";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useToday } from "@/hooks/use-today";
import { useAttendance } from "../hooks/use-attendance";
import { useDarkMode } from "../hooks/use-dark-mode";
import type { CheckedInRecord } from "../types/attendance";
import { formatAttendanceDate } from "../utils/attendance-format";
import {
  emptyAttendanceFilters,
  filterAttendance,
  hasAttendanceFilters,
  type AttendanceFilters,
} from "../utils/attendance-filter";
import { createAttendanceColumns } from "./attendance-columns";
import { AttendanceCheckInList } from "./attendance-checkin-list";
import { AttendanceDetailPanel } from "./attendance-detail-panel";
import { AttendanceSummary } from "./attendance-summary";
import {
  AttendanceBranchFilter,
  AttendanceToolbar,
} from "./attendance-toolbar";

// MapLibre butuh window dan WebGL, jadi peta hanya dirender di browser.
const AttendanceMap = dynamic(
  () => import("./attendance-map").then((module) => module.AttendanceMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-full w-full rounded-xl" />,
  },
);

type AttendanceView = "map" | "table";

export function AttendancePage() {
  const today = useToday();
  const [picked, setPicked] = useState<string | null>(null);
  const date = picked ?? today;
  const { records, ready } = useAttendance(date);

  // Satu set filter untuk kedua tab.
  const [filters, setFilters] = useState<AttendanceFilters>(
    emptyAttendanceFilters,
  );
  const filtered = hasAttendanceFilters(filters);
  const rows = useMemo(
    () => filterAttendance(records, filters),
    [records, filters],
  );
  const checkedIn = useMemo(
    () =>
      rows.filter(
        (record): record is CheckedInRecord => record.checkIn !== null,
      ),
    [rows],
  );

  const dark = useDarkMode();
  // Bright sesuai permintaan; tema gelap memakai basemap gelap agar tidak menyilaukan.
  const basemap = dark ? "dark" : "bright";

  const [view, setView] = useState<AttendanceView>("table");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  /** Record yang selfie-nya sedang dibuka di dialog. */
  const [selfie, setSelfie] = useState<CheckedInRecord | null>(null);
  const selected =
    checkedIn.find((record) => record.employee.id === selectedId) ?? null;

  /** Dari tabel: pindah ke tab Map dan buka pegawai itu. */
  const locate = (employeeId: string) => {
    setSelectedId(employeeId);
    setView("map");
  };
  const columns = useMemo(
    () =>
      createAttendanceColumns({ onLocate: locate, onViewSelfie: setSelfie }),
    [],
  );
  const [visibility, setVisibility] = useState<ColumnVisibilityState>({});
  const [order, setOrder] = useState<ColumnOrderState>([]);
  const [pinning, setPinning] = useState<ColumnPinningState>({
    start: [],
    end: [],
  });

  const dateLabel = date ? formatAttendanceDate(date) : "";

  return (
    <AppBody>
      <PageHeading title="Attendance" currentPage="Attendance">
        <AttendanceBranchFilter
          value={filters.branch}
          onValueChange={(branch) => {
            setFilters({ ...filters, branch });
            setSelectedId(null);
          }}
        />
      </PageHeading>

      <AttendanceSummary rows={records} ready={ready} />

      <Card className="min-w-0 flex-1">
        <CardContent className="min-w-0 flex-1">
          <Tabs
            value={view}
            onValueChange={(value) => setView(value as AttendanceView)}
            className="min-w-0 flex-1 gap-4"
          >
            <AttendanceToolbar
              value={filters}
              onValueChange={(next) => {
                setFilters(next);
                setSelectedId(null);
              }}
              dateFilter={
                <FormDatePicker
                  value={date}
                  onValueChange={(value) => {
                    if (!value) return;
                    setPicked(value);
                    setSelectedId(null);
                  }}
                  maxDate={today}
                  fromYear={2018}
                  toYear={Number(today.slice(0, 4)) || 2026}
                  aria-label="Attendance date"
                  className="w-full sm:w-44"
                />
              }
              end={
                <TabsList aria-label="Attendance view">
                  <TabsTrigger value="table" className="px-3">
                    <TableIcon /> Table
                  </TabsTrigger>
                  <TabsTrigger value="map" className="px-3">
                    <MapIcon /> Map
                  </TabsTrigger>
                </TabsList>
              }
            />

            {/* Peta dilepas saat tab Table aktif dan dibuat ulang saat kembali,
                agar kamera dihitung dengan ukuran kontainer yang benar. */}
            <TabsContent value="map" className="relative min-w-0">
              <div className="h-[28rem] md:h-[max(28rem,calc(100vh-24rem))]">
                <AttendanceMap
                  records={checkedIn}
                  fitKey={date}
                  basemap={basemap}
                  selectedId={selected?.employee.id ?? null}
                  onSelect={setSelectedId}
                />
              </div>
              {/* Layar sempit: panel daftar disembunyikan agar peta tidak tertutup;
                  detail pegawai terpilih tampil di bawah peta. */}
              <Card
                size="sm"
                className={cn(
                  "mt-3 lg:absolute lg:top-3 lg:right-3 lg:z-20 lg:mt-0 lg:w-[20rem] lg:bg-card/95 lg:shadow-lg lg:backdrop-blur-sm",
                  // Daftar memenuhi tinggi peta dan hanya body daftarnya yang bergulir;
                  // detail setinggi isinya dan baru bergulir bila peta terlalu pendek.
                  selected
                    ? "lg:max-h-[calc(100%-1.5rem)] lg:overflow-y-auto"
                    : "max-lg:hidden lg:bottom-3",
                )}
              >
                <CardContent className="flex min-h-0 flex-1 flex-col">
                  {selected ? (
                    <AttendanceDetailPanel
                      record={selected}
                      onBack={() => setSelectedId(null)}
                    />
                  ) : (
                    <AttendanceCheckInList
                      records={checkedIn}
                      ready={ready}
                      filtered={filtered}
                      dateLabel={dateLabel}
                      onSelect={setSelectedId}
                    />
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Tabel tetap terpasang agar urutan kolom dan halamannya tidak hilang. */}
            <TabsContent value="table" keepMounted className="min-w-0 not-[[hidden]]:flex not-[[hidden]]:flex-col">
              <DataGridClient
                fillHeight
                columns={columns}
                data={rows}
                getRowId={(row) => row.id}
                columnState={{
                  visibility,
                  order,
                  pinning,
                  onVisibilityChange: setVisibility,
                  onOrderChange: setOrder,
                  onPinningChange: setPinning,
                }}
                pagination="advance"
                defaultPageSize={10}
                pageSizeOptions={[10, 25, 50, 100]}
                showVisibilityToggle={false}
                enableColumnOrdering
                enableColumnPinning
                showHeaderVisibilityToggle={false}
                emptyTitle={
                  !ready
                    ? "Memuat absensi…"
                    : filtered
                      ? "Absensi tidak ditemukan"
                      : "Belum ada data absensi"
                }
                emptyDescription={
                  filtered
                    ? "Coba nama pegawai lain atau ubah filter."
                    : undefined
                }
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
      <Dialog
        open={selfie !== null}
        onOpenChange={(open) => !open && setSelfie(null)}
      >
        <DialogContent className="sm:max-w-md">
          {selfie && (
            <>
              <DialogHeader>
                <DialogTitle>Check-in detail</DialogTitle>
                <DialogDescription>{dateLabel}</DialogDescription>
              </DialogHeader>
              <AttendanceDetailPanel record={selfie} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </AppBody>
  );
}
