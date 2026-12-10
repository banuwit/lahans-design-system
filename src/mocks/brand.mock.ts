import type { Brand } from "@/features/item/brand/types/brand";

const at = "2026-01-05T00:00:00.000Z";

// Data awal frontend-only; akan diganti respons API daftar brand.
export const initialBrands = [
  { id: "brd-lahans", code: "LHN", name: "Lahans", description: "Produk retail utama.", status: "active", createdAt: at, updatedAt: at },
  { id: "brd-lahans-pro", code: "LHN-PRO", name: "Lahans Pro", description: "Lini untuk kafe dan HORECA.", status: "active", createdAt: at, updatedAt: at },
  { id: "brd-creamy", code: "CRM", name: "Creamy", description: "", status: "active", createdAt: at, updatedAt: at },
  { id: "brd-manis-jaya", code: "MNJ", name: "Manis Jaya", description: "Gula dan pemanis.", status: "active", createdAt: at, updatedAt: at },
  { id: "brd-packindo", code: "PCK", name: "Packindo", description: "Kemasan dan perlengkapan saji.", status: "active", createdAt: at, updatedAt: at },
  { id: "brd-segar", code: "SGR", name: "Segar", description: "Sirup rasa.", status: "active", createdAt: at, updatedAt: at },
  { id: "brd-nusantara", code: "NSA", name: "Nusantara", description: "Brand lama, tidak diproduksi lagi.", status: "inactive", createdAt: at, updatedAt: at },
] satisfies Brand[];
