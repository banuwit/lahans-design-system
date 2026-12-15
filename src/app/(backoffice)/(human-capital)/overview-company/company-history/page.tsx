import type { Metadata } from "next";
import { CompanyHistoryPage } from "@/features/overview-company/company-history/components/company-history-page";

export const metadata: Metadata = {
  title: "Company History | Overview Company",
  description: "The company's journey and milestones.",
};

export default function Page() {
  return <CompanyHistoryPage />;
}
