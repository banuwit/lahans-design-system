import type { Metadata } from "next";
import { PayrollCreatePage } from "@/features/payroll/components/payroll-create-page";

export const metadata: Metadata = {
  title: "New Payroll Run | Workspace",
  description: "Start a new monthly payroll run.",
};

export default function Page() {
  return <PayrollCreatePage />;
}
