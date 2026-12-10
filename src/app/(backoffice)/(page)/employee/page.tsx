import type { Metadata } from "next";
import { EmployeePage } from "@/features/employee/components/employee-page";

export const metadata: Metadata = {
  title: "Employee | Workspace",
  description: "Kelola data karyawan: tambah, lihat detail, edit, dan hapus.",
};

export default function Page() {
  return <EmployeePage />;
}
