import type { z } from "zod";

import type { leaveSchema } from "../schemas/leave.schema";

export type LeaveRequest = z.infer<typeof leaveSchema>;

export type LeaveChange =
  | {
      type: "save";
      record: LeaveRequest;
      isNew: boolean;
      expectedUpdatedAt?: string;
    }
  | { type: "delete"; id: string }
  | {
      type: "review";
      id: string;
      decision: "approved" | "rejected";
      note: string;
      expectedUpdatedAt: string;
    };

/** Baris tampilan: pengajuan + data pegawai yang sudah digabung. */
export type LeaveRow = LeaveRequest & {
  employee: {
    name: string;
    code: string;
    position: string;
    branch: string;
  };
  /** Jumlah hari kerja (Senin–Jumat) dalam rentang. */
  days: number;
};
