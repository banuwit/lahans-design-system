import { loginHighlight, loginTestimonials } from "@/mocks/login.mock";
import { AuthBrand } from "./auth-brand";
import { AuthPreviewAction } from "./auth-preview-action";
import { AuthTestimonials } from "./auth-testimonials";
import { CredentialsForm } from "./credentials-form";

const footerLinks = [
  {
    label: "Terms",
    message: "The terms of service page is not available in this preview.",
  },
  {
    label: "Privacy",
    message: "The privacy policy page is not available in this preview.",
  },
  {
    label: "Help",
    message: "Contact your administrator for help with your account.",
  },
];

// Independent implementation of the public layout of ReUI auth-2 ("Customer Quotes
// Login", a licensed Pro block); no ReUI source is used.
export function LoginPage() {
  return (
    <main className="grid min-h-dvh bg-background text-foreground lg:grid-cols-2">
      {/* Panel gelap: header ringkas di mobile, panel kutipan di desktop. */}
      <aside className="dark relative isolate flex flex-col gap-6 overflow-hidden bg-zinc-950 px-6 py-8 text-white sm:px-10 lg:order-last lg:justify-between lg:gap-12 lg:px-14 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60rem_40rem_at_100%_0%,color-mix(in_oklch,var(--primary)_35%,transparent),transparent_60%)]"
        />
        <AuthBrand />
        <div className="flex max-w-lg flex-col gap-3 animate-in fade-in slide-in-from-bottom-4 duration-700 motion-reduce:animate-none">
          <p className="text-2xl font-semibold tracking-tight text-balance lg:text-4xl">
            {loginHighlight.headline}
          </p>
          <p className="text-sm text-white/70 lg:text-base">
            {loginHighlight.lead}
          </p>
        </div>
        <div className="hidden max-w-lg animate-in fade-in slide-in-from-bottom-4 delay-150 duration-700 fill-mode-both motion-reduce:animate-none lg:block">
          <AuthTestimonials testimonials={loginTestimonials} />
        </div>
      </aside>

      <section className="flex flex-col px-6 py-10 sm:px-10 lg:px-14 lg:py-12">
        <div className="flex flex-1 items-center justify-center">
          <div className="flex w-full max-w-sm flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500 motion-reduce:animate-none">
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">
                Welcome back
              </h1>
              <p className="text-sm text-muted-foreground">
                Sign in with your work account to continue.
              </p>
            </div>
            <CredentialsForm />
          </div>
        </div>
        <footer className="mt-10 flex justify-center gap-5 text-xs text-muted-foreground">
          {footerLinks.map((link) => (
            <AuthPreviewAction
              key={link.label}
              variant="link"
              className="h-auto p-0 text-xs text-muted-foreground"
              message={link.message}
            >
              {link.label}
            </AuthPreviewAction>
          ))}
        </footer>
      </section>
    </main>
  );
}
