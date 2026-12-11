import type { Metadata } from "next";
import { Geist, Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { appThemeScript } from "@/components/layout/app-switcher-config";
import { cn } from "@/lib/utils";

// Heading dan angka besar: Plus Jakarta Sans. Body dan tabel: Geist.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lahans",
  description: "People, sales, and daily operations across every Lahans app.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "antialiased font-sans",
        jakarta.variable,
        geistSans.variable,
        geistMono.variable,
      )}
      suppressHydrationWarning
    >
      <body>
        {/* Pasang tema dan aplikasi tersimpan sebelum paint agar tidak berkedip. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(localStorage.getItem("lahans-theme")==="dark")document.documentElement.classList.add("dark")}catch{}' +
              appThemeScript(),
          }}
        />
        {children}
      </body>
    </html>
  );
}
