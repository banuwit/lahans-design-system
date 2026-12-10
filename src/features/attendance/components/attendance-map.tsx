"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  LngLatBounds,
  Map as MapLibre,
  Marker,
  NavigationControl,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

import {
  BASEMAP_STYLES,
  DARK_BASEMAPS,
  type BasemapStyle,
} from "@/lib/maplibre";
import { cn } from "@/lib/utils";
import type { CheckedInRecord, LngLat } from "../types/attendance";
import { CLUSTER_OFF_ZOOM, clusterPins } from "../utils/attendance-cluster";
import { AttendanceClusterPin } from "./attendance-cluster-pin";
import { AttendancePhotoPin } from "./attendance-photo-pin";
import "@/components/map/maplibre-theme.css";

const WEST_JAVA: LngLat = [107.9, -6.95];
const INITIAL_ZOOM = 7.6;
/** Lebar panel mengambang (20rem + jarak) yang menutupi sisi kanan peta di layar lebar. */
const PANEL_OFFSET = 344;

type AttendanceMapProps = {
  records: readonly CheckedInRecord[];
  /** Peta dibingkai ulang ke semua pin hanya saat kunci ini berganti (mis. tanggal). */
  fitKey: string;
  basemap: BasemapStyle;
  selectedId: string | null;
  onSelect: (employeeId: string | null) => void;
};

/** Ruang yang tertutup panel mengambang; panel hanya mengambang mulai `lg`. */
function panelInset() {
  return window.matchMedia("(min-width: 1024px)").matches ? PANEL_OFFSET : 0;
}

