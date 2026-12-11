import type { MyProfile } from "@/features/my-profile/types/my-profile";

// Data contoh sampai session auth tersedia. `name` dan `email` sama dengan
// placeholder user di `src/app/(backoffice)/layout.tsx`.
export const myProfile = {
  name: "Administrator",
  email: "administrator@lahans.com",
  phone: "081234560001",
  birthDate: "1990-05-17",
  address: "Jl. Soekarno-Hatta No. 112, Bandung, Jawa Barat 40222",
  employeeId: "LMN-0001",
  status: "active",
  division: "Human Capital",
  department: "HCGA",
  position: "HR Manager",
  grade: "Manager",
  employmentType: "Permanent",
  branch: "Bandung Head Office",
  reportsTo: "Sari Handayani",
  joinDate: "2018-03-12",
  passwordChangedAt: "2026-09-02T03:15:00.000Z",
  lastSignInAt: "2026-12-11T01:38:00.000Z",
  lastSignInDevice: "Chrome on macOS",
} satisfies MyProfile;
