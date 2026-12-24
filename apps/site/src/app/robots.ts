import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/config";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  // Las vistas previas de Vercel no deben aparecer en buscadores.
  if (process.env.VERCEL_ENV === "preview")
    return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      // Las capturas de los trabajos sí se pueden indexar.
      allow: ["/", "/api/media/"],
      disallow: "/api/",
    },
    sitemap: `${siteOrigin()}/sitemap.xml`,
  };
}
