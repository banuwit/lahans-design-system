import type { Metadata } from "next";
import { EmployeeRecordPage } from "@/features/employee/components/employee-record-page";

export const metadata: Metadata = {
  title: "Employee · Detail | Workspace",
  description: "Lihat detail data karyawan.",
};

export default async function Page({ params }: PageProps<"/employee/[id]">) {
  const { id } = await params;
  return <EmployeeRecordPage key={id} mode="view" id={id} />;
}
