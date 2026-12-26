import { describe, expect, it } from "vitest";
import type { ServiceIcon } from "./content-types";
import { serviceLook } from "./tone";

describe("aspecto de un servicio", () => {
  it("cada ícono del panel tiene su propio color y dibujo", () => {
    const icons: ServiceIcon[] = ["web", "crm", "automation", "system"];
    const looks = icons.map(serviceLook);
    expect(new Set(looks.map(({ tone }) => tone)).size).toBe(icons.length);
    expect(new Set(looks.map(({ art }) => art)).size).toBe(icons.length);
  });

  it("un ícono que el sitio no conoce usa el de sistemas", () => {
    expect(serviceLook("nuevo" as ServiceIcon)).toEqual(serviceLook("system"));
  });
});
