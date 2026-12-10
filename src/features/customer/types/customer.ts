import type { z } from "zod";

import type { customerSchema } from "../schemas/customer.schema";

export type Customer = z.infer<typeof customerSchema>;

export type CustomerChange =
  | { type: "save"; record: Customer; isNew: boolean; expectedUpdatedAt?: string }
  | { type: "delete"; id: string }
  /** Import CSV: kode yang sudah ada di-update, sisanya ditambahkan. */
  | { type: "import"; records: Customer[] };
