import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { apiUrl } from "./config";
import { excerpt } from "./seo";

/**
 * Imagen para compartir de kaled.dev, con la marca de `DESIGN.md`: grafito,
 * isotipo blanco y celeste, título en Archivo y texto en Libre Franklin. Sin
 * sombras ni degradados; la franja azul cierra la composición.
 */
export const ogSize = { width: 1200, height: 630 };

const colors = {
  ink: "#1B1D20",
  white: "#FFFFFF",
  sky: "#7E97FF",
  blue: "#2F55FF",
  ash: "#C3C7CD",
};

const font = (file: string) =>
  readFile(join(process.cwd(), "assets/fonts", file));

let fonts: ReturnType<typeof loadFonts> | undefined;
function loadFonts() {
  return Promise.all([
    font("besley-latin-600-normal.woff"),
    font("archivo-latin-800-normal.woff"),
    font("libre-franklin-latin-400-normal.woff"),
    font("libre-franklin-latin-600-normal.woff"),
  ]).then(([besley, archivo, franklin, franklinBold]) => [
    { name: "Besley", data: besley, weight: 600 as const },
    { name: "Archivo", data: archivo, weight: 800 as const },
    { name: "Franklin", data: franklin, weight: 400 as const },
    { name: "Franklin", data: franklinBold, weight: 600 as const },
  ]);
}

const mark = `data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 6 46 52"><path fill="${colors.white}" d="M6 6h18v52H6zM28 34a24 24 0 0 1 24 24H28z"/><path fill="${colors.sky}" d="M28 6h24a24 24 0 0 1-24 24z"/></svg>`,
)}`;

/**
 * Captura publicada en JPEG, para incrustarla en la imagen (Satori no lee
 * WebP). Si la API no la entrega, la imagen se dibuja sin ella.
 */
export async function screenshot(mediaId: string | undefined) {
  if (!mediaId) return null;
  try {
    const response = await fetch(`${apiUrl()}/projects/media/${mediaId}`, {
      cache: "no-store",
    });
    if (!response.ok) return null;
    const jpeg = await sharp(await response.arrayBuffer())
      .resize({ width: 1080, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
    return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
  } catch {
    return null;
  }
}

export async function brandImage({
  kicker,
  title,
  text,
  image,
}: {
  kicker?: string;
  title: string;
  text?: string;
  /** Captura de un trabajo, como URL `data:`. */
  image?: string | null;
}) {
  const withImage = Boolean(image);
  const titleSize =
    title.length > 60 ? 52 : title.length > 34 ? 62 : withImage ? 66 : 76;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: colors.ink,
        color: colors.white,
        fontFamily: "Franklin",
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          gap: 56,
          padding: "64px 72px 56px",
        }}
      >
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori dibuja la imagen; no hay página que optimizar */}
            <img src={mark} width={46} height={52} alt="" />
            <div style={{ fontFamily: "Besley", fontSize: 44 }}>Kaled</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            {kicker && (
              <div style={{ fontSize: 26, fontWeight: 600, color: colors.sky }}>
                {kicker}
              </div>
            )}
            <div
              style={{
                fontFamily: "Archivo",
                fontWeight: 800,
                fontSize: titleSize,
                lineHeight: 1.04,
                letterSpacing: -1.5,
              }}
            >
              {excerpt(title, 90)}
            </div>
            {text && (
              <div style={{ fontSize: 28, lineHeight: 1.4, color: colors.ash }}>
                {excerpt(text, withImage ? 110 : 150)}
              </div>
            )}
          </div>
          <div style={{ fontSize: 26, fontWeight: 600, color: colors.sky }}>
            kaled.dev
          </div>
        </div>
        {image && (
          <div
            style={{
              width: 480,
              display: "flex",
              alignItems: "center",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- Satori dibuja la imagen; no hay página que optimizar */}
            <img
              src={image}
              width={480}
              height={300}
              alt=""
              style={{
                borderRadius: 4,
                objectFit: "cover",
                objectPosition: "left top",
              }}
            />
          </div>
        )}
      </div>
      <div style={{ height: 18, background: colors.blue, display: "flex" }} />
    </div>,
    { ...ogSize, fonts: await (fonts ??= loadFonts()) },
  );
}
