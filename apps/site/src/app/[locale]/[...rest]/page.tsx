import { notFound } from "next/navigation";

/** Rutas desconocidas dentro de un idioma: usan su `not-found`. */
export default function UnknownPage() {
  notFound();
}
