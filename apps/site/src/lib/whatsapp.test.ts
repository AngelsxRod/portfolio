import { describe, expect, it } from "vitest";
import { whatsappUrl } from "./whatsapp";

describe("whatsappUrl", () => {
  it("limpia el número y codifica el mensaje", () => {
    expect(whatsappUrl("+502 5555-1234", "Hola, ¿qué tal? & más")).toBe(
      "https://wa.me/50255551234?text=Hola%2C%20%C2%BFqu%C3%A9%20tal%3F%20%26%20m%C3%A1s",
    );
  });

  it.each([undefined, "", "123", "502abc55551234", "1234567890123456"])(
    "sin un número válido (%j) no hay enlace",
    (number) => expect(whatsappUrl(number, "Hola")).toBeNull(),
  );
});
