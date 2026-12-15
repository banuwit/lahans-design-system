import type { Metadata } from "next";
import { ELearningPage } from "@/features/e-learning/components/e-learning-page";

export const metadata: Metadata = {
  title: "E-Learning | Human Capital",
  description: "Catalog of e-learning courses you can start right away.",
};

export default function Page() {
  return <ELearningPage />;
}
