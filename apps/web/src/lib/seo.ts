import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";

const ogLocale: Record<string, string> = { es: "es_GT", en: "en_US" };

/** Recorta un texto en una palabra completa, para descripciones e imágenes. */
export function excerpt(text: string, max: number) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  // Si el corte cae a mitad de palabra, se vuelve al espacio anterior.
  const end = clean[max - 1] === " " ? cut.length : cut.lastIndexOf(" ");
  return `${(end > 0 ? cut.slice(0, end) : cut).replace(/[\s,.;:]+$/, "")}…`;
}

/**
 * Metadatos de una página pública: título traducido, descripción, URL
 * canónica, alternativas por idioma (hreflang), Open Graph y tarjeta de X.
 * `navKey` es la clave de `nav.*` que da nombre a la página y la de
 * `metadata.descriptions.*` que la describe; `path` es la ruta sin prefijo.
 * La imagen sale del `opengraph-image` más cercano a la ruta.
 */
export async function pageMetadata(
  locale: string,
  path: string,
  navKey: string,
  overrides: { title?: string; description?: string | null } = {},
): Promise<Metadata> {
  const [nav, meta] = await Promise.all([
    getTranslations({ locale, namespace: "nav" }),
    getTranslations({ locale, namespace: "metadata" }),
  ]);
  const suffix = path === "/" ? "" : path;
  const url = `/${locale}${suffix}`;
  const title = overrides.title ?? `${nav(navKey)} | angel.os`;
  const description = excerpt(
    overrides.description || meta(`descriptions.${navKey}`),
    160,
  );
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(
          routing.locales.map((l) => [l, `/${l}${suffix}`]),
        ),
        "x-default": `/${routing.defaultLocale}${suffix}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "angel.os",
      type: "website",
      locale: ogLocale[locale],
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => ogLocale[l]!),
    },
    twitter: { card: "summary_large_image", title, description },
  };
}
