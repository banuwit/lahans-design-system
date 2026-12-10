import { loginHighlight } from "@/mocks/login.mock";
import { AuthBrand } from "./auth-brand";
import { AuthWaves } from "./auth-waves";
import { CredentialsForm } from "./credentials-form";

// Independent implementation of the public layout of ReUI auth-2 ("Customer Quotes
// Login", a licensed Pro block); no ReUI source is used. Panel visual memakai pita
// gelombang animasi (AuthWaves); logo dan form di kanan.
export function LoginPage() {
  return (
    <main className="grid min-h-dvh bg-background text-foreground lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <aside className="dark relative isolate flex min-h-80 flex-col justify-end overflow-hidden bg-[#0a0a0a] px-6 py-8 text-white sm:px-10 lg:min-h-0 lg:px-14 lg:py-14">
        <AuthWaves />
        {/* Scrim agar teks tetap terbaca di atas pita gelombang. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,#0a0a0a_8%,color-mix(in_oklch,#0a0a0a_55%,transparent)_35%,transparent_65%)]"
        />
        <div className="flex max-w-lg flex-col gap-3 animate-in fade-in slide-in-from-bottom-4 delay-300 duration-700 fill-mode-both motion-reduce:animate-none">
          <p className="font-heading text-3xl font-semibold tracking-tight text-balance lg:text-5xl lg:leading-[1.05]">
            {loginHighlight.headline}
          </p>
          <p className="max-w-md text-sm text-white/65 lg:text-base">
            {loginHighlight.lead}
          </p>
        </div>
      </aside>

      <section className="relative flex flex-col px-6 py-10 sm:px-10 lg:px-14 lg:py-12">
        <div className="flex flex-1 items-center justify-center">
          <div className="flex w-full max-w-sm flex-col gap-8 animate-in fade-in slide-in-from-right-6 duration-700 fill-mode-both motion-reduce:animate-none">
            <AuthBrand />
            <div className="flex flex-col gap-2">
              <h1 className="font-heading text-3xl font-semibold tracking-tight">
                Welcome back
              </h1>
              <p className="text-sm text-muted-foreground">
                Sign in with your work account to continue.
              </p>
            </div>
            <CredentialsForm />
          </div>
        </div>
      </section>
    </main>
  );
}
