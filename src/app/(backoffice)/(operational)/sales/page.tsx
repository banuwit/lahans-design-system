import type { Metadata } from "next";
import { SalesPage } from "@/features/sales/components/sales-page";

export const metadata: Metadata = {
  title: "Sales | Workspace",
  description: "Pantau sales invoice dan sales return.",
};

export default function Page() {
  return <SalesPage />;
}
