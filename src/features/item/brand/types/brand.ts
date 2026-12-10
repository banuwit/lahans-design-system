import type { z } from "zod";

import type { brandSchema } from "../schemas/brand.schema";

export type Brand = z.infer<typeof brandSchema>;

export type BrandChange =
  | { type: "save"; record: Brand; isNew: boolean; expectedUpdatedAt?: string }
  /** `usedBy`: jumlah item yang masih memakai brand ini; hapus ditolak bila > 0. */
  | { type: "delete"; id: string; usedBy: number }
  /** Import CSV: kode yang sudah ada di-update, sisanya ditambahkan. */
  | { type: "import"; records: Brand[] };
