import { Suspense } from "react";
import type { Metadata } from "next";

import { PayrollSlipPrintPage } from "@/features/payroll/components/payroll-slip-print-page";

export const metadata: Metadata = {
  title: "Payslip · Print | Workspace",
  description: "Print an employee payslip.",
};

type Params = PageProps<"/payroll/[id]/slip/[employeeId]/print">["params"];

async function Content({ params }: { params: Params }) {
  const { id, employeeId } = await params;
  return <PayrollSlipPrintPage id={id} code={employeeId} />;
}

// Data slip ada di localStorage, jadi halaman dirender di klien per permintaan.
export default function Page({ params }: { params: Params }) {
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}
