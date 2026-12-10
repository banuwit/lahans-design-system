import type { z } from "zod";

import type { customerTypeSchema } from "../schemas/type.schema";

export type CustomerType = z.infer<typeof customerTypeSchema>;

export type CustomerTypeChange =
  | { type: "save"; record: CustomerType; isNew: boolean; expectedUpdatedAt?: string }
  /** `usedBy`: jumlah item yang masih memakai customerType ini; hapus ditolak bila > 0. */
  | { type: "delete"; id: string; usedBy: number }
  /** Import CSV: kode yang sudah ada di-update, sisanya ditambahkan. */
  | { type: "import"; records: CustomerType[] };
