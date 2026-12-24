import { describe, expect, it } from "vitest";
import { excerpt, languages, pageMetadata } from "./seo";

describe("excerpt", () => {
  it("deja igual un texto corto y une los espacios", () => {
    expect(excerpt("  Sitios   web\nclaros ", 50)).toBe("Sitios web claros");
  });

  it("corta en una palabra completa y añade puntos suspensivos", () => {
    const text = "Sitios web, integración de Zoho CRM y más";
    expect(excerpt(text, 24)).toBe("Sitios web, integración…");
    expect(excerpt(text, 20)).toBe("Sitios web…");
  });
});

describe("pageMetadata", () => {
  it("da la canónica, el hreflang y la vista previa del idioma", () => {
    const meta = pageMetadata("en", "/servicios", {
      title: "Services",
      description: "What I offer.",
    });
    expect(meta.alternates).toEqual({
      canonical: "/en/servicios",
      languages: languages("/servicios"),
    });
    expect(meta.openGraph).toMatchObject({
      title: "Services",
      url: "/en/servicios",
      locale: "en_US",
      alternateLocale: ["es_GT"],
    });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("no lleva imagen fija: la dibuja el opengraph-image de cada ruta", () => {
    const meta = pageMetadata("es", "/", { title: "Inicio", description: "" });
    expect(meta.openGraph).not.toHaveProperty("images");
  });
});
