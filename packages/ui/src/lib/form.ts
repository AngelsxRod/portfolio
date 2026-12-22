import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

/** Copia los errores por campo de la API (`fields`) al formulario. */
export function applyServerErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  fields: Record<string, string> | undefined,
) {
  const known = Object.keys(form.getValues());
  for (const [name, message] of Object.entries(fields ?? {})) {
    if (known.includes(name))
      form.setError(name as Path<T>, { type: "server", message });
  }
}
