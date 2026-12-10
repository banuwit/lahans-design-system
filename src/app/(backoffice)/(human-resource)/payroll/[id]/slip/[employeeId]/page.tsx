import type { Metadata } from "next";
import { PayrollSlipPage } from "@/features/payroll/components/payroll-slip-page";

export const metadata: Metadata = {
  title: "Payroll · Payslip | Workspace",
  description: "View and adjust an employee payslip.",
};

export default async function Page({
  params,
}: PageProps<"/payroll/[id]/slip/[employeeId]">) {
  const { id, employeeId } = await params;
  return <PayrollSlipPage key={`${id}-${employeeId}`} id={id} code={employeeId} />;
}
