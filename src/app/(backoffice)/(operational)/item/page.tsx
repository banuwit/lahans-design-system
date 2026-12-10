import type { Metadata } from "next";
import { ItemPage } from "@/features/item/components/item-page";

export const metadata: Metadata = {
  title: "Item | Workspace",
  description: "Manage items: add, view, edit, and delete.",
};

export default function Page() {
  return <ItemPage />;
}
