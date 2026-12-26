/** Secciones del menú, en orden. `key` es su nombre en `nav.*`. */
export const sections = [
  { key: "services", href: "/servicios" },
  { key: "work", href: "/trabajos" },
  { key: "process", href: "/como-trabajo" },
  { key: "about", href: "/sobre-mi" },
] as const;

/** Páginas legales, en el orden del pie. `key` es su nombre en `legal.*`. */
export const legalPages = [
  { key: "privacy", href: "/privacidad" },
  { key: "cookies", href: "/cookies" },
  { key: "terms", href: "/terminos" },
] as const;

export type LegalKey = (typeof legalPages)[number]["key"];

export const staticPaths = [
  "/",
  ...sections.map((section) => section.href),
  "/contacto",
  ...legalPages.map((page) => page.href),
];

export const isCurrent = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);
