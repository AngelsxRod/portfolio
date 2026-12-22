import type { ReactNode } from "react";
import {
  Body,
  Container,
  Head,
  Html,
  Img,
  Preview,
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

/** Marco común: cabecera de grafito con el logo, contenido y pie. */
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
  children: ReactNode;
}) {
  return (
    <Html lang={lang}>
      <Head>
        <meta name="color-scheme" content="light" />
        <meta name="supported-color-schemes" content="light" />
      </Head>
      <Preview>{preview}</Preview>
      <Body
        style={{
          margin: "0",
          padding: "24px 12px",
          backgroundColor: color.mist,
          fontFamily: sans,
        }}
      >
        <Container
          style={{
            width: "100%",
            maxWidth: "600px",
            backgroundColor: color.white,
            borderRadius: "4px",
            overflow: "hidden",
          }}
        >
          <Section
            style={{ backgroundColor: color.ink, padding: "32px 36px 28px" }}
          >
            <Text
              style={{
                ...heading,
                margin: "0 0 28px",
                fontSize: "26px",
                fontWeight: 600,
                color: color.white,
              }}
            >
              {site && (
                <Img
                  src={`${site}/brand/email/logo.png`}
                  alt=""
                  width="24"
                  height="27"
                  style={{
                    display: "inline-block",
                    marginRight: "10px",
                    verticalAlign: "-4px",
                  }}
                />
              )}
              Kaled
            </Text>
            <h1 style={{ ...heading, fontSize: "34px", color: color.white }}>
              {title}
            </h1>
            <Text
              style={{
                margin: "14px 0 0",
                fontSize: "17px",
                lineHeight: "1.55",
                color: color.ash,
              }}
            >
              {intro}
            </Text>
          </Section>
          {image && (
            <Img
              src={image}
              alt=""
              width="600"
              style={{
                display: "block",
                width: "100%",
                height: "auto",
                backgroundColor: color.ink,
              }}
            />
          )}
          <Section style={{ padding: "32px 36px" }}>{children}</Section>
          <Section
            style={{
              padding: "20px 36px 24px",
              borderTop: `1px solid ${color.line}`,
            }}
          >
            <Text
              style={{
                margin: "0",
                fontSize: "14px",
                lineHeight: "1.55",
                color: color.soft,
              }}
            >
              {footer}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
