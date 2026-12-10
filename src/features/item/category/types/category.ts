import type { z } from "zod";

import type { categorySchema } from "../schemas/category.schema";

export type Category = z.infer<typeof categorySchema>;

export type CategoryChange =
  | { type: "save"; record: Category; isNew: boolean; expectedUpdatedAt?: string }
  /** `usedBy`: jumlah item yang masih memakai category ini; hapus ditolak bila > 0. */
  | { type: "delete"; id: string; usedBy: number }
  /** Import CSV: kode yang sudah ada di-update, sisanya ditambahkan. */
  | { type: "import"; records: Category[] };
