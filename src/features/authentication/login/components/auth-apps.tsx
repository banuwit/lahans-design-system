import { APPS, appThemeVariables } from "@/components/layout/app-switcher-config";

// Daftar aplikasi Lahans di panel visual login. Titik warna memakai warna primary
// tema gelap tiap aplikasi (warna yang sama dengan sidebar-nya), sehingga warna pita
// gelombang punya arti: satu warna per aplikasi.
export function AuthApps() {
  return (
    <ul
      aria-label="Lahans apps"
      className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-sm text-white/75"
    >
      {APPS.map((app) => (
        <li key={app.id} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2 rounded-full"
            style={{ backgroundColor: appThemeVariables(app)["--app-primary-dark"] }}
          />
          {app.name.replace(/^Lahans\s+/, "")}
        </li>
      ))}
    </ul>
  );
}
