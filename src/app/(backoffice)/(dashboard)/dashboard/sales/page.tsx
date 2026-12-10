import type { Metadata } from "next";
import { SalesDashboardPage } from "@/features/dashboard/sales/components/sales-dashboard-page";

export const metadata: Metadata = {
  title: "Sales | Dashboard",
  description: "Month-to-date sales pace, receivables, credit limits, and returns.",
};

export default function Page() {
  return <SalesDashboardPage />;
}
