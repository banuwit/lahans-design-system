import Image from "next/image";

import { AppLogo } from "@/components/app-logo";
import { loginApps } from "@/mocks/login.mock";
import { CredentialsForm } from "./credentials-form";
import { ProductPane } from "./product-pane";
import "./login-page.css";

// Layout dari mockup login LAHANS: gambar latar penuh layar, panel kaca (blur 24px,
// saturate 1.2 seperti mockup) berisi form
// di kiri, panel produk dan tiga kartu fitur di kanan. Sampai 680px hanya form yang
// tampil (judul di atas latar, form di kartu kaca).
//
// Tampilan mengikuti aplikasi aktif di app switcher. Server tidak tahu pilihan itu
// (localStorage), jadi bagian yang berbeda per aplikasi dirender untuk semuanya dengan
// data-login-app, dan login-page.css menampilkan yang cocok dengan <html data-app>.
export function LoginPage() {
  return (
    <div className="login-theme relative isolate min-h-svh bg-(--login-deep) text-foreground">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        {loginApps.map((app) => (
          <div
            key={app.id}
            data-login-app={app.id}
            className="absolute inset-0 bg-cover bg-position-[var(--login-scene-x)_center] min-[681px]:bg-center"
            style={{ backgroundImage: `url(${app.scene})` }}
          />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,#02061340,#02061366_44%,transparent_78%)] min-[681px]:bg-[linear-gradient(180deg,#0206131c,transparent_55%,#02061340)] dark:bg-[#020613]/35" />
      </div>

      <div className="mx-auto grid min-h-svh grid-rows-[1fr_auto] pt-[max(1.125rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] min-[681px]:w-[min(100%-4rem,92.5rem)] min-[681px]:pt-[1.9375rem] min-[681px]:pb-3.5 max-[680px]:[@media(max-height:640px)]:pt-[max(0.625rem,env(safe-area-inset-top))] max-[680px]:[@media(max-height:640px)]:pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <main className="grid min-[681px]:grid-cols-[minmax(17.5rem,0.86fr)_minmax(0,1fr)] min-[681px]:gap-4 min-[681px]:self-center min-[941px]:grid-cols-[minmax(0,clamp(21.25rem,35.5%,31.875rem))_minmax(0,1fr)]">
          <section
            aria-labelledby="login-title"
            className="flex flex-col pt-[clamp(1.375rem,6svh,3.375rem)] [--login-inset:max(clamp(1.25rem,6vw,2rem),calc((100%-26.25rem)/2))] min-[681px]:row-span-2 min-[681px]:min-h-120 min-[681px]:justify-center min-[681px]:rounded-[2.125rem] min-[681px]:border min-[681px]:border-(--login-rim) min-[681px]:bg-(image:--login-glass) min-[681px]:p-[clamp(1.5rem,3vw,2.625rem)] min-[681px]:shadow-(--login-pane-shadow) min-[681px]:backdrop-blur-[24px] min-[681px]:backdrop-saturate-[1.2] max-[680px]:[@media(max-height:640px)]:pt-4 max-[680px]:[@media(max-height:640px)]:[--login-inset:clamp(0.875rem,5vw,1.625rem)]"
          >
            {/* Di mockup isi panel (termasuk baris opsi yang sudah dihapus) setinggi 486px dan
                dipusatkan; tinggi itu dipertahankan agar logo dan form tetap di posisi mockup.
                Di bawah 1150px baris opsi mockup turun jadi dua baris (516px). Di ponsel
                pembungkus ini tidak ikut layout. */}
            <div className="max-[680px]:contents min-[681px]:flex min-[681px]:min-h-[32.275rem] min-[681px]:flex-col min-[1150px]:min-h-[30.4rem]">
              {/* Logo berwarna tiap aplikasi; dibuat putih di atas latar (ponsel) dan kaca gelap. */}
              {loginApps.map((app) => (
                <Image
                  key={app.id}
                  data-login-app={app.id}
                  src={app.logo}
                  alt={app.name}
                  width={480}
                  height={168}
                  unoptimized
                  className="h-11.25 w-auto self-center brightness-0 invert min-[681px]:mb-13 min-[681px]:h-17 min-[681px]:self-start min-[681px]:not-dark:filter-none max-[680px]:[@media(max-height:640px)]:h-9"
                />
              ))}
              <div className="mt-auto px-[calc(var(--login-inset)+0.8125rem)] pt-[clamp(1.375rem,5svh,2.5rem)] pb-6 text-center text-(--login-paper) text-shadow-[0_1px_8px_#020613b3] min-[681px]:mt-0 min-[681px]:mb-5.5 min-[681px]:p-0 min-[681px]:text-left min-[681px]:text-foreground min-[681px]:text-shadow-none max-[680px]:[@media(max-height:640px)]:pt-3 max-[680px]:[@media(max-height:640px)]:pb-4">
                <h1
                  id="login-title"
                  className="font-heading text-[clamp(2rem,8vw,2.5rem)] leading-tight font-semibold tracking-tight text-balance min-[681px]:text-3xl"
                >
                  Sign In
                </h1>
                <p className="mt-1.25 text-[0.9375rem] text-white/87 min-[681px]:text-sm min-[681px]:text-muted-foreground">
                  Use your work account to continue.
                </p>
              </div>
              <CredentialsForm />
            </div>
          </section>

          <ProductPane>
            {loginApps.map((app) => (
              <div key={app.id} data-login-app={app.id} className="contents">
                <h2 className="max-w-[15ch] font-heading text-[clamp(2.08rem,3.85vw,4.25rem)] leading-[0.98] font-semibold tracking-tight text-balance whitespace-pre-line">
                  {app.headline}
                </h2>
                <p className="mt-auto min-h-[4.5em] max-w-[25ch] content-end text-base text-pretty text-white min-[941px]:w-[52%] min-[941px]:max-w-[32ch]">
                  {app.lead}
                </p>
              </div>
            ))}
          </ProductPane>

          <ul aria-label="Highlights" className="hidden grid-cols-3 gap-4 min-[681px]:grid">
            {loginApps.map((app) =>
              app.features.map((feature) => (
                <li
                  key={feature.image}
                  data-login-app={app.id}
                  className="relative isolate grid min-h-[clamp(7rem,10.5vw,9.875rem)] items-start overflow-hidden rounded-[1.3125rem] border border-(--login-card-rim) bg-(image:--login-card) px-[clamp(0.75rem,1.65vw,1.5625rem)] py-3.5 text-[clamp(0.875rem,1.28vw,1.2rem)] leading-[1.18] font-semibold wrap-anywhere text-(--login-paper) shadow-(--login-card-shadow) min-[941px]:items-center min-[941px]:rounded-[2.125rem]"
                >
                  <Image
                    src={feature.image}
                    alt=""
                    width={512}
                    height={512}
                    unoptimized
                    className="absolute -right-[10%] -bottom-[30%] -z-20 aspect-square w-[94%] max-w-none object-cover mask-[radial-gradient(ellipse_74%_74%_at_58%_58%,#000_41%,transparent_81%)] min-[941px]:-right-[8%] min-[941px]:-bottom-1/4 min-[941px]:w-[70%]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-(image:--login-card-scrim)"
                  />
                  <span className="text-shadow-[0_1px_6px_#09081292] min-[941px]:max-w-[59%]">
                    {feature.label}
                  </span>
                </li>
              )),
            )}
          </ul>
        </main>

        <footer className="pt-6 pb-3 min-[681px]:pt-2 max-[680px]:[@media(max-height:640px)]:pt-3.5">
          <AppLogo tone="white" className="mx-auto flex w-22 drop-shadow-[0_1px_4px_#0008]" />
        </footer>
      </div>
    </div>
  );
}
