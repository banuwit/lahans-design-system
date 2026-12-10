export type SalesReturnStatus = "draft" | "returned" | "cancelled";

export type SalesReturnApproval = "pending" | "approved" | "rejected";

export type SalesReturn = {
  id: string;
  /** Nomor retur, mis. SRT.2026.12.09.00213. */
  number: string;
  /** Tanggal retur (ISO date). */
  returnDate: string;
  /** Cabang penerima retur. */
  branch: string;
  /** Wilayah cabang, mis. Jawa Barat. */
  region: string;
  customer: { name: string; code: string };
  status: SalesReturnStatus;
  approval: SalesReturnApproval;
  returnAmount: number;
};
