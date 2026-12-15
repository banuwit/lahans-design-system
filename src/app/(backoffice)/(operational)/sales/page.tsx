import type { Metadata } from "next";
import { SalesPage } from "@/features/sales/components/sales-page";

export const metadata: Metadata = {
  title: "Sales | Workspace",
  description: "Track sales invoices and sales returns.",
};

export default function Page() {
  return <SalesPage />;
}
