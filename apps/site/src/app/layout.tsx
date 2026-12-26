import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Archivo, Besley, Libre_Franklin } from "next/font/google";
import { Toaster } from "@repo/ui/components/sonner";
import { portfolioUrl, siteOrigin } from "@/lib/config";
import "@/styles/site.css";

/** Títulos. El eje de ancho permite que el titular llene su renglón. */
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

/** Solo el nombre del logo. */
const besley = Besley({
  subsets: ["latin"],
  weight: "600",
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
    applicationName: "Kaled",
    authors: [{ name: "Angel Kaled Rodriguez", url: portfolioUrl() }],
    creator: "Angel Kaled Rodriguez",
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getLocale();
  return (
    <html
      lang={locale}
      className={`${archivo.variable} ${besley.variable} ${franklin.variable}`}
    >
      <body>
        {children}
        <Toaster position="top-right" richColors theme="light" />
      </body>
    </html>
  );
}
