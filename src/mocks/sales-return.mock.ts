import type { SalesReturn } from "@/features/sales/return/types/sales-return";

// Data awal frontend-only; akan diganti respons API daftar sales return.
export const initialSalesReturns = [
  { id: "srt-00213", number: "SRT.2026.12.09.00213", returnDate: "2026-12-09", branch: "Cabang Tasik", region: "Jawa Barat", customer: { name: "Maulana, Toko - Cibeber", code: "C.25.08.00005" }, status: "returned", approval: "approved", returnAmount: 97800 },
  { id: "srt-00211", number: "SRT.2026.12.09.00211", returnDate: "2026-12-09", branch: "Cabang Garut", region: "Jawa Barat", customer: { name: "Dasep, Pak - Wanaraja", code: "C.23.01.00017" }, status: "returned", approval: "approved", returnAmount: 220500 },
  { id: "srt-00239", number: "SRT.2026.12.09.00239", returnDate: "2026-12-09", branch: "Cabang Bandung", region: "Jawa Barat", customer: { name: "Richard, Pak - Eceran", code: "C.25.01.00120" }, status: "returned", approval: "approved", returnAmount: 7500 },
  { id: "srt-00229", number: "SRT.2026.12.09.00229", returnDate: "2026-12-09", branch: "Cabang Wangon", region: "Jawa Tengah", customer: { name: "Hadi, Toko - Seng Bumiayu", code: "C.24.08.00092" }, status: "returned", approval: "approved", returnAmount: 9000 },
  { id: "srt-00214", number: "SRT.2026.12.09.00214", returnDate: "2026-12-09", branch: "Cabang Garut", region: "Jawa Barat", customer: { name: "Sukmadin, Pak - Eceran", code: "C.23.01.03070" }, status: "returned", approval: "approved", returnAmount: 3000 },
  { id: "srt-00212", number: "SRT.2026.12.09.00212", returnDate: "2026-12-09", branch: "Cabang Bandung", region: "Jawa Barat", customer: { name: "Lena, Bu - Kembar", code: "C.22.12.779" }, status: "returned", approval: "approved", returnAmount: 133200 },
  { id: "srt-00251", number: "SRT.2026.12.09.00251", returnDate: "2026-12-09", branch: "Cabang Garut", region: "Jawa Barat", customer: { name: "Adie, Pak - Eceran", code: "C.25.12.00230" }, status: "returned", approval: "approved", returnAmount: 13500 },
  { id: "srt-00250", number: "SRT.2026.12.09.00250", returnDate: "2026-12-09", branch: "Cabang Wonosobo", region: "Jawa Tengah", customer: { name: "Suryatin ( Suryono ), Pak - Eceran", code: "C.23.01.07129" }, status: "returned", approval: "approved", returnAmount: 114000 },
  { id: "srt-00248", number: "SRT.2026.12.09.00248", returnDate: "2026-12-09", branch: "Cabang Wonosobo", region: "Jawa Tengah", customer: { name: "Panorama, Toko - Kertek", code: "C.23.01.06856" }, status: "returned", approval: "approved", returnAmount: 82000 },
  { id: "srt-00243", number: "SRT.2026.12.09.00243", returnDate: "2026-12-09", branch: "Cabang Wangon", region: "Jawa Tengah", customer: { name: "Aspi, Toko - Kutasari", code: "C.25.07.00129" }, status: "returned", approval: "approved", returnAmount: 4750 },
  { id: "srt-00198", number: "SRT.2026.12.08.00198", returnDate: "2026-12-08", branch: "Cabang Subang", region: "Jawa Barat", customer: { name: "Barokah, Toko - Pamanukan", code: "C.23.04.00128" }, status: "draft", approval: "pending", returnAmount: 56000 },
  { id: "srt-00187", number: "SRT.2026.12.08.00187", returnDate: "2026-12-08", branch: "Cabang Bandung", region: "Jawa Barat", customer: { name: "Sumber Rejeki, Toko - Kiaracondong", code: "C.23.07.00412" }, status: "cancelled", approval: "rejected", returnAmount: 18250 },
] satisfies SalesReturn[];
