import type { Metadata } from "next";
import { ItemRecordPage } from "@/features/item/components/item-record-page";

export const metadata: Metadata = {
  title: "Item · View | Workspace",
  description: "View item details.",
};

export default async function Page({ params }: PageProps<"/item/[id]">) {
  const { id } = await params;
  return <ItemRecordPage key={id} mode="view" id={id} />;
}
