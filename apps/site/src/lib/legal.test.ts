import { describe, expect, it } from "vitest";
import { staticPaths } from "./routes";

describe("páginas legales", () => {
  it("están en el mapa del sitio", () => {
    expect(staticPaths).toEqual(
      expect.arrayContaining(["/privacidad", "/cookies", "/terminos"]),
    );
  });
});
