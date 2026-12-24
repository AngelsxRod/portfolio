import { describe, expect, it } from "vitest";
import { excerpt } from "./seo";

describe("excerpt", () => {
  it("deja igual un texto corto y une los espacios", () => {
    expect(excerpt("  Proyectos   web\npublicados ", 50)).toBe(
      "Proyectos web publicados",
    );
  });

  it("corta en una palabra completa y añade puntos suspensivos", () => {
    const text = "Desarrollo sitios y sistemas para negocios";
    expect(excerpt(text, 29)).toBe("Desarrollo sitios y sistemas…");
    expect(excerpt(text, 25)).toBe("Desarrollo sitios y…");
  });
});
