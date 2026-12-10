import type { Metadata } from "next";
import { ELearningPage } from "@/features/e-learning/components/e-learning-page";

export const metadata: Metadata = {
  title: "E-Learning | Human Capital",
  description: "Katalog kursus e-learning yang bisa langsung dimulai.",
};

export default function Page() {
  return <ELearningPage />;
}
