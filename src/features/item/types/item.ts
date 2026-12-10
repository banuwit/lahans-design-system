import type { z } from "zod";

import type { itemSchema } from "../schemas/item.schema";

export type Item = z.infer<typeof itemSchema>;

export type ItemChange =
  | { type: "save"; record: Item; isNew: boolean; expectedUpdatedAt?: string }
  | { type: "delete"; id: string }
  /** Import CSV: kode yang sudah ada di-update, sisanya ditambahkan. */
  | { type: "import"; records: Item[] };
