import { describe, expect, it } from "vitest";
import { findBySlug, orderedImages } from "./content-types";
import { localized } from "./localized";
import { isCurrent } from "./routes";
import { languages, pageMetadata } from "./seo";

const items = [{ slug: "a" }, { slug: "b" }, { slug: "c" }];

describe("contenido", () => {
  it("encuentra un elemento y su siguiente, que vuelve al inicio", () => {
    expect(findBySlug(items, "a")?.next).toEqual({ slug: "b" });
    expect(findBySlug(items, "c")?.next).toEqual({ slug: "a" });
    expect(findBySlug([{ slug: "a" }], "a")?.next).toBeNull();
    expect(findBySlug(items, "z")).toBeNull();
  });

  it("pone primero la imagen destacada y conserva el orden del resto", () => {
    const media = ["1", "2", "3"].map((id) => ({ id, altText: id }));
    const ids = (featuredMediaId: string | null) =>
      orderedImages({ media, featuredMediaId }).map((image) => image.id);
    expect(ids("3")).toEqual(["3", "1", "2"]);
    expect(ids(null)).toEqual(["1", "2", "3"]);
  });

  it("elige el texto del idioma y cae al español si falta", () => {
    const record = { titleEs: "Sitios", titleEn: "Websites" as string | null };
    expect(localized(record, "title", "en")).toBe("Websites");
    expect(localized(record, "title", "es")).toBe("Sitios");
    expect(localized({ ...record, titleEn: null }, "title", "en")).toBe(
      "Sitios",
    );
  });
});

describe("rutas y SEO", () => {
  it("marca la sección también en sus páginas de detalle", () => {
    expect(isCurrent("/servicios/sitios-web", "/servicios")).toBe(true);
    expect(isCurrent("/servicios-extra", "/servicios")).toBe(false);
  });

  it("genera canónica y alternativas por idioma", () => {
    expect(languages("/servicios", "https://kaled.dev")).toEqual({
      es: "https://kaled.dev/es/servicios",
      en: "https://kaled.dev/en/servicios",
      "x-default": "https://kaled.dev/es/servicios",
    });
    const metadata = pageMetadata("en", "/", { title: "T", description: "D" });
    expect(metadata.alternates?.canonical).toBe("/en");
  });
});
