import type { Metadata } from "next";
import { AttendancePage } from "@/features/attendance/components/attendance-page";

export const metadata: Metadata = {
  title: "Attendance | Workspace",
  description: "Daily employee check-ins with selfie photos on a map.",
};

export default function Page() {
  return <AttendancePage />;
}
