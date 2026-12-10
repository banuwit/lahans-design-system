import type { CustomerType } from "@/features/customer/type/types/type";

const at = "2026-01-05T00:00:00.000Z";

// Data awal frontend-only; akan diganti respons API daftar type customer.
export const initialCustomerTypes = [
  { id: "ctp-gt", code: "GT", name: "General Trade", description: "Toko dan warung tradisional.", status: "active", createdAt: at, updatedAt: at },
  { id: "ctp-mt", code: "MT", name: "Modern Trade", description: "Supermarket dan minimarket.", status: "active", createdAt: at, updatedAt: at },
  { id: "ctp-ind", code: "IND", name: "Industri", description: "Distributor dan perusahaan.", status: "active", createdAt: at, updatedAt: at },
  { id: "ctp-horeca", code: "HORECA", name: "HORECA", description: "Hotel, restoran, dan kafe.", status: "active", createdAt: at, updatedAt: at },
  { id: "ctp-int", code: "INT", name: "Institusi", description: "Koperasi dan lembaga.", status: "active", createdAt: at, updatedAt: at },
] satisfies CustomerType[];
