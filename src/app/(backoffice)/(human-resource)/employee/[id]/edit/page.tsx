import type { Metadata } from "next";
import { EmployeeRecordPage } from "@/features/employee/components/employee-record-page";

export const metadata: Metadata = {
  title: "Employee · Edit | Workspace",
  description: "Edit employee details.",
};

export default async function Page({ params }: PageProps<"/employee/[id]/edit">) {
  const { id } = await params;
  return <EmployeeRecordPage key={id} mode="edit" id={id} />;
}
