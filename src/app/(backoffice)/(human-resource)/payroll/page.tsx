import type { Metadata } from "next";
import { PayrollPage } from "@/features/payroll/components/payroll-page";

export const metadata: Metadata = {
  title: "Payroll | Workspace",
  description: "Create, calculate, and activate monthly payroll runs.",
};

export default function Page() {
  return <PayrollPage />;
}
