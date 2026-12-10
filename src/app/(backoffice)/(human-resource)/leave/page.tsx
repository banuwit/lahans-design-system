import type { Metadata } from "next";
import { LeavePage } from "@/features/leave/components/leave-page";

export const metadata: Metadata = {
  title: "Leave | Workspace",
  description: "Employee leave requests: submit, review, approve or reject, and see who’s away.",
};

export default function Page() {
  return <LeavePage />;
}
