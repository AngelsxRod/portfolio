import "server-only";
import type { PublicProfile } from "@/lib/profile";
import { safeExternalUrl } from "@/lib/safe-url";
import { PORTFOLIO_ORIGIN } from "@/lib/site";

/**
 * Datos estructurados (schema.org) del portafolio. La persona usa el mismo
 * `@id` que kaled.dev pone en el `founder` de su negocio, para que los
 * buscadores unan los dos sitios.
 */
export const schemaIds = {
  person: `${PORTFOLIO_ORIGIN}/#persona`,
  website: `${PORTFOLIO_ORIGIN}/#sitio`,
};

const inLanguage: Record<string, string> = { es: "es-GT", en: "en-US" };

const localePath = (locale: string, path: string) =>
  `/${locale}${path === "/" ? "" : path}`;

export const absolute = (locale: string, path: string) =>
  `${PORTFOLIO_ORIGIN}${localePath(locale, path)}`;

/** Persona del perfil publicado; sin perfil, solo su `@id` y la dirección. */
export function person(profile: PublicProfile | null) {
  const sameAs = (profile?.links ?? []).flatMap((link) => {
    const url = safeExternalUrl(link.url);
    return url ? [url] : [];
  });
  return {
    "@type": "Person",
    "@id": schemaIds.person,
    url: PORTFOLIO_ORIGIN,
    ...(profile && {
      name: profile.displayName,
      ...(profile.headline && { jobTitle: profile.headline }),
      ...(profile.location && {
        homeLocation: { "@type": "Place", name: profile.location },
      }),
    }),
    image: `${PORTFOLIO_ORIGIN}/brand/avatar-kaled.svg`,
    ...(sameAs.length > 0 && { sameAs }),
  };
}

export function website() {
  return {
    "@type": "WebSite",
    "@id": schemaIds.website,
    name: "angel.os",
    url: PORTFOLIO_ORIGIN,
    inLanguage: Object.values(inLanguage),
    author: { "@id": schemaIds.person },
  };
}

/** Página dentro del portafolio, enlazada al sitio y en su idioma. */
export function webPage(
  locale: string,
  path: string,
  {
    type = "WebPage",
    name,
    description,
    ...rest
  }: {
    type?: string;
    name: string;
    description?: string;
    [key: string]: unknown;
  },
) {
  return {
    "@type": type,
    "@id": `${absolute(locale, path)}#pagina`,
    url: absolute(locale, path),
    name,
    ...(description && { description }),
    inLanguage: inLanguage[locale],
    isPartOf: { "@id": schemaIds.website },
    ...rest,
  };
}

/** Migas de pan: del inicio a la página, con nombres ya traducidos. */
export function breadcrumbs(
  locale: string,
  items: { name: string; path: string }[],
) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(locale, item.path),
    })),
  };
}
