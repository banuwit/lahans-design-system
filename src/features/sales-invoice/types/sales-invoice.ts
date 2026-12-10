export type SalesInvoiceStatus = "unpaid" | "partial" | "paid";

export type SalesInvoice = {
  id: string;
  /** Nomor invoice, mis. SI.2026.12.08.06243. */
  number: string;
  /** Cabang/area penerbit invoice. */
  branch: string;
  employee: { name: string; code: string };
  customer: { name: string; code: string; segment: string };
  /** Tanggal transaksi (ISO date). */
  transDate: string;
  totalAmount: number;
  totalReceipt: number;
  /** Umur invoice dalam hari, dihitung oleh backend. */
  aging: number;
  /** Limit kredit customer; 0 berarti tanpa limit. */
  limitAmount: number;
};
