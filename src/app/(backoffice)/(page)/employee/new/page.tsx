import type { Metadata } from "next";
import { EmployeeRecordPage } from "@/features/employee/components/employee-record-page";

export const metadata: Metadata = {
  title: "Employee · Add | Workspace",
  description: "Add a new employee.",
};

export default function Page() {
  return <EmployeeRecordPage mode="create" />;
}
