import type { Category } from "@/features/item/category/types/category";

const at = "2026-01-05T00:00:00.000Z";

// Data awal frontend-only; akan diganti respons API daftar category.
export const initialCategories = [
  { id: "cat-kopi", code: "KOPI", name: "Kopi", description: "Kopi bubuk, biji, dan sachet.", status: "active", createdAt: at, updatedAt: at },
  { id: "cat-teh", code: "TEH", name: "Teh", description: "", status: "active", createdAt: at, updatedAt: at },
  { id: "cat-gula", code: "GULA", name: "Gula", description: "", status: "active", createdAt: at, updatedAt: at },
  { id: "cat-krimer", code: "KRIMER", name: "Krimer", description: "Krimer dan susu kental.", status: "active", createdAt: at, updatedAt: at },
  { id: "cat-sirup", code: "SIRUP", name: "Sirup", description: "", status: "active", createdAt: at, updatedAt: at },
  { id: "cat-bubuk-minuman", code: "BUBUK", name: "Bubuk Minuman", description: "Bubuk cokelat, matcha, taro.", status: "active", createdAt: at, updatedAt: at },
  { id: "cat-kemasan", code: "KEMASAN", name: "Kemasan", description: "Gelas, sedotan, sealer.", status: "active", createdAt: at, updatedAt: at },
] satisfies Category[];
