import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SalesInvoicePrintPage } from "@/features/sales/invoice/components/sales-invoice-print-page";
import {
  findSalesInvoice,
  salesInvoices,
} from "@/features/sales/invoice/utils/sales-invoice-data";

export const metadata: Metadata = {
  title: "Sales Invoice · Print | Workspace",
  description: "Cetak sales invoice.",
};

// Data masih mock: semua invoice diprerender. Ganti dengan fetch API nanti.
export function generateStaticParams() {
  return salesInvoices.map(({ id }) => ({ id }));
}

export default async function Page({
  params,
}: PageProps<"/sales/invoice/[id]/print">) {
  const { id } = await params;
  const salesInvoice = findSalesInvoice(id);
  if (!salesInvoice) notFound();
  return <SalesInvoicePrintPage salesInvoice={salesInvoice} />;
}
