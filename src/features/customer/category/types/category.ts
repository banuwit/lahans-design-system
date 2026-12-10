import type { z } from "zod";

import type { customerCategorySchema } from "../schemas/category.schema";

export type CustomerCategory = z.infer<typeof customerCategorySchema>;

export type CustomerCategoryChange =
  | { type: "save"; record: CustomerCategory; isNew: boolean; expectedUpdatedAt?: string }
  /** `usedBy`: jumlah item yang masih memakai customerCategory ini; hapus ditolak bila > 0. */
  | { type: "delete"; id: string; usedBy: number }
  /** Import CSV: kode yang sudah ada di-update, sisanya ditambahkan. */
  | { type: "import"; records: CustomerCategory[] };
