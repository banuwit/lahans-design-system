import { loginHighlight } from "@/mocks/login.mock";
import { AuthApps } from "./auth-apps";
import { AuthBrand } from "./auth-brand";
import { AuthWaves } from "./auth-waves";
import { CredentialsForm } from "./credentials-form";

// Independent implementation of the public layout of ReUI auth-2 ("Customer Quotes
// Login", a licensed Pro block); no ReUI source is used. Panel visual (inset, sudut
// membulat) memuat logo, pita gelombang animasi (AuthWaves), dan daftar aplikasi;
// form di kanan.
export function LoginPage() {
  return (
    <main className="grid min-h-dvh gap-2 bg-background p-2 text-foreground lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-0 lg:p-3">
      <aside className="dark relative isolate flex flex-col justify-between gap-6 overflow-hidden sm:min-h-88 sm:gap-10 rounded-2xl bg-[#0a0a0a] p-6 text-white sm:p-10 lg:min-h-0 lg:rounded-3xl lg:p-14">
        <AuthWaves />
        {/* Scrim agar teks tetap terbaca di atas pita gelombang. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,#0a0a0a_8%,color-mix(in_oklch,#0a0a0a_55%,transparent)_38%,transparent_68%)]"
        />
        <AuthBrand />
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 delay-300 duration-700 fill-mode-both motion-reduce:animate-none lg:gap-8">
          <div className="flex max-w-lg flex-col gap-3">
            <p className="font-heading text-2xl font-semibold tracking-tight text-balance sm:text-3xl lg:text-5xl lg:leading-[1.05]">
              {loginHighlight.headline}
            </p>
            <p className="max-w-md text-sm text-pretty text-white/65 max-sm:hidden lg:text-base">
              {loginHighlight.lead}
            </p>
          </div>
          {/* Ponsel: panel jadi pita ringkas agar form terlihat tanpa scroll. */}
          <div className="max-sm:hidden">
            <AuthApps />
          </div>
        </div>
      </aside>

      <section className="flex items-center justify-center px-4 py-8 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        <div className="flex w-full max-w-sm flex-col gap-8">
          <div className="flex flex-col gap-2">
            <h1 className="font-heading text-3xl font-semibold tracking-tight">
              Sign in to Lahans
            </h1>
            <p className="text-sm text-muted-foreground">
              Use your work account to continue.
            </p>
          </div>
          <CredentialsForm />
        </div>
      </section>
    </main>
  );
}
