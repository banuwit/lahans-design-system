import type { Metadata } from "next";
import { CustomerRecordPage } from "@/features/customer/components/customer-record-page";

export const metadata: Metadata = {
  title: "Customer · View | Workspace",
  description: "View customer details.",
};

export default async function Page({ params }: PageProps<"/customer/[id]">) {
  const { id } = await params;
  return <CustomerRecordPage key={id} mode="view" id={id} />;
}
