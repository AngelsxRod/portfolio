import "server-only";
import { portfolioUrl, siteOrigin } from "./config";
import { localePath } from "./seo";

/**
 * Datos estructurados (schema.org) de kaled.dev. Las entidades llevan un
 * `@id` estable para que cada página las cite sin repetirlas. La persona es
 * la misma que describe el portafolio, con el `@id` que usa ese sitio: así
 * los buscadores unen los dos dominios.
 */
export const schemaIds = () => {
  const origin = siteOrigin();
  return {
    business: `${origin}/#negocio`,
    website: `${origin}/#sitio`,
    person: `${portfolioUrl()}/#persona`,
  };
};

const inLanguage = { es: "es-GT", en: "en-US" } as Record<string, string>;

export const absolute = (locale: string, path: string) =>
  `${siteOrigin()}${localePath(locale, path)}`;

/** Negocio, sitio y persona: el grafo completo, para la portada. */
export function businessGraph(
  locale: string,
  {
    description,
    services,
  }: {
    description: string;
    services: { name: string; path: string }[];
  },
) {
  const origin = siteOrigin();
  const ids = schemaIds();
  return [
    {
      "@type": "ProfessionalService",
      "@id": ids.business,
      name: "Kaled",
      description,
      url: origin,
      logo: `${origin}/brand/logo-512.png`,
      image: `${origin}/brand/share.png`,
      areaServed: { "@type": "Country", name: "Guatemala" },
      knowsLanguage: ["es", "en"],
      founder: { "@id": ids.person },
      sameAs: [portfolioUrl()],
      ...(services.length > 0 && {
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Kaled",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.name,
              url: absolute(locale, service.path),
            },
          })),
        },
      }),
    },
    {
      "@type": "WebSite",
      "@id": ids.website,
      name: "Kaled",
      url: origin,
      inLanguage: Object.values(inLanguage),
      publisher: { "@id": ids.business },
    },
    {
      "@type": "Person",
      "@id": ids.person,
      name: "Angel Kaled Rodriguez",
      url: portfolioUrl(),
    },
  ];
}

/** Página dentro del sitio, enlazada al sitio y en su idioma. */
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
    isPartOf: { "@id": schemaIds().website },
    ...rest,
  };
}

/** Migas de pan: de la portada a la página, con nombres ya traducidos. */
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

/** Lista ordenada de enlaces, para los índices de servicios y trabajos. */
export function itemList(
  locale: string,
  items: { name: string; path: string }[],
) {
  return {
    "@type": "ItemList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absolute(locale, item.path),
    })),
  };
}
