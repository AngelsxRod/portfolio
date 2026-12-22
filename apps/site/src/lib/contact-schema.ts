import * as z from "zod";

export type Translator = (
  key: string,
  values?: Record<string, number>,
) => string;

/** Mismas reglas que `POST /contact`, con mensajes en el idioma activo. */
export function contactSchema(t: Translator) {
  const length = (min: number, max: number) =>
    t("validation.length", { min, max });
  const requiredText = (max: number) =>
    z.string().trim().min(1, length(1, max)).max(max, length(1, max));
  return z.object({
    name: requiredText(120),
    email: z
      .string()
      .trim()
      .max(254, length(1, 254))
      .pipe(z.email(t("validation.email"))),
    phone: requiredText(40).refine(
      (value) =>
        /^\+?[0-9 ()-]+$/.test(value) &&
        /^[0-9]{8,15}$/.test(value.replace(/[^0-9]/g, "")),
      t("validation.phone"),
    ),
    service: z.string().max(120),
    message: z
      .string()
      .trim()
      .min(10, length(10, 4000))
      .max(4000, length(10, 4000)),
    turnstileToken: z.string().min(1, t("validation.verification")),
  });
}

export type ContactValues = z.infer<ReturnType<typeof contactSchema>>;

/** La API responde en español: cada campo recibe un mensaje traducido. */
export function serverFieldErrors(
  fields: Record<string, string> | undefined,
  t: Translator,
) {
  const messages: Record<string, string> = {
    email: t("validation.email"),
    phone: t("validation.phone"),
    turnstileToken: t("validation.verification"),
  };
  return (
    fields &&
    Object.fromEntries(
      Object.keys(fields).map((key) => [key, messages[key] ?? t("review")]),
    )
  );
}
