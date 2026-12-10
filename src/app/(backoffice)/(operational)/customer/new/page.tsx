import type { Metadata } from "next";
import { CustomerRecordPage } from "@/features/customer/components/customer-record-page";

export const metadata: Metadata = {
  title: "Customer · Add | Workspace",
  description: "Add a new customer.",
};

export default function Page() {
  return <CustomerRecordPage mode="create" />;
}
