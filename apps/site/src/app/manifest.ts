import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Kaled",
    short_name: "Kaled",
    description:
      "Sitios web, integración de Zoho CRM, automatizaciones y sistemas a la medida para empresas en Guatemala.",
    start_url: "/",
    display: "browser",
    background_color: "#FFFFFF",
    theme_color: "#1B1D20",
    icons: [
      { src: "/brand/icon.svg", type: "image/svg+xml", sizes: "any" },
      { src: "/brand/logo-512.png", type: "image/png", sizes: "512x512" },
    ],
  };
}
