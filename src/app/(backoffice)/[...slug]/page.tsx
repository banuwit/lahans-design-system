import { notFound } from "next/navigation";

// Penampung URL yang tidak punya halaman, termasuk menu sidebar yang halamannya
// belum dibuat. Route statis selalu menang atas catch-all, jadi menu yang sudah
// punya page.tsx tidak terpengaruh. notFound() merender (backoffice)/not-found.tsx
// sehingga 404 tampil di dalam sidebar + header.
export default function Page() {
  notFound();
}
