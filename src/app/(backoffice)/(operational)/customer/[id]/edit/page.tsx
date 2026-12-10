import type { Metadata } from "next";
import { CustomerRecordPage } from "@/features/customer/components/customer-record-page";

export const metadata: Metadata = {
  title: "Customer · Edit | Workspace",
  description: "Edit customer details.",
};

export default async function Page({ params }: PageProps<"/customer/[id]/edit">) {
  const { id } = await params;
  return <CustomerRecordPage key={id} mode="edit" id={id} />;
}
