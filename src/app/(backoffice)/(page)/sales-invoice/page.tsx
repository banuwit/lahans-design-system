import type { Metadata } from "next";
import { SalesInvoicePage } from "@/features/sales-invoice/components/sales-invoice-page";

export const metadata: Metadata = {
  title: "Sales Invoice | Workspace",
  description: "Pantau sales invoice: nilai tagihan, penerimaan, aging, dan outstanding.",
};

export default function Page() {
  return <SalesInvoicePage />;
}
