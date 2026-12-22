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
  mist: "#f0f2f6",
  soft: "#565b63",
  ash: "#c3c7cd",
  line: "#d3d6db",
  white: "#ffffff",
};

export const serif = "Besley, Georgia, 'Times New Roman', serif";
const sans = "'Libre Franklin', Helvetica, Arial, sans-serif";

export const heading = {
  margin: "0",
  fontFamily: serif,
  fontWeight: 500,
  letterSpacing: "-0.015em",
  lineHeight: "1.15",
};

export const paragraph = {
  margin: "0 0 16px",
  fontSize: "16px",
  lineHeight: "1.6",
  color: color.ink,
};

export const button = {
  display: "inline-block",
  padding: "14px 22px",
  borderRadius: "4px",
  backgroundColor: color.blue,
  color: color.white,
  fontSize: "16px",
  fontWeight: 600,
  textDecoration: "none",
};

export const outlineButton = {
  ...button,
  padding: "13px 21px",
  border: `1px solid ${color.ink}`,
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
 * Marco común: cabecera de grafito con el logo, contenido y pie.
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
    { style: { backgroundColor: color.ink, padding: "32px 36px 28px" } },
    h(
      Text,
      {
        style: {
          ...heading,
          margin: "0 0 28px",
          fontSize: "26px",
          fontWeight: 600,
          color: color.white,
        },
      },
      logo,
      "Kaled",
    ),
    h(
      "h1",
      { style: { ...heading, fontSize: "34px", color: color.white } },
      title,
    ),
    h(
      Text,
      {
        style: {
          margin: "14px 0 0",
          fontSize: "17px",
          lineHeight: "1.55",
          color: color.ash,
        },
      },
      intro,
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
        backgroundColor: color.ink,
      },
    });

  const closing = h(
    Section,
    {
      style: {
        padding: "20px 36px 24px",
        borderTop: `1px solid ${color.line}`,
      },
    },
    h(
      Text,
      {
        style: {
          margin: "0",
          fontSize: "14px",
          lineHeight: "1.55",
          color: color.soft,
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
            borderRadius: "4px",
            overflow: "hidden",
          },
        },
        header,
        picture,
        h(Section, { style: { padding: "32px 36px" } }, children),
        closing,
      ),
    ),
  );
}
