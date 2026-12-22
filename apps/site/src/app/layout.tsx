import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Besley, Libre_Franklin } from "next/font/google";
import { Toaster } from "@repo/ui/components/sonner";
import { siteOrigin } from "@/lib/config";
import "@/styles/site.css";

const besley = Besley({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-besley",
});

const franklin = Libre_Franklin({
  subsets: ["latin"],
  variable: "--font-franklin",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    metadataBase: new URL(siteOrigin()),
    title: { default: "Kaled", template: "%s | Kaled" },
    description: t("siteDescription"),
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <html lang={locale} className={`${besley.variable} ${franklin.variable}`}>
      <body>
        {children}
        <Toaster position="top-right" richColors theme="light" />
      </body>
    </html>
  );
}
