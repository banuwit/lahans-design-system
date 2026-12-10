/** `[lng, lat]`, urutan yang dipakai MapLibre. */
export type LngLat = [number, number];

export type AttendanceStatus = "on-time" | "late" | "absent" | "leave";

export type AttendanceCheckIn = {
  /** Jam lokal `HH:mm`. */
  time: string;
  position: LngLat;
  /** Akurasi GPS dalam meter. */
  accuracy: number;
  /** Foto selfie saat check-in; dipakai sebagai pin di peta. Kosong bila tidak ada foto. */
  photoUrl: string | null;
  /** `office` bila dalam radius kantor cabang, `field` bila di luar. */
  location: "office" | "field";
  /** Label lokasi, mis. "Cirebon Branch" atau "Field visit · 2.4 km from Garut Branch". */
  address: string;
};

export type AttendanceRecord = {
  id: string;
  /** `yyyy-MM-dd`. */
  date: string;
  employee: {
    id: string;
    employeeId: string;
    name: string;
    position: string;
    department: string;
    branch: string;
  };
  status: AttendanceStatus;
  /** Kosong untuk `absent` dan `leave`. */
  checkIn: AttendanceCheckIn | null;
  /** Jam `HH:mm`; kosong bila belum check-out. */
  checkOut: string | null;
};

/** Record yang pasti punya check-in, yaitu yang tampil sebagai pin. */
export type CheckedInRecord = AttendanceRecord & { checkIn: AttendanceCheckIn };

