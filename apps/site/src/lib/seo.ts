import type { Metadata } from "next";
import { type Locale, routing } from "@/i18n/routing";

const ogLocale: Record<Locale, string> = { es: "es_GT", en: "en_US" };

export const localePath = (locale: string, path: string) =>
  `/${locale}${path === "/" ? "" : path}`;

/** Alternativas por idioma (hreflang) de una ruta sin prefijo. */
export const languages = (path: string, origin = "") => ({
  ...Object.fromEntries(
    routing.locales.map((locale) => [
      locale,
      `${origin}${localePath(locale, path)}`,
    ]),
  ),
  "x-default": `${origin}${localePath(routing.defaultLocale, path)}`,
});

export function pageMetadata(
  locale: string,
  path: string,
  { title, description }: { title: string; description: string },
): Metadata {
  const url = localePath(locale, path);
  return {
    title,
    description,
    alternates: { canonical: url, languages: languages(path) },
    openGraph: {
      title,
      description,
      url,
      siteName: "Kaled",
      type: "website",
      locale: ogLocale[locale as Locale],
      images: [
        { url: "/brand/share.png", width: 1200, height: 630, alt: "Kaled" },
      ],
    },
    twitter: { card: "summary_large_image" },
  };
}
