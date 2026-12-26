import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import es from "../../messages/es.json";
import { fittedHeadline } from "./headline";

describe("titular de la portada", () => {
  it.each([
    ["es", es.home.title],
    ["en", en.home.title],
  ])("tiene medidas para el texto actual en %s", (locale, title) => {
    expect(fittedHeadline(locale, title)).not.toBeNull();
  });

  it("no usa medidas de otro texto ni de otro idioma", () => {
    expect(fittedHeadline("es", "Otro titular")).toBeNull();
    expect(fittedHeadline("fr", es.home.title)).toBeNull();
  });
});
