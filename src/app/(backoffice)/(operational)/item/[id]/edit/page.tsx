import type { Metadata } from "next";
import { ItemRecordPage } from "@/features/item/components/item-record-page";

export const metadata: Metadata = {
  title: "Item · Edit | Workspace",
  description: "Edit item details.",
};

export default async function Page({ params }: PageProps<"/item/[id]/edit">) {
  const { id } = await params;
  return <ItemRecordPage key={id} mode="edit" id={id} />;
}