/** Peta check-in: pin foto selfie per pegawai, dikelompokkan saat bertumpuk. */
export function AttendanceMap({
  records,
  fitKey,
  basemap,
  selectedId,
  onSelect,
}: AttendanceMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibre | null>(null);
  const markersRef = useRef(new Map<string, Marker>());
  const [markerHosts, setMarkerHosts] = useState<Record<string, HTMLElement>>(
    {},
  );
  const [zoom, setZoom] = useState(INITIAL_ZOOM);
  const onSelectRef = useRef(onSelect);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // Peta dibuat sekali; basemap diganti di tempat lewat setStyle.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const markers = markersRef.current;
    const map = new MapLibre({
      container,
      style: BASEMAP_STYLES[basemap],
      center: WEST_JAVA,
      zoom: INITIAL_ZOOM,
      attributionControl: false,
    });
    map.addControl(
      new NavigationControl({ visualizePitch: false }),
      "top-left",
    );
    map.on("zoomend", () => setZoom(map.getZoom()));
    map.on("click", (event) => {
      // Klik pin ditangani pin itu sendiri; klik peta kosong melepas pilihan.
      if (
        (event.originalEvent.target as HTMLElement).closest(
          ".maplibregl-marker",
        )
      )
        return;
      onSelectRef.current(null);
    });
    // Kontainer bisa berubah ukuran tanpa resize window (sidebar dibuka/ditutup,
    // skeleton diganti peta); MapLibre hanya memantau window.
    const resizeObserver = new ResizeObserver(() => map.resize());
    resizeObserver.observe(container);
    mapRef.current = map;
    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
      markers.clear();
    };
    // Peta dibuat sekali; basemap dan data diterapkan oleh efek di bawah.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const appliedBasemap = useRef(basemap);
  useEffect(() => {
    if (!mapRef.current || appliedBasemap.current === basemap) return;
    appliedBasemap.current = basemap;
    mapRef.current.setStyle(BASEMAP_STYLES[basemap]);
  }, [basemap]);

  const groups = useMemo(() => clusterPins(records, zoom), [records, zoom]);

  // Satu marker per pin/kelompok; isinya portal React agar UI pin tetap deklaratif.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const markers = markersRef.current;
    const hosts: Record<string, HTMLElement> = {};
    for (const group of groups) {
      let marker = markers.get(group.key);
      if (!marker) {
        marker = new Marker({
          element: document.createElement("div"),
          anchor: "bottom",
        });
        markers.set(group.key, marker);
      }
      marker.setLngLat(group.position).addTo(map);
      hosts[group.key] = marker.getElement();
    }
    for (const [key, marker] of markers) {
      if (!hosts[key]) {
        marker.remove();
        markers.delete(key);
      }
    }
    setMarkerHosts(hosts);
  }, [groups]);

  // Bingkai ulang ke semua pin saat tanggal berganti, bukan saat filter diketik.
  const fittedKey = useRef("");
  useEffect(() => {
    const map = mapRef.current;
    if (!map || records.length === 0 || fittedKey.current === fitKey) return;
    fittedKey.current = fitKey;
    const bounds = new LngLatBounds();
    for (const record of records) bounds.extend(record.checkIn.position);
    map.fitBounds(bounds, {
      // Kiri lebih lebar: kontrol zoom di pojok kiri atas, pin kelompok melebar ke samping.
      padding: { top: 100, bottom: 60, left: 110, right: 70 + panelInset() },
      maxZoom: 14,
      duration: 700,
    });
  }, [records, fitKey]);

  // Pin terpilih di atas tetangganya; peta zoom sampai pin itu keluar dari kelompok.
  useEffect(() => {
    for (const [key, marker] of markersRef.current) {
      marker.getElement().style.zIndex = key === selectedId ? "3" : "1";
    }
  }, [selectedId, markerHosts]);

  useEffect(() => {
    const map = mapRef.current;
    const selected = records.find(
      (record) => record.employee.id === selectedId,
    );
    if (!map || !selected) return;
    map.easeTo({
      center: selected.checkIn.position,
      zoom: Math.max(map.getZoom(), CLUSTER_OFF_ZOOM),
      offset: [-panelInset() / 2, 0],
      duration: 800,
    });
    // Hanya saat pilihan berganti, bukan saat data dirender ulang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const zoomToGroup = (members: readonly CheckedInRecord[]) => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = new LngLatBounds();
    for (const member of members) bounds.extend(member.checkIn.position);
    map.fitBounds(bounds, {
      padding: { top: 90, bottom: 50, left: 50, right: 50 + panelInset() },
      // Sedikit melewati batas kelompok agar anggota yang berdekatan pasti terpisah.
      maxZoom: CLUSTER_OFF_ZOOM + 1,
      duration: 700,
    });
  };

  const dark = DARK_BASEMAPS.has(basemap);

  return (
    <div
      className={cn(
        "relative h-full w-full overflow-hidden rounded-xl bg-muted",
        "maplibre-theme",
        dark && "maplibre-theme-dark",
      )}
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Attendance check-in map"
        role="application"
      />
      {groups.map((group) => {
        const host = markerHosts[group.key];
        if (!host) return null;
        const only = group.members.length === 1 ? group.members[0] : undefined;
        return createPortal(
          only ? (
            <AttendancePhotoPin
              record={only}
              selected={only.employee.id === selectedId}
              onSelect={() => onSelect(only.employee.id)}
            />
          ) : (
            <AttendanceClusterPin
              members={group.members}
              onZoom={() => zoomToGroup(group.members)}
            />
          ),
          host,
          group.key,
        );
      })}
      <div className="pointer-events-auto absolute bottom-2 left-2 z-10 rounded-md bg-background/85 px-2 py-1 text-[0.6875rem] leading-tight text-muted-foreground shadow-sm backdrop-blur-sm">
        <a
          href="https://openfreemap.org"
          target="_blank"
          rel="noreferrer"
          className="underline-offset-2 hover:underline"
        >
          OpenFreeMap
        </a>{" "}
        ·{" "}
        <a
          href="https://openmaptiles.org"
          target="_blank"
          rel="noreferrer"
          className="underline-offset-2 hover:underline"
        >
          © OpenMapTiles
        </a>{" "}
        · ©{" "}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline-offset-2 hover:underline"
        >
          OpenStreetMap
        </a>{" "}
        contributors
      </div>
    </div>
  );
}
