import type { Metadata } from "next";

import { NotFoundView } from "@/components/not-found-view";

export const metadata: Metadata = {
  title: "Page not found",
};

// 404 di dalam shell backoffice (sidebar + header tetap tampil).
export default function BackofficeNotFound() {
  return <NotFoundView variant="shell" />;
}
