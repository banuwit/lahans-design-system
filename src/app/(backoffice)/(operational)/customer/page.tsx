import type { Metadata } from "next";
import { CustomerPage } from "@/features/customer/components/customer-page";

export const metadata: Metadata = {
  title: "Customer | Workspace",
  description: "Manage customers: add, view, edit, and delete.",
};

export default function Page() {
  return <CustomerPage />;
}
