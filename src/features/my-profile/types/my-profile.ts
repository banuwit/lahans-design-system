/** Profil akun yang sedang login. Nilai sudah siap tampil (label, bukan kode). */
export type MyProfile = {
  name: string;
  email: string;
  phone: string;
  /** `yyyy-MM-dd`. */
  birthDate: string;
  address: string;
  employeeId: string;
  status: "active" | "inactive";
  division: string;
  department: string;
  position: string;
  grade: string;
  employmentType: string;
  branch: string;
  reportsTo: string;
  /** `yyyy-MM-dd`. */
  joinDate: string;
  /** ISO datetime. */
  passwordChangedAt: string;
  /** ISO datetime. */
  lastSignInAt: string;
  lastSignInDevice: string;
};
