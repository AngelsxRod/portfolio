import {
  type CSSProperties,
  createElement as h,
  Fragment,
  type ReactNode,
} from "react";
import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Preview,
  Row,
  Section,
  Text,
} from "react-email";

/** Paleta de la marca Kaled; ver `apps/site/DESIGN.md`. */
export const color = {
  ink: "#1b1d20",
  blue: "#2f55ff",
  sky: "#7e97ff",
  pale: "#dce3ff",
  mist: "#f0f2f6",
  soft: "#565b63",
  ash: "#c3c7cd",
  white: "#ffffff",
};

const sans = "'Libre Franklin', 'Helvetica Neue', Helvetica, Arial, sans-serif";

/** Margen lateral de todos los bloques, que van de borde a borde. */
export const gut = "28px";

export const heading = {
  margin: "0",
  fontFamily: "Archivo, 'Helvetica Neue', Helvetica, Arial, sans-serif",
  fontWeight: 800,
  letterSpacing: "-0.025em",
  lineHeight: "1.05",
};

export const paragraph = {
  margin: "0 0 16px",
  fontSize: "16px",
  lineHeight: "1.55",
  color: color.ink,
};

/** Botón principal: un cuarto de círculo abajo a la derecha, como en el sitio. */
export const button = {
  display: "inline-block",
  padding: "16px 24px",
  borderRadius: "0 0 24px 0",
  backgroundColor: color.blue,
  color: color.white,
  fontSize: "16px",
  fontWeight: 600,
  textDecoration: "none",
};

export const outlineButton = {
  ...button,
  padding: "14px 22px",
  border: `2px solid ${color.ink}`,
  borderRadius: "0",
  backgroundColor: color.white,
  color: color.ink,
};

/** Fila de una tabla con sus celdas. */
export const row = (key: string, style: CSSProperties, ...cells: ReactNode[]) =>
  h(Row, { key, style, children: h(Fragment, null, ...cells) });

/**
 * Las plantillas usan `createElement` y no JSX: Vercel empaqueta la API desde
 * `src` y no resuelve archivos `.tsx`.
 *
 * Marco común: barra con el logo, dibujo, título, bloques de color y pie.
 */
export function EmailLayout({
  lang,
  preview,
  site,
  title,
  intro,
  image,
  footer,
  children,
}: {
  lang: "es" | "en";
  preview: string;
  /** Origen del sitio comercial, de donde salen las imágenes. */
  site?: string;
  title: string;
  intro: string;
  /** Dibujo del sitio, a todo el ancho. */
  image?: string;
  footer: ReactNode;
  children?: ReactNode;
}) {
  const logo =
    site &&
    h(Img, {
      src: `${site}/brand/email/logo.png`,
      alt: "",
      width: "24",
      height: "27",
      style: {
        display: "inline-block",
        marginRight: "10px",
        verticalAlign: "-4px",
      },
    });

  const header = h(
    Section,
    { style: { backgroundColor: color.ink, padding: `18px ${gut}` } },
    h(
      Text,
      {
        style: {
          margin: "0",
          // El nombre del logo es lo único que lleva la letra con serifa.
          fontFamily: "Besley, Georgia, 'Times New Roman', serif",
          fontSize: "26px",
          fontWeight: 600,
          lineHeight: "1.15",
          color: color.white,
        },
      },
      logo,
      "Kaled",
    ),
  );

  const picture =
    image &&
    h(Img, {
      src: image,
      alt: "",
      width: "600",
      style: {
        display: "block",
        width: "100%",
        height: "auto",
        backgroundColor: color.blue,
      },
    });

  const opening = h(
    Section,
    { style: { padding: `32px ${gut}` } },
    h("h1", { style: { ...heading, fontSize: "40px" } }, title),
    h(
      Text,
      { style: { ...paragraph, margin: "14px 0 0", fontSize: "18px" } },
      intro,
    ),
  );

  const closing = h(
    Section,
    { style: { backgroundColor: color.ink, padding: `24px ${gut}` } },
    h(
      Text,
      {
        style: {
          margin: "0",
          fontSize: "14px",
          lineHeight: "1.55",
          color: color.ash,
        },
      },
      footer,
    ),
  );

  return h(
    Html,
    { lang },
    h(
      Head,
      null,
      h("meta", {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      }),
      h("meta", { name: "color-scheme", content: "light" }),
      h("meta", { name: "supported-color-schemes", content: "light" }),
    ),
    h(Preview, { children: preview }),
    h(
      Body,
      {
        style: {
          margin: "0",
          padding: "24px 12px",
          backgroundColor: color.mist,
          fontFamily: sans,
        },
      },
      h(
        Container,
        {
          style: {
            width: "100%",
            maxWidth: "600px",
            backgroundColor: color.white,
            color: color.ink,
          },
        },
        header,
        picture,
        opening,
        children,
        closing,
      ),
    ),
  );
}
