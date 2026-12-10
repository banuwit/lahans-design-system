import { initialSalesInvoices } from "@/mocks/sales-invoice.mock";
import type { SalesInvoice } from "../types/sales-invoice";

// Seam data: masih mock, nanti diganti panggilan API.
export const salesInvoices: SalesInvoice[] = initialSalesInvoices;

export const findSalesInvoice = (id: string) =>
  salesInvoices.find((row) => row.id === id);
