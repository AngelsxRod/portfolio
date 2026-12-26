import { type ReactNode, ViewTransition } from "react";

/**
 * Imagen que viaja entre dos páginas (del mosaico a la cabecera). El nombre
 * debe aparecer una sola vez en cada página.
 */
export function Shared({
  name,
  children,
}: {
  name: string;
  children: ReactNode;
}) {
  return (
    <ViewTransition name={name} share="viaje" default="none">
      {children}
    </ViewTransition>
  );
}
