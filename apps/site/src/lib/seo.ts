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

/**
 * Metadatos de una página: canónica, hreflang, Open Graph y tarjeta de X.
 * La imagen para compartir sale del `opengraph-image` de cada ruta, que la
 * dibuja con el título de la página.
 */
export function pageMetadata(
  locale: string,
  path: string,
  { title, description }: { title: string; description: string },
): Metadata {
  const url = localePath(locale, path);
  const text = excerpt(description, 160);
  return {
    title,
    description: text,
    alternates: { canonical: url, languages: languages(path) },
    openGraph: {
      title,
      description: text,
      url,
      siteName: "Kaled",
      type: "website",
      locale: ogLocale[locale as Locale],
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => ogLocale[other]),
    },
    twitter: { card: "summary_large_image", title, description: text },
  };
}

/** Recorta un texto en una palabra completa, para descripciones e imágenes. */
export function excerpt(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  // Si el corte cae a mitad de palabra, se vuelve al espacio anterior.
  const end = clean[max - 1] === " " ? cut.length : cut.lastIndexOf(" ");
  return `${(end > 0 ? cut.slice(0, end) : cut).replace(/[\s,.;:]+$/, "")}…`;
}
