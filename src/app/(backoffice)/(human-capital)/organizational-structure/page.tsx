import type { Metadata } from "next";
import { OrganizationalStructurePage } from "@/features/organizational-structure/components/organizational-structure-page";

export const metadata: Metadata = {
  title: "Organizational Structure | Human Capital",
  description: "Organizational structure of the group companies.",
};

export default function Page() {
  return <OrganizationalStructurePage />;
}
