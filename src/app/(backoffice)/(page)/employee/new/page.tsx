import type { Metadata } from "next";
import { EmployeeRecordPage } from "@/features/employee/components/employee-record-page";

export const metadata: Metadata = {
  title: "Employee · Tambah | Workspace",
  description: "Tambah data karyawan baru.",
};

export default function Page() {
  return <EmployeeRecordPage mode="create" />;
}
