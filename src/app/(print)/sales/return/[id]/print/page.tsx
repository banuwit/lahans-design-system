import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SalesReturnPrintPage } from "@/features/sales/return/components/sales-return-print-page";
import {
  findSalesReturn,
  salesReturns,
} from "@/features/sales/return/utils/sales-return-data";

export const metadata: Metadata = {
  title: "Sales Return · Print | Workspace",
  description: "Cetak sales return.",
};

// Data masih mock: semua retur diprerender. Ganti dengan fetch API nanti.
export function generateStaticParams() {
  return salesReturns.map(({ id }) => ({ id }));
}

export default async function Page({
  params,
}: PageProps<"/sales/return/[id]/print">) {
  const { id } = await params;
  const salesReturn = findSalesReturn(id);
  if (!salesReturn) notFound();
  return <SalesReturnPrintPage salesReturn={salesReturn} />;
}
