import type { LoginTestimonial } from "@/features/authentication/login/types/testimonial";

// Konten contoh untuk panel login. Ganti dengan testimoni asli yang sudah disetujui
// sebelum rilis; jangan menampilkan nama orang/perusahaan tanpa izin.
export const loginHighlight = {
  headline: "One workspace for every team.",
  lead: "Sign in to manage people, data, and daily operations in one place.",
};

export const loginTestimonials = [
  {
    id: "testimonial-1",
    quote:
      "Onboarding a new hire used to take a week of back-and-forth. Now the whole team sees the same record from day one.",
    role: "Head of People",
    team: "Sample HR team",
  },
  {
    id: "testimonial-2",
    quote:
      "Every report we need is two clicks away, and the numbers finally match what finance sees.",
    role: "Finance Lead",
    team: "Sample finance team",
  },
  {
    id: "testimonial-3",
    quote:
      "We replaced three spreadsheets and a shared inbox. Requests no longer get lost between shifts.",
    role: "Operations Manager",
    team: "Sample operations team",
  },
  {
    id: "testimonial-4",
    quote:
      "The interface is calm enough that people actually use it without a training session.",
    role: "Product Designer",
    team: "Sample design team",
  },
] satisfies LoginTestimonial[];
