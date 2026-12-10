import type { Metadata } from "next";
import { LoginPage } from "@/features/authentication/login/components/login-page";

export const metadata: Metadata = {
  title: "Sign in | Lahans",
  description: "Sign in to the Lahans workspace with your work account.",
};

export default function Page() {
  return <LoginPage />;
}
