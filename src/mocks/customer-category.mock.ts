import type { CustomerCategory } from "@/features/customer/category/types/category";

const at = "2026-01-05T00:00:00.000Z";

// Data awal frontend-only; akan diganti respons API daftar category customer.
export const initialCustomerCategories = [
  { id: "ccat-retail", code: "RETAIL", name: "Retail", description: "Penjualan eceran.", status: "active", createdAt: at, updatedAt: at },
  { id: "ccat-wholesale", code: "WHOLESALE", name: "Wholesale", description: "Penjualan grosir.", status: "active", createdAt: at, updatedAt: at },
  { id: "ccat-agen", code: "AGEN", name: "Agen", description: "Agen dan distributor besar.", status: "active", createdAt: at, updatedAt: at },
  { id: "ccat-koperasi", code: "KOPERASI", name: "Koperasi", description: "", status: "active", createdAt: at, updatedAt: at },
] satisfies CustomerCategory[];
