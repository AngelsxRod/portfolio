import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const font = (file: string) =>
  readFile(join(process.cwd(), "assets/fonts", file));

/**
 * Fuentes de las imágenes para compartir: Syne 800 para títulos y JetBrains
 * Mono para el resto, como en el sitio. Se leen del disco (Satori no usa
 * `next/font`); `outputFileTracingIncludes` las lleva a la salida.
 */
export async function ogFonts() {
  const [syne, mono] = await Promise.all([
    font("syne-latin-800-normal.woff"),
    font("jetbrains-mono-latin-400-normal.woff"),
  ]);
  return [
    {
      name: "Syne",
      data: syne,
      style: "normal" as const,
      weight: 800 as const,
    },
    {
      name: "Mono",
      data: mono,
      style: "normal" as const,
      weight: 400 as const,
    },
  ];
}
