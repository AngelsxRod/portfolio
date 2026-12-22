/** Secciones del menú, en orden. `key` es su nombre en `nav.*`. */
export const sections = [
  { key: "services", href: "/servicios" },
  { key: "work", href: "/trabajos" },
  { key: "process", href: "/como-trabajo" },
  { key: "about", href: "/sobre-mi" },
] as const;

export const staticPaths = [
  "/",
  ...sections.map((section) => section.href),
  "/contacto",
  "/privacidad",
];

export const isCurrent = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);
