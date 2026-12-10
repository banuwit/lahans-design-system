import type { Metadata } from "next";
import { ItemRecordPage } from "@/features/item/components/item-record-page";

export const metadata: Metadata = {
  title: "Item · Add | Workspace",
  description: "Add a new item.",
};

export default function Page() {
  return <ItemRecordPage mode="create" />;
}
