import type { MetadataRoute } from "next";
import { PORTFOLIO_ORIGIN } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      // Las capturas de los proyectos sí se pueden indexar. El panel no se
      // bloquea aquí: lleva `noindex`, que un buscador solo ve si lo rastrea.
      allow: ["/", "/api/projects/media/"],
      disallow: ["/api/", "/components"],
    },
    sitemap: `${PORTFOLIO_ORIGIN}/sitemap.xml`,
  };
}
