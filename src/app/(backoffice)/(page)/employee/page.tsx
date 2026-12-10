import type { Metadata } from "next";
import { EmployeePage } from "@/features/employee/components/employee-page";

export const metadata: Metadata = {
  title: "Employee | Workspace",
  description: "Manage employees: add, view, edit, and delete.",
};

export default function Page() {
  return <EmployeePage />;
}
