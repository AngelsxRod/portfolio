import * as z from "zod";
import { toast } from "@repo/ui/components/sonner";

export { applyServerErrors } from "@repo/ui/lib/form";

export function notifySessionExpired() {
  toast.error("Tu sesión venció.", {
    description: "Inicia sesión para continuar.",
    action: {
      label: "Iniciar sesión",
      onClick: () =>
        window.open("/admin/login", "_blank", "noopener,noreferrer"),
    },
  });
}

export const positionMessage = "Introduce un entero entre 0 y 2147483647.";

/** Posición como texto del campo numérico; se convierte con `Number` al enviar. */
export const positionField = z
  .string()
  .trim()
  .regex(/^\d+$/, positionMessage)
  .refine((value) => Number(value) <= 2147483647, positionMessage);

export function lengthMessage(min: number, max: number) {
  return `Usa entre ${min} y ${max} caracteres.`;
}

/** Texto obligatorio, recortado, con la longitud indicada. */
export function requiredText(max: number) {
  return z
    .string()
    .trim()
    .min(1, lengthMessage(1, max))
    .max(max, lengthMessage(1, max));
}

export const optionalUrl = z
  .string()
  .trim()
  .max(2048, "Usa hasta 2.048 caracteres.")
  .refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return (
        (url.protocol === "http:" || url.protocol === "https:") &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "Introduce una URL HTTP o HTTPS válida.");

/** Identificador para la URL: minúsculas, números y guiones entre palabras. */
export const slugField = z
  .string()
  .trim()
  .min(1, lengthMessage(1, 160))
  .max(160, lengthMessage(1, 160))
  .regex(
    /^[a-z0-9]+(-[a-z0-9]+)*$/,
    "Usa letras minúsculas, números y guiones entre palabras.",
  );

/** Propone un slug a partir de un título. */
export function suggestSlug(title: string) {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 160)
    .replace(/-$/, "");
}
