import { initialSalesReturns } from "@/mocks/sales-return.mock";
import type { SalesReturn } from "../types/sales-return";

// Seam data: masih mock, nanti diganti panggilan API.
export const salesReturns: SalesReturn[] = initialSalesReturns;

export const findSalesReturn = (id: string) =>
  salesReturns.find((row) => row.id === id);
