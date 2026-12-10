import type { Metadata } from "next";
import { PayrollDetailPage } from "@/features/payroll/components/payroll-detail-page";

export const metadata: Metadata = {
  title: "Payroll · Details | Workspace",
  description: "Payroll run details and the list of employee payslips.",
};

export default async function Page({ params }: PageProps<"/payroll/[id]">) {
  const { id } = await params;
  return <PayrollDetailPage key={id} id={id} />;
}
