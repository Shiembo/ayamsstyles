import type { Metadata } from "next";
import { Bodoni_Moda, Outfit } from "next/font/google";
import { getLocale } from "next-intl/server";
import { ThemeBoot } from "@/components/theme-boot";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-outfit",
  display: "swap",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-bodoni",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "AYAMSSTYLES",
    template: "%s · AYAMSSTYLES",
  },
  description:
    "Bridal wardrobe styling. USA, Cameroon, Lagos, and worldwide.",
  openGraph: {
    siteName: "AYAMSSTYLES",
    images: ["/brand/logo.jpg"],
  },
};

const themeBoot = `try{var t=localStorage.getItem('ayams-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let locale = "en";
  try {
    locale = await getLocale();
  } catch {
    locale = "en";
  }
  return (
    <html lang={locale} data-scroll-behavior="smooth" className={`${outfit.variable} ${bodoni.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full bg-bg text-fg">
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
        <ThemeBoot />
        {children}
      </body>
    </html>
  );
}
