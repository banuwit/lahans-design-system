export type NotificationKind =
  | "approval"
  | "announcement"
  | "learning"
  | "finance"
  | "attendance"
  | "system";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  description: string;
  /** Nama modul sumber, tampil sebagai meta di daftar. */
  module: string;
  href: string;
  /** ISO datetime dengan offset. */
  createdAt: string;
  /** Status baca awal dari server; status baca lokal disimpan terpisah. */
  read: boolean;
};
