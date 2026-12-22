import { describe, expect, it } from "vitest";
import { contactSchema, serverFieldErrors } from "./contact-schema";

const t = (key: string) => key;
const valid = {
  name: "Ada",
  email: "ada@example.com",
  phone: "+502 5555-1234",
  service: "",
  message: "Necesito un sitio web.",
  turnstileToken: "token",
};
const fields = (value: unknown) =>
  contactSchema(t)
    .safeParse(value)
    .error?.issues.map((issue) => issue.path[0]);

describe("contactSchema", () => {
  it("acepta la solicitud con o sin servicio", () => {
    expect(contactSchema(t).safeParse(valid).success).toBe(true);
    expect(
      contactSchema(t).safeParse({ ...valid, service: "Zoho CRM" }).success,
    ).toBe(true);
  });

  it("señala cada campo inválido", () => {
    expect(
      fields({ ...valid, email: "no", phone: "123", message: "corto" }),
    ).toEqual(["email", "phone", "message"]);
    expect(fields({ ...valid, turnstileToken: "" })).toEqual([
      "turnstileToken",
    ]);
  });

  it("traduce los errores de la API por campo", () => {
    expect(serverFieldErrors({ email: "x", name: "y" }, t)).toEqual({
      email: "validation.email",
      name: "review",
    });
    expect(serverFieldErrors(undefined, t)).toBeUndefined();
  });
});
